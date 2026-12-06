import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import {
  ClipboardCheck,
  ArrowRight,
  BarChart3,
  GraduationCap,
  Users,
  ClipboardList,
  CalendarOff,
} from "lucide-react";

import { requireRole } from "@/lib/authorization";

// REPORT CONFIGURATION

const reports = [
  {
    title: "Attendance Reports",
    description:
      "View student-wise, class-wise and subject-wise attendance reports.",
    href: "/admin/reports/attendance",
    icon: ClipboardCheck,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Student Reports",
    description:
      "View student details, department-wise and class-wise student records.",
    href: "/admin/reports/students",
    icon: GraduationCap,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Teacher Reports",
    description:
      "View teacher details, departments, qualifications and teaching assignments.",
    href: "/admin/reports/teachers",
    icon: Users,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Academic Performance",
    description:
      "View examination results, student marks, pass percentage and academic performance.",
    href: "/admin/reports/academic",
    icon: BarChart3,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Assignment Reports",
    description:
      "View assignments, student submissions and evaluation records.",
    href: "/admin/reports/assignments",
    icon: ClipboardList,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "Leave Reports",
    description:
      "View student leave requests, approvals, rejections and pending applications.",
    href: "/admin/reports/leaves",
    icon: CalendarOff,
    color: "bg-rose-100 text-rose-600",
  },
];

// REPORTS CONTENT

async function ReportsContent() {
  await connection();

  await requireRole("ADMIN");

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Reports & Analytics
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View and analyze academic and
          administrative information.
        </p>
      </div>

      {/* REPORT CARDS */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">

        {reports.map((report) => {
          const Icon = report.icon;

          return (
            <Link
              key={report.href}
              href={report.href}
              className="flex flex-col rounded-xl border bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md"
            >

              {/* REPORT ICON */}

              <div
                className={`mb-4 inline-flex w-fit rounded-lg p-3 ${report.color}`}
              >
                <Icon size={28} />
              </div>

              {/* REPORT TITLE */}

              <h2 className="text-lg font-semibold text-slate-800">
                {report.title}
              </h2>

              {/* REPORT DESCRIPTION */}

              <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                {report.description}
              </p>

              {/* VIEW REPORT */}

              <div className="mt-5 flex items-center gap-2 text-sm font-medium text-blue-600">
                View Report
                <ArrowRight size={16} />
              </div>

            </Link>
          );
        })}

      </div>

    </div>
  );
}

// REPORTS PAGE

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500">
          Loading reports...
        </div>
      }
    >
      <ReportsContent />
    </Suspense>
  );
}