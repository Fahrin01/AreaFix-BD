import Report from "../models/Report.js";
import Comment from "../models/Comment.js";
import Vote from "../models/Vote.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";
import { awardPoints, checkAndAwardBadges, POINTS } from "../services/pointsService.js";
import { notifyUser } from "../services/notificationService.js";

/**
 * POST /api/reports/:id/upvote
 * Private — one upvote per user per report, enforced by the unique
 * (userId, reportId) index on the Vote model.
 */
export const upvoteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  try {
    await Vote.create({ userId: req.user._id, reportId: report._id });
  } catch (err) {
    if (err.code === 11000) {
      res.status(400);
      throw new Error("You've already upvoted this report.");
    }
    throw err;
  }

  report.upvotes += 1;
  await report.save();

  if (report.userId.toString() !== req.user._id.toString()) {
    await notifyUser(
      report.userId,
      "new_upvote",
      `${req.user.name} upvoted your report "${report.title}".`,
      report._id
    );
  }

  res.json({ report });
});

/**
 * GET /api/reports/:id/comments
 * Public
 */
export const getComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ reportId: req.params.id })
    .populate("userId", "name")
    .sort({ createdAt: -1 });

  res.json({ comments });
});

/**
 * POST /api/reports/:id/comments
 * Private
 * Body: { text }
 */
export const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    res.status(400);
    throw new Error("Comment text is required.");
  }

  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  const comment = await Comment.create({ userId: req.user._id, reportId: report._id, text: text.trim() });
  report.comments += 1;
  await report.save();

  await awardPoints(req.user._id, POINTS.COMMENT_POSTED);
  await checkAndAwardBadges(req.user._id);

  if (report.userId.toString() !== req.user._id.toString()) {
    await notifyUser(
      report.userId,
      "new_comment",
      `${req.user.name} commented on your report "${report.title}".`,
      report._id
    );
  }

  const populated = await comment.populate("userId", "name");
  res.status(201).json({ comment: populated });
});

/**
 * POST /api/reports/:id/same-problem
 * Private — lets a user say "I see this too" instead of filing a fresh
 * duplicate report. One confirmation per user per report.
 */
export const markSameProblem = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  const alreadyMarked = report.sameProblemBy.some((id) => id.toString() === req.user._id.toString());
  if (alreadyMarked) {
    res.status(400);
    throw new Error("You've already confirmed this is the same problem.");
  }

  report.sameProblemBy.push(req.user._id);
  report.sameProblemCount = report.sameProblemBy.length;
  await report.save();

  res.json({ report });
});
