"use client";
import Link from "next/link";
import { useState, useActionState, useTransition } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ClipboardList,
  CalendarDays,
  BookOpen,
  Users,
  CheckCircle,
  FileText,
} from "lucide-react";

import {
  createAssignment,
  updateAssignment,
  deleteAssignment,
  updateAssignmentStatus,
} from "@/actions/assignment";

type AssignmentStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

type TeachingAssignment = {
  id: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
};

type Assignment = {
  id: string;
  teachingAssignmentId: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  title: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  status: AssignmentStatus;
  submissionCount: number;
};

type Props = {
  assignments: Assignment[];
  teachingAssignments: TeachingAssignment[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

// Convert ISO datetime into IST form value

function toLocalDateTime(date: string) {
  if (!date) return "";

  return new Date(new Date(date).getTime() + 330 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

// ASSIGNMENT FORM

function AssignmentForm({
  assignment,
  teachingAssignments,
  onClose,
}: {
  assignment: Assignment | null;
  teachingAssignments: TeachingAssignment[];
  onClose: () => void;
}) {
  const action = assignment
    ? updateAssignment.bind(null, assignment.id)
    : createAssignment;

  const [state, formAction, isPending] = useActionState(action, initialState);

  const [teachingAssignmentId, setTeachingAssignmentId] = useState(
    assignment?.teachingAssignmentId ?? "",
  );

  const [title, setTitle] = useState(assignment?.title ?? "");

  const [description, setDescription] = useState(assignment?.description ?? "");

  const [dueDate, setDueDate] = useState(
    toLocalDateTime(assignment?.dueDate ?? ""),
  );

  const [maxMarks, setMaxMarks] = useState(assignment?.maxMarks ?? 50);

  const [status, setStatus] = useState<AssignmentStatus>(
    assignment?.status ?? "DRAFT",
  );

  const hasSubmissions = (assignment?.submissionCount ?? 0) > 0;

  const selectedAssignment = teachingAssignments.find(
    (item) => item.id === teachingAssignmentId,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        {/* Modal Header */}

        <div className="flex items-center justify-between border-b p-5">
          <h2 className="text-xl font-semibold text-slate-800">
            {assignment ? "Edit Assignment" : "Create Assignment"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="text-slate-500 hover:text-slate-800"
          >
            <X size={22} />
          </button>
        </div>

        {state.success ? (
          <div className="space-y-4 p-8 text-center">
            <CheckCircle size={48} className="mx-auto text-green-600" />

            <p className="font-medium text-green-700">{state.message}</p>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form action={formAction} className="space-y-5 p-6">
            {hasSubmissions && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                Students have already submitted this assignment. Only permitted
                deadline and status changes are available.
              </div>
            )}

            {/* Class and Subject */}

            <div>
              <label className="mb-2 block text-sm font-medium">
                Class & Subject
              </label>

              <select
                value={teachingAssignmentId}
                onChange={(e) => setTeachingAssignmentId(e.target.value)}
                disabled={hasSubmissions}
                required
                className={inputStyle}
              >
                <option value="">Select Class & Subject</option>

                {teachingAssignments.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.className} - {item.subjectName}
                  </option>
                ))}
              </select>

              <input
                type="hidden"
                name="teachingAssignment"
                value={teachingAssignmentId}
              />

              {selectedAssignment && (
                <p className="mt-2 text-xs text-slate-500">
                  {selectedAssignment.subjectCode}
                  {" · Semester "}
                  {selectedAssignment.semester}
                  {" · "}
                  {selectedAssignment.academicYear}
                </p>
              )}
            </div>

            {/* Title */}

            <div>
              <label className="mb-2 block text-sm font-medium">
                Assignment Title
              </label>

              <input
                type="text"
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter assignment title"
                readOnly={hasSubmissions}
                required
                minLength={3}
                maxLength={150}
                className={inputStyle}
              />
            </div>

            {/* Description */}

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description & Instructions
              </label>

              <textarea
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter assignment instructions..."
                rows={5}
                readOnly={hasSubmissions}
                required
                minLength={10}
                maxLength={5000}
                className={inputStyle}
              />
            </div>

            {/* Deadline and Marks */}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Due Date & Time (IST)
                </label>

                <input
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={
                    hasSubmissions
                      ? toLocalDateTime(assignment?.dueDate ?? "")
                      : undefined
                  }
                  required
                  className={inputStyle}
                />

                <input
                  type="hidden"
                  name="dueDate"
                  value={dueDate ? `${dueDate}:00+05:30` : ""}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Maximum Marks
                </label>

                <input
                  type="number"
                  name="maxMarks"
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(Number(e.target.value))}
                  min={1}
                  max={100}
                  step={1}
                  readOnly={hasSubmissions}
                  required
                  className={inputStyle}
                />
              </div>
            </div>

            {/* Status */}

            <div>
              <label className="mb-2 block text-sm font-medium">
                Assignment Status
              </label>

              <select
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as AssignmentStatus)}
                className={inputStyle}
              >
                {!hasSubmissions && <option value="DRAFT">Draft</option>}

                <option value="PUBLISHED">Published</option>

                {assignment && <option value="CLOSED">Closed</option>}
              </select>
            </div>

            {state.message && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {state.message}
              </div>
            )}

            {/* Form Buttons */}

            <div className="flex justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-lg border px-5 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending || !teachingAssignmentId}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending
                  ? "Saving..."
                  : assignment
                    ? "Update Assignment"
                    : "Create Assignment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// MAIN ASSIGNMENT MANAGER

export default function AssignmentManager({
  assignments,
  teachingAssignments,
}: Props) {
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [subjectFilter, setSubjectFilter] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(
    null,
  );

  const [message, setMessage] = useState("");

  const [success, setSuccess] = useState(false);

  const [isPending, startTransition] = useTransition();

  // FILTER ASSIGNMENTS

  const filteredAssignments = assignments.filter(
    (item) =>
      (!statusFilter || item.status === statusFilter) &&
      (!subjectFilter || item.teachingAssignmentId === subjectFilter) &&
      `${item.title} ${item.description} ${item.className} ${item.subjectName}`
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );

  // STATISTICS

  const statistics = [
    {
      title: "Total Assignments",
      value: assignments.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Published",
      value: assignments.filter((item) => item.status === "PUBLISHED").length,
      icon: BookOpen,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Drafts",
      value: assignments.filter((item) => item.status === "DRAFT").length,
      icon: FileText,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Closed",
      value: assignments.filter((item) => item.status === "CLOSED").length,
      icon: CheckCircle,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  // CREATE

  function handleCreate() {
    setEditingAssignment(null);
    setShowForm(true);
  }

  // EDIT

  function handleEdit(assignment: Assignment) {
    setEditingAssignment(assignment);
    setShowForm(true);
  }

  // DELETE

  function handleDelete(id: string) {
    if (!window.confirm("Delete this assignment?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteAssignment(id);

      setMessage(result.message);
      setSuccess(result.success);
    });
  }

  // CHANGE STATUS

  function handleStatusChange(id: string, status: AssignmentStatus) {
    if (
      !window.confirm(`Change assignment status to ${status.toLowerCase()}?`)
    ) {
      return;
    }

    startTransition(async () => {
      const result = await updateAssignmentStatus(id, status);

      setMessage(result.message);
      setSuccess(result.success);
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Assignment Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create and manage assignments for your classes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={teachingAssignments.length === 0}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus size={18} />
          Create Assignment
        </button>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
                <p className="text-sm text-slate-500">{item.title}</p>

                <h2 className="text-2xl font-bold text-slate-800">
                  {item.value}
                </h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback */}

      {message && (
        <div
          className={`flex items-center justify-between rounded-lg p-4 text-sm ${
            success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}
        >
          {message}

          <button type="button" onClick={() => setMessage("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Search and Filters */}

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignments..."
            className={`${inputStyle} pl-10`}
          />
        </div>

        <select
          aria-label="Filter by class and subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className={inputStyle}
        >
          <option value="">All Classes & Subjects</option>

          {teachingAssignments.map((item) => (
            <option key={item.id} value={item.id}>
              {item.className} - {item.subjectName}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={inputStyle}
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Assignment Cards */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {filteredAssignments.map((item) => (
          <div
            key={item.id}
            className="flex flex-col rounded-xl border bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  {item.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {item.className} · {item.subjectName}
                </p>

                <p className="text-xs text-slate-400">{item.subjectCode}</p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  item.status === "PUBLISHED"
                    ? "bg-green-100 text-green-700"
                    : item.status === "DRAFT"
                      ? "bg-slate-100 text-slate-600"
                      : "bg-orange-100 text-orange-700"
                }`}
              >
                {item.status}
              </span>
            </div>

            <p className="mt-4 line-clamp-3 whitespace-pre-wrap text-sm text-slate-600">
              {item.description}
            </p>

            {/* Assignment Information */}

            <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4">
              <div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  Due Date (IST)
                </p>

                <p className="mt-1 text-sm font-medium">
                  {formatDate(item.dueDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Maximum Marks</p>

                <p className="mt-1 text-sm font-medium">{item.maxMarks}</p>
              </div>

              <div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Users size={14} />
                  Submissions
                </p>

                <p className="mt-1 text-lg font-semibold text-blue-600">
                  {item.submissionCount}
                </p>
              </div>
            </div>

            {/* Actions */}

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
              <Link
                href={`/teacher/assignments/${item.id}/submissions`}
                className="flex items-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-100"
              >
                <Users size={15} />
                View Submissions ({item.submissionCount})
              </Link>
              {item.status !== "PUBLISHED" && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleStatusChange(item.id, "PUBLISHED")}
                  className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
                >
                  {item.status === "CLOSED" ? "Reopen" : "Publish"}
                </button>
              )}

              {item.status === "PUBLISHED" && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleStatusChange(item.id, "CLOSED")}
                  className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-700 hover:bg-orange-100 disabled:opacity-50"
                >
                  Close
                </button>
              )}

              <button
                type="button"
                onClick={() => handleEdit(item)}
                disabled={isPending}
                className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700"
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                disabled={isPending || item.submissionCount > 0}
                title={
                  item.submissionCount > 0
                    ? "Cannot delete assignments with submissions"
                    : "Delete assignment"
                }
                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 disabled:opacity-40"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}

      {filteredAssignments.length === 0 && (
        <div className="rounded-xl border bg-white py-16 text-center shadow-sm">
          <ClipboardList size={48} className="mx-auto text-slate-300" />

          <h3 className="mt-4 font-semibold text-slate-700">
            No assignments found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {teachingAssignments.length === 0
              ? "You have not been assigned any classes or subjects."
              : "Create an assignment or change your filters."}
          </p>
        </div>
      )}

      {/* Modal */}

      {showForm && (
        <AssignmentForm
          key={editingAssignment?.id ?? "new"}
          assignment={editingAssignment}
          teachingAssignments={teachingAssignments}
          onClose={() => {
            setShowForm(false);
            setEditingAssignment(null);
          }}
        />
      )}
    </div>
  );
}
