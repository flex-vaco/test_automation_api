// routes/testRoutes.js
import express from "express";
import Test from "../dbschemas/Tests.js";
import TestRun from "../dbschemas/TestRun.js";

const router = express.Router();

// Create test
router.post("/", async (req, res) => {
  try {
    const test = await Test.create(req.body);
    res.json(test);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all tests for an item
router.get("/item/:itemId", async (req, res) => {
  const tests = await Test.find({ itemId: req.params.itemId });
  res.json(tests);
});

// Update test
router.put("/:id", async (req, res) => {
  const test = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(test);
});

// Delete test (cascade runs)
router.delete("/:id", async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) return res.status(404).json({ error: "Test not found" });

    await TestRun.deleteMany({ testId: test._id });
    await test.deleteOne();

    res.json({ message: "Test and runs deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
