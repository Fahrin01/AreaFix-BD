import Area from "../models/Area.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// GET /api/areas
export const getAreas = asyncHandler(async (req, res) => {
  const areas = await Area.find({}).sort({ name: 1 });
  res.json({ areas });
});
