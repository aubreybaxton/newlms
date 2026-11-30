import express from "express";
import { requireSuperadmin, getBatches, createBatch } from "../../controller/batchController.js";

const router = express.Router();

router.use(requireSuperadmin);
router.get("/", getBatches);
router.post("/", createBatch);

export default router;
