
const express = require("express");
const router = express.Router();

const {
    createAssignment,
    getCourseAssignments,
    submitAssignment,
    getMySubmissions,
    updateAssignmentStatus,
    getAssignmentSubmissions,
    gradeAssignment
} = require("../controllers/assignmentController");

const protect = require("../middleware/authMiddleware");

// Create assignment
router.post("/", protect, createAssignment);

// Get assignments of a course
router.get("/course/:courseId", protect, getCourseAssignments);

// Get student's submissions
router.get("/my-submissions", protect, getMySubmissions);

// Submit assignment
router.post("/:assignmentId/submit", protect, submitAssignment);

router.put("/:assignmentId/status", protect, updateAssignmentStatus);


// Get assignment submissions
router.get("/:assignmentId/submissions", protect, getAssignmentSubmissions);

// Grade assignment
router.put("/submission/:submissionId/grade", protect, gradeAssignment);

module.exports = router;
