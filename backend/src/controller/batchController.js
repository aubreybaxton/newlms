import { randomBytes } from "crypto";
import mongoose from "mongoose";
import batch from "../model/batchSchema.js";
import Course from "../model/courseSchema.js";
import User from "../model/userSchema.js";

const VALID_PERIODS = ["morning", "afternoon", "evening"];
const VALID_MODES = ["online", "offline", "hybrid"];

function parseEnrolledStudents(value) {
    if (value === undefined) {
        return { value: undefined };
    }
    if (!Array.isArray(value)) {
        return { error: "Enrolled students must be a list of student IDs." };
    }

    const ids = [...new Set(
        value
            .filter((item) => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean)
    )];

    if (ids.some((id) => !mongoose.isValidObjectId(id))) {
        return { error: "Select valid student accounts." };
    }

    return { value: ids };
}

function parseBatchInput(body = {}) {
    const course = typeof body.course === "string" ? body.course.trim() : "";
    const batchname = typeof (body.batchname ?? body.batch) === "string"
        ? (body.batchname ?? body.batch).trim()
        : "";
    const period = typeof body.period === "string" ? body.period.trim().toLowerCase() : "";
    const teacherId = typeof body.teacherId === "string" ? body.teacherId.trim() : "";
    const mode = typeof body.mode === "string" ? body.mode.trim().toLowerCase() : "offline";
    const room = typeof body.room === "string" ? body.room.trim() : "";
    const meetingLink = typeof body.meetingLink === "string" ? body.meetingLink.trim() : "";
    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;
    const rawStart = body.batchStart ?? body.scheduledAt;
    const rawEnd = body.batchEnd ?? body.endsAt;
    const batchStart = typeof rawStart === "string" && rawStart ? new Date(rawStart) : null;
    const batchEnd = typeof rawEnd === "string" && rawEnd ? new Date(rawEnd) : null;
    const { value: enrolledStudents, error: enrolledStudentsError } = parseEnrolledStudents(body.enrolledStudents);

    if (!course || !mongoose.isValidObjectId(course)) {
        return { error: "Select a valid course." };
    }
    if (!batchname || batchname.length > 20) {
        return { error: "Batch name is required and must be 20 characters or fewer." };
    }
    if (!batchStart || Number.isNaN(batchStart.getTime())) {
        return { error: "A valid batch start date and time is required." };
    }
    if (!VALID_PERIODS.includes(period)) {
        return { error: "Select a valid period (morning, afternoon, or evening)." };
    }
    if (!VALID_MODES.includes(mode)) {
        return { error: "Select a valid mode (online, offline, or hybrid)." };
    }
    if (batchEnd && (Number.isNaN(batchEnd.getTime()) || batchEnd <= batchStart)) {
        return { error: "Batch end date and time must be after the start." };
    }
    if (meetingLink) {
        try {
            const url = new URL(meetingLink);
            if (!["http:", "https:"].includes(url.protocol)) {
                return { error: "Enter a valid meeting link URL (http or https)." };
            }
        } catch {
            return { error: "Enter a valid meeting link URL." };
        }
    }
    if (teacherId && !mongoose.isValidObjectId(teacherId)) {
        return { error: "Select a valid teacher." };
    }
    if (enrolledStudentsError) {
        return { error: enrolledStudentsError };
    }

    return {
        data: {
            course,
            batchname,
            period,
            teacherId,
            mode,
            room: mode === "online" ? null : room || null,
            meetingLink: mode === "offline" ? null : meetingLink || null,
            isActive,
            enrolledStudents,
            batchStart,
            batchEnd,
            qrExpiresAt: new Date(batchStart.getTime() + 60 * 60 * 1000)
        }
    };
}

