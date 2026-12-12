
const express = require("express");
const router = express.Router();

const {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    getMyCourses
} = require("../controllers/courseController");

const protect = require("../middleware/authMiddleware");

// PUBLIC ROUTES
router.get("/", getAllCourses);

// PROTECTED ROUTES
router.get("/my-courses", protect, getMyCourses);
router.get("/:id", getCourseById);
router.post("/", protect, createCourse);
router.put("/:id", protect, updateCourse);
router.delete("/:id", protect, deleteCourse);

module.exports = router;
