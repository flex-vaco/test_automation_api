import mongoose from "mongoose";

const stepSchema = new mongoose.Schema({
  name: String,
  status: { type: String, enum: ["passed", "failed"] },
  screenshot: String,
});

const testRunSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "Test", required: true },
    status: { type: String, enum: ["passed", "failed", "error"], required: true },
    results: {
      steps: [stepSchema],
    },
    rawReport: { type: Object }, // full playwright JSON if you want
    durationMs: Number,
    executedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

testRunSchema.index(testId);
export default mongoose.model("TestRun", testRunSchema);