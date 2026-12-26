
import express from "express";
import Note from "../models/Note.js";

const router = express.Router();

// GET ALL NOTES
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find().sort({ updatedAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    console.error("Fetch notes error:", error.message);
    res.status(500).json({ message: "Could not fetch notes" });
  }
});

// GET ONE NOTE
router.get("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json(note);
  } catch (error) {
    res.status(400).json({ message: "Invalid note ID" });
  }
});

// CREATE NOTE
router.post("/", async (req, res) => {
  try {
    const { title, content, author } = req.body;

    if (!title?.trim() || !author?.trim()) {
      return res.status(400).json({
        message: "Title and author are required",
      });
    }

    const note = await Note.create({
      title: title.trim(),
      content: content || "",
      author: author.trim(),
    });

    res.status(201).json({
      message: "Note created successfully",
      note,
    });
  } catch (error) {
    console.error("Create note error:", error.message);
    res.status(500).json({ message: "Could not create note" });
  }
});

// UPDATE NOTE
router.put("/:id", async (req, res) => {
  try {
    const { title, content, author } = req.body;

    if (!title?.trim() || !author?.trim()) {
      return res.status(400).json({
        message: "Title and author are required",
      });
    }

    const note = await Note.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        content: content || "",
        author: author.trim(),
      },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({
      message: "Note updated successfully",
      note,
    });
  } catch (error) {
    res.status(400).json({ message: "Could not update note" });
  }
});

// DELETE NOTE
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({ message: "Note deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Could not delete note" });
  }
});

export default router;
