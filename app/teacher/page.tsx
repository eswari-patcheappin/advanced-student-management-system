import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import {
  School,
  BookOpen,
  GraduationCap,
  ClipboardList,
  ArrowRight,
} from "lucide-react";

import { requireTeacher } from "@/lib/teacherAuthorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Student from "@/models/Student";

import StatCard from "@/components/StatCard";

async function TeacherContent() {
  await connection();

  const { session, teacher } = await requireTeacher();

  const assignments = await TeachingAssignment.find({
    teacher: teacher._id,
  }).select("class subject");

  const classIds = [
    ...new Set(
      assignments.map((item) => item.class.toString())
    ),
  ];

  const subjectIds = [
    ...new Set(
      assignments.map((item) => item.subject.toString())
    ),
  ];

  const studentCount = await Student.countDocuments({
    class: { $in: classIds },
  });

  return (
    <div className="space-y-6">
      {/* Welcome Section */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Teacher Dashboard
        </h1>

        <p className="mt-1 text-slate-500">
          Welcome back, {session.user.name}
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Classes"
          value={classIds.length}
          icon={School}
          color="blue"
        />

        <StatCard
          title="Assigned Subjects"
          value={subjectIds.length}
          icon={BookOpen}
          color="green"
        />

        <StatCard
          title="Total Students"
          value={studentCount}
          icon={GraduationCap}
          color="orange"
        />

        <StatCard
          title="Teaching Assignments"
          value={assignments.length}
          icon={ClipboardList}
          color="purple"
        />
      </div>

      {/* Quick Actions */}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Quick Actions
        </h2>

        <Link
          href="/teacher/classes"
          className="flex items-center justify-between rounded-lg border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <School size={24} />
            </div>

            <div>
              <h3 className="font-medium text-slate-800">
                My Classes
              </h3>

              <p className="text-sm text-slate-500">
                View assigned classes and subjects
              </p>
            </div>
          </div>

          <ArrowRight
            size={20}
            className="text-slate-400"
          />
        </Link>
      </div>
    </div>
  );
}

export default function TeacherPage() {
  return (
    <Suspense fallback={<p>Loading Teacher Portal...</p>}>
      <TeacherContent />
    </Suspense>
  );
}