"use client";

import { useState } from "react";

import {
  BookOpen,
  Users,
  Search,
  GraduationCap,
  UserRound,
  CalendarDays,
  Layers,
} from "lucide-react";

type SubjectItem = {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  departmentName: string;
  teacherId: string;
  teacherName: string;
  semester: number;
  credits: number;
  type: "THEORY" | "PRACTICAL";
  academicYear: string;
};

type Props = {
  subjects: SubjectItem[];
};

export default function StudentSubjects({
  subjects,
}: Props) {
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("ALL");
  const [subjectType, setSubjectType] = useState("ALL");

  // SUMMARY COUNTS

  const totalSubjects = new Set(
    subjects.map((item) => item.subjectId)
  ).size;

  const totalTeachers = new Set(
    subjects
      .filter((item) => item.teacherId)
      .map((item) => item.teacherId)
  ).size;

  // AVAILABLE SEMESTERS

  const semesters = [
    ...new Set(
      subjects.map((item) => item.semester)
    ),
  ].sort((a, b) => a - b);

  // SEARCH AND FILTER

  const filteredSubjects = subjects.filter((item) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      item.subjectName.toLowerCase().includes(keyword) ||
      item.subjectCode.toLowerCase().includes(keyword) ||
      item.teacherName.toLowerCase().includes(keyword);

    const matchesSemester =
      semester === "ALL" ||
      item.semester.toString() === semester;

    const matchesType =
      subjectType === "ALL" ||
      item.type === subjectType;

    return (
      matchesSearch &&
      matchesSemester &&
      matchesType
    );
  });

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          My Subjects
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your assigned subjects and teachers.
        </p>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Total Subjects
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {totalSubjects}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
              <BookOpen size={28} />
            </div>

          </div>

        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Assigned Teachers
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {totalTeachers}
              </h2>
            </div>

            <div className="rounded-xl bg-green-50 p-4 text-green-600">
              <Users size={28} />
            </div>

          </div>

        </div>

      </div>

      {/* SEARCH AND FILTERS */}

      <div className="rounded-xl border border-slate-200 bg-white p-4">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          {/* SEARCH */}

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search subjects"
              placeholder="Search subjects..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
            />

          </div>

          {/* SEMESTER FILTER */}

          <select
            aria-label="Filter by semester"
            value={semester}
            onChange={(event) =>
              setSemester(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
          >

            <option value="ALL">
              All Semesters
            </option>

            {semesters.map((item) => (
              <option key={item} value={item}>
                Semester {item}
              </option>
            ))}

          </select>

          {/* SUBJECT TYPE FILTER */}

          <select
            aria-label="Filter by subject type"
            value={subjectType}
            onChange={(event) =>
              setSubjectType(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
          >

            <option value="ALL">
              All Subject Types
            </option>

            <option value="THEORY">
              Theory
            </option>

            <option value="PRACTICAL">
              Practical
            </option>

          </select>

        </div>

      </div>

      {/* SECTION HEADING */}

      <div className="flex items-center justify-between">

        <h2 className="text-lg font-semibold text-slate-900">
          Assigned Subjects
        </h2>

        <span className="text-sm text-slate-500">
          {filteredSubjects.length} assignments
        </span>

      </div>

      {/* EMPTY STATE */}

      {filteredSubjects.length === 0 ? (

        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">

          <BookOpen
            size={48}
            className="mx-auto mb-4 text-slate-300"
          />

          <h3 className="font-semibold text-slate-700">
            No subjects found
          </h3>

          <p className="mt-2 text-sm text-slate-500">

            {subjects.length === 0
              ? "No subjects have been assigned to your class yet."
              : "Try changing your search or filters."}

          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">

          {filteredSubjects.map((item) => (

            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
            >

              {/* SUBJECT HEADER */}

              <div className="flex items-start gap-3">

                <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
                  <BookOpen size={24} />
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="break-words font-semibold text-slate-900">
                    {item.subjectName}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.subjectCode}
                  </p>

                </div>

              </div>

              {/* SUBJECT TYPE */}

              <div className="mt-4">

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.type === "THEORY"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-purple-50 text-purple-700"
                  }`}
                >
                  {item.type === "THEORY"
                    ? "Theory"
                    : "Practical"}
                </span>

              </div>

              {/* SUBJECT DETAILS */}

              <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">

                {/* TEACHER */}

                <div className="flex items-start gap-3">

                  <UserRound
                    size={18}
                    className="mt-1 shrink-0 text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Assigned Teacher
                    </p>

                    <p className="text-sm font-medium text-slate-800">
                      {item.teacherName}
                    </p>
                  </div>

                </div>

                {/* DEPARTMENT */}

                <div className="flex items-start gap-3">

                  <GraduationCap
                    size={18}
                    className="mt-1 shrink-0 text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Department
                    </p>

                    <p className="text-sm font-medium text-slate-800">
                      {item.departmentName}
                    </p>
                  </div>

                </div>

                {/* SEMESTER AND CREDITS */}

                <div className="grid grid-cols-2 gap-3">

                  <div className="flex items-start gap-2">

                    <Layers
                      size={17}
                      className="mt-1 text-slate-400"
                    />

                    <div>
                      <p className="text-xs text-slate-500">
                        Semester
                      </p>

                      <p className="text-sm font-medium text-slate-800">
                        {item.semester}
                      </p>
                    </div>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Credits
                    </p>

                    <p className="text-sm font-medium text-slate-800">
                      {item.credits}
                    </p>

                  </div>

                </div>

                {/* ACADEMIC YEAR */}

                <div className="flex items-start gap-3">

                  <CalendarDays
                    size={18}
                    className="mt-1 shrink-0 text-slate-400"
                  />

                  <div>

                    <p className="text-xs text-slate-500">
                      Academic Year
                    </p>

                    <p className="text-sm font-medium text-slate-800">
                      {item.academicYear}
                    </p>

                  </div>

                </div>

              </div>

            </article>

          ))}

        </div>

      )}

    </div>
  );
}