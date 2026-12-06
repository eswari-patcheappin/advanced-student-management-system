import { z } from "zod";

export const forgotPasswordSchema = z.object({
    email: z.string()
        .trim()
        .email("Please enter a valid email address.")
        .transform((email) => email.toLowerCase())
});

export const resetPasswordSchema = z.object({
    token: z.string()
        .regex(/^[a-f0-9]{64}$/, "Invalid reset token."),

    password: z.string()
        .min(8, "Password must contain at least 8 characters.")
        .refine(
            (password) => new TextEncoder().encode(password).length <= 72,
            "Password must not exceed 72 bytes."
        ),

    confirmPassword: z.string()
        .min(1, "Please confirm your password.")

}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Passwords do not match.",
        path: ["confirmPassword"]
    }
);