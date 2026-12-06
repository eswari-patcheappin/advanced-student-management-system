"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
    ArrowLeft,
    Mail,
    KeyRound,
    CheckCircle2,
    AlertCircle,
    ShieldCheck
} from "lucide-react";

import {
    forgotPassword,
    type PasswordResetState
} from "@/actions/passwordReset";

const initialState: PasswordResetState = {
    success: false,
    message: ""
};

export default function ForgotPassword() {

    const [state, formAction, isPending] = useActionState(
        forgotPassword,
        initialState
    );

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-100 px-4 py-10">

            <div className="w-full max-w-md">

                {/* Back to Login */}
                <Link
                    href="/login"
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Login
                </Link>

                {/* Forgot Password Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">

                    {/* Heading */}
                    <div className="mb-8 flex flex-col items-center text-center">

                        <div className="mb-4 rounded-2xl bg-blue-600 p-4 shadow-md">
                            <KeyRound className="h-9 w-9 text-white" />
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Forgot Password?
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            Don&apos;t worry! Enter your registered email
                            address and we will send you a link to
                            reset your password.
                        </p>

                    </div>

                    {/* Forgot Password Form */}
                    <form action={formAction} className="space-y-5">

                        {/* Email Field */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Email Address
                            </label>

                            <div className="relative">

                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="Enter your registered email"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />

                            </div>
                        </div>

                        {/* Success or Error Message */}
                        {state.message && (
                            <div
                                role={state.success ? "status" : "alert"}
                                className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
                                    state.success
                                        ? "border-green-200 bg-green-50 text-green-700"
                                        : "border-red-200 bg-red-50 text-red-700"
                                }`}
                            >

                                {state.success ? (
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                                ) : (
                                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                                )}

                                <div>
                                    <p>{state.message}</p>

                                    {state.success && (
                                        <p className="mt-2 text-xs leading-5">
                                            Please check your inbox and spam
                                            folder. Wait at least 60 seconds
                                            before requesting another link.
                                        </p>
                                    )}
                                </div>

                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Mail className="h-5 w-5" />

                            {isPending
                                ? "Sending request..."
                                : "Send Reset Link"}
                        </button>

                    </form>

                    {/* Return to Login */}
                    <div className="mt-6 text-center">

                        <p className="text-sm text-slate-500">
                            Remember your password?{" "}

                            <Link
                                href="/login"
                                className="font-semibold text-blue-600 hover:underline"
                            >
                                Sign In
                            </Link>
                        </p>

                    </div>

                    {/* Security Information */}
                    <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-200 pt-5">

                        <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />

                        <p className="text-xs text-slate-500">
                            Reset links expire after 15 minutes
                        </p>

                    </div>

                </div>

                {/* Footer */}
                <p className="mt-6 text-center text-xs text-slate-500">
                    © 2026 EduManage. All rights reserved.
                </p>

            </div>
        </div>
    );
}