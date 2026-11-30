import express from "express";
import {
    requireStudent,
    getStudentCourses,
    getStudentAttendance,
    getOpenAttendanceSessions,
    scanAttendance
} from "../../controller/studentController.js";

const router = express.Router();

router.use(requireStudent);
router.get("/courses", getStudentCourses);
router.get("/attendance", getStudentAttendance);
router.get("/attendance/sessions", getOpenAttendanceSessions);
router.post("/attendance/scan", scanAttendance);

export default router;
