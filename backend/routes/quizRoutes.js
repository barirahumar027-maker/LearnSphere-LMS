
const express = require("express");
const router = express.Router();

const {
    createQuiz,
    getQuizzesByCourse,
    getQuizById,
    getQuizForAttempt,
    getMyQuizResults,
    updateQuiz,
    deleteQuiz,
    toggleQuizPublish,
    submitQuiz
} = require("../controllers/quizController");

const protect = require("../middleware/authMiddleware");

// Create Quiz
router.post("/", protect, createQuiz);

// Get Quizzes by Course
router.get("/course/:courseId", protect, getQuizzesByCourse);

// Get Student Quiz Results History
router.get("/my-results", protect, getMyQuizResults);

// Get Quiz for Student Attempt
router.get("/:id/attempt", protect, getQuizForAttempt);

// Get Single Quiz
router.get("/:id", protect, getQuizById);

// Update Quiz
router.put("/:id", protect, updateQuiz);

// Delete Quiz
router.delete("/:id", protect, deleteQuiz);

// Publish / Unpublish Quiz
router.patch("/:id/publish", protect, toggleQuizPublish);

// Submit Quiz
router.post("/:id/submit", protect, submitQuiz);

module.exports = router;
