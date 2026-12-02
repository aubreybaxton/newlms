import mongoose from "mongoose";
import qrcode from "qrcode";
import Batch from "../model/batchSchema.js";
import Course from "../model/courseSchema.js";

const ATTENDANCE_WINDOW_MS = 60 * 60 * 1000;

function getBatchStart(batchRecord) {
    return batchRecord.batchStart ?? batchRecord.scheduledAt;
}

function isWithinAttendanceWindow(batchRecord, now = new Date()) {
    const startsAt = new Date(getBatchStart(batchRecord)).getTime();
    return batchRecord.isActive
        && startsAt <= now.getTime()
        && now.getTime() < startsAt + ATTENDANCE_WINDOW_MS;
}

async function getAssignedCourses(teacherId) {
    return Course.find({ teacher: teacherId }).select("_id courseName").lean();
}

async function findAssignedBatch(teacherId, batchId) {
    const legacyCourses = await getAssignedCourses(teacherId);
    const legacyCourseIds = legacyCourses.map(({ _id }) => _id);
    const legacyCourseNames = legacyCourses.map(({ courseName }) => courseName);
    const matchCriteria = legacyCourses.length
        ? { $or: [{ teacher: teacherId }, { teacher: null, course: { $in: [...legacyCourseIds, ...legacyCourseNames] } }] }
        : { teacher: teacherId };
    return Batch.findOne({ _id: batchId, ...matchCriteria }).populate("course", "courseName");
}

async function serializeBatch(batchRecord, now = new Date()) {
    const result = batchRecord.toObject ? batchRecord.toObject() : batchRecord;
    const startValue = getBatchStart(result);
    const attendanceWindowEndsAt = new Date(new Date(startValue).getTime() + ATTENDANCE_WINDOW_MS);
    const attendanceWindowOpen = isWithinAttendanceWindow(result, now);
    const attendanceOpen = Boolean(
        result.classStartedAt
        && !result.classEndedAt
        && result.attendanceEnabled
        && !result.attendanceDisabledAt
        && attendanceWindowOpen
    );

    const courseName = result.course && typeof result.course === "object"
        ? result.course.courseName
        : result.course;
    const courseId = result.course && typeof result.course === "object" && result.course._id
        ? String(result.course._id)
        : (mongoose.isValidObjectId(result.course) ? String(result.course) : null);
    const batchName = result.batchname ?? result.batch;

    return {
        _id: result._id,
        course: courseName,
        courseId,
        batch: batchName,
        batchname: batchName,
        period: result.period ?? "morning",
        mode: result.mode ?? "offline",
        room: result.room ?? null,
        meetingLink: result.meetingLink ?? null,
        scheduledAt: startValue,
        batchStart: startValue,
        batchEnd: result.batchEnd ?? result.endsAt ?? null,
        isActive: result.isActive,
        classStartedAt: result.classStartedAt,
        classEndedAt: result.classEndedAt,
        attendanceEnabled: result.attendanceEnabled,
        attendanceEnabledAt: result.attendanceEnabledAt,
        attendanceDisabledAt: result.attendanceDisabledAt,
        attendanceWindowEndsAt,
        attendanceWindowOpen,
        attendanceOpen,
        qrCodeDataUrl: attendanceOpen
            ? await qrcode.toDataURL(result.qrToken, { errorCorrectionLevel: "M", margin: 2, width: 240 })
            : null
    };
}

export function requireTeacher(req, res, next) {
    if (req.session.role !== "teacher" || !req.session.user?.id) {
        return res.status(403).json({ message: "Sign in with a teacher account to continue." });
    }

    return next();
}

