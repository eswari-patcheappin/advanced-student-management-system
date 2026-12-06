import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },
        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 8
        },
        credits: {
            type: Number,
            required: true,
            min: 1,
            max: 10
        },
        type: {
            type: String,
            enum: ["THEORY", "PRACTICAL"],
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Subject =
    mongoose.models.Subject ||
    mongoose.model("Subject", subjectSchema);

export default Subject;