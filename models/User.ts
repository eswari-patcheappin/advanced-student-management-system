import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            required: true,
            enum: ["ADMIN", "TEACHER", "STUDENT"]
        },
        isActive: {
            type: Boolean,
            default: true
        },
        sessionVersion: {
            type: Number,
            default: 0,
            min: 0,
            validate: {
                validator: Number.isSafeInteger,
                message: "Session version must be an integer."
            }
        }
    },
    {
        timestamps: true
    }
);

const User =
    mongoose.models.User ||
    mongoose.model("User", userSchema);

export default User;