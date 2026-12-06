"use server";

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";

export async function loginAction(
    previousState: string,
    formData: FormData
): Promise<string> {

    const role = formData.get("role");

    // Validate selected role
    if (
        role !== "ADMIN" &&
        role !== "TEACHER" &&
        role !== "STUDENT"
    ) {
        return "Please select a valid role.";
    }

    try {
        await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            role: role,
            redirectTo: "/dashboard"
        });

        return "";

    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return "Invalid email, password or selected role.";

                default:
                    return "Unable to sign in. Please try again.";
            }
        }

        throw error;
    }
}

export async function logoutAction() {
    await signOut({
        redirectTo: "/login"
    });
}