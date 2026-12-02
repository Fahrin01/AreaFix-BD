import mongoose from "mongoose";

const areaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, default: "Dhaka" },
    population: { type: Number, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

areaSchema.index({ name: 1, city: 1 }, { unique: true });

export default mongoose.model("Area", areaSchema);
