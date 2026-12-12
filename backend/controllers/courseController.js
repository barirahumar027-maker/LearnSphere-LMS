
const Course = require("../models/Course");
const User = require("../models/User");

// CREATE COURSE
const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            price,
            level,
            thumbnail
        } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, description and category"
            });
        }

        const user = await User.findById(req.userId);

        if (!user || !["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors can create courses"
            });
        }

        const course = await Course.create({
            title,
            description,
            category,
            instructor: req.userId,
            price,
            level,
            thumbnail
        });

        return res.status(201).json({
            success: true,
            message: "Course created successfully",
            course
        });

    } catch (error) {
        console.error("Create Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// GET ALL PUBLISHED COURSES
const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            isPublished: true
        }).populate("instructor", "fullName email");

        return res.status(200).json({
            success: true,
            totalCourses: courses.length,
            courses
        });

    } catch (error) {
        console.error("Get Courses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// GET INSTRUCTOR'S OWN COURSES
const getMyCourses = async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || !["instructor", "admin"].includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors can access their courses"
            });
        }

        const filter = user.role === "admin"
            ? {}
            : { instructor: req.userId };

        const courses = await Course.find(filter)
            .populate("instructor", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalCourses: courses.length,
            courses
        });

    } catch (error) {
        console.error("Get My Courses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load your courses"
        });
    }
};

// GET SINGLE COURSE
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate("instructor", "fullName email");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        return res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        console.error("Get Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// UPDATE COURSE

const updateCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const user = await User.findById(req.userId);

        if (
            !user ||
            (
                user.role !== "admin" &&
                String(course.instructor) !== String(req.userId)
            )
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this course"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "price",
            "level",
            "thumbnail",
            "isPublished"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                course[field] = req.body[field];
            }
        });

        await course.save();

        return res.status(200).json({
            success: true,
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        console.error("Update Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// DELETE COURSE

const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const user = await User.findById(req.userId);

        if (
            !user ||
            (
                user.role !== "admin" &&
                String(course.instructor) !== String(req.userId)
            )
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to delete this course"
            });
        }

        await course.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Course deleted successfully"
        });

    } catch (error) {
        console.error("Delete Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// EXPORT ALL CONTROLLERS
module.exports = {
    createCourse,
    getAllCourses,
    getMyCourses,
    getCourseById,
    updateCourse,
    deleteCourse
};
