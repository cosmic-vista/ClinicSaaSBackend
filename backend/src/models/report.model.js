import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: {
      type: String,
      default: "medical-report.pdf",
    },
    fileUrl: {
      type: String,
      required: true,
    },
    extractedText: {
      type: String,
    },
    aiSummary: {
      type: Object,
    },
    aiStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

reportSchema.index({ patient: 1 });

const Report = mongoose.model("Report", reportSchema);
export default Report;
