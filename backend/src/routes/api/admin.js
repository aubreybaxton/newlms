import express from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import student from "../../model/studentSchema.js";
import attendance from "../../model/attendaceSchema.js";

const router = express.Router();

function normalizeCourses(value) {
    const values = Array.isArray(value) ? value : [value];
    return [...new Set(values
        .filter((course) => typeof course === "string")
        .map((course) => course.trim())
        .filter(Boolean))];
}

function requireAdmin(req, res, next) {
    if (req.session.role !== "admin" && req.session.role !== "superadmin") {
        return res.status(401).json({ message: "Sign in with an administrator account to continue." });
    }

    return next();
}

router.use(requireAdmin);

router.get("/summary", async (req, res) => {
    try {
        const now = new Date();
        const start = new Date(now);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        const [totalStudents, todayRecords] = await Promise.all([
            student.countDocuments(),
            attendance.find({ markedAt: { $gte: start, $lt: end } }).select("status").lean()
        ]);

        return res.json({
            totalStudents,
            presentToday: todayRecords.filter(({ status }) => status === "Present").length,
            absentToday: todayRecords.filter(({ status }) => status === "Absent").length
        });
    } catch (error) {
        console.error("Could not load dashboard summary:", error);
        return res.status(500).json({ message: "Unable to load dashboard data." });
    }
});

router.get("/students", async (req, res) => {
    try {
        const students = await student.find().select("-password").sort({ name: 1 }).lean();
        return res.json({
            students: students.map((record) => ({
                ...record,
                cours: normalizeCourses(record.cours)
            }))
        });
    } catch (error) {
        console.error("Could not load students:", error);
        return res.status(500).json({ message: "Unable to load students." });
    }
});

router.post("/students", async (req, res) => {
    const { name, email, password, contact, gender, courses, course, batch } = req.body;
    const assignedCourses = normalizeCourses(courses ?? course);
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
        return res.status(400).json({ message: "Name, email, and a password of at least 8 characters are required." });
    }
    if (assignedCourses.length === 0) {
        return res.status(400).json({ message: "Assign at least one course to the student." });
    }

    try {
        const existingStudent = await student.exists({ email: email.trim().toLowerCase() });
        if (existingStudent) {
            return res.status(409).json({ message: "A student with that email already exists." });
        }

        const created = await student.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: await bcrypt.hash(password, 10),
            contact: contact ? Number(contact) : undefined,
            gender,
            cours: assignedCourses,
            batch: batch?.trim()
        });
        const result = created.toObject();
        delete result.password;
        result.cours = normalizeCourses(result.cours);
        return res.status(201).json({ student: result });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A student with that email already exists." });
        }
        console.error("Could not create student:", error);
        return res.status(500).json({ message: "Unable to create student." });
    }
});

router.patch("/students/:id", async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid student ID." });
    }

    const { name, email, contact, gender, courses, course, batch } = req.body;
    const updates = {};
    if (typeof name === "string") updates.name = name.trim();
    if (typeof email === "string") updates.email = email.trim().toLowerCase();
    if (contact !== undefined) updates.contact = contact ? Number(contact) : undefined;
    if (typeof gender === "string") updates.gender = gender;
    if (courses !== undefined || course !== undefined) {
        const selectedCourses = courses ?? course;
        if (!Array.isArray(selectedCourses) && typeof selectedCourses !== "string") {
            return res.status(400).json({ message: "Courses must be a list of course names." });
        }
        updates.cours = normalizeCourses(selectedCourses);
    }
    if (typeof batch === "string") updates.batch = batch.trim();

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "Provide at least one student field to update." });
    }

    try {
        const updatedStudent = await student.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        }).select("-password").lean();
        if (!updatedStudent) {
            return res.status(404).json({ message: "Student not found." });
        }
        updatedStudent.cours = normalizeCourses(updatedStudent.cours);
        return res.json({ student: updatedStudent });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A student with that email already exists." });
        }
        console.error("Could not update student:", error);
        return res.status(500).json({ message: "Unable to update student." });
    }
});

router.delete("/students/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid student ID." });
    }

    try {
        const deletedStudent = await student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) {
            return res.status(404).json({ message: "Student not found." });
        }
        return res.status(204).end();
    } catch (error) {
        console.error("Could not delete student:", error);
        return res.status(500).json({ message: "Unable to delete student." });
    }
});

router.get("/attendance", async (req, res) => {
    try {
        const records = await attendance.find().sort({ markedAt: -1 }).limit(200).lean();
        return res.json({ attendance: records });
    } catch (error) {
        console.error("Could not load attendance:", error);
        return res.status(500).json({ message: "Unable to load attendance." });
    }
});

export default router;
