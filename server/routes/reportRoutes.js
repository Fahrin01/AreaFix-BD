import express from "express";
import { protect, optionalAuth } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  createReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
} from "../controllers/reportController.js";
import {
  getModerationQueue,
  getDuplicateCandidates,
  verifyReport,
  rejectReport,
  mergeReport,
} from "../controllers/moderationController.js";

const router = express.Router();

// IMPORTANT: specific/static paths must be registered before the
// generic "/:id" route, or Express would try to treat these words
// ("moderation", "authority") as a report id.
router.get("/moderation/queue", protect, restrictTo("moderator", "admin"), getModerationQueue);

router.get("/", optionalAuth, getReports);
router.get("/:id/duplicates", protect, restrictTo("moderator", "admin"), getDuplicateCandidates);
router.get("/:id", getReportById);

router.post("/", protect, upload.single("image"), createReport);
router.put("/:id", protect, upload.single("image"), updateReport);
router.delete("/:id", protect, deleteReport);

router.put("/:id/verify", protect, restrictTo("moderator", "admin"), verifyReport);
router.put("/:id/reject", protect, restrictTo("moderator", "admin"), rejectReport);
router.put("/:id/merge", protect, restrictTo("moderator", "admin"), mergeReport);

export default router;
