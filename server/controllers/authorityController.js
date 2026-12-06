import Report from "../models/Report.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";
import { awardPoints, checkAndAwardBadges, POINTS } from "../services/pointsService.js";
import { notifyUser } from "../services/notificationService.js";

// The status pipeline an authority moves a report through. Verification
// (Reported -> Verified) happens in the moderation phase; from here on,
// authorities can only move a report forward one step at a time — never
// skip stages, never move backward — so the audit trail stays honest.
const NEXT_STATUS = {
  Verified: "Authority Notified",
  "Authority Notified": "Work Started",
  "Work Started": "Resolved",
};

/**
 * GET /api/reports/authority/queue
 * Private — authority/admin only
 * Everything currently in the authority's part of the pipeline, grouped
 * by stage so the dashboard can show tabs/columns.
 */
export const getAuthorityQueue = asyncHandler(async (req, res) => {
  const stages = ["Verified", "Authority Notified", "Work Started", "Resolved"];
  const reports = await Report.find({ status: { $in: stages } })
    .populate("userId", "name area")
    .sort({ severity: -1, createdAt: 1 });

  const grouped = Object.fromEntries(stages.map((s) => [s, []]));
  for (const r of reports) {
    grouped[r.status]?.push(r);
  }

  res.json({ grouped });
});

/**
 * GET /api/reports/authority/stats
 * Private — authority/admin only
 * Resolution Rate = Resolved Verified Reports / Total Verified Reports x 100
 * "Verified reports" here means anything that made it past moderation
 * (Verified, Authority Notified, Work Started, Resolved) — Resolved is the
 * subset that actually finished the pipeline.
 */
export const getResolutionStats = asyncHandler(async (req, res) => {
  const verifiedStages = ["Verified", "Authority Notified", "Work Started", "Resolved"];

  const [totalVerified, resolved] = await Promise.all([
    Report.countDocuments({ status: { $in: verifiedStages } }),
    Report.countDocuments({ status: "Resolved" }),
  ]);

  const resolutionRate = totalVerified === 0 ? 0 : Math.round((resolved / totalVerified) * 1000) / 10;

  res.json({ totalVerified, resolved, resolutionRate });
});

/**
 * PUT /api/reports/:id/advance-status
 * Private — authority/admin only
 * multipart/form-data — `resolutionPhoto` optional, only meaningful when
 * this advance moves the report into "Resolved".
 * Body: { note } — stored as resolutionNote when resolving, or appended
 * to moderationNote-style history otherwise via resolutionNote too (kept
 * simple: one running note field reused at each stage).
 */
export const advanceStatus = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  const next = NEXT_STATUS[report.status];
  if (!next) {
    res.status(400);
    throw new Error(
      report.status === "Resolved"
        ? "This report is already resolved."
        : `A report with status "${report.status}" cannot be advanced by an authority.`
    );
  }

  report.status = next;

  if (req.body.note) {
    report.resolutionNote = req.body.note;
  }

  if (next === "Resolved") {
    report.resolvedAt = new Date();
    if (req.file) {
      report.resolutionPhoto = `/uploads/${req.file.filename}`;
    }
  }

  await report.save();

  const NOTIFY_MESSAGES = {
    "Authority Notified": `Your report "${report.title}" has been sent to the responsible authority.`,
    "Work Started": `Work has started on your report "${report.title}".`,
    Resolved: `Your report "${report.title}" has been marked resolved.`,
  };
  const NOTIFY_TYPES = {
    "Authority Notified": "authority_notified",
    "Work Started": "work_started",
    Resolved: "report_resolved",
  };
  await notifyUser(report.userId, NOTIFY_TYPES[next], NOTIFY_MESSAGES[next], report._id);

  res.json({ report });
});

/**
 * POST /api/reports/:id/confirm-resolution
 * Private — any logged-in user (not just the original reporter) can
 * confirm a "Resolved" report actually looks fixed in real life. One
 * confirmation per user per report, tracked via the confirmedBy array.
 */
export const confirmResolution = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  if (report.status !== "Resolved") {
    res.status(400);
    throw new Error("Only resolved reports can be confirmed.");
  }

  const alreadyConfirmed = report.confirmedBy.some((id) => id.toString() === req.user._id.toString());
  if (alreadyConfirmed) {
    res.status(400);
    throw new Error("You've already confirmed this report as resolved.");
  }

  report.confirmedBy.push(req.user._id);
  await report.save();

  await awardPoints(req.user._id, POINTS.RESOLUTION_CONFIRMED);
  await checkAndAwardBadges(req.user._id);

  res.json({ report, confirmations: report.confirmedBy.length });
});
