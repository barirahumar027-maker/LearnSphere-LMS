
const Assignment = require("../models/Assignment");
const AssignmentSubmission = require("../models/AssignmentSubmission");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const User = require("../models/User");

// CREATE ASSIGNMENT
const createAssignment = async (req, res) => {
    try {
        const { courseId, title, description, dueDate, totalMarks } = req.body;

        if (!courseId || !title || !description || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const user = await User.findById(req.userId);

        if (!user || !["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors and admins can create assignments"
            });
        }

        if (
            user.role === "instructor" &&
            course.instructor.toString() !== req.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot create assignments for this course"
            });
        }

        const assignment = await Assignment.create({
            course: courseId,
            instructor: req.userId,
            title,
            description,
            dueDate,
            totalMarks: totalMarks || 100
        });

        return res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            assignment
        });

    } catch (error) {
        console.error("Create Assignment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create assignment"
        });
    }
};


// GET ASSIGNMENTS FOR A COURSE
const getCourseAssignments = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "student") {
            const enrollment = await Enrollment.findOne({
                student: req.userId,
                course: courseId
            });

            if (!enrollment) {
                return res.status(403).json({
                    success: false,
                    message: "You are not enrolled in this course"
                });
            }
        } else if (
            user.role === "instructor" &&
            course.instructor.toString() !== req.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this course"
            });
        }

        const filter = { course: courseId };

        if (user.role === "student") {
            filter.isPublished = true;
        }

        const assignments = await Assignment.find(filter)
            .sort({ dueDate: 1 });

        return res.status(200).json({
            success: true,
            totalAssignments: assignments.length,
            assignments
        });

    } catch (error) {
        console.error("Get Assignments Error:", error);
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to load assignments"
        });
    }
};


// SUBMIT ASSIGNMENT
const submitAssignment = async (req, res) => {
    try {
        const { submissionText } = req.body;
        const { assignmentId } = req.params;

        if (!submissionText || !submissionText.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your assignment submission"
            });
        }

        const user = await User.findById(req.userId);

        if (!user || user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can submit assignments"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment || !assignment.isPublished) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        if (new Date(assignment.dueDate) < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Assignment submission deadline has passed"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.userId,
            course: assignment.course
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this course"
            });
        }

        const existingSubmission = await AssignmentSubmission.findOne({
            assignment: assignmentId,
            student: req.userId
        });

        if (existingSubmission) {
            return res.status(409).json({
                success: false,
                message: "You have already submitted this assignment"
            });
        }

        const submission = await AssignmentSubmission.create({
            assignment: assignmentId,
            student: req.userId,
            submissionText
        });

        return res.status(201).json({
            success: true,
            message: "Assignment submitted successfully",
            submission
        });

    } catch (error) {
        console.error("Submit Assignment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit assignment"
        });
    }
};


// GET MY SUBMISSIONS
const getMySubmissions = async (req, res) => {
    try {
        const submissions = await AssignmentSubmission.find({
            student: req.userId
        })
            .populate("assignment", "title dueDate totalMarks course")
            .sort({ submittedAt: -1 });

        return res.status(200).json({
            success: true,
            totalSubmissions: submissions.length,
            submissions
        });

    } catch (error) {
        console.error("Get Submissions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load submissions"
        });
    }
};

const updateAssignmentStatus = async (req, res) => {
    try {
        const { isPublished } = req.body;
        const { assignmentId } = req.params;

        if (typeof isPublished !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid publish status"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        const user = await User.findById(req.userId);

        if (
            user.role === "instructor" &&
            assignment.instructor.toString() !== req.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot update this assignment"
            });
        }

        if (!["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Not authorized"
            });
        }

        assignment.isPublished = isPublished;
        await assignment.save();

        return res.status(200).json({
            success: true,
            message: isPublished
                ? "Assignment published successfully"
                : "Assignment unpublished successfully",
            assignment
        });

    } catch (error) {
        console.error("Update Assignment Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update assignment status"
        });
    }
};


 
// GET SUBMISSIONS FOR AN ASSIGNMENT (INSTRUCTOR)

const getAssignmentSubmissions = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        const user = await User.findById(req.userId);

        if (!user || !["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors and admins can view submissions"
            });
        }

        if (
            user.role === "instructor" &&
            assignment.instructor.toString() !== req.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access these submissions"
            });
        }

        const submissions = await AssignmentSubmission.find({
            assignment: assignmentId
        })
            .populate("student", "fullName email")
            .sort({ submittedAt: -1 });

        return res.status(200).json({
            success: true,

            assignment: {
                _id: assignment._id,
                title: assignment.title,
                totalMarks: assignment.totalMarks,
                dueDate: assignment.dueDate
            },

            totalSubmissions: submissions.length,
            submissions
        });

    } catch (error) {
        console.error("Get Assignment Submissions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load assignment submissions"
        });
    }
};



// GRADE ASSIGNMENT
const gradeAssignment = async (req, res) => {
    try {
        const { marksObtained, feedback } = req.body;
        const { submissionId } = req.params;

        if (
            marksObtained === undefined ||
            typeof marksObtained !== "number" ||
            !Number.isFinite(marksObtained) ||
            marksObtained < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid marks"
            });
        }

        const submission = await AssignmentSubmission.findById(submissionId)
            .populate("assignment");

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found"
            });
        }

        const user = await User.findById(req.userId);

        if (!user || !["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors and admins can grade assignments"
            });
        }

        const assignment = submission.assignment;

        if (
            user.role === "instructor" &&
            assignment.instructor.toString() !== req.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot grade this assignment"
            });
        }

        if (marksObtained > assignment.totalMarks) {
            return res.status(400).json({
                success: false,
                message: `Marks cannot exceed ${assignment.totalMarks}`
            });
        }

        submission.marksObtained = marksObtained;
        submission.feedback = typeof feedback === "string" ? feedback.trim() : "";
        submission.status = "graded";

        await submission.save();

        return res.status(200).json({
            success: true,
            message: "Assignment graded successfully",
            submission
        });

    } catch (error) {
        console.error("Grade Assignment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to grade assignment"
        });
    }
};



// EXPORTS
module.exports = {
    createAssignment,
    getCourseAssignments,
    submitAssignment,
    getMySubmissions,
    updateAssignmentStatus,
    getAssignmentSubmissions,
    gradeAssignment
};