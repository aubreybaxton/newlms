import express from "express";
import {
    requireTeacher,
    getTeacherBatches,
    startBatchClass,
    endBatchClass,
    updateBatchAttendance
} from "../../controller/teacherController.js";

const router = express.Router();

router.use(requireTeacher);
router.get("/batches", getTeacherBatches);
router.post("/batches/:id/start", startBatchClass);
router.post("/batches/:id/end", endBatchClass);
router.post("/batches/:id/attendance", updateBatchAttendance);

export default router;
