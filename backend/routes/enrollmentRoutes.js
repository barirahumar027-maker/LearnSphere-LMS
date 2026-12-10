
const express = require("express");
const router = express.Router();

const {
    enrollCourse,
    getMyCourses,
    getCourseStudents,
    updateProgress
} = require("../controllers/enrollmentController");

const protect = require("../middleware/authMiddleware");

// Enroll student in a course
router.post("/", protect, enrollCourse);

// Get student's enrolled courses
router.get("/my-courses", protect, getMyCourses);

// Get students enrolled in instructor's course
router.get("/course/:courseId/students", protect, getCourseStudents);

// Update course progress
router.put("/:enrollmentId/progress", protect, updateProgress);

module.exports = router;
