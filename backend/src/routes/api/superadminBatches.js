import express from "express";
import { randomBytes } from "crypto";
import batch from "../../model/batchSchema.js";

const router = express.Router();

router.use((req, res, next) => {
    if (req.session.role !== "superadmin") {
        return res.status(403).json({ message: "Only superadmins can manage batches." });
    }

    return next();
});

router.get("/", async (req, res) => {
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
});

router.post("/", async (req, res) => {
    const course = typeof req.body.course === "string" ? req.body.course.trim() : "";
    const batchName = typeof req.body.batch === "string" ? req.body.batch.trim() : "";
    const scheduledAt = typeof req.body.scheduledAt === "string" ? new Date(req.body.scheduledAt) : null;
    const qrExpiresAt = typeof req.body.qrExpiresAt === "string" ? new Date(req.body.qrExpiresAt) : null;

    if (!course || !batchName || !scheduledAt || !qrExpiresAt
        || Number.isNaN(scheduledAt.getTime()) || Number.isNaN(qrExpiresAt.getTime())) {
        return res.status(400).json({ message: "Course, batch name, schedule, and QR expiry are required." });
    }

    if (qrExpiresAt <= scheduledAt) {
        return res.status(400).json({ message: "QR expiry must be after the scheduled start time." });
    }

    try {
        const createdBatch = await batch.create({
            course,
            batch: batchName,
            scheduledAt,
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
});

export default router;
