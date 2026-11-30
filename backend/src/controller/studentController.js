import attendance from "../model/attendaceSchema.js";
import batch from "../model/batchSchema.js";
import student from "../model/studentSchema.js";

const ATTENDANCE_WINDOW_MS = 60 * 60 * 1000;

export function requireStudent(req, res, next) {
    if (req.session.role !== "student" || !req.session.student?.id) {
        return res.status(401).json({ message: "Sign in with a student account to continue." });
    }

    return next();
}

export async function getStudentCourses(req, res) {
    try {
        const studentRecord = await student.findById(req.session.student.id).select("cours").lean();
        if (!studentRecord) {
            return res.status(404).json({ message: "Student account not found." });
        }

        const courses = Array.isArray(studentRecord.cours)
            ? [...new Set(studentRecord.cours.filter((course) => typeof course === "string").map((course) => course.trim()).filter(Boolean))]
            : [];
        return res.json({ courses });
    } catch (error) {
        console.error("Could not load student courses:", error);
        return res.status(500).json({ message: "Unable to load your courses." });
    }
}

export async function getStudentAttendance(req, res) {
    try {
        const records = await attendance.find({
            $or: [
                { studentId: req.session.user.id },
                {
                    studentId: { $exists: false },
                    student: req.session.student.name,
                    batch: req.session.student.batch
                }
            ]
        }).sort({ markedAt: -1 }).limit(100).lean();
        return res.json({ attendance: records });
    } catch (error) {
        console.error("Could not load student attendance:", error);
        return res.status(500).json({ message: "Unable to load your attendance." });
    }
}

export async function getOpenAttendanceSessions(req, res) {
    try {
        const studentRecord = await student.findById(req.session.student.id).select("cours batch").lean();
        if (!studentRecord) {
            return res.status(404).json({ message: "Student account not found." });
        }

        const courses = Array.isArray(studentRecord.cours)
            ? [...new Set(studentRecord.cours.filter((course) => typeof course === "string").map((course) => course.trim()).filter(Boolean))]
            : [];
        if (!studentRecord.batch || courses.length === 0) {
            return res.json({ sessions: [] });
        }

        const now = new Date();
        const batches = await batch.find({
            course: { $in: courses },
            batch: studentRecord.batch,
            isActive: true,
            classStartedAt: { $ne: null },
            classEndedAt: null,
            attendanceEnabled: true,
            attendanceDisabledAt: null,
            scheduledAt: { $lte: now }
        }).sort({ scheduledAt: -1 }).lean();
        const openBatches = batches.filter((item) =>
            now.getTime() < new Date(item.scheduledAt).getTime() + ATTENDANCE_WINDOW_MS
        );
        const batchIds = openBatches.map(({ _id }) => _id);
        const existingRecords = batchIds.length
            ? await attendance.find({ studentId: req.session.user.id, batchId: { $in: batchIds } }).select("batchId").lean()
            : [];
        const markedBatchIds = new Set(existingRecords.map(({ batchId }) => String(batchId)));

        return res.json({
            sessions: openBatches.map((item) => ({
                _id: item._id,
                course: item.course,
                batch: item.batch,
                scheduledAt: item.scheduledAt,
                attendanceWindowEndsAt: new Date(new Date(item.scheduledAt).getTime() + ATTENDANCE_WINDOW_MS),
                alreadyMarked: markedBatchIds.has(String(item._id))
            }))
        });
    } catch (error) {
        console.error("Could not load open attendance sessions:", error);
        return res.status(500).json({ message: "Unable to load open attendance sessions." });
    }
}

export async function scanAttendance(req, res) {
    const token = typeof req.body.token === "string" ? req.body.token.trim() : "";
    if (!/^[a-f\d]{64}$/i.test(token)) {
        return res.status(400).json({ message: "Scan a valid class attendance QR code." });
    }

    try {
        const studentRecord = await student.findById(req.session.student.id).select("name cours batch").lean();
        if (!studentRecord) {
            return res.status(404).json({ message: "Student account not found." });
        }

        const batchRecord = await batch.findOne({ qrToken: token }).select("+qrToken");
        if (!batchRecord) {
            return res.status(404).json({ message: "This QR code is not linked to a class." });
        }
        const now = new Date();
        const startsAt = new Date(batchRecord.scheduledAt).getTime();
        const hasCourse = Array.isArray(studentRecord.cours)
            && studentRecord.cours.some((courseName) =>
                typeof courseName === "string" && courseName.trim() === batchRecord.course
            );
        if (!hasCourse || studentRecord.batch !== batchRecord.batch) {
            return res.status(403).json({ message: "This class is not assigned to your course and batch." });
        }
        if (!batchRecord.isActive
            || !batchRecord.classStartedAt
            || batchRecord.classEndedAt
            || !batchRecord.attendanceEnabled
            || batchRecord.attendanceDisabledAt
            || startsAt > now.getTime()
            || now.getTime() >= startsAt + ATTENDANCE_WINDOW_MS) {
            return res.status(409).json({ message: "Attendance is not enabled for this class or its one-hour window has closed." });
        }
        if (await attendance.exists({ studentId: req.session.user.id, batchId: batchRecord._id })) {
            return res.status(409).json({ message: "Your attendance has already been marked for this class." });
        }

        const record = await attendance.create({
            student: studentRecord.name,
            studentId: req.session.user.id,
            batch: batchRecord.batch,
            batchId: batchRecord._id,
            course: batchRecord.course,
            status: "Present",
            method: "QR"
        });
        return res.status(201).json({ attendance: record });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Your attendance has already been marked for this class." });
        }
        console.error("Could not mark QR attendance:", error);
        return res.status(500).json({ message: "Unable to mark attendance." });
    }
}
