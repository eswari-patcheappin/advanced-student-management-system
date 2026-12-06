"use client";

import {
  useActionState,
  useState,
  useTransition,
} from "react";

import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  X,
} from "lucide-react";

import {
  applyLeave,
  cancelLeave,
} from "@/actions/leaveRequest";

import type {
  LeaveType,
  LeaveStatus,
} from "@/validations/leaveRequest";

type Leave = {
  id: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  remarks: string;
  appliedAt: string;
};

type Props = {
  leaves: Leave[];
  today: string;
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

export default function StudentLeaveManager({
  leaves,
  today,
}: Props) {
  const [showForm, setShowForm] = useState(false);

  const [filter, setFilter] = useState("ALL");

  const [message, setMessage] = useState("");

  const [isCancelling, startTransition] =
    useTransition();

  const [state, formAction, isPending] =
    useActionState(applyLeave, initialState);

  // SUMMARY COUNTS

  const pendingCount = leaves.filter(
    (leave) => leave.status === "PENDING"
  ).length;

  const approvedCount = leaves.filter(
    (leave) => leave.status === "APPROVED"
  ).length;

  const rejectedCount = leaves.filter(
    (leave) => leave.status === "REJECTED"
  ).length;

  const filteredLeaves = leaves.filter(
    (leave) =>
      filter === "ALL" || leave.status === filter
  );

  const stats = [
    {
      title: "Total Applications",
      value: leaves.length,
      icon: CalendarDays,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "Pending",
      value: pendingCount,
      icon: Clock,
      color: "text-yellow-600 bg-yellow-100",
    },
    {
      title: "Approved",
      value: approvedCount,
      icon: CheckCircle,
      color: "text-green-600 bg-green-100",
    },
    {
      title: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      color: "text-red-600 bg-red-100",
    },
  ];

  // CANCEL LEAVE

  function handleCancel(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this leave request?"
    );

    if (!confirmed) return;

    setMessage("");

    startTransition(async () => {
      try {
        const result = await cancelLeave(id);
        setMessage(result.message);
      } catch {
        setMessage("Unable to cancel leave request.");
      }
    });
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(date));
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Leave Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Apply for leave and track your applications.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Apply Leave
        </button>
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

      {/* ACTION MESSAGE */}

      {message && (
        <div
          role="status"
          className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700"
        >
          {message}
        </div>
      )}

      {/* LEAVE HISTORY */}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">

          <h2 className="text-lg font-semibold text-slate-800">
            Leave History
          </h2>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
            aria-label="Filter leave status"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-4">Leave Type</th>
                <th className="p-4">From</th>
                <th className="p-4">To</th>
                <th className="p-4">Days</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Applied On</th>
                <th className="p-4">Status</th>
                <th className="p-4">Remarks</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredLeaves.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="p-10 text-center text-slate-500"
                  >
                    No leave applications found.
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
                      <td className="p-4 font-medium">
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

                      <td className="min-w-32 max-w-64 break-words p-4">
                        {leave.remarks || "—"}
                      </td>

                      <td className="p-4">
                        {leave.status === "PENDING" ? (
                          <button
                            onClick={() =>
                              handleCancel(leave.id)
                            }
                            disabled={isCancelling}
                            className="rounded-md bg-red-50 px-3 py-1.5 text-sm text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            {isCancelling
                              ? "Please wait..."
                              : "Cancel"}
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
      </div>

      {/* APPLY LEAVE MODAL */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-form-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
          >

            <div className="mb-5 flex items-center justify-between">

              <h2
                id="leave-form-title"
                className="text-xl font-bold text-slate-800"
              >
                Apply for Leave
              </h2>

              <button
                type="button"
                aria-label="Close leave form"
                disabled={isPending}
                onClick={() => setShowForm(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={22} />
              </button>

            </div>

            <form action={formAction} className="space-y-4">

              {/* LEAVE TYPE */}

              <div>
                <label
                  htmlFor="leaveType"
                  className="mb-1 block text-sm font-medium"
                >
                  Leave Type
                </label>

                <select
                  id="leaveType"
                  name="leaveType"
                  required
                  defaultValue=""
                  className="w-full rounded-lg border border-slate-300 p-2.5"
                >
                  <option value="" disabled>
                    Select leave type
                  </option>

                  <option value="SICK">Sick Leave</option>
                  <option value="PERSONAL">Personal Leave</option>
                  <option value="EMERGENCY">Emergency Leave</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              {/* DATE FIELDS */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="startDate"
                    className="mb-1 block text-sm font-medium"
                  >
                    Start Date
                  </label>

                  <input
                    id="startDate"
                    type="date"
                    name="startDate"
                    min={today}
                    required
                    className="w-full rounded-lg border border-slate-300 p-2.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="endDate"
                    className="mb-1 block text-sm font-medium"
                  >
                    End Date
                  </label>

                  <input
                    id="endDate"
                    type="date"
                    name="endDate"
                    min={today}
                    required
                    className="w-full rounded-lg border border-slate-300 p-2.5"
                  />
                </div>

              </div>

              {/* REASON */}

              <div>
                <label
                  htmlFor="reason"
                  className="mb-1 block text-sm font-medium"
                >
                  Reason for Leave
                </label>

                <textarea
                  id="reason"
                  name="reason"
                  rows={4}
                  minLength={5}
                  maxLength={1000}
                  required
                  placeholder="Enter a brief reason for your leave..."
                  className="w-full rounded-lg border border-slate-300 p-3"
                />

                <p className="mt-1 text-xs text-slate-500">
                  Avoid including unnecessary sensitive medical details.
                </p>
              </div>

              {/* FORM MESSAGE */}

              {state.message && (
                <div
                  role="status"
                  className={`rounded-lg p-3 text-sm ${
                    state.success
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {state.message}
                </div>
              )}

              {/* FORM BUTTONS */}

              <div className="flex justify-end gap-3 pt-2">

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isPending
                    ? "Submitting..."
                    : "Submit Application"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}