import mongoose, { Schema } from "mongoose";

const passwordResetTokenSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true
        },

        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

passwordResetTokenSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const PasswordResetToken =
    mongoose.models.PasswordResetToken ||
    mongoose.model(
        "PasswordResetToken",
        passwordResetTokenSchema
    );

export default PasswordResetToken;