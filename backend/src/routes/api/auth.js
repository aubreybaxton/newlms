import express from "express";
import bcrypt from "bcrypt";
import admin from "../../model/adminSchema.js";
import student from "../../model/studentSchema.js";
import superadmin from "../../model/superadminSchema.js";

const router = express.Router();

function getUser(role, record) {
    if (role === "superadmin") {
        return { id: record._id, name: "Super Admin", role };
    }

    return {
        id: record._id,
        name: record.name,
        email: record.email,
        batch: role === "student" ? record.batch : undefined,
        role
    };
}

router.post("/login", async (req, res) => {
    const { role, identifier, password } = req.body;

    if (!["admin", "student", "superadmin"].includes(role) || !identifier || !password) {
        return res.status(400).json({ message: "Enter your account details and select a role." });
    }

    try {
        const model = role === "admin" ? admin : role === "student" ? student : superadmin;
        const lookup = role === "superadmin"
            ? { id: identifier.trim() }
            : { email: identifier.trim().toLowerCase() };
        const record = await model.findOne(lookup);

        if (!record || !(await bcrypt.compare(password, record.password))) {
            return res.status(401).json({ message: "The role or account details are incorrect." });
        }

        const user = getUser(role, record);
        req.session.regenerate((sessionError) => {
            if (sessionError) {
                console.error("Could not create login session:", sessionError);
                return res.status(500).json({ message: "Unable to start a session. Please try again." });
            }

            req.session.role = role;
            req.session.user = user;
            req.session[role] = user;
            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Could not save login session:", saveError);
                    return res.status(500).json({ message: "Unable to start a session. Please try again." });
                }

                return res.json({ user });
            });
        });
    } catch (error) {
        console.error("Login failed:", error);
        return res.status(500).json({ message: "Login is temporarily unavailable." });
    }
});

router.get("/session", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Not signed in." });
    }

    return res.json({ user: req.session.user });
});

router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Could not end login session:", error);
            return res.status(500).json({ message: "Unable to sign out. Please try again." });
        }

        res.clearCookie("connect.sid");
        return res.status(204).end();
    });
});

export default router;
