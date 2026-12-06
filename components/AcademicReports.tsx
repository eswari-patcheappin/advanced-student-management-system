"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  GraduationCap,
  CheckCircle,
  XCircle,
  Percent,
  BarChart3,
  Search,
  RotateCcw,
} from "lucide-react";

import ReportActions from "@/components/ReportActions";
import type { CsvColumn } from "@/lib/exportCsv";

type AcademicRecord = {
  id: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  examId: string;
  examName: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  academicYear: string;
  semester: number;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  overallResult: "PASS" | "FAIL";
};

type FilterOption = {
  id: string;
  name: string;
};

type ClassOption = FilterOption & {
  departmentId: string;
};

type AcademicReportsProps = {
  results: AcademicRecord[];
  exams: FilterOption[];
  departments: FilterOption[];
  classes: ClassOption[];
};

// CSV EXPORT COLUMNS

const csvColumns: CsvColumn<AcademicRecord>[] = [
  {
    header: "Student Name",
    accessor: (result) => result.studentName,
  },
  {
    header: "Admission Number",
    accessor: (result) => result.admissionNumber,
  },
  {
    header: "Roll Number",
    accessor: (result) => result.rollNumber,
  },
  {
    header: "Examination",
    accessor: (result) => result.examName,
  },
  {
    header: "Department",
    accessor: (result) => result.departmentName,
  },
  {
    header: "Class",
    accessor: (result) => result.className,
  },
  {
    header: "Academic Year",
    accessor: (result) => result.academicYear,
  },
  {
    header: "Semester",
    accessor: (result) => result.semester,
  },
  {
    header: "Total Marks",
    accessor: (result) => result.totalMarks,
  },
  {
    header: "Obtained Marks",
    accessor: (result) => result.obtainedMarks,
  },
  {
    header: "Percentage (%)",
    accessor: (result) =>
      Number(result.percentage.toFixed(2)),
  },
  {
    header: "Result",
    accessor: (result) => result.overallResult,
  },
];

