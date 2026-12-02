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
 * Public — newest reports first
 */
export const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({}).populate("userId", "name area").sort({ createdAt: -1 });
  res.json({ reports, total: reports.length });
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
