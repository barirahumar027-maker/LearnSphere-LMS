
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getMe,
    updateProfile
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// REGISTER
router.post("/register", registerUser);

// LOGIN
router.post("/login", loginUser);

// GET LOGGED-IN USER
router.get("/me", protect, getMe);

// UPDATE USER PROFILE
router.put("/profile", protect, updateProfile);

module.exports = router;
