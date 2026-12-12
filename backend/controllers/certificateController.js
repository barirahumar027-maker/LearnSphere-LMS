
const Certificate = require("../models/Certificate");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");
const crypto = require("crypto");

// Issue Certificate
const issueCertificate = async (req, res) => {
    try {
        const { studentId, courseId } = req.body;

        if (!studentId || !courseId) {
            return res.status(400).json({
                success: false,
                message: "Student ID and Course ID are required."
            });
        }

        const user = await User.findById(req.userId);
        const course = await Course.findById(courseId);

        if (!user || !course) {
            return res.status(404).json({
                success: false,
                message: "User or course not found."
            });
        }

        if (user.role !== "admin" &&
            (user.role !== "instructor" ||
             course.instructor.toString() !== req.userId.toString())) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to issue this certificate."
            });
        }

        const enrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId,
            status: "completed"
        });

        if (!enrollment) {
            return res.status(400).json({
                success: false,
                message: "Student must complete the course first."
            });
        }

        const existingCertificate = await Certificate.findOne({
            student: studentId,
            course: courseId
        });

        if (existingCertificate) {
            return res.status(409).json({
                success: false,
                message: "Certificate has already been issued."
            });
        }

        const certificateNumber =
            "LS-" + Date.now() + "-" +
            crypto.randomBytes(3).toString("hex").toUpperCase();

        const certificate = await Certificate.create({
            student: studentId,
            course: courseId,
            instructor: course.instructor,
            certificateNumber,
            completionDate: enrollment.updatedAt || Date.now()
        });

        res.status(201).json({
            success: true,
            message: "Certificate issued successfully!",
            certificate
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.code === 11000
                ? "Certificate already exists for this student and course."
                : error.message
        });
    }
};

// Get My Certificates
const getMyCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find({
            student: req.userId,
            status: "issued"
        })
            .populate("course", "title category")
            .populate("instructor", "fullName")
            .sort({ issueDate: -1 });

        res.status(200).json({
            success: true,
            totalCertificates: certificates.length,
            certificates
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    issueCertificate,
    getMyCertificates
};
