const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// GET - Search tasks
 // GET - Search tasks
router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;

    const tasks = await Task.find({
      $or: [
        { title: { $regex: q || "", $options: "i" } },
        { description: { $regex: q || "", $options: "i" } }
      ]
    }).sort({ dateTime: 1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// GET - All tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ dateTime: 1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Create Task
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      dateTime,
      endTime,
      priority
    } = req.body;

    const task = await Task.create({
      title,
      description,
      dateTime,
      endTime,
      priority
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT - Update task
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE - Delete task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH - Update task status
router.patch("/:id/status", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;