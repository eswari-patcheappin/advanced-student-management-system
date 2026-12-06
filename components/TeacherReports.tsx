"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Users,
  UserCheck,
  UserX,
  BookOpen,
  Search,
  ArrowLeft,
  RotateCcw,
} from "lucide-react";

import ReportActions from "@/components/ReportActions";
import type { CsvColumn } from "@/lib/exportCsv";

type TeacherRecord = {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  departmentId: string;
  departmentName: string;
  designation: string;
  qualification: string;
  joiningDate: string;
  isActive: boolean;
  classCount: number;
  subjectCount: number;
  assignmentCount: number;
};

type DepartmentRecord = {
  id: string;
  name: string;
};

type TeacherReportsProps = {
  teachers: TeacherRecord[];
  departments: DepartmentRecord[];
};

// CSV EXPORT COLUMNS

const csvColumns: CsvColumn<TeacherRecord>[] = [
  {
    header: "Teacher Name",
    accessor: (teacher) => teacher.name,
  },
  {
    header: "Email",
    accessor: (teacher) => teacher.email,
  },
  {
    header: "Employee ID",
    accessor: (teacher) => teacher.employeeId,
  },
  {
    header: "Department",
    accessor: (teacher) => teacher.departmentName,
  },
  {
    header: "Designation",
    accessor: (teacher) => teacher.designation,
  },
  {
    header: "Qualification",
    accessor: (teacher) => teacher.qualification,
  },
  {
    header: "Joining Date",
    accessor: (teacher) => teacher.joiningDate,
  },
  {
    header: "Assigned Classes",
    accessor: (teacher) => teacher.classCount,
  },
  {
    header: "Assigned Subjects",
    accessor: (teacher) => teacher.subjectCount,
  },
  {
    header: "Teaching Assignments",
    accessor: (teacher) => teacher.assignmentCount,
  },
  {
    header: "Account Status",
    accessor: (teacher) =>
      teacher.isActive ? "Active" : "Inactive",
  },
];

export default function TeacherReports({
  teachers,
  departments,
}: TeacherReportsProps) {
  const [search, setSearch] = useState("");

  const [departmentFilter, setDepartmentFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  // FILTER TEACHERS

  const filteredTeachers = teachers.filter((teacher) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      teacher.name,
      teacher.email,
      teacher.employeeId,
      teacher.designation,
      teacher.qualification,
    ].some((value) =>
      value.toLowerCase().includes(searchValue),
    );

    const matchesDepartment =
      !departmentFilter ||
      teacher.departmentId === departmentFilter;

    const matchesStatus =
      !statusFilter ||
      (statusFilter === "ACTIVE" && teacher.isActive) ||
      (statusFilter === "INACTIVE" && !teacher.isActive);

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesStatus
    );
  });

  // SUMMARY COUNTS

  const totalTeachers = filteredTeachers.length;

  const activeTeachers = filteredTeachers.filter(
    (teacher) => teacher.isActive,
  ).length;

  const inactiveTeachers =
    totalTeachers - activeTeachers;

  const totalAssignments = filteredTeachers.reduce(
    (total, teacher) =>
      total + teacher.assignmentCount,
    0,
  );

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setDepartmentFilter("");
    setStatusFilter("");
  }

  const stats = [
    {
      title: "Total Teachers",
      value: totalTeachers,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Teachers",
      value: activeTeachers,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Inactive Teachers",
      value: inactiveTeachers,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Teaching Assignments",
      value: totalAssignments,
      icon: BookOpen,
      color: "bg-purple-100 text-purple-600",
    },
  ];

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
            Teacher Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyze teacher records, departments,
            account status and teaching assignments.
          </p>
        </div>

        {/* CSV EXPORT AND PRINT */}

        <ReportActions
          filename="teacher-report"
          columns={csvColumns}
          rows={filteredTeachers}
        />

      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center justify-between rounded-xl border bg-white p-5 shadow-sm"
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
                <Icon size={24} />
              </div>
            </div>
          );
        })}

      </div>

      {/* FILTER SECTION */}

      <div className="no-print rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 font-semibold text-slate-800">
          Filter Teacher Records
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          {/* SEARCH */}

          <div>
            <label
              htmlFor="teacher-search"
              className="mb-1 block text-sm font-medium text-slate-600"
            >
              Search
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                id="teacher-search"
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Name, email or employee ID"
                className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* DEPARTMENT FILTER */}

          <div>
            <label
              htmlFor="teacher-department"
              className="mb-1 block text-sm font-medium text-slate-600"
            >
              Department
            </label>

            <select
              id="teacher-department"
              value={departmentFilter}
              onChange={(event) =>
                setDepartmentFilter(event.target.value)
              }
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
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

          {/* ACCOUNT STATUS FILTER */}

          <div>
            <label
              htmlFor="teacher-status"
              className="mb-1 block text-sm font-medium text-slate-600"
            >
              Account Status
            </label>

            <select
              id="teacher-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

        </div>

        {/* CLEAR FILTERS */}

        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Clear Filters
        </button>

      </div>

      {/* TEACHER RECORDS TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-5">

          <h2 className="font-semibold text-slate-800">
            Teacher Records
          </h2>

          <p className="text-sm text-slate-500">
            Showing {filteredTeachers.length} of{" "}
            {teachers.length} teachers
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">Teacher Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Qualification</th>
                <th className="px-4 py-3">Joining Date</th>
                <th className="px-4 py-3">Classes</th>
                <th className="px-4 py-3">Subjects</th>
                <th className="px-4 py-3">Assignments</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {filteredTeachers.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No teacher records found.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((teacher, index) => (
                  <tr
                    key={teacher.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-4 py-4">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-800">
                      {teacher.name}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {teacher.email}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.employeeId}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.departmentName}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.designation}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.qualification}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.joiningDate
                        ? teacher.joiningDate
                            .split("-")
                            .reverse()
                            .join("/")
                        : "-"}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.classCount}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.subjectCount}
                    </td>

                    <td className="px-4 py-4">
                      {teacher.assignmentCount}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          teacher.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {teacher.isActive
                          ? "Active"
                          : "Inactive"}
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