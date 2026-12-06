"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ClipboardList,
  FileCheck,
  Clock,
  Send,
  Search,
  RotateCcw,
  FileText,
} from "lucide-react";

import ReportActions from "@/components/ReportActions";
import type { CsvColumn } from "@/lib/exportCsv";

type AssignmentRecord = {
  id: string;
  title: string;
  teacherName: string;
  subjectName: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  dueDate: string;
  maxMarks: number;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  totalStudents: number;
  submissionCount: number;
  evaluatedCount: number;
  pendingEvaluationCount: number;
  submissionPercentage: number | null;
};

type DepartmentRecord = {
  id: string;
  name: string;
};

type ClassRecord = {
  id: string;
  name: string;
  departmentId: string;
};

type AssignmentReportsProps = {
  assignments: AssignmentRecord[];
  departments: DepartmentRecord[];
  classes: ClassRecord[];
};

// CSV EXPORT COLUMNS

const csvColumns: CsvColumn<AssignmentRecord>[] = [
  {
    header: "Assignment Title",
    accessor: (assignment) => assignment.title,
  },
  {
    header: "Teacher",
    accessor: (assignment) => assignment.teacherName,
  },
  {
    header: "Subject",
    accessor: (assignment) => assignment.subjectName,
  },
  {
    header: "Department",
    accessor: (assignment) => assignment.departmentName,
  },
  {
    header: "Class",
    accessor: (assignment) => assignment.className,
  },
  {
    header: "Due Date",
    accessor: (assignment) =>
      assignment.dueDate
        ? new Date(assignment.dueDate).toLocaleDateString(
            "en-IN",
            {
              timeZone: "Asia/Kolkata",
            },
          )
        : "",
  },
  {
    header: "Maximum Marks",
    accessor: (assignment) => assignment.maxMarks,
  },
  {
    header: "Current Students",
    accessor: (assignment) => assignment.totalStudents,
  },
  {
    header: "Total Submissions",
    accessor: (assignment) => assignment.submissionCount,
  },
  {
    header: "Evaluated Submissions",
    accessor: (assignment) => assignment.evaluatedCount,
  },
  {
    header: "Pending Evaluations",
    accessor: (assignment) =>
      assignment.pendingEvaluationCount,
  },
  {
    header: "Submission Rate (%)",
    accessor: (assignment) =>
      assignment.submissionPercentage === null
        ? "N/A"
        : Number(
            assignment.submissionPercentage.toFixed(1),
          ),
  },
  {
    header: "Assignment Status",
    accessor: (assignment) => assignment.status,
  },
];

