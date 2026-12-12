
const mongoose = require("mongoose");

const assignmentSubmissionSchema = new mongoose.Schema(
    {
        assignment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assignment",
            required: true
        },

        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        submissionText: {
            type: String,
            required: true,
            trim: true
        },

        submittedAt: {
            type: Date,
            default: Date.now
        },

        marksObtained: {
            type: Number,
            default: null,
            min: 0
        },

        feedback: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["submitted", "graded"],
            default: "submitted"
        }
    },
    { timestamps: true }
);

// One submission per student for each assignment
assignmentSubmissionSchema.index(
    { assignment: 1, student: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "AssignmentSubmission",
    assignmentSubmissionSchema
);
