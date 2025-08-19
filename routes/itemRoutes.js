// routes/itemRoutes.js
import express from "express";
import Item from "../dbschemas/Items.js";
import Test from "../dbschemas/Tests.js";
import TestRun from "../dbschemas/TestRun.js";

const router = express.Router();

// Create item
router.post("/", async (req, res) => {
  try {
    const item = await Item.create(req.body);
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all items in a project
router.get("/project/:projectId", async (req, res) => {
  const items = await Item.find({ projectId: req.params.projectId });
  res.json(items);
});

// Update item
router.put("/:id", async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});

// Delete item (cascade)
router.delete("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found" });

    await Test.deleteMany({ itemId: item._id });
    await TestRun.deleteMany({ testId: { $in: (await Test.find({ itemId: item._id })).map(t => t._id) } });

    await item.deleteOne();
    res.json({ message: "Item and related tests deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
