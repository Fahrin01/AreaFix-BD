import Area from "../models/Area.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// GET /api/areas
export const getAreas = asyncHandler(async (req, res) => {
  const areas = await Area.find({}).sort({ name: 1 });
  res.json({ areas });
});

// GET /api/areas/:id
export const getAreaById = asyncHandler(async (req, res) => {
  const area = await Area.findById(req.params.id);
  if (!area) {
    res.status(404);
    throw new Error("Area not found.");
  }
  res.json({ area });
});

// POST /api/areas — admin only
export const createArea = asyncHandler(async (req, res) => {
  const { name, city, population, latitude, longitude } = req.body;
  if (!name || !city || !population || latitude === undefined || longitude === undefined) {
    res.status(400);
    throw new Error("name, city, population, latitude, and longitude are all required.");
  }

  const area = await Area.create({
    name,
    city,
    population: Number(population),
    latitude: Number(latitude),
    longitude: Number(longitude),
  });

  res.status(201).json({ area });
});

// PUT /api/areas/:id — admin only
export const updateArea = asyncHandler(async (req, res) => {
  const area = await Area.findById(req.params.id);
  if (!area) {
    res.status(404);
    throw new Error("Area not found.");
  }

  const fields = ["name", "city"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined && req.body[f] !== "") area[f] = req.body[f];
  });
  ["population", "latitude", "longitude"].forEach((f) => {
    if (req.body[f] !== undefined && req.body[f] !== "") area[f] = Number(req.body[f]);
  });

  await area.save();
  res.json({ area });
});

// DELETE /api/areas/:id — admin only
export const deleteArea = asyncHandler(async (req, res) => {
  const area = await Area.findById(req.params.id);
  if (!area) {
    res.status(404);
    throw new Error("Area not found.");
  }
  await area.deleteOne();
  res.json({ message: "Area deleted.", id: req.params.id });
});
