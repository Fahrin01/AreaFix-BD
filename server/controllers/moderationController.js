import Report from "../models/Report.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";
import { isLikelySpam } from "../utils/helpers.js";
import { findPotentialDuplicates } from "../services/duplicateService.js";
import { awardPoints, checkAndAwardBadges, POINTS } from "../services/pointsService.js";
import { notifyUser } from "../services/notificationService.js";

/**
 * GET /api/reports/moderation/queue
 * Private — moderator/admin only
 * Lists reports still awaiting a moderation decision, oldest first, each
 * annotated with a spam-likelihood flag so moderators know what to look
 * at more carefully first.
 */
export const getModerationQueue = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const filter = { status: "Reported", verificationStatus: "Pending", duplicateOf: null };

  const total = await Report.countDocuments(filter);
  const reports = await Report.find(filter)
    .populate("userId", "name area")
    .sort({ createdAt: 1 }) // oldest-waiting first
    .skip((page - 1) * limit)
    .limit(limit);

  const annotated = reports.map((r) => ({
    ...r.toObject(),
    spamCheck: isLikelySpam(r),
  }));

  res.json({ reports: annotated, total, page, totalPages: Math.ceil(total / limit) });
});

/**
 * GET /api/reports/:id/duplicates
 * Private — moderator/admin only
 */
export const getDuplicateCandidates = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  const candidates = await findPotentialDuplicates(report);
  res.json({ candidates });
});

/**
 * PUT /api/reports/:id/verify
 * Private — moderator/admin only
 */
export const verifyReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  report.status = "Verified";
  report.verificationStatus = "Verified";
  report.moderatedBy = req.user._id;
  report.moderationNote = req.body.note || "";
  await report.save();

  await awardPoints(report.userId, POINTS.REPORT_VERIFIED);
  await checkAndAwardBadges(report.userId);
  await notifyUser(
    report.userId,
    "report_verified",
    `Your report "${report.title}" was verified and is now visible to authorities.`,
    report._id
  );

  res.json({ report });
});

/**
 * PUT /api/reports/:id/reject
 * Private — moderator/admin only
 * Body: { reason } — required, so there's always a visible explanation.
 */
export const rejectReport = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) {
    res.status(400);
    throw new Error("A reason is required when rejecting a report.");
  }

  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  report.status = "Rejected";
  report.verificationStatus = "Rejected";
  report.moderatedBy = req.user._id;
  report.moderationNote = reason;
  await report.save();

  await notifyUser(
    report.userId,
    "report_rejected",
    `Your report "${report.title}" was rejected: ${reason}`,
    report._id
  );

  res.json({ report });
});

/**
 * PUT /api/reports/:id/merge
 * Private — moderator/admin only
 * Body: { duplicateOfId } — the report this one is a duplicate of.
 * Marks this report as a duplicate instead of deleting it (keeps the
 * audit trail), and bumps the target report's sameProblemCount so
 * community strength on the real problem is still reflected.
 */
export const mergeReport = asyncHandler(async (req, res) => {
  const { duplicateOfId } = req.body;
  if (!duplicateOfId) {
    res.status(400);
    throw new Error("duplicateOfId is required.");
  }

  const [report, target] = await Promise.all([
    Report.findById(req.params.id),
    Report.findById(duplicateOfId),
  ]);

  if (!report || !target) {
    res.status(404);
    throw new Error("Report or target report not found.");
  }
  if (report._id.equals(target._id)) {
    res.status(400);
    throw new Error("A report cannot be merged into itself.");
  }

  report.duplicateOf = target._id;
  report.status = "Rejected";
  report.verificationStatus = "Rejected";
  report.moderatedBy = req.user._id;
  report.moderationNote = `Merged as a duplicate of report ${target._id}.`;
  await report.save();

  target.sameProblemCount += 1;
  await target.save();

  await awardPoints(target.userId, POINTS.DUPLICATE_IDENTIFIED);
  await checkAndAwardBadges(target.userId);
  await notifyUser(
    report.userId,
    "duplicate_detected",
    `Your report "${report.title}" was identified as a duplicate of an existing report.`,
    report._id
  );

  res.json({ report, target });
});