export default function AcademicReports({
  results,
  exams,
  departments,
  classes,
}: AcademicReportsProps) {
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] =
    useState("");
  const [classFilter, setClassFilter] = useState("");
  const [resultFilter, setResultFilter] = useState("");

  // AVAILABLE CLASSES

  const availableClasses = classes.filter(
    (classItem) =>
      !departmentFilter ||
      classItem.departmentId === departmentFilter,
  );

  // FILTER RESULTS

  const filteredResults = results.filter((result) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      result.studentName,
      result.admissionNumber,
      result.rollNumber,
    ].some((value) =>
      value.toLowerCase().includes(searchValue),
    );

    const matchesExam =
      !examFilter || result.examId === examFilter;

    const matchesDepartment =
      !departmentFilter ||
      result.departmentId === departmentFilter;

    const matchesClass =
      !classFilter || result.classId === classFilter;

    const matchesResult =
      !resultFilter ||
      result.overallResult === resultFilter;

    return (
      matchesSearch &&
      matchesExam &&
      matchesDepartment &&
      matchesClass &&
      matchesResult
    );
  });

  // CALCULATE STATISTICS

  const totalResults = filteredResults.length;

  const passedResults = filteredResults.filter(
    (result) => result.overallResult === "PASS",
  ).length;

  const failedResults = filteredResults.filter(
    (result) => result.overallResult === "FAIL",
  ).length;

  const passPercentage =
    totalResults > 0
      ? (passedResults / totalResults) * 100
      : 0;

  const averagePercentage =
    totalResults > 0
      ? filteredResults.reduce(
          (total, result) =>
            total + result.percentage,
          0,
        ) / totalResults
      : 0;

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setExamFilter("");
    setDepartmentFilter("");
    setClassFilter("");
    setResultFilter("");
  }

  const stats = [
    {
      title: "Published Results",
      value: totalResults,
      icon: GraduationCap,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Passed Results",
      value: passedResults,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Failed Results",
      value: failedResults,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Pass Percentage",
      value: `${passPercentage.toFixed(2)}%`,
      icon: Percent,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Average Percentage",
      value: `${averagePercentage.toFixed(2)}%`,
      icon: BarChart3,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const inputClass =
    "w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  const labelClass =
    "mb-1 block text-sm font-medium text-slate-600";

  return (
    <div className="report-print-area space-y-6">

      {/* BACK BUTTON */}

      <Link
        href="/admin/reports"
        className="no-print inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft size={16} />
        Back to Reports
      </Link>

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Academic Performance Report
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyze published examination results,
            pass percentages and student performance.
          </p>
        </div>

        {/* CSV EXPORT AND PRINT */}

        <ReportActions
          filename="academic-performance-report"
          columns={csvColumns}
          rows={filteredResults}
        />

      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  {stat.value}
                </h2>
              </div>

              <div
                className={`rounded-xl p-3 ${stat.color}`}
              >
                <Icon size={22} />
              </div>
            </div>
          );
        })}

      </div>

      {/* PERFORMANCE OVERVIEW */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="font-semibold text-slate-800">
          Performance Overview
        </h2>

        <div className="mt-4 flex h-5 overflow-hidden rounded-full bg-slate-100">

          <div
            className="bg-green-500 transition-all"
            style={{
              width: `${passPercentage}%`,
            }}
          />

          <div
            className="bg-red-500 transition-all"
            style={{
              width: `${
                totalResults > 0
                  ? (failedResults / totalResults) * 100
                  : 0
              }%`,
            }}
          />

        </div>

        <div className="mt-3 flex flex-wrap gap-6 text-sm">

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green-500" />
            Passed: {passedResults}
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            Failed: {failedResults}
          </div>

        </div>

      </div>

      {/* FILTER SECTION */}

      <div className="no-print rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 font-semibold text-slate-800">
          Filter Academic Records
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">

          {/* SEARCH */}

          <div>
            <label
              htmlFor="academic-search"
              className={labelClass}
            >
              Search Student
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                id="academic-search"
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Name or roll number"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* EXAMINATION FILTER */}

          <div>
            <label
              htmlFor="academic-exam"
              className={labelClass}
            >
              Examination
            </label>

            <select
              id="academic-exam"
              value={examFilter}
              onChange={(event) =>
                setExamFilter(event.target.value)
              }
              className={inputClass}
            >
              <option value="">All Examinations</option>

              {exams.map((exam) => (
                <option
                  key={exam.id}
                  value={exam.id}
                >
                  {exam.name}
                </option>
              ))}
            </select>
          </div>

          {/* DEPARTMENT FILTER */}

          <div>
            <label
              htmlFor="academic-department"
              className={labelClass}
            >
              Department
            </label>

            <select
              id="academic-department"
              value={departmentFilter}
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setClassFilter("");
              }}
              className={inputClass}
            >
              <option value="">All Departments</option>

              {departments.map((department) => (
                <option
                  key={department.id}
                  value={department.id}
                >
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          {/* CLASS FILTER */}

          <div>
            <label
              htmlFor="academic-class"
              className={labelClass}
            >
              Class
            </label>

            <select
              id="academic-class"
              value={classFilter}
              onChange={(event) =>
                setClassFilter(event.target.value)
              }
              className={inputClass}
            >
              <option value="">All Classes</option>

              {availableClasses.map((classItem) => (
                <option
                  key={classItem.id}
                  value={classItem.id}
                >
                  {classItem.name}
                </option>
              ))}
            </select>
          </div>

          {/* RESULT FILTER */}

          <div>
            <label
              htmlFor="academic-result"
              className={labelClass}
            >
              Result
            </label>

            <select
              id="academic-result"
              value={resultFilter}
              onChange={(event) =>
                setResultFilter(event.target.value)
              }
              className={inputClass}
            >
              <option value="">All Results</option>
              <option value="PASS">Pass</option>
              <option value="FAIL">Fail</option>
            </select>
          </div>

        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Clear Filters
        </button>

      </div>

      {/* ACADEMIC RECORDS TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-5">

          <h2 className="font-semibold text-slate-800">
            Academic Records
          </h2>

          <p className="text-sm text-slate-500">
            Showing {filteredResults.length} of{" "}
            {results.length} results
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Examination</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Academic Year</th>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Total Marks</th>
                <th className="px-4 py-3">Obtained Marks</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Result</th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {filteredResults.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No published academic results found.
                  </td>
                </tr>
              ) : (
                filteredResults.map((result, index) => (
                  <tr
                    key={result.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-4 py-4">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-slate-800">
                        {result.studentName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {result.admissionNumber}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      {result.rollNumber}
                    </td>

                    <td className="px-4 py-4">
                      {result.examName}
                    </td>

                    <td className="px-4 py-4">
                      {result.departmentName}
                    </td>

                    <td className="px-4 py-4">
                      {result.className}
                    </td>

                    <td className="px-4 py-4">
                      {result.academicYear}
                    </td>

                    <td className="px-4 py-4">
                      {result.semester}
                    </td>

                    <td className="px-4 py-4">
                      {result.totalMarks}
                    </td>

                    <td className="px-4 py-4">
                      {result.obtainedMarks}
                    </td>

                    <td className="px-4 py-4 font-medium">
                      {result.percentage.toFixed(2)}%
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          result.overallResult === "PASS"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {result.overallResult}
                      </span>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}