import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { USER_ROLES } from "../model/userSchema.js";
import student from "../model/studentSchema.js";
import teacherUser from "../model/teacherSchema.js";
import adminUser from "../model/adminSchema.js";
import superadminUser from "../model/superadminSchema.js";
import attendance from "../model/attendaceSchema.js";
import Course from "../model/courseSchema.js";
import User from "../model/userSchema.js";

const userModels = {
    student,
    teacher: teacherUser,
    admin: adminUser,
    superadmin: superadminUser
};

function normalizeCourses(value) {
    const values = Array.isArray(value) ? value : [value];
    return [...new Set(values
        .filter((course) => typeof course === "string")
        .map((course) => course.trim())
        .filter(Boolean))];
}

function canManageUser(req, target) {
    if (!target || target.role === "superadmin" || String(req.session.user?.id) === String(target._id)) {
        return false;
    }

    return target.role !== "admin" || req.session.role === "superadmin";
}

function normalizeModules(value) {
    if (!Array.isArray(value)) return [];
    return [...new Set(value
        .filter((module) => typeof module === "string")
        .map((module) => module.trim())
        .filter(Boolean))];
}

function getCourseStatus(startDate) {
    return new Date(startDate) > new Date() ? "upcoming" : "active";
}

function serializeCourse(course) {
    const data = course.toObject();
    return { ...data, status: getCourseStatus(data.startDate) };
}

function parseCourseInput(body = {}) {
    body = body ?? {};
    const courseName = typeof body.courseName === "string" ? body.courseName.trim() : "";
    const duration = typeof body.duration === "string" ? body.duration.trim() : "";
    const modules = normalizeModules(body.modules);
    const startDateValue = typeof body.startDate === "string" ? body.startDate : "";
    const teacherId = typeof body.teacherId === "string" ? body.teacherId.trim() : "";
    const image = typeof body.image === "string" ? body.image.trim() : "";
    const startDate = new Date(`${startDateValue}T00:00:00.000Z`);

    if (!courseName || courseName.length > 120 || !duration || duration.length > 80) {
        return { error: "Enter a course name and duration." };
    }
    if (modules.length === 0 || modules.length > 40 || modules.some((module) => module.length > 100)) {
        return { error: "Add between 1 and 40 modules, each no longer than 100 characters." };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDateValue)
        || Number.isNaN(startDate.getTime())
        || startDate.toISOString().slice(0, 10) !== startDateValue) {
        return { error: "Enter a valid course start date." };
    }
    if (teacherId && !mongoose.isValidObjectId(teacherId)) {
        return { error: "Select a valid teacher." };
    }

    try {
        const imageUrl = new URL(image);
        if (!["http:", "https:"].includes(imageUrl.protocol) || image.length > 2048) {
            return { error: "Enter a valid image URL." };
        }
    } catch {
        return { error: "Enter a valid image URL." };
    }

    return {
        data: {
            courseName,
            duration,
            modules,
            startDate,
            teacher: teacherId || null,
            image
        }
    };
}

// Admin API Middleware
export function requireAdmin(req, res, next) {
    if (req.session.role !== "admin" && req.session.role !== "superadmin") {
        return res.status(401).json({ message: "Sign in with an administrator account to continue." });
    }

    return next();
}

// Admin API Handlers
export async function getCourses(_req, res) {
    try {
        const courses = await Course.find().populate("teacher", "name email").sort({ startDate: 1 });
        return res.json({ courses: courses.map(serializeCourse) });
    } catch (error) {
        console.error("Could not load courses:", error);
        return res.status(500).json({ message: "Unable to load courses." });
    }
}

export async function getTeachers(_req, res) {
    try {
        const teachers = await User.find({ role: "teacher" }).select("name email").sort({ name: 1 }).lean();
        return res.json({ teachers });
    } catch (error) {
        console.error("Could not load teachers:", error);
        return res.status(500).json({ message: "Unable to load teachers." });
    }
}

