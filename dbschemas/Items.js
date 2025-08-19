import mongoose from "mongoose";
import Tests from "./Tests";

const items = mongoose.Schema(
  {
    projectId: {type: mongoose.Schema.Types.ObjectId, ref: 'Project', requred: true},
    name: {type: String, required: true},
    type: {type: String, enum: ['url', 'scenario'], required: true},
    testData: {type: String},
    snapshot: {
      elements: { type: Array },   // last scanned elements
      hash: { type: String },      // hash of normalized elements
      scannedAt: { type: Date, default: Date.now }
    }
  },
  { timestamps: true }
);

items.index(projectId);

items.pre("remove", async function(next) {
  await Tests.deleteMany({itemId:this_id});
  next();
});

export default mongoose.model('Items', items);