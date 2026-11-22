import express from "express";
import { seedDefaultSuperadmin } from "../../seedDefaultSuperadmin.js";

const router = express.Router();

router.post("/create", async (req, res) => {
    try {
        const result = await seedDefaultSuperadmin();
        if (result === "not-configured") {
            return res.status(503).json({
                message: "Set SUPERADMIN_ID and SUPERADMIN_PASSWORD in the backend environment first."
            });
        }

        if (result === "already-exists") {
            return res.status(200).json({ message: "The default superadmin is already configured." });
        }

        return res.status(201).json({ message: "The default superadmin was created." });
    } catch (error) {
        console.error("Could not create default superadmin:", error);
        return res.status(500).json({ message: error.message });
    }
});

export default router;
