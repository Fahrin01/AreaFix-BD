import Report from "../models/Report.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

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
  });

  res.status(201).json({ report });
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
  const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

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
