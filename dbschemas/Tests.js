import mongoose from "mongoose";
import TestRun from "./TestRun";

const tests = mongoose.Schema(
  {
    itemId: {type: mongoose.Schema.Types.ObjectId, ref: 'Items', required: true},
    name: {type: String},
    code: {type: String},
    createdBy: {type: String, default: 'AI'}
  }, 
  {timestamps: true}
);

tests.index(itemId);

tests.pre("remove", async function(next) {
  await TestRun.deleteMany({testId: this._id});
  next();
});

export default mongoose.model('Tests', tests);