import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "AlertTriangle" }, // lucide-react icon name
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("Category", categorySchema);
