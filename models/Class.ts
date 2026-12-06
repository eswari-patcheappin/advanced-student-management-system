import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },
        year: {
            type: Number,
            required: true,
            min: 1,
            max: 4
        },
        section: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },
        academicYear: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

classSchema.index(
    {
        department: 1,
        year: 1,
        section: 1,
        academicYear: 1
    },
    {
        unique: true
    }
);

const Class =
    mongoose.models.Class ||
    mongoose.model("Class", classSchema);

export default Class;