
const Quiz = require("../models/Quiz");
const Course = require("../models/Course");
const QuizResult = require("../models/QuizResult");

// Create Quiz
const createQuiz = async (req, res) => {
    try {
        const { title, description, course, questions } = req.body;

        if (!title || !course || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Title, course and questions are required."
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
            courseExists.instructor.toString() !== req.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot create a quiz for this course."
            });
        }

        const totalMarks = questions.reduce(
            (total, question) => total + Number(question.marks || 1),
            0
        );

        const quiz = await Quiz.create({
            title,
            description,
            course,
            instructor: req.userId,
            questions,
            totalMarks
        });

        res.status(201).json({
            success: true,
            message: "Quiz created successfully!",
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Quizzes by Course
// Students only receive published quizzes.
// Correct answers are hidden.
const getQuizzesByCourse = async (req, res) => {
    try {
        const filter = {
            course: req.params.courseId
        };

        if (req.userRole === "student") {
            filter.isPublished = true;
        }

        const quizzes = await Quiz.find(filter)
            .select("-questions.correctAnswer")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            totalQuizzes: quizzes.length,
            quizzes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Quiz
const getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (req.userRole === "student") {
            return res.status(403).json({
                success: false,
                message: "Use the quiz attempt endpoint to access questions."
            });
        }

        res.status(200).json({
            success: true,
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Quiz for Student Attempt
const getQuizForAttempt = async (req, res) => {
    try {
        if (req.userRole !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can attempt quizzes."
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz || !quiz.isPublished) {
            return res.status(404).json({
                success: false,
                message: "Published quiz not found."
            });
        }

        const safeQuestions = quiz.questions.map((question, index) => ({
            questionIndex: index,
            questionText: question.questionText,
            options: question.options,
            marks: question.marks
        }));

        res.status(200).json({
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
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Quiz
const updateQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (
            quiz.instructor.toString() !== req.userId.toString() &&
            req.userRole !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this quiz."
            });
        }

        Object.assign(quiz, req.body);

        if (req.body.questions) {
            quiz.totalMarks = req.body.questions.reduce(
                (total, question) => total + Number(question.marks || 1),
                0
            );
        }

        await quiz.save();

        res.status(200).json({
            success: true,
            message: "Quiz updated successfully!",
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Quiz
const deleteQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (
            quiz.instructor.toString() !== req.userId.toString() &&
            req.userRole !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this quiz."
            });
        }

        await quiz.deleteOne();

        res.status(200).json({
            success: true,
            message: "Quiz deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Publish / Unpublish Quiz
const toggleQuizPublish = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (
            quiz.instructor.toString() !== req.userId.toString() &&
            req.userRole !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to change this quiz."
            });
        }

        quiz.isPublished = !quiz.isPublished;
        await quiz.save();

        res.status(200).json({
            success: true,
            message: quiz.isPublished
                ? "Quiz published successfully!"
                : "Quiz unpublished successfully!",
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Get Student Quiz Results History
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
            .populate("quiz", "title description")
            .sort({ submittedAt: -1 });

        res.status(200).json({
            success: true,
            totalResults: results.length,
            results
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Submit Quiz
const submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body;
        const quizId = req.params.id;

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: "Answers must be provided."
            });
        }

        if (req.userRole !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can attempt quizzes."
            });
        }

        const quiz = await Quiz.findById(quizId);

        if (!quiz || !quiz.isPublished) {
            return res.status(404).json({
                success: false,
                message: "Published quiz not found."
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
                score += Number(question.marks || 1);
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

        res.status(201).json({
            success: true,
            message: "Quiz submitted successfully!",
            result: {
                score,
                totalMarks,
                percentage: Number(percentage.toFixed(2))
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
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