export default function AssignmentReports({
  assignments,
  departments,
  classes,
}: AssignmentReportsProps) {
  const [search, setSearch] = useState("");

  const [departmentFilter, setDepartmentFilter] =
    useState("");

  const [classFilter, setClassFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  // AVAILABLE CLASSES

  const availableClasses = classes.filter(
    (classItem) =>
      !departmentFilter ||
      classItem.departmentId === departmentFilter,
  );

  // FILTER ASSIGNMENTS

  const filteredAssignments = assignments.filter(
    (assignment) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch = [
        assignment.title,
        assignment.teacherName,
        assignment.subjectName,
        assignment.className,
      ].some((value) =>
        value.toLowerCase().includes(searchValue),
      );

      const matchesDepartment =
        !departmentFilter ||
        assignment.departmentId === departmentFilter;

      const matchesClass =
        !classFilter ||
        assignment.classId === classFilter;

      const matchesStatus =
        !statusFilter ||
        assignment.status === statusFilter;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesClass &&
        matchesStatus
      );
    },
  );

  // SUMMARY COUNTS

  const totalAssignments =
    filteredAssignments.length;

  const draftAssignments =
    filteredAssignments.filter(
      (assignment) => assignment.status === "DRAFT",
    ).length;

  const publishedAssignments =
    filteredAssignments.filter(
      (assignment) => assignment.status === "PUBLISHED",
    ).length;

  const closedAssignments =
    filteredAssignments.filter(
      (assignment) => assignment.status === "CLOSED",
    ).length;

  const totalSubmissions = filteredAssignments.reduce(
    (total, assignment) =>
      total + assignment.submissionCount,
    0,
  );

  const totalEvaluated = filteredAssignments.reduce(
    (total, assignment) =>
      total + assignment.evaluatedCount,
    0,
  );

  const pendingEvaluations = filteredAssignments.reduce(
    (total, assignment) =>
      total + assignment.pendingEvaluationCount,
    0,
  );

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setDepartmentFilter("");
    setClassFilter("");
    setStatusFilter("");
  }

  const stats = [
    {
      title: "Total Assignments",
      value: totalAssignments,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Published",
      value: publishedAssignments,
      icon: Send,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Submissions",
      value: totalSubmissions,
      icon: FileText,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Evaluated",
      value: totalEvaluated,
      icon: FileCheck,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Pending Evaluations",
      value: pendingEvaluations,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const inputClass =
    "w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  const labelClass =
    "mb-1 block text-sm font-medium text-slate-600";

  const statusColors = {
    DRAFT: "bg-slate-100 text-slate-700",
    PUBLISHED: "bg-green-100 text-green-700",
    CLOSED: "bg-red-100 text-red-700",
  };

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
            Assignment Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor assignments, student submissions
            and evaluation progress.
          </p>
        </div>

        {/* CSV EXPORT AND PRINT */}

        <ReportActions
          filename="assignment-report"
          columns={csvColumns}
          rows={filteredAssignments}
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

      {/* ASSIGNMENT STATUS OVERVIEW */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 font-semibold text-slate-800">
          Assignment Status Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">
              Draft Assignments
            </p>

            <p className="mt-1 text-xl font-bold text-slate-700">
              {draftAssignments}
            </p>
          </div>

          <div className="rounded-lg bg-green-50 p-4">
            <p className="text-sm text-green-700">
              Published Assignments
            </p>

            <p className="mt-1 text-xl font-bold text-green-700">
              {publishedAssignments}
            </p>
          </div>

          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-sm text-red-700">
              Closed Assignments
            </p>

            <p className="mt-1 text-xl font-bold text-red-700">
              {closedAssignments}
            </p>
          </div>

        </div>

      </div>

      {/* FILTER SECTION */}

      <div className="no-print rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 font-semibold text-slate-800">
          Filter Assignment Records
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* SEARCH */}

          <div>
            <label
              htmlFor="assignment-search"
              className={labelClass}
            >
              Search
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                id="assignment-search"
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Title, teacher or subject"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* DEPARTMENT FILTER */}

          <div>
            <label
              htmlFor="assignment-department"
              className={labelClass}
            >
              Department
            </label>

            <select
              id="assignment-department"
              value={departmentFilter}
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setClassFilter("");
              }}
              className={inputClass}
            >
              <option value="">
                All Departments
              </option>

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
              htmlFor="assignment-class"
              className={labelClass}
            >
              Class
            </label>

            <select
              id="assignment-class"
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

          {/* STATUS FILTER */}

          <div>
            <label
              htmlFor="assignment-status"
              className={labelClass}
            >
              Assignment Status
            </label>

            <select
              id="assignment-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className={inputClass}
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="CLOSED">Closed</option>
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

      {/* ASSIGNMENT RECORDS TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-5">

          <h2 className="font-semibold text-slate-800">
            Assignment Records
          </h2>

          <p className="text-sm text-slate-500">
            Showing {filteredAssignments.length} of{" "}
            {assignments.length} assignments
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">Assignment</th>
                <th className="px-4 py-3">Teacher</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Max Marks</th>
                <th className="px-4 py-3">Current Students</th>
                <th className="px-4 py-3">Submissions</th>
                <th className="px-4 py-3">Evaluated</th>
                <th className="px-4 py-3">Pending Evaluation</th>
                <th className="px-4 py-3">Submission Rate</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {filteredAssignments.length === 0 ? (
                <tr>
                  <td
                    colSpan={14}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No assignment records found.
                  </td>
                </tr>
              ) : (
                filteredAssignments.map(
                  (assignment, index) => (
                    <tr
                      key={assignment.id}
                      className="hover:bg-slate-50"
                    >

                      <td className="px-4 py-4">
                        {index + 1}
                      </td>

                      <td className="px-4 py-4 font-medium text-slate-800">
                        {assignment.title}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.teacherName}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.subjectName}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.departmentName}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.className}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.dueDate
                          ? new Date(
                              assignment.dueDate,
                            ).toLocaleDateString("en-IN", {
                              timeZone: "Asia/Kolkata",
                            })
                          : "-"}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.maxMarks}
                      </td>

                      <td className="px-4 py-4">
                        {assignment.totalStudents}
                      </td>

                      <td className="px-4 py-4 font-medium text-blue-600">
                        {assignment.submissionCount}
                      </td>

                      <td className="px-4 py-4 font-medium text-green-600">
                        {assignment.evaluatedCount}
                      </td>

                      <td className="px-4 py-4 font-medium text-orange-600">
                        {assignment.pendingEvaluationCount}
                      </td>

                      <td className="px-4 py-4">

                        {assignment.submissionPercentage === null ? (
                          <span className="text-slate-400">
                            N/A
                          </span>
                        ) : (
                          <div className="min-w-28">

                            <div className="mb-1 text-xs font-medium">
                              {assignment.submissionPercentage.toFixed(1)}%
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                              <div
                                className="h-full rounded-full bg-blue-500"
                                style={{
                                  width: `${assignment.submissionPercentage}%`,
                                }}
                              />

                            </div>

                          </div>
                        )}

                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            statusColors[assignment.status]
                          }`}
                        >
                          {assignment.status}
                        </span>
                      </td>

                    </tr>
                  ),
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* REPORT INFORMATION */}

      <p className="text-xs text-slate-500">
        Submission rates are calculated using the current
        active student roster. Historical submissions are
        included in submission and evaluation counts.
      </p>

    </div>
  );
}