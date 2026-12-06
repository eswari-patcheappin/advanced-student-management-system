"use client";

import { useState } from "react";

import {
  CalendarDays,
  BookOpen,
  Clock,
  MapPin,
  Search,
  ClipboardList,
  CheckCircle,
  GraduationCap,
  Info,
} from "lucide-react";

type ExamSchedule = {
  id: string;
  examId: string;
  examName: string;
  examType: string;
  examStatus: "PUBLISHED" | "COMPLETED";
  academicYear: string;
  semester: number;
  className: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  examDate: string;
  startTime: string;
  endTime: string;
  room: string;
  maxMarks: number;
  passingMarks: number;
  instructions: string;
};

type Props = {
  schedules: ExamSchedule[];
  role: "TEACHER" | "STUDENT";
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";

  return `${hours % 12 || 12}:${String(minutes).padStart(
    2,
    "0"
  )} ${period}`;
}

export default function ExamTimetable({
  schedules,
  role,
}: Props) {
  const [search, setSearch] = useState("");

  const [examFilter, setExamFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [yearFilter, setYearFilter] =
    useState("");

  const [semesterFilter, setSemesterFilter] =
    useState("");

  // UNIQUE EXAMINATIONS

  const exams = Array.from(
    new Map(
      schedules.map((item) => [
        item.examId,
        {
          id: item.examId,
          name: item.examName,
          academicYear: item.academicYear,
          semester: item.semester,
        },
      ])
    ).values()
  );

  const academicYears = Array.from(
    new Set(
      schedules.map((item) => item.academicYear)
    )
  ).sort().reverse();

  // FILTER SCHEDULES

  const filteredSchedules = schedules.filter(
    (item) => {
      const matchesSearch =
        `${item.examName} ${item.subjectName} ${item.subjectCode} ${item.className} ${item.teacherName} ${item.room}`
          .toLowerCase()
          .includes(search.toLowerCase().trim());

      return (
        matchesSearch &&
        (!examFilter ||
          item.examId === examFilter) &&
        (!statusFilter ||
          item.examStatus === statusFilter) &&
        (!yearFilter ||
          item.academicYear === yearFilter) &&
        (!semesterFilter ||
          item.semester.toString() === semesterFilter)
      );
    }
  );

  // STATISTICS

  const statistics = [
    {
      title: "Total Schedules",
      value: schedules.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Published",
      value: schedules.filter(
        (item) => item.examStatus === "PUBLISHED"
      ).length,
      icon: CalendarDays,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Completed",
      value: schedules.filter(
        (item) => item.examStatus === "COMPLETED"
      ).length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Subjects",
      value: new Set(
        schedules.map((item) => item.subjectCode)
      ).size,
      icon: BookOpen,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  function clearFilters() {
    setSearch("");
    setExamFilter("");
    setStatusFilter("");
    setYearFilter("");
    setSemesterFilter("");
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {role === "TEACHER"
            ? "My Examination Schedules"
            : "Exam Timetable"}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {role === "TEACHER"
            ? "View examinations for your assigned classes and subjects."
            : "View examination schedules for your class."}
        </p>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className={`rounded-lg p-3 ${item.color}`}>
                <Icon size={24} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  {item.title}
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  {item.value}
                </h2>
              </div>
            </div>
          );
        })}

      </div>

      {/* SEARCH AND FILTERS */}

      <div className="space-y-4 rounded-xl border bg-white p-4">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search examinations..."
              className={`${inputStyle} pl-10`}
            />

          </div>

          <select
            aria-label="Filter by examination"
            value={examFilter}
            onChange={(e) =>
              setExamFilter(e.target.value)
            }
            className={inputStyle}
          >

            <option value="">All Examinations</option>

            {exams.map((exam) => (
              <option
                key={exam.id}
                value={exam.id}
              >
                {exam.name} - {exam.academicYear}
                {" "}(Sem {exam.semester})
              </option>
            ))}

          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className={inputStyle}
          >
            <option value="">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            aria-label="Filter by academic year"
            value={yearFilter}
            onChange={(e) =>
              setYearFilter(e.target.value)
            }
            className={inputStyle}
          >

            <option value="">All Academic Years</option>

            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}

          </select>

          <select
            aria-label="Filter by semester"
            value={semesterFilter}
            onChange={(e) =>
              setSemesterFilter(e.target.value)
            }
            className={inputStyle}
          >

            <option value="">All Semesters</option>

            {Array.from(
              { length: 8 },
              (_, index) => index + 1
            ).map((semester) => (
              <option
                key={semester}
                value={semester}
              >
                Semester {semester}
              </option>
            ))}

          </select>

        </div>

        <div className="flex items-center justify-between">

          <p className="text-sm text-slate-500">
            Showing {filteredSchedules.length} of{" "}
            {schedules.length} schedules
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-blue-600"
          >
            Clear Filters
          </button>

        </div>

      </div>

      {/* EXAMINATION CARDS */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {filteredSchedules.map((item) => (

          <div
            key={item.id}
            className="overflow-hidden rounded-xl border bg-white shadow-sm"
          >

            {/* CARD HEADER */}

            <div className="border-b bg-slate-50 p-5">

              <div className="flex items-start justify-between gap-3">

                <div>

                  <p className="text-xs font-medium text-blue-600">
                    {item.examName}
                  </p>

                  <h2 className="mt-1 text-lg font-semibold text-slate-800">
                    {item.subjectName}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.subjectCode} · {item.examType}
                  </p>

                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.examStatus === "PUBLISHED"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {item.examStatus}
                </span>

              </div>

            </div>

            {/* EXAM DETAILS */}

            <div className="space-y-5 p-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="flex items-start gap-3">

                  <CalendarDays
                    size={20}
                    className="mt-1 text-blue-600"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Examination Date
                    </p>

                    <p className="text-sm font-medium">
                      {formatDate(item.examDate)}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <Clock
                    size={20}
                    className="mt-1 text-blue-600"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Examination Time (IST)
                    </p>

                    <p className="text-sm font-medium">
                      {formatTime(item.startTime)} -{" "}
                      {formatTime(item.endTime)}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <MapPin
                    size={20}
                    className="mt-1 text-blue-600"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Examination Room
                    </p>

                    <p className="text-sm font-medium">
                      {item.room}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <GraduationCap
                    size={20}
                    className="mt-1 text-blue-600"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Class
                    </p>

                    <p className="text-sm font-medium">
                      {item.className}
                    </p>
                  </div>

                </div>

              </div>

              {/* ACADEMIC INFORMATION */}

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm">

                <div>
                  <p className="text-xs text-slate-500">
                    Academic Year
                  </p>
                  <p className="font-medium">
                    {item.academicYear}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Semester
                  </p>
                  <p className="font-medium">
                    Semester {item.semester}
                  </p>
                </div>

                {role === "STUDENT" && (
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500">
                      Subject Teacher
                    </p>
                    <p className="font-medium">
                      {item.teacherName}
                    </p>
                  </div>
                )}

              </div>

              {/* MARKS INFORMATION */}

              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-lg bg-blue-50 p-4 text-center">

                  <p className="text-xs text-blue-600">
                    Maximum Marks
                  </p>

                  <p className="mt-1 text-2xl font-bold text-blue-700">
                    {item.maxMarks}
                  </p>

                </div>

                <div className="rounded-lg bg-green-50 p-4 text-center">

                  <p className="text-xs text-green-600">
                    Passing Marks
                  </p>

                  <p className="mt-1 text-2xl font-bold text-green-700">
                    {item.passingMarks}
                  </p>

                </div>

              </div>

              {/* INSTRUCTIONS */}

              {item.instructions && (

                <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">

                  <Info
                    size={18}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />

                  <div>

                    <p className="text-sm font-medium text-amber-800">
                      Examination Instructions
                    </p>

                    <p className="mt-1 whitespace-pre-wrap text-sm text-amber-700">
                      {item.instructions}
                    </p>

                  </div>

                </div>

              )}

            </div>

          </div>

        ))}

      </div>

      {/* EMPTY STATE */}

      {filteredSchedules.length === 0 && (

        <div className="rounded-xl border bg-white py-16 text-center">

          <CalendarDays
            size={48}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-700">
            No examination schedules found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Published examination schedules will appear here.
          </p>

        </div>

      )}

    </div>
  );
}