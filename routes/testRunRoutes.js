// routes/testRunRoutes.js
import express from "express";
import TestRun from "../dbschemas/TestRun.js";

const router = express.Router();

// Create test run
router.post("/", async (req, res) => {
  try {
    const run = await TestRun.create(req.body);
    res.json(run);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get runs by testId
router.get("/test/:testId", async (req, res) => {
  const runs = await TestRun.find({ testId: req.params.testId }).sort({ executedAt: -1 });
  res.json(runs);
});

// Delete run
router.delete("/:id", async (req, res) => {
  try {
    const run = await TestRun.findById(req.params.id);
    if (!run) return res.status(404).json({ error: "Run not found" });

    await run.deleteOne();
    res.json({ message: "Run deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
