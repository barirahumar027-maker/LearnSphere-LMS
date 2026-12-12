
const User = require("../models/User");
const Course = require("../models/Course");

const getInstructors = async (req, res) => {
    try {
        const admin = await User.findById(req.userId);

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can view instructors"
            });
        }

        const instructors = await User.find({ role: "instructor" })
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalInstructors: instructors.length,
            instructors
        });

    } catch (error) {
        console.error("Get Instructors Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load instructors"
        });
    }
};

const getStudents = async (req, res) => {
    try {
        const admin = await User.findById(req.userId);

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can view students"
            });
        }

        const students = await User.find({ role: "student" })
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalStudents: students.length,
            students
        });

    } catch (error) {
        console.error("Get Students Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load students"
        });
    }
};


const updateUserStatus = async (req, res) => {
    try {
        const admin = await User.findById(req.userId);

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can update user status"
            });
        }

        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Valid account status is required"
            });
        }

        const targetUser = await User.findById(req.params.id);

              if (
                  !targetUser ||
                  !["student", "instructor"].includes(targetUser.role)
             ) {
            return res.status(404).json({
                success: false,
                message: "Student or instructor not found"
            });
        }

        targetUser.isActive = isActive;
        await targetUser.save();

        return res.status(200).json({
            success: true,
            message: `Account ${isActive ? "activated" : "deactivated"} successfully`,
            user: {
                _id: targetUser._id,
                fullName: targetUser.fullName,
                isActive: targetUser.isActive
            }
        });

    } catch (error) {
        console.error("Update User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update account status"
        });
    }
};

module.exports = { getInstructors, getStudents, updateUserStatus };

