
const express = require("express");
const router = express.Router();

const {
    createLesson,
    getCourseLessons,
    updateLesson,
    deleteLesson
} = require("../controllers/lessonController");

const protect = require("../middleware/authMiddleware");

// Create a lesson
router.post("/", protect, createLesson);

// Get all lessons of a course
router.get("/course/:courseId", protect, getCourseLessons);

// Update a lesson
router.put("/:id", protect, updateLesson);

// Delete a lesson
router.delete("/:id", protect, deleteLesson);

module.exports = router;
