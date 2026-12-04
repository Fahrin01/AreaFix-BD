import express from "express";
import { overview, problems, areas, trends, resolution, compare } from "../controllers/analyticsController.js";

const router = express.Router();

// All analytics endpoints are public read-only community data —
// no auth required, matching the platform's "everyone can see area
// health data" philosophy from the project brief.
router.get("/overview", overview);
router.get("/problems", problems);
router.get("/areas", areas);
router.get("/trends", trends);
router.get("/resolution", resolution);
router.get("/compare", compare);

export default router;
