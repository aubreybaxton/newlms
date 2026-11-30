import { randomBytes } from "crypto";
import batch from "../model/batchSchema.js";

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
            .sort({ scheduledAt: -1 })
            .lean();
        return res.json({ batches });
    } catch (error) {
        console.error("Could not load batches:", error);
        return res.status(500).json({ message: "Unable to load batches." });
    }
}

const VALID_PERIODS = ["morning", "afternoon", "evening"];

export async function createBatch(req, res) {
    const course = typeof req.body.course === "string" ? req.body.course.trim() : "";
    const batchName = typeof req.body.batch === "string" ? req.body.batch.trim() : "";
    const period = typeof req.body.period === "string" ? req.body.period.trim().toLowerCase() : "";
    const scheduledAt = typeof req.body.scheduledAt === "string" ? new Date(req.body.scheduledAt) : null;
    const endsAt = typeof req.body.endsAt === "string" && req.body.endsAt ? new Date(req.body.endsAt) : null;

    if (!course || !batchName || !scheduledAt || Number.isNaN(scheduledAt.getTime())) {
        return res.status(400).json({ message: "Course, batch name, and a valid schedule are required." });
    }
    if (!VALID_PERIODS.includes(period)) {
        return res.status(400).json({ message: "Select a valid period (morning, afternoon, or evening)." });
    }
    if (endsAt && (Number.isNaN(endsAt.getTime()) || endsAt <= scheduledAt)) {
        return res.status(400).json({ message: "Batch end date and time must be after the scheduled start." });
    }

    const qrExpiresAt = new Date(scheduledAt.getTime() + 60 * 60 * 1000);

    try {
        const createdBatch = await batch.create({
            course,
            batch: batchName,
            period,
            scheduledAt,
            endsAt,
            qrToken: randomBytes(32).toString("hex"),
            qrExpiresAt
        });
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
