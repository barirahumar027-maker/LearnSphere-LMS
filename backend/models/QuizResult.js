
const mongoose = require("mongoose");

const quizResultSchema = new mongoose.Schema(
    {
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        answers: [
            {
                questionIndex: {
                    type: Number,
                    required: true
                },
                selectedAnswer: {
                    type: Number,
                    required: true
                }
            }
        ],
        score: {
            type: Number,
            required: true,
            default: 0
        },
        totalMarks: {
            type: Number,
            required: true
        },
        percentage: {
            type: Number,
            default: 0
        },
        submittedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

// One submission per student per quiz
quizResultSchema.index(
    { quiz: 1, student: 1 },
    { unique: true }
);

module.exports = mongoose.model("QuizResult", quizResultSchema);
