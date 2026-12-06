import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/roleMiddleware.js";
import { getAreas, getAreaById, createArea, updateArea, deleteArea } from "../controllers/areaController.js";

const router = express.Router();

router.get("/", getAreas);
router.get("/:id", getAreaById);
router.post("/", protect, restrictTo("admin"), createArea);
router.put("/:id", protect, restrictTo("admin"), updateArea);
router.delete("/:id", protect, restrictTo("admin"), deleteArea);

export default router;
