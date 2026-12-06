"use client";

import { useState } from "react";

import {
  GraduationCap,
  Trophy,
  BookOpen,
  CheckCircle,
  XCircle,
  Printer,
  Eye,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";

type SubjectResult = {
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  passingMarks: number;
  marksObtained: number | null;
  attendanceStatus: "PRESENT" | "ABSENT";
  resultStatus: "PASS" | "FAIL" | "ABSENT";
};

type ResultItem = {
  id: string;
  examName: string;
  examType: string;
  className: string;
  academicYear: string;
  semester: number;
  subjects: SubjectResult[];
  totalSubjects: number;
  totalMarks: number;
  totalMaxMarks: number;
  percentage: number;
  passedSubjects: number;
  failedSubjects: number;
  absentSubjects: number;
  overallResult: "PASS" | "FAIL";
  publishedAt: string | null;
};

type StudentDetails = {
  name: string;
  admissionNumber: string;
  rollNumber: string;
  departmentName: string;
};

type Props = {
  student: StudentDetails;
  results: ResultItem[];
};

export default function StudentResults({
  student,
  results,
}: Props) {
  const [academicYear, setAcademicYear] =
    useState("ALL");

  const [semester, setSemester] =
    useState("ALL");

  const [resultFilter, setResultFilter] =
    useState("ALL");

  const [selectedResultId, setSelectedResultId] =
    useState<string | null>(null);

  const selectedResult = results.find(
    (result) => result.id === selectedResultId
  );

  const academicYears = [
    ...new Set(
      results.map((result) => result.academicYear)
    ),
  ].sort().reverse();

  const semesters = [
    ...new Set(
      results.map((result) => result.semester)
    ),
  ].sort((a, b) => a - b);

  const filteredResults = results.filter(
    (result) =>
      (academicYear === "ALL" ||
        result.academicYear === academicYear) &&
      (semester === "ALL" ||
        result.semester === Number(semester)) &&
      (resultFilter === "ALL" ||
        result.overallResult === resultFilter)
  );

  const passedExams = filteredResults.filter(
    (result) => result.overallResult === "PASS"
  ).length;

  const failedExams = filteredResults.filter(
    (result) => result.overallResult === "FAIL"
  ).length;

  const averagePercentage =
    filteredResults.length > 0
      ? filteredResults.reduce(
          (sum, result) => sum + result.percentage,
          0
        ) / filteredResults.length
      : 0;

  function formatDate(date: string | null) {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(date));
  }

  // INDIVIDUAL MARK SHEET

  if (selectedResult) {
    return (
      <div className="space-y-6">

        {/* MARK SHEET ACTIONS */}

        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            onClick={() => setSelectedResultId(null)}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm"
          >
            <ArrowLeft size={17} />
            Back to Results
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
          >
            <Printer size={17} />
            Print Mark Sheet
          </button>
        </div>

        {/* PRINTABLE MARK SHEET */}

        <div
          id="student-marksheet"
          className="mx-auto max-w-5xl rounded-xl border bg-white p-6 shadow-sm md:p-10"
        >

          {/* HEADER */}

          <div className="border-b-2 border-blue-600 pb-6 text-center">
            <GraduationCap
              size={45}
              className="mx-auto text-blue-600"
            />

            <h1 className="mt-3 text-2xl font-bold text-slate-800">
              EduManage
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Student Management System
            </p>

            <h2 className="mt-5 text-xl font-bold uppercase tracking-wide">
              Examination Mark Sheet
            </h2>

            <p className="mt-2 font-medium text-blue-600">
              {selectedResult.examName}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Academic Year {selectedResult.academicYear}
              {" · Semester "}
              {selectedResult.semester}
            </p>
          </div>

          {/* STUDENT INFORMATION */}

          <div className="grid grid-cols-1 gap-4 border-b py-6 sm:grid-cols-2">
            {[
              {
                label: "Student Name",
                value: student.name,
              },
              {
                label: "Admission Number",
                value: student.admissionNumber,
              },
              {
                label: "Roll Number",
                value: student.rollNumber,
              },
              {
                label: "Department",
                value: student.departmentName,
              },
              {
                label: "Class",
                value: selectedResult.className,
              },
              {
                label: "Published Date",
                value: formatDate(
                  selectedResult.publishedAt
                ),
              },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 font-semibold">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* SUBJECT-WISE MARKS */}

          <div className="mt-6 overflow-x-auto">
            <h3 className="mb-4 font-bold">
              Subject-wise Marks
            </h3>

            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border p-3">
                    Subject Code
                  </th>

                  <th className="border p-3">
                    Subject Name
                  </th>

                  <th className="border p-3 text-center">
                    Maximum
                  </th>

                  <th className="border p-3 text-center">
                    Passing
                  </th>

                  <th className="border p-3 text-center">
                    Obtained
                  </th>

                  <th className="border p-3 text-center">
                    Result
                  </th>
                </tr>
              </thead>

              <tbody>
                {selectedResult.subjects.map(
                  (subject, index) => (
                    <tr
                      key={`${subject.subjectCode}-${index}`}
                    >
                      <td className="border p-3">
                        {subject.subjectCode}
                      </td>

                      <td className="border p-3 font-medium">
                        {subject.subjectName}
                      </td>

                      <td className="border p-3 text-center">
                        {subject.maxMarks}
                      </td>

                      <td className="border p-3 text-center">
                        {subject.passingMarks}
                      </td>

                      <td className="border p-3 text-center font-semibold">
                        {subject.marksObtained ?? "—"}
                      </td>

                      <td
                        className={`border p-3 text-center font-semibold ${
                          subject.resultStatus === "PASS"
                            ? "text-green-600"
                            : subject.resultStatus === "FAIL"
                              ? "text-red-600"
                              : "text-orange-600"
                        }`}
                      >
                        {subject.resultStatus}
                      </td>
                    </tr>
                  )
                )}
              </tbody>

              <tfoot className="bg-slate-50 font-bold">
                <tr>
                  <td colSpan={2} className="border p-3">
                    Total Marks
                  </td>

                  <td className="border p-3 text-center">
                    {selectedResult.totalMaxMarks}
                  </td>

                  <td className="border p-3 text-center">
                    —
                  </td>

                  <td className="border p-3 text-center">
                    {selectedResult.totalMarks}
                  </td>

                  <td className="border p-3" />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* RESULT SUMMARY */}

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {[
              {
                label: "Total Subjects",
                value: selectedResult.totalSubjects,
              },
              {
                label: "Passed Subjects",
                value: selectedResult.passedSubjects,
              },
              {
                label: "Failed Subjects",
                value: selectedResult.failedSubjects,
              },
              {
                label: "Absent Subjects",
                value: selectedResult.absentSubjects,
              },
              {
                label: "Total Marks",
                value: `${selectedResult.totalMarks}/${selectedResult.totalMaxMarks}`,
              },
              {
                label: "Percentage",
                value: `${selectedResult.percentage.toFixed(2)}%`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border bg-slate-50 p-4"
              >
                <p className="text-xs text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 text-xl font-bold">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* OVERALL RESULT */}

          <div
            className={`mt-6 rounded-lg border p-5 text-center ${
              selectedResult.overallResult === "PASS"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <p className="text-sm font-medium">
              Overall Result
            </p>

            <p className="mt-2 text-3xl font-bold">
              {selectedResult.overallResult}
            </p>
          </div>

          {/* FOOTER */}

          <div className="mt-8 border-t pt-5 text-center">
            <p className="text-xs text-slate-500">
              This is a system-generated examination
              result statement.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Result Reference: {selectedResult.id}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // STUDENT RESULTS LIST

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Results
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your published examination results
          and academic performance.
        </p>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            title: "Published Results",
            value: filteredResults.length,
            icon: BookOpen,
            color: "text-blue-600",
          },
          {
            title: "Passed Exams",
            value: passedExams,
            icon: CheckCircle,
            color: "text-green-600",
          },
          {
            title: "Failed Exams",
            value: failedExams,
            icon: XCircle,
            color: "text-red-600",
          },
          {
            title: "Average Percentage",
            value: filteredResults.length
              ? `${averagePercentage.toFixed(2)}%`
              : "—",
            icon: Trophy,
            color: "text-orange-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <Icon
                size={24}
                className={item.color}
              />

              <p className="mt-3 text-sm text-slate-500">
                {item.title}
              </p>

              <p className="mt-1 text-2xl font-bold">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* FILTERS */}

      <div className="grid gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">
        <select
          value={academicYear}
          onChange={(event) =>
            setAcademicYear(event.target.value)
          }
          className="rounded-lg border px-4 py-3 text-sm"
        >
          <option value="ALL">
            All Academic Years
          </option>

          {academicYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <select
          value={semester}
          onChange={(event) =>
            setSemester(event.target.value)
          }
          className="rounded-lg border px-4 py-3 text-sm"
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

        <select
          value={resultFilter}
          onChange={(event) =>
            setResultFilter(event.target.value)
          }
          className="rounded-lg border px-4 py-3 text-sm"
        >
          <option value="ALL">All Results</option>
          <option value="PASS">Passed</option>
          <option value="FAIL">Failed</option>
        </select>
      </div>

      {/* RESULT CARDS */}

      <div className="grid gap-5 lg:grid-cols-2">
        {filteredResults.map((result) => (
          <div
            key={result.id}
            className="rounded-xl border bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">
                  {result.examName}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {result.className}
                  {" · Semester "}
                  {result.semester}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {result.academicYear}
                  {" · "}
                  {result.examType}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  result.overallResult === "PASS"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {result.overallResult}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-xs text-blue-600">
                  Total Marks
                </p>

                <p className="mt-1 text-xl font-bold text-blue-700">
                  {result.totalMarks}/{result.totalMaxMarks}
                </p>
              </div>

              <div className="rounded-lg bg-purple-50 p-4">
                <p className="text-xs text-purple-600">
                  Percentage
                </p>

                <p className="mt-1 text-xl font-bold text-purple-700">
                  {result.percentage.toFixed(2)}%
                </p>
              </div>
            </div>

            {/* PERCENTAGE PROGRESS */}

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  result.overallResult === "PASS"
                    ? "bg-green-500"
                    : "bg-red-500"
                }`}
                style={{
                  width: `${result.percentage}%`,
                }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <span className="text-green-600">
                Passed: {result.passedSubjects}
              </span>

              <span className="text-red-600">
                Failed: {result.failedSubjects}
              </span>

              <span className="text-orange-600">
                Absent: {result.absentSubjects}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <p className="text-xs text-slate-500">
                Published:{" "}
                {formatDate(result.publishedAt)}
              </p>

              <button
                onClick={() =>
                  setSelectedResultId(result.id)
                }
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
              >
                <Eye size={16} />
                View Mark Sheet
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EMPTY STATE */}

      {filteredResults.length === 0 && (
        <div className="rounded-xl border bg-white p-12 text-center">
          <ClipboardList
            size={45}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-4 font-semibold">
            {results.length === 0
              ? "No Published Results"
              : "No Matching Results"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {results.length === 0
              ? "Your examination results will appear here once published by the administrator."
              : "Try changing the selected filters."}
          </p>
        </div>
      )}
    </div>
  );
}