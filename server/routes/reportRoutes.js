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
  suggestClassification,
} from "../controllers/reportController.js";
import {
  getModerationQueue,
  getDuplicateCandidates,
  verifyReport,
  rejectReport,
  mergeReport,
} from "../controllers/moderationController.js";
import {
  getAuthorityQueue,
  getResolutionStats,
  advanceStatus,
  confirmResolution,
} from "../controllers/authorityController.js";
import {
  upvoteReport,
  getComments,
  addComment,
  markSameProblem,
} from "../controllers/communityController.js";

const router = express.Router();

// IMPORTANT: specific/static paths must be registered before the
// generic "/:id" route, or Express would try to treat these words
// ("moderation", "authority") as a report id.
router.get("/moderation/queue", protect, restrictTo("moderator", "admin"), getModerationQueue);
router.get("/authority/queue", protect, restrictTo("authority", "admin"), getAuthorityQueue);
router.get("/authority/stats", protect, restrictTo("authority", "admin"), getResolutionStats);
router.post("/suggest", suggestClassification);

router.get("/", optionalAuth, getReports);
router.get("/:id/duplicates", protect, restrictTo("moderator", "admin"), getDuplicateCandidates);
router.get("/:id/comments", getComments);
router.get("/:id", getReportById);

router.post("/", protect, upload.single("image"), createReport);
router.put("/:id", protect, upload.single("image"), updateReport);
router.delete("/:id", protect, deleteReport);

router.put("/:id/verify", protect, restrictTo("moderator", "admin"), verifyReport);
router.put("/:id/reject", protect, restrictTo("moderator", "admin"), rejectReport);
router.put("/:id/merge", protect, restrictTo("moderator", "admin"), mergeReport);

router.put(
  "/:id/advance-status",
  protect,
  restrictTo("authority", "admin"),
  upload.single("resolutionPhoto"),
  advanceStatus
);
router.post("/:id/confirm-resolution", protect, confirmResolution);

router.post("/:id/upvote", protect, upvoteReport);
router.post("/:id/comments", protect, addComment);
router.post("/:id/same-problem", protect, markSameProblem);

export default router;
