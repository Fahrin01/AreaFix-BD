import { asyncHandler } from "../middleware/errorMiddleware.js";
import {
  getOverview,
  getCategoryDistribution,
  getAreaScores,
  getTrends,
  getResolutionBreakdown,
  compareAreas,
} from "../services/analyticsService.js";

// GET /api/analytics/overview
export const overview = asyncHandler(async (req, res) => {
  res.json(await getOverview());
});

// GET /api/analytics/problems
export const problems = asyncHandler(async (req, res) => {
  const distribution = await getCategoryDistribution();
  res.json({ distribution });
});

// GET /api/analytics/areas
export const areas = asyncHandler(async (req, res) => {
  const scores = await getAreaScores();
  res.json({ areas: scores });
});

// GET /api/analytics/trends?weeks=10
export const trends = asyncHandler(async (req, res) => {
  const weeks = Math.min(26, Math.max(4, parseInt(req.query.weeks, 10) || 10));
  res.json(await getTrends(weeks));
});

// GET /api/analytics/resolution
export const resolution = asyncHandler(async (req, res) => {
  res.json(await getResolutionBreakdown());
});

// GET /api/analytics/compare?areaA=Mirpur&areaB=Uttara
export const compare = asyncHandler(async (req, res) => {
  const { areaA, areaB } = req.query;
  if (!areaA || !areaB) {
    res.status(400);
    throw new Error("Both areaA and areaB query params are required.");
  }

  const result = await compareAreas(areaA, areaB);
  if (!result) {
    res.status(404);
    throw new Error("One or both areas could not be found.");
  }

  res.json(result);
});
