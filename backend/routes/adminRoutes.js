
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getInstructors,
    getStudents,
    updateUserStatus
} = require("../controllers/userController");

// All admin routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// Get all instructors
router.get("/instructors", getInstructors);

// Get all students
router.get("/students", getStudents);

// Activate or deactivate student/instructor
router.patch("/users/:id/status", updateUserStatus);

module.exports = router;
