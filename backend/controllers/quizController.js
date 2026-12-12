
const mongoose = require("mongoose");
const Quiz = require("../models/Quiz");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const QuizResult = require("../models/QuizResult");

// Validate question data
const validateQuestions = (questions) => {
    if (!Array.isArray(questions) || questions.length === 0) {
        return "At least one question is required.";
    }

    for (const question of questions) {
        if (!question.questionText?.trim()) {
            return "Every question must have question text.";
        }

        if (!Array.isArray(question.options) || question.options.length < 2) {
            return "Every question must have at least two options.";
        }

        if (question.options.some(option => !String(option).trim())) {
            return "Question options cannot be empty.";
        }

        if (
            !Number.isInteger(question.correctAnswer) ||
            question.correctAnswer < 0 ||
            question.correctAnswer >= question.options.length
        ) {
            return "Invalid correct answer index.";
        }

        const marks = Number(question.marks ?? 1);

        if (!Number.isFinite(marks) || marks <= 0) {
            return "Question marks must be greater than zero.";
        }
    }

    return null;
};

// Check quiz ownership
const canManageQuiz = (quiz, req) => {
    return (
        req.userRole === "admin" ||
        String(quiz.instructor) === String(req.userId)
    );
};

// Check student enrollment
const checkEnrollment = async (courseId, studentId) => {
    return Enrollment.findOne({
        course: courseId,
        student: studentId
    });
};

// CREATE QUIZ
const createQuiz = async (req, res) => {
    try {
        const { title, description, course, questions } = req.body;

        if (!title?.trim() || !course || !mongoose.isValidObjectId(course)) {
            return res.status(400).json({
                success: false,
                message: "Valid title and course are required."
            });
        }

        if (!["instructor", "admin"].includes(req.userRole)) {
            return res.status(403).json({
                success: false,
                message: "Only instructors and admins can create quizzes."
            });
        }

        const validationError = validateQuestions(questions);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const courseExists = await Course.findById(course);

        if (!courseExists) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        if (
            req.userRole === "instructor" &&
            String(courseExists.instructor) !== String(req.userId)
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot create a quiz for this course."
            });
        }

        const totalMarks = questions.reduce(
            (total, question) => total + Number(question.marks ?? 1),
            0
        );

        const quiz = await Quiz.create({
            title: title.trim(),
            description: description || "",
            course,
            instructor: courseExists.instructor,
            questions,
            totalMarks
        });

        return res.status(201).json({
            success: true,
            message: "Quiz created successfully!",
            quiz
        });

    } catch (error) {
        console.error("Create Quiz Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create quiz."
        });
    }
};

// GET QUIZZES BY COURSE
const getQuizzesByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        if (!mongoose.isValidObjectId(courseId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        const filter = { course: courseId };

        if (req.userRole === "student") {
            filter.isPublished = true;

            const enrollment = await checkEnrollment(courseId, req.userId);

            if (!enrollment) {
                return res.status(403).json({
                    success: false,
                    message: "Enroll in this course to access its quizzes."
                });
            }
        }

        const quizzes = await Quiz.find(filter)
            .select("-questions.correctAnswer")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalQuizzes: quizzes.length,
            quizzes
        });

    } catch (error) {
        console.error("Get Quizzes Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve quizzes."
        });
    }
};

// GET SINGLE QUIZ
const getQuizById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        if (req.userRole === "student") {
            return res.status(403).json({
                success: false,
                message: "Use the quiz attempt endpoint."
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (!canManageQuiz(quiz, req)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this quiz."
            });
        }

        return res.status(200).json({
            success: true,
            quiz
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve quiz."
        });
    }
};

// GET QUIZ FOR STUDENT ATTEMPT
const getQuizForAttempt = async (req, res) => {
    try {
        if (req.userRole !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can attempt quizzes."
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz || !quiz.isPublished) {
            return res.status(404).json({
                success: false,
                message: "Published quiz not found."
            });
        }

        const enrollment = await checkEnrollment(quiz.course, req.userId);

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You must enroll in this course first."
            });
        }

        const previousResult = await QuizResult.findOne({
            quiz: quiz._id,
            student: req.userId
        });

        if (previousResult) {
            return res.status(409).json({
                success: false,
                message: "You have already attempted this quiz."
            });
        }

        const safeQuestions = quiz.questions.map((question, index) => ({
            questionIndex: index,
            questionText: question.questionText,
            options: question.options,
            marks: question.marks
        }));

        return res.status(200).json({
            success: true,
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                description: quiz.description,
                totalMarks: quiz.totalMarks,
                questions: safeQuestions
            }
        });

    } catch (error) {
        console.error("Quiz Attempt Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load quiz."
        });
    }
};

