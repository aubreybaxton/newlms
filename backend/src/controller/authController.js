import bcrypt from "bcrypt";
import admin from "../model/adminSchema.js";
import student from "../model/studentSchema.js";
import superadmin from "../model/superadminSchema.js";
import teacher from "../model/teacherSchema.js";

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

export async function login(req, res) {
    const { identifier, password } = req.body;

    if (typeof identifier !== "string" || !identifier.trim() || !password) {
        return res.status(400).json({ message: "Enter your user and password." });
    }

    try {
        const normalizedIdentifier = identifier.trim();
        const email = normalizedIdentifier.toLowerCase();
        const emailMatches = await Promise.all([
            student.findOne({ email }),
            teacher.findOne({ email }),
            admin.findOne({ email })
        ]);
        const record = emailMatches.find(Boolean) || await superadmin.findOne({ id: normalizedIdentifier });

        if (!record || !(await bcrypt.compare(password, record.password))) {
            return res.status(401).json({ message: "The user or password is incorrect." });
        }

        const { role } = record;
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
}

export function getSession(req, res) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Not signed in." });
    }

    return res.json({ user: req.session.user });
}

export function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            console.error("Could not end login session:", error);
            return res.status(500).json({ message: "Unable to sign out. Please try again." });
        }

        res.clearCookie("connect.sid");
        return res.status(204).end();
    });
}
