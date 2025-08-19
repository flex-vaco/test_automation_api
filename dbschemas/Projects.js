import mongoose from "mongoose";
import Items from "./Items.js";

const projectSchema = new mongoose.Schema(
  {
    name: {type: String, required: true},
    description: {type: String}
  },
  {timestamps: true}
);
projectSchema.pre("remove", async function(next) {
  await Items.deleteMany({projectId: this._id});
  next();
});
export default mongoose.model('Projects', projectSchema);