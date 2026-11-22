import express from "express";
import student from "../../model/studentSchema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { checkRole } from "../../controller/checkRole.js";
import { addStudent, deleteStudent, loginStudent, showAll, dashboard, updateStudent } from "../../controller/StudentController.js";
const router = express.Router();

router.get("/", (req, res) => {
    res.sendFile("register.html", {
        root: "src/public"
    });
});

router.get('/delete',  checkRole("admin", "superadmin"), (req, res) => {
    console.log("rendering the page")
    res.sendFile(path.join(root, "delete.html"));
});

router.get("/login", (req, res) => {
    res.send("Hi this is student Login")
});

router.get('/update', (req, res) => {
    console.log("rendering the page")
    res.sendFile(path.join(root, "update.html"));
});

router.post("/create", checkRole("admin", "superadmin"),addStudent);

router.post("/dashboard", dashboard)


router.post("/delete", checkRole("admin", "superadmin"), deleteStudent)

router.post("/login", loginStudent)
router.post("/read", checkRole("admin", "superadmin"), showAll)
router.post("/read", checkRole("admin", "superadmin"), updateStudent)

export default router;