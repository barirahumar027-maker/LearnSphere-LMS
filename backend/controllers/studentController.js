
const User = require("../models/User");
const Enrollment = require("../models/Enrollment");

// Get Student Dashboard
const getStudentDashboard = async (req, res) => {
    try {
        const student = await User.findById(req.userId)
            .select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        const enrollments = await Enrollment.find({
            student: req.userId
        });

        const totalCourses = enrollments.length;

        const completedCourses = enrollments.filter(
            item => item.status === "completed"
        ).length;

        const activeCourses = enrollments.filter(
            item => item.status === "active"
        ).length;

        const totalProgress = enrollments.reduce(
            (sum, item) => sum + item.progress,
            0
        );

        const averageProgress = totalCourses > 0
            ? Math.round(totalProgress / totalCourses)
            : 0;

        res.status(200).json({
            success: true,
            student,
            stats: {
                totalCourses,
                completedCourses,
                activeCourses,
                averageProgress
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load student dashboard.",
            error: error.message
        });
    }
};


// Get Student Profile
const getStudentProfile = async (req, res) => {
    try {
        const student = await User.findById(req.userId)
            .select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        res.status(200).json({
            success: true,
            student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load student profile.",
            error: error.message
        });
    }
};


// Get Student Enrolled Courses
const getMyCourses = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.userId
        })
            .populate({
                path: "course",
                select: "title description category price level thumbnail isPublished instructor",
                populate: {
                    path: "instructor",
                    select: "fullName email profileImage"
                }
            })
            .sort({ enrolledAt: -1 });

        const validEnrollments = enrollments.filter(
            enrollment => enrollment.course
        );

        res.status(200).json({
            success: true,
            count: validEnrollments.length,
            enrollments: validEnrollments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load enrolled courses.",
            error: error.message
        });
    }
};


module.exports = {
    getStudentDashboard,
    getStudentProfile,
    getMyCourses
};
