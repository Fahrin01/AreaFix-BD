import mongoose from "mongoose";

const REPORT_STATUSES = [
  "Reported",
  "Verified",
  "Authority Notified",
  "Work Started",
  "Resolved",
  "Rejected",
];

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], required: true },
    area: { type: String, required: true },
    location: { type: String, default: "" }, // human-readable address/landmark
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    image: { type: String, default: null }, // stored filename/path under /uploads

    status: { type: String, enum: REPORT_STATUSES, default: "Reported" },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
    },
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: "Report", default: null },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    moderationNote: { type: String, default: "" },

    upvotes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 }, // denormalized count; full text lives in Comment collection
    sameProblemCount: { type: Number, default: 0 },
    sameProblemBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    resolutionNote: { type: String, default: "" },
    resolutionPhoto: { type: String, default: null },
    resolvedAt: { type: Date, default: null },
    confirmedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // populated by the Phase 13 rule-based classifier, kept for transparency/audit
    aiSuggestion: {
      category: { type: String, default: null },
      severity: { type: String, default: null },
      confidence: { type: Number, default: null },
    },
  },
  { timestamps: true }
);

reportSchema.index({ area: 1, category: 1 });
reportSchema.index({ latitude: 1, longitude: 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ createdAt: -1 });

export const STATUSES = REPORT_STATUSES;
export default mongoose.model("Report", reportSchema);
