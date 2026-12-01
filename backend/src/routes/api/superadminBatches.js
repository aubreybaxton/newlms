import express from "express";
import { requireSuperadmin, getBatches, createBatch, updateBatch, deleteBatch } from "../../controller/batchController.js";

const router = express.Router();

router.use(requireSuperadmin);
router.get("/", getBatches);
router.post("/", createBatch);
router.patch("/:id", updateBatch);
router.delete("/:id", deleteBatch);

export default router;