async function validateBatchRelations(courseId, teacherId, enrolledStudents) {
    if (!await Course.exists({ _id: courseId })) {
        return "The selected course could not be found.";
    }
    if (teacherId && !await User.exists({ _id: teacherId, role: "teacher" })) {
        return "The selected teacher could not be found.";
    }
    if (enrolledStudents?.length) {
        const studentCount = await User.countDocuments({
            _id: { $in: enrolledStudents },
            role: "student"
        });
        if (studentCount !== enrolledStudents.length) {
            return "One or more selected students could not be found.";
        }
    }
    return null;
}

const BATCH_POPULATE = [
    { path: "course", select: "courseName" },
    { path: "teacher", select: "name email" },
    { path: "enrolledStudents", select: "name email batch" }
];

export function requireSuperadmin(req, res, next) {
    if (req.session.role !== "superadmin") {
        return res.status(403).json({ message: "Only superadmins can manage batches." });
    }

    return next();
}

export async function getBatches(req, res) {
    try {
        const batches = await batch.find()
            .select("-qrToken")
            .populate(BATCH_POPULATE)
            .sort({ batchStart: -1 })
            .lean();
        return res.json({ batches });
    } catch (error) {
        console.error("Could not load batches:", error);
        return res.status(500).json({ message: "Unable to load batches." });
    }
}

export async function createBatch(req, res) {
    const { data, error: validationError } = parseBatchInput(req.body);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    try {
        const relationError = await validateBatchRelations(data.course, data.teacherId, data.enrolledStudents);
        if (relationError) {
            return res.status(400).json({ message: relationError });
        }

        const createdBatch = await batch.create({
            course: data.course,
            batchname: data.batchname,
            period: data.period,
            teacher: data.teacherId || null,
            mode: data.mode,
            room: data.room,
            meetingLink: data.meetingLink,
            isActive: data.isActive,
            enrolledStudents: data.enrolledStudents ?? [],
            batchStart: data.batchStart,
            batchEnd: data.batchEnd,
            qrToken: randomBytes(32).toString("hex"),
            qrExpiresAt: data.qrExpiresAt
        });
        await createdBatch.populate(BATCH_POPULATE);
        const result = createdBatch.toObject();
        delete result.qrToken;
        return res.status(201).json({ batch: result });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A batch with this schedule already exists." });
        }
        console.error("Could not create batch:", error);
        return res.status(500).json({ message: "Unable to create batch." });
    }
}

export async function updateBatch(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid batch ID." });
    }

    const { data, error: validationError } = parseBatchInput(req.body);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    try {
        const relationError = await validateBatchRelations(data.course, data.teacherId, data.enrolledStudents);
        if (relationError) {
            return res.status(400).json({ message: relationError });
        }

        const updates = {
            course: data.course,
            batchname: data.batchname,
            period: data.period,
            teacher: data.teacherId || null,
            mode: data.mode,
            room: data.room,
            meetingLink: data.meetingLink,
            isActive: data.isActive,
            batchStart: data.batchStart,
            batchEnd: data.batchEnd,
            qrExpiresAt: data.qrExpiresAt
        };
        if (data.enrolledStudents !== undefined) {
            updates.enrolledStudents = data.enrolledStudents;
        }

        const updatedBatch = await batch.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        )
            .select("-qrToken")
            .populate(BATCH_POPULATE)
            .lean();

        if (!updatedBatch) {
            return res.status(404).json({ message: "Batch not found." });
        }
        return res.json({ batch: updatedBatch });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A batch with this schedule already exists." });
        }
        console.error("Could not update batch:", error);
        return res.status(500).json({ message: "Unable to update batch." });
    }
}

export async function deleteBatch(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid batch ID." });
    }

    try {
        const deletedBatch = await batch.findByIdAndDelete(req.params.id);
        if (!deletedBatch) {
            return res.status(404).json({ message: "Batch not found." });
        }
        return res.status(204).end();
    } catch (error) {
        console.error("Could not delete batch:", error);
        return res.status(500).json({ message: "Unable to delete batch." });
    }
}