export async function createCourse(req, res) {
    const { data, error: validationError } = parseCourseInput(req.body);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    try {
        if (data.teacher && !await User.exists({ _id: data.teacher, role: "teacher" })) {
            return res.status(400).json({ message: "The selected teacher could not be found." });
        }

        const createdCourse = await Course.create(data);
        await createdCourse.populate("teacher", "name email");
        return res.status(201).json({ course: serializeCourse(createdCourse) });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A course with that name already exists." });
        }
        console.error("Could not create course:", error);
        return res.status(500).json({ message: "Unable to create course." });
    }
}

export async function updateCourse(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid course ID." });
    }

    const { data, error: validationError } = parseCourseInput(req.body);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    try {
        if (data.teacher && !await User.exists({ _id: data.teacher, role: "teacher" })) {
            return res.status(400).json({ message: "The selected teacher could not be found." });
        }

        const updatedCourse = await Course.findByIdAndUpdate(req.params.id, data, {
            new: true,
            runValidators: true
        }).populate("teacher", "name email");
        if (!updatedCourse) {
            return res.status(404).json({ message: "Course not found." });
        }
        return res.json({ course: serializeCourse(updatedCourse) });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A course with that name already exists." });
        }
        console.error("Could not update course:", error);
        return res.status(500).json({ message: "Unable to update course." });
    }
}

export async function deleteCourse(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid course ID." });
    }

    try {
        const deletedCourse = await Course.findByIdAndDelete(req.params.id);
        if (!deletedCourse) {
            return res.status(404).json({ message: "Course not found." });
        }
        return res.status(204).end();
    } catch (error) {
        console.error("Could not delete course:", error);
        return res.status(500).json({ message: "Unable to delete course." });
    }
}

export async function getSummary(_req, res) {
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
}

export async function getUsers(_req, res) {
    try {
        const users = await User.find().select("-password -id").sort({ name: 1 }).lean();
        return res.json({ users });
    } catch (error) {
        console.error("Could not load users:", error);
        return res.status(500).json({ message: "Unable to load users." });
    }
}

export async function createUser(req, res) {
    const role = req.body.role;
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    const superadminId = typeof req.body.id === "string" ? req.body.id.trim() : "";
    const minimumPasswordLength = role === "superadmin" ? 12 : 8;

    if (!USER_ROLES.includes(role)) {
        return res.status(400).json({ message: "Select a valid user role." });
    }
    if ((role === "admin" || role === "superadmin") && req.session.role !== "superadmin") {
        return res.status(403).json({ message: "Only a super administrator can create administrator accounts." });
    }
    if (!name || (role !== "superadmin" && !email) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        return res.status(400).json({ message: "Enter a valid name and email address." });
    }
    if (typeof password !== "string" || password.length < minimumPasswordLength) {
        return res.status(400).json({
            message: `Password must be at least ${minimumPasswordLength} characters${role === "superadmin" ? " for a super administrator" : ""}.`
        });
    }
    if (role === "superadmin" && !superadminId) {
        return res.status(400).json({ message: "Enter a super administrator sign-in ID." });
    }
    if (req.body.contact !== undefined && req.body.contact !== null && req.body.contact !== ""
        && !Number.isFinite(Number(req.body.contact))) {
        return res.status(400).json({ message: "Enter a valid contact number." });
    }
    if (role === "student" && normalizeCourses(req.body.courses).length === 0) {
        return res.status(400).json({ message: "Assign at least one course to the student." });
    }

    const userData = {
        name
    };
    if (email) userData.email = email;
    if (req.body.contact !== undefined && req.body.contact !== null && req.body.contact !== "") {
        userData.contact = Number(req.body.contact);
    }
    if (role === "student") {
        userData.gender = typeof req.body.gender === "string" ? req.body.gender : undefined;
        userData.cours = normalizeCourses(req.body.courses);
        userData.batch = typeof req.body.batch === "string" ? req.body.batch.trim() : undefined;
    }
    if (role === "superadmin") userData.id = superadminId;

    try {
        userData.password = await bcrypt.hash(password, role === "superadmin" ? 12 : 10);
        const createdUser = await userModels[role].create(userData);
        const result = createdUser.toObject();
        delete result.password;
        return res.status(201).json({ user: result });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A user with that email or sign-in ID already exists." });
        }
        console.error("Could not create user:", error);
        return res.status(500).json({ message: "Unable to create user." });
    }
}

