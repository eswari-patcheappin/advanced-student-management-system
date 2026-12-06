"use client";

import Link from "next/link";

import {
    Suspense,
    useActionState,
    useState
} from "react";

import { useSearchParams } from "next/navigation";

import {
    ArrowLeft,
    ArrowRight,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    KeyRound
} from "lucide-react";

import {
    resetPassword,
    type PasswordResetState
} from "@/actions/passwordReset";

const initialState: PasswordResetState = {
    success: false,
    message: ""
};

function ResetPasswordContent() {

    const searchParams = useSearchParams();

    const token = searchParams.get("token") || "";

    const [showPassword, setShowPassword] = useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [state, formAction, isPending] = useActionState(
        resetPassword,
        initialState
    );

    const isValidTokenFormat = /^[a-f0-9]{64}$/.test(token);

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-100 px-4 py-10">

            <div className="w-full max-w-md">

                {/* Back to Login */}
                <Link
                    href="/login"
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Login
                </Link>

                {/* Reset Password Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">

                    {/* Heading */}
                    <div className="mb-8 flex flex-col items-center text-center">

                        <div className="mb-4 rounded-2xl bg-blue-600 p-4 shadow-md">
                            <KeyRound className="h-9 w-9 text-white" />
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Reset Password
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            Create a new password for your EduManage account.
                        </p>

                    </div>

                    {/* Invalid Token Format */}
                    {!isValidTokenFormat ? (

                        <div className="space-y-5">

                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 p-5 text-center"
                            >
                                <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />

                                <h2 className="font-semibold text-red-700">
                                    Invalid Reset Link
                                </h2>

                                <p className="mt-2 text-sm text-red-600">
                                    This password reset link is invalid.
                                    Please request a new link.
                                </p>
                            </div>

                            <Link
                                href="/forgot-password"
                                className="block rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700"
                            >
                                Request New Reset Link
                            </Link>

                        </div>

                    ) : state.success ? (

                        /* Success Message */
                        <div className="space-y-5">

                            <div
                                role="status"
                                className="rounded-xl border border-green-200 bg-green-50 p-6 text-center"
                            >
                                <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-600" />

                                <h2 className="text-lg font-bold text-green-700">
                                    Password Reset Successful
                                </h2>

                                <p className="mt-3 text-sm leading-6 text-green-700">
                                    {state.message}
                                </p>
                            </div>

                            <Link
                                href="/login"
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
                            >
                                Sign In

                                <ArrowRight className="h-4 w-4" />
                            </Link>

                        </div>

                    ) : (

                        /* Reset Password Form */
                        <form
                            action={formAction}
                            className="space-y-5"
                        >

                            {/* Hidden Reset Token */}
                            <input
                                type="hidden"
                                name="token"
                                value={token}
                            />

                            {/* New Password */}
                            <div>

                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    New Password
                                </label>

                                <div className="relative">

                                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                                    <input
                                        id="password"
                                        name="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                        className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide new password"
                                                : "Show new password"
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-blue-600"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>

                                </div>

                            </div>

                            {/* Confirm Password */}
                            <div>

                                <label
                                    htmlFor="confirmPassword"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Confirm Password
                                </label>

                                <div className="relative">

                                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                        className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide confirm password"
                                                : "Show confirm password"
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-blue-600"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>

                                </div>

                            </div>

                            {/* Password Requirements */}
                            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">

                                <h3 className="mb-2 text-sm font-semibold text-blue-800">
                                    Password Requirements
                                </h3>

                                <ul className="space-y-2 text-xs text-blue-700">

                                    <li className="flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4 shrink-0" />
                                        Minimum 8 characters
                                    </li>

                                    <li className="flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4 shrink-0" />
                                        Maximum 72 bytes
                                    </li>

                                    <li className="flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4 shrink-0" />
                                        Both passwords must match
                                    </li>

                                </ul>

                            </div>

                            {/* Error Message */}
                            {state.message && !state.success && (

                                <div
                                    role="alert"
                                    className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                                >
                                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                                    <p>{state.message}</p>
                                </div>

                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isPending}
                                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <LockKeyhole className="h-5 w-5" />

                                {isPending
                                    ? "Resetting Password..."
                                    : "Reset Password"}
                            </button>

                            {/* Request Another Link */}
                            <p className="text-center text-sm text-slate-500">
                                Link expired?{" "}

                                <Link
                                    href="/forgot-password"
                                    className="font-semibold text-blue-600 hover:underline"
                                >
                                    Request New Link
                                </Link>
                            </p>

                        </form>

                    )}

                    {/* Security Information */}
                    <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-200 pt-5">

                        <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />

                        <p className="text-xs text-slate-500">
                            Secure password reset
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

export default function ResetPassword() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50">
                    <p className="text-sm text-slate-500">
                        Loading reset password page...
                    </p>
                </div>
            }
        >
            <ResetPasswordContent />
        </Suspense>
    );
}