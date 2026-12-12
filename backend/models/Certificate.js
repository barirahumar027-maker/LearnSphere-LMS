
const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true
        },

        certificateNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        issueDate: {
            type: Date,
            default: Date.now
        },

        completionDate: {
            type: Date,
            default: Date.now
        },

        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        status: {
            type: String,
            enum: ["issued", "revoked"],
            default: "issued"
        }
    },
    {
        timestamps: true
    }
);

// One certificate per student per course
certificateSchema.index(
    { student: 1, course: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Certificate",
    certificateSchema
);