export async function updateUser(req, res) {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid user ID." });
    }
    if (req.body.role !== undefined || req.body.password !== undefined || req.body.id !== undefined) {
        return res.status(400).json({ message: "Role, password, and sign-in ID cannot be changed here." });
    }

    try {
        const target = await User.findById(id).select("role").lean();
        if (!target) {
            return res.status(404).json({ message: "User not found." });
        }
        if (!canManageUser(req, target)) {
            return res.status(403).json({ message: "You cannot edit this user account." });
        }

        const updates = {};
        const { name, email, contact, gender, courses, batch } = req.body;
        if (typeof name === "string") {
            if (!name.trim()) return res.status(400).json({ message: "Name cannot be empty." });
            updates.name = name.trim();
        }
        if (typeof email === "string") {
            const normalizedEmail = email.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                return res.status(400).json({ message: "Enter a valid email address." });
            }
            updates.email = normalizedEmail;
        }
        if (contact !== undefined) {
            if (contact !== null && contact !== "" && !Number.isFinite(Number(contact))) {
                return res.status(400).json({ message: "Enter a valid contact number." });
            }
            updates.contact = contact ? Number(contact) : undefined;
        }
        if (target.role === "student") {
            if (typeof gender === "string") updates.gender = gender;
            if (courses !== undefined) {
                if (!Array.isArray(courses) && typeof courses !== "string") {
                    return res.status(400).json({ message: "Courses must be a list of course names." });
                }
                updates.cours = normalizeCourses(courses);
            }
            if (typeof batch === "string") updates.batch = batch.trim();
        }
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "Provide at least one user field to update." });
        }

        const updatedUser = await userModels[target.role].findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        }).select("-password -id").lean();
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found." });
        }
        updatedUser.cours = target.role === "student" ? normalizeCourses(updatedUser.cours) : updatedUser.cours;
        return res.json({ user: updatedUser });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "A user with that email already exists." });
        }
        console.error("Could not update user:", error);
        return res.status(500).json({ message: "Unable to update user." });
    }
}

export async function deleteUser(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid user ID." });
    }

    try {
        const target = await User.findById(req.params.id).select("role").lean();
        if (!target) {
            return res.status(404).json({ message: "User not found." });
        }
        if (!canManageUser(req, target)) {
            return res.status(403).json({ message: "You cannot remove this user account." });
        }

        await userModels[target.role].findByIdAndDelete(req.params.id);
        return res.status(204).end();
    } catch (error) {
        console.error("Could not delete user:", error);
        return res.status(500).json({ message: "Unable to delete user." });
    }
}

export async function getStudents(_req, res) {
    try {
        const students = await User.find({ role: "student" }).select("-password").sort({ name: 1 }).lean();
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
}

export async function createStudent(req, res) {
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
}

export async function updateStudent(req, res) {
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
}

export async function deleteStudent(req, res) {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid student ID." });
    }

    try {
        const deletedStudent = await student.findByIdAndDelete(id);
        if (!deletedStudent) {
            return res.status(404).json({ message: "Student not found." });
        }
        return res.status(204).end();
    } catch (error) {
        console.error("Could not delete student:", error);
        return res.status(500).json({ message: "Unable to delete student." });
    }
}

export async function getAttendance(_req, res) {
    try {
        const records = await attendance.find().sort({ markedAt: -1 }).limit(200).lean();
        return res.json({ attendance: records });
    } catch (error) {
        console.error("Could not load attendance:", error);
        return res.status(500).json({ message: "Unable to load attendance." });
    }
}
