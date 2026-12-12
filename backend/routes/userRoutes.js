
const express = require("express");
const router = express.Router();

const {
    getInstructors,
    getStudents,
    updateUserStatus
} = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");

router.get("/instructors", protect, getInstructors);
router.get("/students", protect, getStudents);
router.put("/status/:id", protect, updateUserStatus);

module.exports = router;
