"use client";

import { useState } from "react";
import Link from "next/link";

import {
  GraduationCap,
  UserCheck,
  UserX,
  Search,
  ArrowLeft,
  RotateCcw,
  Users,
} from "lucide-react";

import ReportActions from "@/components/ReportActions";
import type { CsvColumn } from "@/lib/exportCsv";

type StudentRecord = {
  id: string;
  name: string;
  email: string;
  admissionNumber: string;
  rollNumber: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  gender: string;
  admissionDate: string;
  isActive: boolean;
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

type StudentReportsProps = {
  students: StudentRecord[];
  departments: DepartmentRecord[];
  classes: ClassRecord[];
};

// CSV EXPORT COLUMNS

const csvColumns: CsvColumn<StudentRecord>[] = [
  {
    header: "Student Name",
    accessor: (student) => student.name,
  },
  {
    header: "Email",
    accessor: (student) => student.email,
  },
  {
    header: "Admission Number",
    accessor: (student) => student.admissionNumber,
  },
  {
    header: "Roll Number",
    accessor: (student) => student.rollNumber,
  },
  {
    header: "Department",
    accessor: (student) => student.departmentName,
  },
  {
    header: "Class",
    accessor: (student) => student.className,
  },
  {
    header: "Gender",
    accessor: (student) => student.gender,
  },
  {
    header: "Admission Date",
    accessor: (student) => student.admissionDate,
  },
  {
    header: "Account Status",
    accessor: (student) =>
      student.isActive ? "Active" : "Inactive",
  },
];

export default function StudentReports({
  students,
  departments,
  classes,
}: StudentReportsProps) {
  const [search, setSearch] = useState("");

  const [departmentFilter, setDepartmentFilter] =
    useState("");

  const [classFilter, setClassFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  // FILTER CLASSES BASED ON DEPARTMENT

  const availableClasses = classes.filter(
    (classItem) =>
      !departmentFilter ||
      classItem.departmentId === departmentFilter,
  );

  // FILTER STUDENTS

  const filteredStudents = students.filter((student) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      student.name,
      student.email,
      student.admissionNumber,
      student.rollNumber,
    ].some((value) =>
      value.toLowerCase().includes(searchValue),
    );

    const matchesDepartment =
      !departmentFilter ||
      student.departmentId === departmentFilter;

    const matchesClass =
      !classFilter ||
      student.classId === classFilter;

    const matchesStatus =
      !statusFilter ||
      (statusFilter === "ACTIVE" && student.isActive) ||
      (statusFilter === "INACTIVE" && !student.isActive);

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesClass &&
      matchesStatus
    );
  });

  // SUMMARY COUNTS

  const totalStudents = filteredStudents.length;

  const activeStudents = filteredStudents.filter(
    (student) => student.isActive,
  ).length;

  const inactiveStudents =
    totalStudents - activeStudents;

  const departmentCount = new Set(
    filteredStudents
      .map((student) => student.departmentId)
      .filter(Boolean),
  ).size;

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setDepartmentFilter("");
    setClassFilter("");
    setStatusFilter("");
  }

  const stats = [
    {
      title: "Total Students",
      value: totalStudents,
      icon: GraduationCap,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Inactive Students",
      value: inactiveStudents,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Departments",
      value: departmentCount,
      icon: Users,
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
            Student Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyze student records, department distribution
            and account status.
          </p>
        </div>

        {/* CSV EXPORT AND PRINT */}

        <ReportActions
          filename="student-report"
          columns={csvColumns}
          rows={filteredStudents}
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
          Filter Student Records
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* SEARCH */}

          <div>
            <label
              htmlFor="student-search"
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
                id="student-search"
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Name, email or roll no."
                className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* DEPARTMENT FILTER */}

          <div>
            <label
              htmlFor="department-filter"
              className="mb-1 block text-sm font-medium text-slate-600"
            >
              Department
            </label>

            <select
              id="department-filter"
              value={departmentFilter}
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setClassFilter("");
              }}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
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
              htmlFor="class-filter"
              className="mb-1 block text-sm font-medium text-slate-600"
            >
              Class
            </label>

            <select
              id="class-filter"
              value={classFilter}
              onChange={(event) =>
                setClassFilter(event.target.value)
              }
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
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
              htmlFor="status-filter"
              className="mb-1 block text-sm font-medium text-slate-600"
            >
              Account Status
            </label>

            <select
              id="status-filter"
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

        {/* CLEAR FILTER BUTTON */}

        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Clear Filters
        </button>

      </div>

      {/* STUDENT RECORDS TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-5">

          <h2 className="font-semibold text-slate-800">
            Student Records
          </h2>

          <p className="text-sm text-slate-500">
            Showing {filteredStudents.length} of{" "}
            {students.length} students
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Admission No.</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">Admission Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No student records found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-4 py-4">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-800">
                      {student.name}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {student.email}
                    </td>

                    <td className="px-4 py-4">
                      {student.admissionNumber}
                    </td>

                    <td className="px-4 py-4">
                      {student.rollNumber}
                    </td>

                    <td className="px-4 py-4">
                      {student.departmentName}
                    </td>

                    <td className="px-4 py-4">
                      {student.className}
                    </td>

                    <td className="px-4 py-4 capitalize">
                      {student.gender.toLowerCase()}
                    </td>

                    <td className="px-4 py-4">
                      {student.admissionDate
                        ? student.admissionDate
                            .split("-")
                            .reverse()
                            .join("/")
                        : "-"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          student.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {student.isActive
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