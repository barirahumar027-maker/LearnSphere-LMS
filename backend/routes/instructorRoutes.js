
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    createCourse,
    getMyCourses,
    updateCourse,
    deleteCourse
} = require("../controllers/courseController");

const {
    createLesson,
    getCourseLessons,
    updateLesson,
    deleteLesson
} = require("../controllers/lessonController");

// Instructor authentication and role check
router.use(protect, authorizeRoles("instructor"));

// Course routes
router.get("/courses", getMyCourses);
router.post("/courses", createCourse);
router.put("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

// Lesson routes
router.post("/lessons", createLesson);
router.get("/courses/:courseId/lessons", getCourseLessons);
router.put("/lessons/:id", updateLesson);
router.delete("/lessons/:id", deleteLesson);

module.exports = router;
