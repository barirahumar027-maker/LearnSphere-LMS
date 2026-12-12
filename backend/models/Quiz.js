
const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            default: ""
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true
        },
        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        questions: [
            {
                questionText: {
                    type: String,
                    required: true
                },
                options: [{
                    type: String,
                    required: true
                }],
                correctAnswer: {
                    type: Number,
                    required: true
                },
                marks: {
                    type: Number,
                    default: 1
                }
            }
        ],
        totalMarks: {
            type: Number,
            default: 0
        },
        isPublished: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
