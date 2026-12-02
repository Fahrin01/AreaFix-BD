import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import areaRoutes from "./routes/areaRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";

dotenv.config();

const app = express();

// --- Core middleware ---
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Health check (Phase 1) ---
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "AreaFix BD API", time: new Date().toISOString() });
});

// --- Feature routes are mounted here as each phase adds them ---
app.use("/api/auth", authRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/categories", categoryRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`AreaFix BD API running on http://localhost:${PORT}`);
  });
}

start();
