"use client";

import { useState } from "react";

import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  CalendarOff,
  Search,
} from "lucide-react";

import type {
  LeaveType,
  LeaveStatus,
} from "@/validations/leaveRequest";

type Leave = {
  id: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  remarks: string;
  appliedAt: string;
  reviewedBy: string;
  reviewedAt: string;
};

type DepartmentOption = {
  id: string;
  name: string;
};

type ClassOption = {
  id: string;
  name: string;
  departmentId: string;
};

type Props = {
  leaves: Leave[];
  departments: DepartmentOption[];
  classes: ClassOption[];
};

const statusColors: Record<LeaveStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

function formatDate(date: string) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default function AdminLeaveManager({
  leaves,
  departments,
  classes,
}: Props) {
  const [search, setSearch] = useState("");

  const [departmentFilter, setDepartmentFilter] =
    useState("ALL");

  const [classFilter, setClassFilter] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  // SUMMARY CARDS

  const stats = [
    {
      title: "Total Requests",
      value: leaves.length,
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending",
      value: leaves.filter(
        (leave) => leave.status === "PENDING"
      ).length,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Approved",
      value: leaves.filter(
        (leave) => leave.status === "APPROVED"
      ).length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Rejected",
      value: leaves.filter(
        (leave) => leave.status === "REJECTED"
      ).length,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Cancelled",
      value: leaves.filter(
        (leave) => leave.status === "CANCELLED"
      ).length,
      icon: CalendarOff,
      color: "bg-gray-100 text-gray-600",
    },
  ];

  // FILTER CLASSES BY DEPARTMENT

  const availableClasses = classes.filter(
    (classItem) =>
      departmentFilter === "ALL" ||
      classItem.departmentId === departmentFilter
  );

  // SEARCH AND FILTER LEAVE REQUESTS

  const filteredLeaves = leaves.filter((leave) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      leave.studentName.toLowerCase().includes(query) ||
      leave.admissionNumber.toLowerCase().includes(query) ||
      leave.rollNumber.toLowerCase().includes(query);

    const matchesDepartment =
      departmentFilter === "ALL" ||
      leave.departmentId === departmentFilter;

    const matchesClass =
      classFilter === "ALL" ||
      leave.classId === classFilter;

    const matchesStatus =
      statusFilter === "ALL" ||
      leave.status === statusFilter;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesClass &&
      matchesStatus
    );
  });

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Leave Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor student leave applications and approval history.
        </p>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className={`rounded-lg p-3 ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  {stat.value}
                </h2>
              </div>
            </div>
          );
        })}

      </div>

      {/* FILTERS AND TABLE */}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-5">

          {/* SEARCH */}

          <div className="relative min-w-52 flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              aria-label="Search students"
              placeholder="Search student, admission or roll number..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm"
            />

          </div>

          {/* DEPARTMENT FILTER */}

          <select
            value={departmentFilter}
            onChange={(event) => {
              setDepartmentFilter(event.target.value);
              setClassFilter("ALL");
            }}
            aria-label="Filter department"
            className="rounded-lg border border-slate-300 p-2.5 text-sm"
          >

            <option value="ALL">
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

          {/* CLASS FILTER */}

          <select
            value={classFilter}
            onChange={(event) =>
              setClassFilter(event.target.value)
            }
            aria-label="Filter class"
            className="rounded-lg border border-slate-300 p-2.5 text-sm"
          >

            <option value="ALL">
              All Classes
            </option>

            {availableClasses.map((classItem) => (
              <option
                key={classItem.id}
                value={classItem.id}
              >
                {classItem.name}
              </option>
            ))}

          </select>

          {/* STATUS FILTER */}

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter leave status"
            className="rounded-lg border border-slate-300 p-2.5 text-sm"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          {/* CLEAR FILTERS */}

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setDepartmentFilter("ALL");
              setClassFilter("ALL");
              setStatusFilter("ALL");
            }}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm hover:bg-slate-50"
          >
            Clear Filters
          </button>

        </div>

        {/* LEAVE REQUESTS TABLE */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Department</th>
                <th className="p-4">Class</th>
                <th className="p-4">Leave Type</th>
                <th className="p-4">From</th>
                <th className="p-4">To</th>
                <th className="p-4">Days</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Applied On</th>
                <th className="p-4">Status</th>
                <th className="p-4">Reviewed By</th>
                <th className="p-4">Reviewed On</th>
                <th className="p-4">Remarks</th>
              </tr>

            </thead>

            <tbody>

              {filteredLeaves.length === 0 ? (
                <tr>
                  <td
                    colSpan={13}
                    className="p-10 text-center text-slate-500"
                  >
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                filteredLeaves.map((leave) => {
                  const totalDays =
                    Math.round(
                      (
                        new Date(leave.endDate).getTime() -
                        new Date(leave.startDate).getTime()
                      ) / 86400000
                    ) + 1;

                  return (
                    <tr
                      key={leave.id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >

                      <td className="min-w-40 p-4">

                        <p className="font-medium text-slate-800">
                          {leave.studentName}
                        </p>

                        <p className="text-xs text-slate-500">
                          {leave.admissionNumber}
                        </p>

                        <p className="text-xs text-slate-500">
                          Roll: {leave.rollNumber}
                        </p>

                      </td>

                      <td className="min-w-32 p-4">
                        {leave.departmentName}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {leave.className}
                      </td>

                      <td className="p-4">
                        {leave.leaveType}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {formatDate(leave.startDate)}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {formatDate(leave.endDate)}
                      </td>

                      <td className="p-4">
                        {totalDays}
                      </td>

                      <td className="min-w-40 max-w-64 break-words p-4">
                        {leave.reason}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {formatDate(leave.appliedAt)}
                      </td>

                      <td className="p-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[leave.status]}`}
                        >
                          {leave.status}
                        </span>

                      </td>

                      <td className="whitespace-nowrap p-4">
                        {leave.reviewedBy || "—"}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {formatDate(leave.reviewedAt)}
                      </td>

                      <td className="min-w-32 max-w-64 break-words p-4">
                        {leave.remarks || "—"}
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

        {/* RECORD COUNT */}

        <div className="border-t border-slate-200 p-4 text-sm text-slate-500">
          Showing {filteredLeaves.length} of {leaves.length} requests
        </div>

      </div>

    </div>
  );
}