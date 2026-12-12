
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
    getStudentDashboard,
    getStudentProfile,
    getMyCourses
} = require("../controllers/studentController");

// All routes require student authentication
router.use(protect, authorizeRoles("student"));

router.get("/dashboard", getStudentDashboard);
router.get("/profile", getStudentProfile);
router.get("/my-courses", getMyCourses);

module.exports = router;
