import Category from "../models/Category.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// GET /api/categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 });
  res.json({ categories });
});
