import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import { createReport, getReports, getReportById } from "../controllers/reportController.js";

const router = express.Router();

router.get("/", getReports);
router.get("/:id", getReportById);

router.post("/", protect, upload.single("image"), createReport);

export default router;
