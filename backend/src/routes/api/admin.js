import express from "express";
import {
    requireAdmin,
    getCourses,
    getTeachers,
    createCourse,
    updateCourse,
    deleteCourse,
    getSummary,
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    getStudents,
    createStudent,
    updateStudent,
    deleteStudent,
    getAttendance
} from "../../controller/adminController.js";

const router = express.Router();

router.use(requireAdmin);

// Courses & Teachers
router.get("/courses", getCourses);
router.get("/teachers", getTeachers);
router.post("/courses", createCourse);
router.patch("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

// Summary
router.get("/summary", getSummary);

// Users
router.get("/users", getUsers);
router.post("/users", createUser);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Students
router.get("/students", getStudents);
router.post("/students", createStudent);
router.patch("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);

// Attendance
router.get("/attendance", getAttendance);

export default router;
