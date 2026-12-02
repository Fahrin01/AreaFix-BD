import mongoose from "mongoose";

const voteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: "Report", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// One vote per user per report — the unique compound index is what
// actually prevents duplicate voting at the database level.
voteSchema.index({ userId: 1, reportId: 1 }, { unique: true });

export default mongoose.model("Vote", voteSchema);
