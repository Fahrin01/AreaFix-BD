import Report from "../models/Report.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";
import { classifyReport } from "../services/aiService.js";

const REQUIRED_FIELDS = ["title", "description", "category", "severity", "area", "latitude", "longitude"];
const VALID_SEVERITIES = ["Low", "Medium", "High", "Critical"];

/**
 * POST /api/reports
 * Private (any logged-in user)
 * multipart/form-data — `image` field optional
 */
export const createReport = asyncHandler(async (req, res) => {
  const { title, description, category, severity, area, location, latitude, longitude } = req.body;

  const missing = REQUIRED_FIELDS.filter((field) => {
    const value = req.body[field];
    return value === undefined || value === null || value === "";
  });

  if (missing.length > 0) {
    res.status(400);
    throw new Error(`Missing required field(s): ${missing.join(", ")}.`);
  }

  if (!VALID_SEVERITIES.includes(severity)) {
    res.status(400);
    throw new Error(`Severity must be one of: ${VALID_SEVERITIES.join(", ")}.`);
  }

  const lat = Number(latitude);
  const lng = Number(longitude);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    res.status(400);
    throw new Error("Latitude and longitude must be valid numbers.");
  }

  const classification = classifyReport(description);

  const report = await Report.create({
    userId: req.user._id,
    title,
    description,
    category,
    severity,
    area,
    location: location || "",
    latitude: lat,
    longitude: lng,
    image: req.file ? `/uploads/${req.file.filename}` : null,
    aiSuggestion: {
      category: classification.suggestedCategory,
      severity: classification.suggestedSeverity,
      confidence: classification.confidence,
    },
  });

  res.status(201).json({ report });
});

/**
 * POST /api/reports/suggest
 * Public — used by the report form to show a live "Smart Category
 * Suggestion" as the user types their description, before submitting.
 * Body: { description }
 */
export const suggestClassification = asyncHandler(async (req, res) => {
  const { description } = req.body;
  if (!description || !description.trim()) {
    res.status(400);
    throw new Error("Description is required to generate a suggestion.");
  }

  res.json(classifyReport(description));
});

/**
 * GET /api/reports
 * Public — supports search, filters, sorting, and pagination.
 *
 * Query params (all optional):
 *   search    — matches against title/description (case-insensitive)
 *   category, severity, area, status — exact match
 *   dateFrom, dateTo — ISO date strings, filters on createdAt
 *   sort      — "newest" (default) | "oldest" | "most_upvoted" | "most_severe"
 *   page      — 1-based page number (default 1)
 *   limit     — page size (default 12, max 50)
 *   mine      — "true" to scope to the logged-in user's own reports
 *               (requires the request to be authenticated; see reportRoutes.js)
 */
export const getReports = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    severity,
    area,
    status,
    dateFrom,
    dateTo,
    sort = "newest",
    page = 1,
    limit = 12,
    mine,
  } = req.query;

  const filter = {};

  if (mine === "true") {
    if (!req.user) {
      res.status(401);
      throw new Error("You must be logged in to view your own reports.");
    }
    filter.userId = req.user._id;
  }

  if (category) filter.category = category;
  if (severity) filter.severity = severity;
  if (area) filter.area = area;
  if (status) filter.status = status;

  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  if (search) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const SEVERITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    most_upvoted: { upvotes: -1, createdAt: -1 },
  };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(300, Math.max(1, parseInt(limit, 10) || 12));

  let query = Report.find(filter).populate("userId", "name area");

  if (sort === "most_severe") {
    // Severity isn't naturally sortable by Mongo (it's an enum string),
    // so pull the filtered set and sort in-memory by rank, then paginate.
    const all = await query.sort({ createdAt: -1 });
    const sorted = all.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);
    const total = sorted.length;
    const paged = sorted.slice((pageNum - 1) * pageSize, pageNum * pageSize);
    return res.json({ reports: paged, total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) });
  }

  const total = await Report.countDocuments(filter);
  const reports = await query
    .sort(sortMap[sort] || sortMap.newest)
    .skip((pageNum - 1) * pageSize)
    .limit(pageSize);

  res.json({ reports, total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) });
});

/**
 * GET /api/reports/:id
 * Public
 */
export const getReportById = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id).populate("userId", "name area");

  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  res.json({ report });
});

/**
 * PUT /api/reports/:id
 * Private — only the original reporter can edit, and only while the
 * report is still in "Reported" status (once a moderator has started
 * acting on it, editing the facts underneath them would be unfair).
 */
export const updateReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  if (report.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You can only edit your own reports.");
  }

  if (report.status !== "Reported") {
    res.status(400);
    throw new Error("This report is already being processed and can no longer be edited.");
  }

  const editableFields = ["title", "description", "category", "severity", "area", "location"];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined && req.body[field] !== "") {
      report[field] = req.body[field];
    }
  });

  if (req.body.latitude !== undefined && req.body.longitude !== undefined) {
    const lat = Number(req.body.latitude);
    const lng = Number(req.body.longitude);
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      report.latitude = lat;
      report.longitude = lng;
    }
  }

  if (req.file) {
    report.image = `/uploads/${req.file.filename}`;
  }

  await report.save();
  res.json({ report });
});

/**
 * DELETE /api/reports/:id
 * Private — the original reporter (only while still "Reported") or an admin
 * (any time) can delete a report.
 */
export const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    res.status(404);
    throw new Error("Report not found.");
  }

  const isOwner = report.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error("You can only delete your own reports.");
  }

  if (isOwner && !isAdmin && report.status !== "Reported") {
    res.status(400);
    throw new Error("This report is already being processed and can no longer be deleted.");
  }

  await report.deleteOne();
  res.json({ message: "Report deleted.", id: req.params.id });
});
