import { randomBytes } from "crypto";
import mongoose from "mongoose";
import batch from "../model/batchSchema.js";
import User from "../model/userSchema.js";

const VALID_PERIODS = ["morning", "afternoon", "evening"];

function parseBatchInput(body = {}) {
    const course = typeof body.course === "string" ? body.course.trim() : "";
    const batchName = typeof body.batch === "string" ? body.batch.trim() : "";
    const period = typeof body.period === "string" ? body.period.trim().toLowerCase() : "";
    const teacherId = typeof body.teacherId === "string" ? body.teacherId.trim() : "";
    const scheduledAt = typeof body.scheduledAt === "string" ? new Date(body.scheduledAt) : null;
    const endsAt = typeof body.endsAt === "string" && body.endsAt ? new Date(body.endsAt) : null;

    if (!course || !batchName || !scheduledAt || Number.isNaN(scheduledAt.getTime())) {
        return { error: "Course, batch name, and a valid schedule are required." };
    }
    if (!VALID_PERIODS.includes(period)) {
        return { error: "Select a valid period (morning, afternoon, or evening)." };
    }
    if (endsAt && (Number.isNaN(endsAt.getTime()) || endsAt <= scheduledAt)) {
        return { error: "Batch end date and time must be after the scheduled start." };
    }
    if (teacherId && !mongoose.isValidObjectId(teacherId)) {
        return { error: "Select a valid teacher." };
    }

    return {
        data: {
            course,
            batch: batchName,
            period,
            teacherId,
            scheduledAt,
            endsAt,
            qrExpiresAt: new Date(scheduledAt.getTime() + 60 * 60 * 1000)
        }
    };
}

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
            .populate("teacher", "name email")
            .sort({ scheduledAt: -1 })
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
        if (data.teacherId && !await User.exists({ _id: data.teacherId, role: "teacher" })) {
            return res.status(400).json({ message: "The selected teacher could not be found." });
        }

        const createdBatch = await batch.create({
            course: data.course,
            batch: data.batch,
            period: data.period,
            teacher: data.teacherId || null,
            scheduledAt: data.scheduledAt,
            endsAt: data.endsAt,
            qrToken: randomBytes(32).toString("hex"),
            qrExpiresAt: data.qrExpiresAt
        });
        await createdBatch.populate("teacher", "name email");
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
        if (data.teacherId && !await User.exists({ _id: data.teacherId, role: "teacher" })) {
            return res.status(400).json({ message: "The selected teacher could not be found." });
        }

        const updatedBatch = await batch.findByIdAndUpdate(
            req.params.id,
            {
                course: data.course,
                batch: data.batch,
                period: data.period,
                teacher: data.teacherId || null,
                scheduledAt: data.scheduledAt,
                endsAt: data.endsAt,
                qrExpiresAt: data.qrExpiresAt
            },
            { new: true, runValidators: true }
        )
            .select("-qrToken")
            .populate("teacher", "name email")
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
