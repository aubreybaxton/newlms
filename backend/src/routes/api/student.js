import express from "express";
import attendance from "../../model/attendaceSchema.js";

const router = express.Router();

router.use((req, res, next) => {
    if (req.session.role !== "student" || !req.session.student?.id) {
        return res.status(401).json({ message: "Sign in with a student account to continue." });
    }

    return next();
});

router.get("/attendance", async (req, res) => {
    try {
        const records = await attendance.find({
            student: req.session.student.name,
            batch: req.session.student.batch
        }).sort({ markedAt: -1 }).limit(100).lean();
        return res.json({ attendance: records });
    } catch (error) {
        console.error("Could not load student attendance:", error);
        return res.status(500).json({ message: "Unable to load your attendance." });
    }
});

export default router;
