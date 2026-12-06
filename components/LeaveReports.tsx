"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  CalendarDays,
  CalendarCheck,
  CalendarOff,
  Clock,
  XCircle,
  Ban,
  Search,
  RotateCcw,
} from "lucide-react";

import ReportActions from "@/components/ReportActions";
import type { CsvColumn } from "@/lib/exportCsv";

type LeaveStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

type LeaveRecord = {
  id: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: LeaveStatus;
  appliedAt: string;
  reviewedBy: string;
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

type LeaveReportsProps = {
  leaves: LeaveRecord[];
  departments: DepartmentRecord[];
  classes: ClassRecord[];
};

// CSV EXPORT COLUMNS

const csvColumns: CsvColumn<LeaveRecord>[] = [
  {
    header: "Student Name",
    accessor: (leave) => leave.studentName,
  },
  {
    header: "Admission Number",
    accessor: (leave) => leave.admissionNumber,
  },
  {
    header: "Roll Number",
    accessor: (leave) => leave.rollNumber,
  },
  {
    header: "Department",
    accessor: (leave) => leave.departmentName,
  },
  {
    header: "Class",
    accessor: (leave) => leave.className,
  },
  {
    header: "Leave Type",
    accessor: (leave) => leave.leaveType,
  },
  {
    header: "From Date",
    accessor: (leave) => leave.startDate,
  },
  {
    header: "To Date",
    accessor: (leave) => leave.endDate,
  },
  {
    header: "Total Leave Days",
    accessor: (leave) => leave.totalDays,
  },
  {
    header: "Applied Date",
    accessor: (leave) =>
      leave.appliedAt
        ? new Date(leave.appliedAt).toLocaleDateString(
            "en-IN",
            {
              timeZone: "Asia/Kolkata",
            },
          )
        : "",
  },
  {
    header: "Reviewed By",
    accessor: (leave) => leave.reviewedBy || "-",
  },
  {
    header: "Leave Status",
    accessor: (leave) => leave.status,
  },
];

export default function LeaveReports({
  leaves,
  departments,
  classes,
}: LeaveReportsProps) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] =
    useState("");
  const [classFilter, setClassFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // AVAILABLE CLASSES

  const availableClasses = classes.filter(
    (classItem) =>
      !departmentFilter ||
      classItem.departmentId === departmentFilter,
  );

  // DATE RANGE VALIDATION

  const invalidDateRange = Boolean(
    fromDate && toDate && fromDate > toDate,
  );

  // FILTER LEAVE RECORDS

  const filteredLeaves = leaves.filter((leave) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      leave.studentName,
      leave.admissionNumber,
      leave.rollNumber,
    ].some((value) =>
      value.toLowerCase().includes(searchValue),
    );

    const matchesDepartment =
      !departmentFilter ||
      leave.departmentId === departmentFilter;

    const matchesClass =
      !classFilter ||
      leave.classId === classFilter;

    const matchesType =
      !typeFilter ||
      leave.leaveType === typeFilter;

    const matchesStatus =
      !statusFilter ||
      leave.status === statusFilter;

    // INCLUDE LEAVES OVERLAPPING THE SELECTED RANGE

    const matchesFromDate =
      !fromDate || leave.endDate >= fromDate;

    const matchesToDate =
      !toDate || leave.startDate <= toDate;

    return (
      !invalidDateRange &&
      matchesSearch &&
      matchesDepartment &&
      matchesClass &&
      matchesType &&
      matchesStatus &&
      matchesFromDate &&
      matchesToDate
    );
  });

  // SUMMARY COUNTS

  const totalLeaves = filteredLeaves.length;

  const pendingLeaves = filteredLeaves.filter(
    (leave) => leave.status === "PENDING",
  ).length;

  const approvedLeaves = filteredLeaves.filter(
    (leave) => leave.status === "APPROVED",
  ).length;

  const rejectedLeaves = filteredLeaves.filter(
    (leave) => leave.status === "REJECTED",
  ).length;

  const cancelledLeaves = filteredLeaves.filter(
    (leave) => leave.status === "CANCELLED",
  ).length;

  // APPROVED DAYS WITHIN SELECTED DATE RANGE

  const approvedDays = filteredLeaves
    .filter((leave) => leave.status === "APPROVED")
    .reduce((total, leave) => {
      const start =
        fromDate && fromDate > leave.startDate
          ? fromDate
          : leave.startDate;

      const end =
        toDate && toDate < leave.endDate
          ? toDate
          : leave.endDate;

      const days =
        Math.floor(
          (Date.parse(end) - Date.parse(start)) /
            86400000,
        ) + 1;

      return total + Math.max(0, days);
    }, 0);

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setDepartmentFilter("");
    setClassFilter("");
    setTypeFilter("");
    setStatusFilter("");
    setFromDate("");
    setToDate("");
  }

  // FORMAT DATE

  function formatDate(value: string) {
    return value
      ? value.split("-").reverse().join("/")
      : "-";
  }

  const stats = [
    {
      title: "Total Requests",
      value: totalLeaves,
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending",
      value: pendingLeaves,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Approved",
      value: approvedLeaves,
      icon: CalendarCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Rejected",
      value: rejectedLeaves,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Cancelled",
      value: cancelledLeaves,
      icon: Ban,
      color: "bg-slate-100 text-slate-600",
    },
    {
      title: "Approved Leave Days",
      value: approvedDays,
      icon: CalendarOff,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const statusColors = {
    PENDING: "bg-orange-100 text-orange-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-700",
  };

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
            Leave Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyze student leave requests, approval
            status and approved leave days.
          </p>
        </div>

        {/* CSV EXPORT AND PRINT */}

        <ReportActions
          filename="leave-report"
          columns={csvColumns}
          rows={filteredLeaves}
        />

      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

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

      {/* LEAVE TYPE OVERVIEW */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 font-semibold text-slate-800">
          Leave Type Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            "SICK",
            "PERSONAL",
            "EMERGENCY",
            "OTHER",
          ].map((type) => (
            <div
              key={type}
              className="rounded-lg bg-slate-50 p-4"
            >
              <p className="text-sm capitalize text-slate-500">
                {type.toLowerCase()} Leave
              </p>

              <p className="mt-2 text-xl font-bold text-slate-800">
                {
                  filteredLeaves.filter(
                    (leave) =>
                      leave.leaveType === type,
                  ).length
                }
              </p>
            </div>
          ))}

        </div>

      </div>

      {/* FILTER SECTION */}

      <div className="no-print rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 font-semibold text-slate-800">
          Filter Leave Records
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* SEARCH */}

          <div>
            <label
              htmlFor="leave-search"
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
                id="leave-search"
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

          {/* DEPARTMENT */}

          <div>
            <label
              htmlFor="leave-department"
              className={labelClass}
            >
              Department
            </label>

            <select
              id="leave-department"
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

          {/* CLASS */}

          <div>
            <label
              htmlFor="leave-class"
              className={labelClass}
            >
              Class
            </label>

            <select
              id="leave-class"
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

          {/* LEAVE TYPE */}

          <div>
            <label
              htmlFor="leave-type"
              className={labelClass}
            >
              Leave Type
            </label>

            <select
              id="leave-type"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
              className={inputClass}
            >
              <option value="">All Leave Types</option>
              <option value="SICK">Sick</option>
              <option value="PERSONAL">Personal</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* STATUS */}

          <div>
            <label
              htmlFor="leave-status"
              className={labelClass}
            >
              Leave Status
            </label>

            <select
              id="leave-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className={inputClass}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* FROM DATE */}

          <div>
            <label
              htmlFor="leave-from"
              className={labelClass}
            >
              From Date
            </label>

            <input
              id="leave-from"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) =>
                setFromDate(event.target.value)
              }
              className={inputClass}
            />
          </div>

          {/* TO DATE */}

          <div>
            <label
              htmlFor="leave-to"
              className={labelClass}
            >
              To Date
            </label>

            <input
              id="leave-to"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) =>
                setToDate(event.target.value)
              }
              className={inputClass}
            />
          </div>

        </div>

        {invalidDateRange && (
          <p className="mt-3 text-sm text-red-600">
            To date must be greater than or equal
            to from date.
          </p>
        )}

        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Clear Filters
        </button>

      </div>

      {/* LEAVE RECORDS TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-5">

          <h2 className="font-semibold text-slate-800">
            Leave Records
          </h2>

          <p className="text-sm text-slate-500">
            Showing {filteredLeaves.length} of{" "}
            {leaves.length} requests
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Leave Type</th>
                <th className="px-4 py-3">From Date</th>
                <th className="px-4 py-3">To Date</th>
                <th className="px-4 py-3">Total Days</th>
                <th className="px-4 py-3">Applied Date</th>
                <th className="px-4 py-3">Reviewed By</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {filteredLeaves.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No leave records found.
                  </td>
                </tr>
              ) : (
                filteredLeaves.map((leave, index) => (
                  <tr
                    key={leave.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-4 py-4">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-slate-800">
                        {leave.studentName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {leave.admissionNumber}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      {leave.rollNumber}
                    </td>

                    <td className="px-4 py-4">
                      {leave.departmentName}
                    </td>

                    <td className="px-4 py-4">
                      {leave.className}
                    </td>

                    <td className="px-4 py-4 capitalize">
                      {leave.leaveType.toLowerCase()}
                    </td>

                    <td className="px-4 py-4">
                      {formatDate(leave.startDate)}
                    </td>

                    <td className="px-4 py-4">
                      {formatDate(leave.endDate)}
                    </td>

                    <td className="px-4 py-4 font-medium">
                      {leave.totalDays}
                    </td>

                    <td className="px-4 py-4">
                      {leave.appliedAt
                        ? new Date(
                            leave.appliedAt,
                          ).toLocaleDateString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })
                        : "-"}
                    </td>

                    <td className="px-4 py-4">
                      {leave.reviewedBy || "-"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusColors[leave.status]
                        }`}
                      >
                        {leave.status}
                      </span>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* REPORT INFORMATION */}

      <p className="text-xs text-slate-500">
        Leave duration includes both the start and end
        dates. Approved leave days are calculated within
        the selected date range. The table displays the
        full duration of each matching request.
      </p>

    </div>
  );
}