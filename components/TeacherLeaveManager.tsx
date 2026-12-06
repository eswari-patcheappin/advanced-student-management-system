"use client";

import { useActionState, useState } from "react";

import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  X,
} from "lucide-react";

import { reviewLeave } from "@/actions/leaveReview";

import type {
  LeaveType,
  LeaveStatus,
} from "@/validations/leaveRequest";

type Leave = {
  id: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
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
};

type ClassOption = {
  id: string;
  name: string;
};

type Props = {
  leaves: Leave[];
  classes: ClassOption[];
};

const initialState = {
  success: false,
  message: "",
};

const statusColors: Record<LeaveStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

// REVIEW MODAL

function ReviewModal({
  leave,
  onClose,
}: {
  leave: Leave;
  onClose: () => void;
}) {
  const [decision, setDecision] = useState<
    "APPROVED" | "REJECTED"
  >("APPROVED");

  const [state, formAction, isPending] =
    useActionState(reviewLeave, initialState);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >

        <div className="mb-5 flex items-center justify-between">

          <h2
            id="review-title"
            className="text-xl font-bold text-slate-800"
          >
            Review Leave Request
          </h2>

          <button
            type="button"
            aria-label="Close review"
            disabled={isPending}
            onClick={onClose}
          >
            <X size={22} />
          </button>

        </div>

        {/* STUDENT DETAILS */}

        <div className="mb-5 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">

          <p>
            <strong>Student:</strong> {leave.studentName}
          </p>

          <p>
            <strong>Admission No:</strong>{" "}
            {leave.admissionNumber}
          </p>

          <p>
            <strong>Class:</strong> {leave.className}
          </p>

          <p>
            <strong>Leave Type:</strong> {leave.leaveType}
          </p>

          <p>
            <strong>From:</strong>{" "}
            {formatDate(leave.startDate)}
          </p>

          <p>
            <strong>To:</strong>{" "}
            {formatDate(leave.endDate)}
          </p>

          <p className="break-words">
            <strong>Reason:</strong> {leave.reason}
          </p>

        </div>

        {!state.success && (
          <form action={formAction} className="space-y-4">

            <input
              type="hidden"
              name="leaveId"
              value={leave.id}
            />

            {/* DECISION */}

            <div>

              <label
                htmlFor="status"
                className="mb-1 block text-sm font-medium"
              >
                Decision
              </label>

              <select
                id="status"
                name="status"
                value={decision}
                onChange={(event) =>
                  setDecision(
                    event.target.value as
                      | "APPROVED"
                      | "REJECTED"
                  )
                }
                className="w-full rounded-lg border border-slate-300 p-2.5"
              >
                <option value="APPROVED">
                  Approve Leave
                </option>

                <option value="REJECTED">
                  Reject Leave
                </option>
              </select>

            </div>

            {/* REMARKS */}

            <div>

              <label
                htmlFor="remarks"
                className="mb-1 block text-sm font-medium"
              >
                Remarks
                {decision === "REJECTED"
                  ? " (Required)"
                  : " (Optional)"}
              </label>

              <textarea
                id="remarks"
                name="remarks"
                rows={4}
                required={decision === "REJECTED"}
                minLength={
                  decision === "REJECTED" ? 5 : undefined
                }
                maxLength={500}
                placeholder="Enter your remarks..."
                className="w-full rounded-lg border border-slate-300 p-3"
              />

            </div>

            {/* ERROR MESSAGE */}

            {state.message && !state.success && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {state.message}
              </div>
            )}

            {/* BUTTONS */}

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
                  decision === "APPROVED"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isPending
                  ? "Processing..."
                  : decision === "APPROVED"
                    ? "Approve Leave"
                    : "Reject Leave"}
              </button>

            </div>

          </form>
        )}

        {/* SUCCESS MESSAGE */}

        {state.success && (
          <div className="space-y-4">

            <div
              role="status"
              className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
            >
              {state.message}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              Done
            </button>

          </div>
        )}

      </div>

    </div>
  );
}

// MAIN COMPONENT

export default function TeacherLeaveManager({
  leaves,
  classes,
}: Props) {
  const [search, setSearch] = useState("");

  const [classFilter, setClassFilter] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [selectedLeave, setSelectedLeave] =
    useState<Leave | null>(null);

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
  ];

  // SEARCH AND FILTER

  const filteredLeaves = leaves.filter((leave) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      leave.studentName.toLowerCase().includes(query) ||
      leave.admissionNumber.toLowerCase().includes(query) ||
      leave.rollNumber.toLowerCase().includes(query);

    const matchesClass =
      classFilter === "ALL" ||
      leave.classId === classFilter;

    const matchesStatus =
      statusFilter === "ALL" ||
      leave.status === statusFilter;

    return (
      matchesSearch &&
      matchesClass &&
      matchesStatus
    );
  });

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div>

        <h1 className="text-2xl font-bold text-slate-800">
          Leave Requests
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Review and manage leave applications from your assigned classes.
        </p>

      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >

              <div className={`rounded-lg p-3 ${stat.color}`}>
                <Icon size={24} />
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

          {/* CLASS FILTER */}

          <select
            value={classFilter}
            onChange={(event) =>
              setClassFilter(event.target.value)
            }
            aria-label="Filter class"
            className="rounded-lg border border-slate-300 p-2.5 text-sm"
          >

            <option value="ALL">All Classes</option>

            {classes.map((classItem) => (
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
            aria-label="Filter status"
            className="rounded-lg border border-slate-300 p-2.5 text-sm"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setClassFilter("ALL");
              setStatusFilter("ALL");
            }}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
          >
            Clear Filters
          </button>

        </div>

        {/* LEAVE TABLE */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Class</th>
                <th className="p-4">Leave Type</th>
                <th className="p-4">From</th>
                <th className="p-4">To</th>
                <th className="p-4">Days</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Status</th>
                <th className="p-4">Remarks</th>
                <th className="p-4">Reviewed By</th>
                <th className="p-4">Action</th>
              </tr>

            </thead>

            <tbody>

              {filteredLeaves.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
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

                      <td className="p-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[leave.status]}`}
                        >
                          {leave.status}
                        </span>

                      </td>

                      <td className="min-w-32 break-words p-4">
                        {leave.remarks || "—"}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {leave.reviewedBy || "—"}
                      </td>

                      <td className="p-4">

                        {leave.status === "PENDING" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedLeave(leave)
                            }
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-100"
                          >
                            Review
                          </button>
                        ) : (
                          <span className="text-slate-400">
                            —
                          </span>
                        )}

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

        <div className="border-t border-slate-200 p-4 text-sm text-slate-500">
          Showing {filteredLeaves.length} of {leaves.length} requests
        </div>

      </div>

      {/* REVIEW MODAL */}

      {selectedLeave && (
        <ReviewModal
          key={selectedLeave.id}
          leave={selectedLeave}
          onClose={() => setSelectedLeave(null)}
        />
      )}

    </div>
  );
}