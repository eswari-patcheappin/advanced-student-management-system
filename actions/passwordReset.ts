
"use server";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";

import {
    forgotPasswordSchema,
    resetPasswordSchema
} from "@/validations/passwordReset";

import {
    generateResetToken,
    hashResetToken,
    RESET_TOKEN_EXPIRY_MINUTES
} from "@/lib/passwordReset";

import {
    hashPassword,
    verifyPassword
} from "@/lib/password";

import { sendEmail } from "@/lib/brevo";

export type PasswordResetState = {
    success: boolean;
    message: string;
};

const GENERIC_MESSAGE =
    "If an active account exists with this email, a password reset link will be sent.";

// ==========================================
// FORGOT PASSWORD
// ==========================================

export async function forgotPassword(
    previousState: PasswordResetState,
    formData: FormData
): Promise<PasswordResetState> {

    // 1. Validate email

    const result = forgotPasswordSchema.safeParse({
        email: formData.get("email")
    });

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    const { email } = result.data;

    try {

        // 2. Validate application URL

        const appUrl = process.env.APP_URL;

        if (!appUrl) {
            throw new Error("APP_URL is not configured.");
        }

        const baseUrl = new URL(appUrl);

        if (
            baseUrl.protocol !== "https:" &&
            !(
                baseUrl.protocol === "http:" &&
                baseUrl.hostname === "localhost" &&
                process.env.NODE_ENV !== "production"
            )
        ) {
            throw new Error("Invalid application URL.");
        }

        // 3. Connect to MongoDB

        await connectDB();

        await PasswordResetToken.init();

        // 4. Find active user

        const user = await User.findOne({
            email,
            isActive: true
        }).select("_id email");

        if (!user) {
            return {
                success: true,
                message: GENERIC_MESSAGE
            };
        }

        // 5. Generate secure token

        const {
            token,
            tokenHash,
            expiresAt
        } = generateResetToken();

        // 6. Apply 60-second per-account cooldown

        const cooldownTime = new Date(
            Date.now() - 60 * 1000
        );

        try {

            await PasswordResetToken.findOneAndUpdate(
                {
                    user: user._id,
                    updatedAt: { $lte: cooldownTime }
                },
                {
                    $set: {
                        tokenHash,
                        expiresAt
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );

        } catch (error) {

            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === 11000
            ) {
                return {
                    success: true,
                    message: GENERIC_MESSAGE
                };
            }

            throw error;
        }

        // 7. Generate reset link

        const resetUrl = new URL(
            "/reset-password",
            baseUrl
        );

        resetUrl.searchParams.set("token", token);

        const resetLink = resetUrl.toString();

        // 8. Send password reset email

        const emailResult = await sendEmail({

            to: [
                {
                    email: user.email
                }
            ],

            subject: "EduManage - Reset Your Password",

            htmlContent: `
                <div style="
                    font-family: Arial, sans-serif;
                    max-width: 600px;
                    margin: auto;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    overflow: hidden;
                ">
                    <div style="
                        background-color: #2563eb;
                        padding: 25px;
                        text-align: center;
                        color: white;
                    ">
                        <h1>EduManage</h1>
                        <p>Student Management System</p>
                    </div>

                    <div style="
                        padding: 30px;
                        color: #334155;
                    ">

                        <h2>Password Reset Request</h2>

                        <p>Hello,</p>

                        <p>
                            We received a request to reset
                            your EduManage account password.
                        </p>

                        <p>
                            Click the button below to create
                            a new password.
                        </p>

                        <div style="
                            text-align: center;
                            margin: 30px 0;
                        ">
                            <a
                                href="${resetLink}"
                                style="
                                    background-color: #2563eb;
                                    color: white;
                                    padding: 14px 25px;
                                    border-radius: 8px;
                                    text-decoration: none;
                                    font-weight: bold;
                                "
                            >
                                Reset Password
                            </a>
                        </div>

                        <p>
                            This link will expire in
                            <strong>
                                ${RESET_TOKEN_EXPIRY_MINUTES} minutes.
                            </strong>
                        </p>

                        <p>
                            If you did not request a password
                            reset, you can safely ignore this email.
                        </p>

                        <p>
                            Regards,<br />
                            EduManage Team
                        </p>

                    </div>

                    <div style="
                        background-color: #f1f5f9;
                        padding: 15px;
                        text-align: center;
                        font-size: 12px;
                        color: #64748b;
                    ">
                        This is an automated email.
                        Please do not reply.
                    </div>
                </div>
            `,

            textContent: `
EduManage - Password Reset Request

We received a request to reset your password.

Reset your password using the following link:

${resetLink}

This link expires in ${RESET_TOKEN_EXPIRY_MINUTES} minutes.

If you did not request a password reset,
please ignore this email.

Regards,
EduManage Team
            `
        });

        if (!emailResult.success) {
            console.error(
                "Password reset email could not be sent."
            );
        }

        // 9. Return generic response

        return {
            success: true,
            message: GENERIC_MESSAGE
        };

    } catch {

        console.error("Password reset request failed.");

        return {
            success: true,
            message: GENERIC_MESSAGE
        };
    }
}

// ==========================================
// RESET PASSWORD
// ==========================================

export async function resetPassword(
    previousState: PasswordResetState,
    formData: FormData
): Promise<PasswordResetState> {

    // 1. Validate form data

    const result = resetPasswordSchema.safeParse({
        token: formData.get("token"),
        password: formData.get("password"),
        confirmPassword: formData.get("confirmPassword")
    });

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    const { token, password } = result.data;

    const invalidTokenMessage =
        "This password reset link is invalid or has expired. Please request a new link.";

    try {

        // 2. Connect to MongoDB

        await connectDB();

        // 3. Hash received token

        const tokenHash = hashResetToken(token);

        // 4. Check whether token is valid

        const resetToken = await PasswordResetToken.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() }
        });

        if (!resetToken) {
            return {
                success: false,
                message: invalidTokenMessage
            };
        }

        // 5. Execute password reset transaction

        await mongoose.connection.transaction(
            async (session) => {

                // RECHECK RESET TOKEN

                const validToken =
                    await PasswordResetToken.findOne({
                        tokenHash,
                        expiresAt: { $gt: new Date() }
                    }).session(session);

                if (!validToken) {
                    throw new Error("INVALID_RESET_TOKEN");
                }

                // FETCH CURRENT PASSWORD HASH

                const user = await User.findOne({
                    _id: validToken.user,
                    isActive: true
                })
                    .select("+passwordHash")
                    .session(session);

                if (!user || !user.passwordHash) {
                    throw new Error("INVALID_RESET_TOKEN");
                }

                // PREVENT CURRENT PASSWORD REUSE

                const isSamePassword =
                    await verifyPassword(
                        password,
                        user.passwordHash
                    );

                if (isSamePassword) {
                    throw new Error("SAME_PASSWORD");
                }

                // HASH NEW PASSWORD

                const passwordHash =
                    await hashPassword(password);

                // CONSUME RESET TOKEN

                const consumedToken =
                    await PasswordResetToken.findOneAndDelete(
                        {
                            _id: validToken._id,
                            user: user._id,
                            tokenHash,
                            expiresAt: { $gt: new Date() }
                        },
                        {
                            session
                        }
                    );

                if (!consumedToken) {
                    throw new Error("INVALID_RESET_TOKEN");
                }

                // UPDATE PASSWORD AND INVALIDATE SESSIONS

                const updatedUser =
                    await User.findOneAndUpdate(
                        {
                            _id: user._id,
                            isActive: true,
                            passwordHash: user.passwordHash
                        },
                        {
                            $set: {
                                passwordHash
                            },

                            $inc: {
                                sessionVersion: 1
                            }
                        },
                        {
                            session,
                            new: true,
                            runValidators: true
                        }
                    );

                if (!updatedUser) {
                    throw new Error("INVALID_RESET_TOKEN");
                }
            }
        );

        // 6. Return success response

        return {
            success: true,
            message:
                "Your password has been reset successfully. You can now sign in using your new password."
        };

    } catch (error) {

        // HANDLE CURRENT PASSWORD REUSE

        if (
            error instanceof Error &&
            error.message === "SAME_PASSWORD"
        ) {
            return {
                success: false,
                message:
                    "New password must be different from your current password."
            };
        }

        // HANDLE INVALID OR EXPIRED TOKEN

        if (
            error instanceof Error &&
            error.message === "INVALID_RESET_TOKEN"
        ) {
            return {
                success: false,
                message: invalidTokenMessage
            };
        }

        console.error("Password reset failed.");

        return {
            success: false,
            message:
                "Unable to reset your password. Please try again."
        };
    }
}
