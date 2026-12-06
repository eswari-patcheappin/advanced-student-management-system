"use client";

import Link from "next/link";
import { useState } from "react";
import {
  GraduationCap,
  ShieldCheck,
  Users,
  ChevronDown,
  ArrowRight,
  ClipboardCheck,
  BookOpen,
  CalendarDays,
  FileText,
  ChartColumn,
  CloudUpload,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";

const portals = [
  {
    name: "Admin",
    role: "ADMIN",
    icon: ShieldCheck,
    description:
      "Manage departments, classes, teachers, students, examinations and reports.",
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    name: "Teacher",
    role: "TEACHER",
    icon: Users,
    description:
      "Manage attendance, assignments, study materials, marks and leave requests.",
    color: "bg-green-100 text-green-600",
  },
  {
    name: "Student",
    role: "STUDENT",
    icon: GraduationCap,
    description:
      "Access attendance, assignments, timetables, study materials and results.",
    color: "bg-blue-100 text-blue-600",
  },
];

const features = [
  {
    title: "Attendance Management",
    description:
      "Track student attendance and monitor attendance percentages.",
    icon: ClipboardCheck,
  },
  {
    title: "Assignment Management",
    description:
      "Create assignments, submit answers and evaluate student performance.",
    icon: BookOpen,
  },
  {
    title: "Study Materials",
    description:
      "Upload and access academic resources through cloud storage.",
    icon: CloudUpload,
  },
  {
    title: "Examinations & Results",
    description:
      "Manage examination schedules, marks and academic results.",
    icon: FileText,
  },
  {
    title: "Leave Management",
    description:
      "Apply for leave and track approval or rejection status.",
    icon: CalendarDays,
  },
  {
    title: "Reports & Analytics",
    description:
      "Access academic reports with filtering, CSV export and printing.",
    icon: ChartColumn,
  },
];

export default function Home() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                EduManage
              </h1>

              <p className="text-xs text-slate-500">
                Student Management System
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#home"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Home
            </a>

            <a
              href="#portals"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Portals
            </a>

            <a
              href="#features"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Features
            </a>
          </nav>

          {/* Desktop Login Dropdown */}
          <div className="relative hidden md:block">
            <button
              type="button"
              aria-expanded={loginOpen}
              aria-controls="login-dropdown"
              onClick={() => setLoginOpen(!loginOpen)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Login

              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  loginOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {loginOpen && (
              <div
                id="login-dropdown"
                className="absolute right-0 mt-3 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
              >
                {portals.map((portal) => (
                  <Link
                    key={portal.role}
                    href={`/login?role=${portal.role}`}
                    onClick={() => setLoginOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-600"
                  >
                    <portal.icon className="h-5 w-5" />

                    {portal.name} Login
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-slate-700 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="space-y-4 border-t border-slate-200 bg-white px-6 py-5 md:hidden"
          >
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium"
            >
              Home
            </a>

            <a
              href="#portals"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium"
            >
              Portals
            </a>

            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium"
            >
              Features
            </a>

            <div className="space-y-2 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Login as
              </p>

              {portals.map((portal) => (
                <Link
                  key={portal.role}
                  href={`/login?role=${portal.role}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm font-medium hover:bg-blue-50"
                >
                  <portal.icon className="h-5 w-5 text-blue-600" />

                  {portal.name} Login
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <main>

        {/* Hero Section */}
        <section
          id="home"
          className="scroll-mt-24 bg-gradient-to-br from-blue-50 via-white to-indigo-50"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">

            {/* Hero Content */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                <GraduationCap className="h-4 w-4" />

                Smart Education Management
              </span>

              <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Empowering Education,
                <span className="block text-blue-600">
                  Simplifying Management.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                A unified platform connecting administrators, teachers
                and students to simplify academic operations and improve
                the learning experience.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#portals"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700"
                >
                  Get Started

                  <ArrowRight className="h-5 w-5" />
                </a>

                <a
                  href="#features"
                  className="rounded-xl border border-slate-300 bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  Role-Based Access
                </span>

                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  Cloud Integration
                </span>

                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  Centralized Data
                </span>
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="relative">
              <div className="rounded-3xl bg-blue-600 p-6 shadow-2xl sm:p-8">

                <div className="mb-6 flex items-center gap-3 text-white">
                  <GraduationCap className="h-10 w-10" />

                  <div>
                    <h3 className="text-2xl font-bold">
                      EduManage
                    </h3>

                    <p className="text-sm text-blue-100">
                      Academic Management Platform
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      icon: Users,
                      title: "Students",
                      description: "Student records",
                    },
                    {
                      icon: GraduationCap,
                      title: "Teachers",
                      description: "Faculty management",
                    },
                    {
                      icon: ClipboardCheck,
                      title: "Attendance",
                      description: "Daily tracking",
                    },
                    {
                      icon: ChartColumn,
                      title: "Reports",
                      description: "Academic insights",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl bg-white p-4 shadow-sm sm:p-5"
                    >
                      <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3">
                        <item.icon className="h-6 w-6 text-blue-600" />
                      </div>

                      <h4 className="font-bold text-slate-900">
                        {item.title}
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-blue-500 p-4 text-white">
                  <ShieldCheck className="h-7 w-7 shrink-0" />

                  <div>
                    <p className="text-sm font-semibold">
                      Role-Based Authentication
                    </p>

                    <p className="text-xs text-blue-100">
                      Dedicated access for every user
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Portals Section */}
        <section
          id="portals"
          className="scroll-mt-24 px-6 py-20"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mb-12 text-center">
              <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Role-Based Access
              </span>

              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Choose Your Portal
              </h2>

              <p className="mt-4 text-slate-500">
                Access the platform according to your assigned role.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {portals.map((portal) => (
                <div
                  key={portal.role}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div
                    className={`mb-6 w-fit rounded-2xl p-4 ${portal.color}`}
                  >
                    <portal.icon className="h-8 w-8" />
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {portal.name} Portal
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                    {portal.description}
                  </p>

                  <Link
                    href={`/login?role=${portal.role}`}
                    className="mt-6 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white"
                  >
                    {portal.name} Login

                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="scroll-mt-24 bg-slate-50 px-6 py-20"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mb-12 text-center">
              <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Our Features
              </span>

              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Everything You Need in One Place
              </h2>

              <p className="mt-4 text-slate-500">
                Simplify academic and administrative activities.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3">
                    <feature.icon className="h-7 w-7 text-blue-600" />
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call To Action */}
        <section className="bg-blue-600 px-6 py-16 text-center text-white">
          <h2 className="text-3xl font-bold">
            Ready to Get Started?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-blue-100">
            Access your dedicated portal and manage your academic
            activities with EduManage.
          </p>

          <a
            href="#portals"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            Choose Your Portal

            <ArrowRight className="h-5 w-5" />
          </a>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 px-6 py-8 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">

          <div className="flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-blue-400" />

            <div>
              <h3 className="font-bold">
                EduManage
              </h3>

              <p className="text-xs text-slate-400">
                Student Management System
              </p>
            </div>
          </div>

          <p className="text-center text-sm text-slate-400">
            © 2026 EduManage. All rights reserved.
          </p>

        </div>
      </footer>
    </div>
  );
}