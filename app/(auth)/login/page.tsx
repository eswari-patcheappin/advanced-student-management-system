"use client";

import Link from "next/link";
import { Suspense, useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/actions/auth";

import {
  GraduationCap,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Mail,
  LockKeyhole,
  Users,
} from "lucide-react";

function LoginContent() {
  const searchParams = useSearchParams();
  const selectedRole = searchParams.get("role");

  const initialRole =
    selectedRole === "ADMIN" ||
    selectedRole === "TEACHER" ||
    selectedRole === "STUDENT"
      ? selectedRole
      : "";

  const [role, setRole] = useState(initialRole);

  const [showPassword, setShowPassword] = useState(false);

  const [error, formAction, isPending] = useActionState(
    loginAction,
    ""
  );

  const roleName =
    role === "ADMIN"
      ? "Admin"
      : role === "TEACHER"
        ? "Teacher"
        : role === "STUDENT"
          ? "Student"
          : "";

  const RoleIcon =
    role === "ADMIN"
      ? ShieldCheck
      : role === "TEACHER"
        ? Users
        : GraduationCap;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-100 px-4 py-10">

      <div className="w-full max-w-md">

        {/* Back to Home */}
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">

          {/* Logo and Heading */}
          <div className="mb-8 flex flex-col items-center text-center">

            <div className="mb-4 rounded-2xl bg-blue-600 p-4 shadow-md">
              <RoleIcon className="h-9 w-9 text-white" />
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              EduManage
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Student Management System
            </p>

            <h2 className="mt-6 text-xl font-bold text-slate-900">
              {roleName ? `${roleName} Login` : "Welcome Back"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Sign in to access your dashboard
            </p>

          </div>

          {/* Login Form */}
          <form action={formAction} className="space-y-5">

            {/* Role Selection */}
            <div>
              <label
                htmlFor="role"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Login as
              </label>

              <select
                id="role"
                name="role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="" disabled>
                  Select your role
                </option>

                <option value="ADMIN">Admin</option>

                <option value="TEACHER">Teacher</option>

                <option value="STUDENT">Student</option>

              </select>
            </div>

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
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {/* Show / Hide Password */}
                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:text-blue-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>

              </div>

              {/* Forgot Password */}
              <div className="mt-3 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

            </div>

            {/* Error Message */}
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Signing in..." : "Sign In"}
            </button>

          </form>

          {/* Security Information */}
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-200 pt-5">

            <ShieldCheck className="h-4 w-4 text-slate-400" />

            <p className="text-xs text-slate-500">
              Secure role-based authentication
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

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">
            Loading login page...
          </p>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}