import express from "express";
import superadmin from "../../model/superadminSchema.js";
import bcrypt from "bcrypt";
import { superCreate, superLogin } from "../../controller/superadminController.js";

const router = express.Router();

router.get("/login", (req, res) => {
    res.send("Please login")
})

router.post("/create", superCreate);
router.post("/login", superLogin);

export default router;