
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    generateCourseDescription,
    generateStudyHelp
} = require("../services/aiService");


// Generate Course Description
router.post("/course-description", protect, async (req, res) => {
    try {
        const { courseTitle, category } = req.body;

        if (!courseTitle || !category) {
            return res.status(400).json({
                success: false,
                message: "Course title and category are required."
            });
        }

        const result = await generateCourseDescription(
            courseTitle,
            category
        );

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Student Study Assistance
router.post("/study-help", protect, async (req, res) => {
    try {
        const { topic, question } = req.body;

        if (!topic || !question) {
            return res.status(400).json({
                success: false,
                message: "Topic and question are required."
            });
        }

        const result = await generateStudyHelp(topic, question);

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


module.exports = router;
