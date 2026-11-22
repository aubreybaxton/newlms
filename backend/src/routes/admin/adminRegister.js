import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import admin from "../../model/adminSchema.js";
import superadmin from "../../model/superadminSchema.js";
import { checkRole } from "../../controller/checkRole.js";
import { adminCreat, adminDashbord, adminLogin, adminUpdate } from "../../controller/adminController.js";

const router = express.Router();

router.get("/", (req, res) => {
    res.sendFile("register.html", {
        root: "src/public" 
    });
});

router.get('/update', (req, res) => {
    console.log("rendering the page")
    res.send("update admin")
});


router.get("/login", (req, res) => {
    res.send("This is admin login")
});

router.post("/create",  checkRole("superadmin"),adminCreat);
router.post('/update', checkRole( "superadmin"), adminUpdate);
router.post('/update', adminLogin);
router.post('/update', adminDashbord);
export default router;