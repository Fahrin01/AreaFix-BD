import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "report_verified",
        "report_rejected",
        "authority_notified",
        "work_started",
        "report_resolved",
        "new_comment",
        "new_upvote",
        "duplicate_detected",
      ],
      required: true,
    },
    relatedReport: { type: mongoose.Schema.Types.ObjectId, ref: "Report", default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
