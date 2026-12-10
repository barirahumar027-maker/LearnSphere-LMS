
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");

// ENROLL IN COURSE
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: "Course ID is required"
            });
        }

        const user = await User.findById(req.userId);

        if (!user || user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can enroll in courses"
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            isPublished: true
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Published course not found"
            });
        }

        const existingEnrollment = await Enrollment.findOne({
            student: req.userId,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: "Already enrolled in this course"
            });
        }

        const enrollment = await Enrollment.create({
            student: req.userId,
            course: courseId
        });

        return res.status(201).json({
            success: true,
            message: "Course enrollment successful",
            enrollment
        });

    } catch (error) {
        console.error("Enroll Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// GET MY ENROLLED COURSES
const getMyCourses = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.userId
        }).populate("course")
          .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEnrollments: enrollments.length,
            enrollments
        });

    } catch (error) {
        console.error("Get My Courses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// GET STUDENTS ENROLLED IN INSTRUCTOR'S COURSE
const getCourseStudents = async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || !["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors and admins can view students"
            });
        }

        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        if (
            user.role !== "admin" &&
            course.instructor.toString() !== req.userId
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to view these students"
            });
        }

        const enrollments = await Enrollment.find({
            course: req.params.courseId
        }).populate("student", "fullName email");

        return res.status(200).json({
            success: true,
            totalStudents: enrollments.length,
            students: enrollments
        });

    } catch (error) {
        console.error("Get Course Students Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// UPDATE COURSE PROGRESS
const updateProgress = async (req, res) => {
    try {
        const { progress } = req.body;

        // Validate progress
        if (
            typeof progress !== "number" ||
            !Number.isFinite(progress) ||
            progress < 0 ||
            progress > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Progress must be a number between 0 and 100"
            });
        }

        // Find enrollment belonging to logged-in student
        const enrollment = await Enrollment.findOne({
            _id: req.params.enrollmentId,
            student: req.userId
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Enrollment not found"
            });
        }

        // Update progress and status
        enrollment.progress = progress;

        enrollment.status = progress === 100
            ? "completed"
            : "active";

        await enrollment.save();

        return res.status(200).json({
            success: true,
            message: "Course progress updated successfully",
            enrollment
        });

    } catch (error) {
        console.error("Update Progress Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = {
    enrollCourse,
    getMyCourses,
    getCourseStudents,
    updateProgress
};

