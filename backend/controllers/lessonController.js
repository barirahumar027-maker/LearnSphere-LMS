
const Lesson = require("../models/Lesson");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const User = require("../models/User");

// Create Lesson
const createLesson = async (req, res) => {
    try {
        const {
            courseId,
            title,
            description,
            content,
            videoUrl,
            duration,
            order
        } = req.body;

        if (!courseId || !title || order === undefined) {
            return res.status(400).json({
                success: false,
                message: "Course ID, title and order are required."
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const user = await User.findById(req.userId);

        if (
            !user ||
            (user.role !== "admin" &&
            (user.role !== "instructor" ||
            course.instructor.toString() !== req.userId.toString()))
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to create lessons."
            });
        }

        const lesson = await Lesson.create({
            course: courseId,
            title,
            description,
            content,
            videoUrl,
            duration,
            order
        });

        res.status(201).json({
            success: true,
            message: "Lesson created successfully!",
            lesson
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.code === 11000
                ? "This lesson order already exists in this course."
                : error.message
        });
    }
};

// Get Lessons of a Course
const getCourseLessons = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isInstructor =course.instructor.toString() === req.userId.toString();
        const isAdmin = user.role === "admin";
        
        if (user.role === "student") {
            const enrollment = await Enrollment.findOne({
                student: req.userId,
                course: courseId
            });

            if (!enrollment) {
                return res.status(403).json({
                    success: false,
                    message: "Please enroll in this course first."
                });
            }
        } else if (!isInstructor && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to view these lessons."
            });
        }

        const filter = { course: courseId };

        if (user.role === "student") {
            filter.isPublished = true;
        }

        const lessons = await Lesson.find(filter).sort({ order: 1 });

        res.status(200).json({
            success: true,
            totalLessons: lessons.length,
            lessons
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Lesson
const updateLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found."
            });
        }

        const course = await Course.findById(lesson.course);
        const user = await User.findById(req.userId);
        if (!course) {
        return res.status(404).json({
        success: false,
        message: "Course not found."
    });
}
        if (
            !user ||
            (user.role !== "admin" &&
                (user.role !== "instructor" ||
                 course.instructor.toString() !== req.userId.toString()))
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this lesson."
            });
        }

        const allowedFields = [
            "title",
            "description",
            "content",
            "videoUrl",
            "duration",
            "order",
            "isPublished"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                lesson[field] = req.body[field];
            }
        });

        await lesson.save();

        res.status(200).json({
            success: true,
            message: "Lesson updated successfully!",
            lesson
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.code === 11000
                ? "This lesson order already exists in this course."
                : error.message
        });
    }
};

// Delete Lesson
const deleteLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found."
            });
        }

        const course = await Course.findById(lesson.course);
        const user = await User.findById(req.userId);

        if (
            !course ||
            !user ||
            (user.role !== "admin" &&
            (user.role !== "instructor" ||
           course.instructor.toString() !== req.userId.toString()))
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to delete this lesson."
            });
        }

        await lesson.deleteOne();

        res.status(200).json({
            success: true,
            message: "Lesson deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createLesson,
    getCourseLessons,
    updateLesson,
    deleteLesson
};