export async function getTeacherBatches(req, res) {
    try {
        const legacyCourses = await getAssignedCourses(req.session.user.id);
        const legacyCourseIds = legacyCourses.map(({ _id }) => _id);
        const legacyCourseNames = legacyCourses.map(({ courseName }) => courseName);
        const batchFilter = legacyCourses.length
            ? { $or: [{ teacher: req.session.user.id }, { teacher: null, course: { $in: [...legacyCourseIds, ...legacyCourseNames] } }] }
            : { teacher: req.session.user.id };

        const batchRecords = await Batch.find(batchFilter)
            .populate("course", "courseName")
            .sort({ batchStart: 1, scheduledAt: 1 })
            .lean();

        const courseIds = [];
        const courseNames = [...legacyCourseNames];
        for (const item of batchRecords) {
            if (item.course && typeof item.course === "object" && item.course._id) {
                courseIds.push(item.course._id);
                if (item.course.courseName) courseNames.push(item.course.courseName);
            } else if (mongoose.isValidObjectId(item.course)) {
                courseIds.push(item.course);
            } else if (typeof item.course === "string" && item.course.trim()) {
                courseNames.push(item.course.trim());
            }
        }

        const courseConditions = [];
        if (courseIds.length) courseConditions.push({ _id: { $in: courseIds } });
        if (courseNames.length) courseConditions.push({ courseName: { $in: [...new Set(courseNames)] } });

        const courses = courseConditions.length
            ? await Course.find(courseConditions.length === 1 ? courseConditions[0] : { $or: courseConditions })
                .select("courseName duration startDate modules")
                .sort({ courseName: 1 })
                .lean()
            : [];
        const now = new Date();

        return res.json({
            courses,
            batches: await Promise.all(batchRecords.map((item) => serializeBatch(item, now)))
        });
    } catch (error) {
        console.error("Could not load teacher batches:", error);
        return res.status(500).json({ message: "Unable to load your assigned courses." });
    }
}

export async function startBatchClass(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid batch ID." });
    }

    try {
        const batchRecord = await findAssignedBatch(req.session.user.id, req.params.id);
        if (!batchRecord) {
            return res.status(404).json({ message: "Assigned batch not found." });
        }
        if (!batchRecord.isActive) {
            return res.status(409).json({ message: "This batch is inactive." });
        }
        if (batchRecord.classStartedAt) {
            return res.status(409).json({ message: "This class has already been started." });
        }

        batchRecord.classStartedAt = new Date();
        await batchRecord.save();
        return res.json({ batch: await serializeBatch(batchRecord) });
    } catch (error) {
        console.error("Could not start teacher class:", error);
        return res.status(500).json({ message: "Unable to start this class." });
    }
}

export async function endBatchClass(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid batch ID." });
    }

    try {
        const batchRecord = await findAssignedBatch(req.session.user.id, req.params.id);
        if (!batchRecord) {
            return res.status(404).json({ message: "Assigned batch not found." });
        }
        if (!batchRecord.classStartedAt) {
            return res.status(409).json({ message: "Start the class before ending it." });
        }
        if (batchRecord.classEndedAt) {
            return res.status(409).json({ message: "This class has already been ended." });
        }

        const endedAt = new Date();
        batchRecord.classEndedAt = endedAt;
        if (batchRecord.attendanceEnabled) {
            batchRecord.attendanceEnabled = false;
            batchRecord.attendanceDisabledAt = endedAt;
        }
        await batchRecord.save();
        return res.json({ batch: await serializeBatch(batchRecord) });
    } catch (error) {
        console.error("Could not end teacher class:", error);
        return res.status(500).json({ message: "Unable to end this class." });
    }
}

export async function updateBatchAttendance(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid batch ID." });
    }
    if (typeof req.body.enabled !== "boolean") {
        return res.status(400).json({ message: "Choose whether attendance should be enabled." });
    }

    try {
        const batchRecord = await findAssignedBatch(req.session.user.id, req.params.id);
        if (!batchRecord) {
            return res.status(404).json({ message: "Assigned batch not found." });
        }
        if (!batchRecord.classStartedAt) {
            return res.status(409).json({ message: "Start the class before changing attendance." });
        }
        if (batchRecord.classEndedAt) {
            return res.status(409).json({ message: "This class has already ended." });
        }

        if (req.body.enabled) {
            if (!isWithinAttendanceWindow(batchRecord)) {
                return res.status(409).json({ message: "Attendance is available only until one hour after the scheduled start." });
            }
            batchRecord.attendanceEnabled = true;
            batchRecord.attendanceEnabledAt = new Date();
            batchRecord.attendanceDisabledAt = null;
        } else {
            batchRecord.attendanceEnabled = false;
            batchRecord.attendanceDisabledAt = new Date();
        }

        await batchRecord.save();
        return res.json({ batch: await serializeBatch(batchRecord) });
    } catch (error) {
        console.error("Could not update class attendance:", error);
        return res.status(500).json({ message: "Unable to update attendance for this class." });
    }
}
