import express from "express";
import Project from "../models/Project.js";
import Item from "../models/Item.js";
import Test from "../models/Test.js";
import TestRun from "../models/TestRun.js";

const router = express.Router();

// Create project
router.post("/", async (req, res) => {
  try {
    const project = await Project.create(req.body);
    res.json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all projects
router.get("/", async (req, res) => {
  const projects = await Project.find();
  res.json(projects);
});

// Get single project
router.get("/:id", async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json(project);
});

// Update project
router.put("/:id", async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(project);
});

// Delete project (cascade)
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });

    // delete children
    const items = await Item.find({ projectId: project._id });
    for (const item of items) {
      const tests = await Test.find({ itemId: item._id });
      for (const test of tests) {
        await TestRun.deleteMany({ testId: test._id });
      }
      await Test.deleteMany({ itemId: item._id });
    }
    await Item.deleteMany({ projectId: project._id });

    await project.deleteOne();
    res.json({ message: "Project and related data deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
