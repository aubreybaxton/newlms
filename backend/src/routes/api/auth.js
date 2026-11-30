import express from "express";
import { login, getSession, logout } from "../../controller/authController.js";

const router = express.Router();

router.post("/login", login);
router.get("/session", getSession);
router.post("/logout", logout);

export default router;