// UPDATE QUIZ
const updateQuiz = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (!canManageQuiz(quiz, req)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this quiz."
            });
        }

        const { title, description, questions } = req.body;

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Valid quiz title is required."
                });
            }
            quiz.title = title.trim();
        }

        if (description !== undefined) {
            quiz.description = description;
        }

        if (questions !== undefined) {
            const validationError = validateQuestions(questions);

            if (validationError) {
                return res.status(400).json({
                    success: false,
                    message: validationError
                });
            }

            quiz.questions = questions;
            quiz.totalMarks = questions.reduce(
                (total, question) => total + Number(question.marks ?? 1),
                0
            );
        }

        await quiz.save();

        return res.status(200).json({
            success: true,
            message: "Quiz updated successfully!",
            quiz
        });

    } catch (error) {
        console.error("Update Quiz Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update quiz."
        });
    }
};

// DELETE QUIZ
const deleteQuiz = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (!canManageQuiz(quiz, req)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this quiz."
            });
        }

        await QuizResult.deleteMany({ quiz: quiz._id });
        await quiz.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Quiz and its results deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Quiz Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to delete quiz."
        });
    }
};

// PUBLISH / UNPUBLISH QUIZ
const toggleQuizPublish = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (!canManageQuiz(quiz, req)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to change this quiz."
            });
        }

        quiz.isPublished = !quiz.isPublished;
        await quiz.save();

        return res.status(200).json({
            success: true,
            message: quiz.isPublished
                ? "Quiz published successfully!"
                : "Quiz unpublished successfully!",
            quiz
        });

    } catch (error) {
        console.error("Toggle Quiz Publish Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update quiz status."
        });
    }
};

// GET STUDENT QUIZ RESULTS
const getMyQuizResults = async (req, res) => {
    try {
        if (req.userRole !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can view their quiz results."
            });
        }

        const results = await QuizResult.find({
            student: req.userId
        })
            .populate("quiz", "title description course")
            .sort({ submittedAt: -1 });

        return res.status(200).json({
            success: true,
            totalResults: results.length,
            results
        });

    } catch (error) {
        console.error("Quiz Results Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve quiz results."
        });
    }
};

// SUBMIT QUIZ
const submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body;
        const quizId = req.params.id;

        if (req.userRole !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can submit quizzes."
            });
        }

        if (!mongoose.isValidObjectId(quizId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: "Answers must be provided as an array."
            });
        }

        const quiz = await Quiz.findById(quizId);

        if (!quiz || !quiz.isPublished) {
            return res.status(404).json({
                success: false,
                message: "Published quiz not found."
            });
        }

        const enrollment = await checkEnrollment(quiz.course, req.userId);

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You must enroll in this course first."
            });
        }

        const previousResult = await QuizResult.findOne({
            quiz: quizId,
            student: req.userId
        });

        if (previousResult) {
            return res.status(409).json({
                success: false,
                message: "You have already submitted this quiz."
            });
        }

        const seenQuestions = new Set();

        for (const answer of answers) {
            const questionIndex = Number(answer.questionIndex);
            const selectedAnswer = Number(answer.selectedAnswer);

            if (
                !Number.isInteger(questionIndex) ||
                questionIndex < 0 ||
                questionIndex >= quiz.questions.length ||
                !Number.isInteger(selectedAnswer) ||
                selectedAnswer < 0 ||
                selectedAnswer >= quiz.questions[questionIndex].options.length ||
                seenQuestions.has(questionIndex)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate answer submitted."
                });
            }

            seenQuestions.add(questionIndex);
        }

        let score = 0;

        quiz.questions.forEach((question, index) => {
            const submitted = answers.find(
                answer => Number(answer.questionIndex) === index
            );

            if (
                submitted &&
                Number(submitted.selectedAnswer) === question.correctAnswer
            ) {
                score += Number(question.marks ?? 1);
            }
        });

        const totalMarks = quiz.totalMarks;
        const percentage = totalMarks > 0
            ? (score / totalMarks) * 100
            : 0;

        await QuizResult.create({
            quiz: quizId,
            student: req.userId,
            answers,
            score,
            totalMarks,
            percentage
        });

        return res.status(201).json({
            success: true,
            message: "Quiz submitted successfully!",
            result: {
                score,
                totalMarks,
                percentage: Number(percentage.toFixed(2))
            }
        });

    } catch (error) {
        console.error("Submit Quiz Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Quiz has already been submitted."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit quiz."
        });
    }
};

module.exports = {
    createQuiz,
    getQuizzesByCourse,
    getQuizById,
    getQuizForAttempt,
    getMyQuizResults,
    updateQuiz,
    deleteQuiz,
    toggleQuizPublish,
    submitQuiz
};
