import Category from "../models/Category.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// GET /api/categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 });
  res.json({ categories });
});

// POST /api/categories — admin only
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon } = req.body;
  if (!name || !name.trim()) {
    res.status(400);
    throw new Error("Category name is required.");
  }

  const existing = await Category.findOne({ name: name.trim() });
  if (existing) {
    res.status(400);
    throw new Error("A category with this name already exists.");
  }

  const category = await Category.create({
    name: name.trim(),
    description: description || "",
    icon: icon || "AlertTriangle",
  });

  res.status(201).json({ category });
});

// PUT /api/categories/:id — admin only
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Category not found.");
  }

  ["name", "description", "icon"].forEach((f) => {
    if (req.body[f] !== undefined && req.body[f] !== "") category[f] = req.body[f];
  });

  await category.save();
  res.json({ category });
});

// DELETE /api/categories/:id — admin only
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Category not found.");
  }
  await category.deleteOne();
  res.json({ message: "Category deleted.", id: req.params.id });
});
