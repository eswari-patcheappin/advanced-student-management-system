import { Suspense } from "react";
import { connection } from "next/server";

import {
  School,
  BookOpen,
  GraduationCap,
  CalendarDays,
} from "lucide-react";

import { requireTeacher } from "@/lib/teacherAuthorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import Department from "@/models/Department";
import Student from "@/models/Student";

async function MyClassesContent() {
  await connection();

  const { teacher } = await requireTeacher();

  const assignments = await TeachingAssignment.find({
    teacher: teacher._id,
  })
    .populate({
      path: "class",
      model: Class,
      select: "name year section department",
      populate: {
        path: "department",
        model: Department,
        select: "name",
      },
    })
    .populate({
      path: "subject",
      model: Subject,
      select: "name code credits type",
    })
    .sort({
      academicYear: -1,
      semester: 1,
    });

  const validAssignments = assignments.filter(
    (item) => item.class && item.subject
  );

  const classIds = [
    ...new Set(
      validAssignments.map((item) =>
        item.class._id.toString()
      )
    ),
  ];

  const subjectIds = [
    ...new Set(
      validAssignments.map((item) =>
        item.subject._id.toString()
      )
    ),
  ];

  const studentCount = await Student.countDocuments({
    class: {
      $in: classIds,
    },
  });

  const groupedClasses = await Promise.all(
    classIds.map(async (classId) => {
      const classAssignments = validAssignments.filter(
        (item) =>
          item.class._id.toString() === classId
      );

      const firstAssignment = classAssignments[0];

      const totalStudents = await Student.countDocuments({
        class: classId,
      });

      return {
        id: classId,

        name: firstAssignment.class.name,

        department:
          firstAssignment.class.department?.name ??
          "Not Assigned",

        year: firstAssignment.class.year,

        section: firstAssignment.class.section,

        academicYear: firstAssignment.academicYear,

        totalStudents,

        subjects: classAssignments.map((item) => ({
          id: item._id.toString(),
          name: item.subject.name,
          code: item.subject.code,
          credits: item.subject.credits,
          type: item.subject.type,
          semester: item.semester,
        })),
      };
    })
  );

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Classes
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your assigned classes and subjects.
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <School size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Assigned Classes
            </p>

            <h2 className="text-2xl font-bold">
              {classIds.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <BookOpen size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Assigned Subjects
            </p>

            <h2 className="text-2xl font-bold">
              {subjectIds.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
            <GraduationCap size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Students
            </p>

            <h2 className="text-2xl font-bold">
              {studentCount}
            </h2>
          </div>
        </div>
      </div>

      {/* Assigned Classes */}

      {groupedClasses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">

          <School
            size={48}
            className="mx-auto mb-4 text-slate-300"
          />

          <h2 className="text-lg font-semibold text-slate-700">
            No Classes Assigned
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Your assigned classes and subjects will appear
            here once the administrator assigns them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {groupedClasses.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >

              {/* Class Header */}

              <div className="border-b border-slate-200 bg-slate-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                    <School size={24} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                      {item.name}
                    </h2>

                    <p className="text-sm text-slate-500">
                      {item.department}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                    Year {item.year}
                  </span>

                  <span className="rounded-full bg-purple-100 px-3 py-1 text-purple-700">
                    Section {item.section}
                  </span>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                    {item.totalStudents} Students
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                  <CalendarDays size={16} />
                  {item.academicYear}
                </div>
              </div>

              {/* Assigned Subjects */}

              <div className="p-5">

                <h3 className="mb-4 font-semibold text-slate-700">
                  Assigned Subjects ({item.subjects.length})
                </h3>

                <div className="space-y-3">

                  {item.subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
                    >

                      <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                        <BookOpen size={20} />
                      </div>

                      <div className="flex-1">

                        <h4 className="font-medium text-slate-800">
                          {subject.name}
                        </h4>

                        <p className="text-xs text-slate-500">
                          {subject.code} · Semester{" "}
                          {subject.semester}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {subject.credits} Credits
                        </p>
                      </div>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {subject.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyClassesPage() {
  return (
    <Suspense fallback={<p>Loading assigned classes...</p>}>
      <MyClassesContent />
    </Suspense>
  );
}