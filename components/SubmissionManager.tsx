"use client";

import { useState, useActionState } from "react";

import {
  Search,
  Users,
  CheckCircle,
  Clock,
  ClipboardCheck,
  X,
  FileText,
  Paperclip,
  Eye,
  Download,
} from "lucide-react";

import {
  evaluateSubmission,
  getTeacherSubmissionUrl,
} from "@/actions/evaluation";

// TYPES

type Submission = {
  id: string;
  studentName: string;
  rollNumber: string;
  admissionNumber: string;
  answer: string;
  submittedAt: string;
  status: "SUBMITTED" | "EVALUATED";
  marks: number | null;
  feedback: string;

  hasAttachment: boolean;
  attachmentFileName: string;
  attachmentFileType: string;
  attachmentFileSize: number;
};

type Props = {
  assignment: {
    id: string;
    title: string;
    description: string;
    className: string;
    subjectName: string;
    maxMarks: number;
  };

  submissions: Submission[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

// FORMAT DATE

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

// FORMAT FILE SIZE

function formatFileSize(bytes: number) {
  if (bytes <= 0) {
    return "Unknown size";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// FORMAT FILE TYPE

function formatFileType(type: string) {
  switch (type) {
    case "application/pdf":
      return "PDF Document";

    case "image/jpeg":
      return "JPG Image";

    case "image/png":
      return "PNG Image";

    case "image/webp":
      return "WEBP Image";

    default:
      return "Attachment";
  }
}

// EVALUATION MODAL

function EvaluationModal({
  submission,
  maxMarks,
  onClose,
}: {
  submission: Submission;
  maxMarks: number;
  onClose: () => void;
}) {
  const [marks, setMarks] = useState(
    submission.marks?.toString() ?? ""
  );

  const [feedback, setFeedback] = useState(
    submission.feedback
  );

  const [attachmentError, setAttachmentError] =
    useState("");

  const [fileOperation, setFileOperation] =
    useState<"VIEW" | "DOWNLOAD" | null>(null);

  const [state, formAction, isPending] =
    useActionState(
      evaluateSubmission,
      initialState
    );

  // VIEW OR DOWNLOAD STUDENT ATTACHMENT

  async function handleAttachment(
    download = false
  ) {
    if (
      !submission.hasAttachment ||
      fileOperation ||
      isPending
    ) {
      return;
    }

    setAttachmentError("");

    // Open window immediately to avoid popup blocking

    const fileWindow = window.open(
      "about:blank",
      "_blank"
    );

    if (!fileWindow) {
      setAttachmentError(
        "Please allow popups to access the attachment."
      );

      return;
    }

    fileWindow.opener = null;

    setFileOperation(
      download ? "DOWNLOAD" : "VIEW"
    );

    try {
      const result =
        await getTeacherSubmissionUrl(
          submission.id,
          download
        );

      if (!result.success || !result.url) {
        fileWindow.close();

        setAttachmentError(
          result.message ||
            "Unable to access attachment."
        );

        return;
      }

      fileWindow.location.href = result.url;
    } catch {
      fileWindow.close();

      setAttachmentError(
        "Unable to access attachment. Please try again."
      );
    } finally {
      setFileOperation(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* HEADER */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-5">

          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              Evaluate Submission
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {submission.studentName} ·{" "}
              {submission.rollNumber}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close evaluation"
            className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={22} />
          </button>

        </div>

        {state.success ? (

          <div className="space-y-4 p-10 text-center">

            <CheckCircle
              size={48}
              className="mx-auto text-green-600"
            />

            <p className="font-medium text-green-700">
              {state.message}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
              Done
            </button>

          </div>

        ) : (

          <form
            action={formAction}
            className="space-y-5 p-6"
          >

            <input
              type="hidden"
              name="submission"
              value={submission.id}
            />

            {/* STUDENT DETAILS */}

            <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4">

              <div>
                <p className="text-xs text-slate-500">
                  Student Name
                </p>

                <p className="font-medium">
                  {submission.studentName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Roll Number
                </p>

                <p className="font-medium">
                  {submission.rollNumber}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Submitted At (IST)
                </p>

                <p className="text-sm font-medium">
                  {formatDate(
                    submission.submittedAt
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Maximum Marks
                </p>

                <p className="font-medium">
                  {maxMarks}
                </p>
              </div>

            </div>

            {/* STUDENT ANSWER */}

            <div>

              <h3 className="mb-2 font-semibold text-slate-800">
                Student Answer
              </h3>

              <div className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">

                {submission.answer.trim() ? (

                  submission.answer

                ) : (

                  <p className="italic text-slate-500">
                    No written answer provided.
                  </p>

                )}

              </div>

            </div>

            {/* STUDENT ATTACHMENT */}

            <div className="space-y-3">

              <h3 className="flex items-center gap-2 font-semibold text-slate-800">
                <Paperclip size={18} />
                Student Attachment
              </h3>

              {submission.hasAttachment ? (

                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

                  <div className="flex items-start gap-4">

                    {/* FILE ICON */}

                    <div className="shrink-0 rounded-lg bg-blue-100 p-3 text-blue-600">
                      <FileText size={28} />
                    </div>

                    {/* FILE DETAILS */}

                    <div className="min-w-0 flex-1">

                      <p className="break-all text-sm font-semibold text-slate-800">
                        {submission.attachmentFileName ||
                          "Assignment Attachment"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">

                        {formatFileType(
                          submission.attachmentFileType
                        )}

                        {" · "}

                        {formatFileSize(
                          submission.attachmentFileSize
                        )}

                      </p>

                      <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-green-700">
                        <CheckCircle size={14} />
                        Attachment submitted
                      </div>

                      {/* ATTACHMENT ACTIONS */}

                      <div className="mt-4 flex flex-wrap gap-3">

                        {/* VIEW BUTTON */}

                        <button
                          type="button"
                          onClick={() =>
                            handleAttachment(false)
                          }
                          disabled={
                            fileOperation !== null ||
                            isPending
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          <Eye size={16} />

                          {fileOperation === "VIEW"
                            ? "Opening..."
                            : "View Attachment"}

                        </button>

                        {/* DOWNLOAD BUTTON */}

                        <button
                          type="button"
                          onClick={() =>
                            handleAttachment(true)
                          }
                          disabled={
                            fileOperation !== null ||
                            isPending
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                        >
                          <Download size={16} />

                          {fileOperation === "DOWNLOAD"
                            ? "Preparing..."
                            : "Download"}

                        </button>

                      </div>

                    </div>

                  </div>

                </div>

              ) : (

                <div className="flex items-center gap-3 rounded-lg border border-dashed bg-slate-50 p-4 text-sm text-slate-500">

                  <FileText size={22} />

                  No attachment submitted.

                </div>

              )}

              {/* ATTACHMENT ERROR */}

              {attachmentError && (

                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {attachmentError}
                </div>

              )}

            </div>

            {/* AWARD MARKS */}

            <div>

              <label
                htmlFor="evaluation-marks"
                className="mb-2 block text-sm font-medium"
              >
                Award Marks
              </label>

              <div className="flex items-center gap-3">

                <input
                  id="evaluation-marks"
                  type="number"
                  name="marks"
                  value={marks}
                  onChange={(e) =>
                    setMarks(e.target.value)
                  }
                  min={0}
                  max={maxMarks}
                  step={1}
                  required
                  readOnly={isPending}
                  className={inputStyle}
                />

                <span className="whitespace-nowrap text-slate-500">
                  / {maxMarks}
                </span>

              </div>

            </div>

            {/* TEACHER FEEDBACK */}

            <div>

              <label
                htmlFor="evaluation-feedback"
                className="mb-2 block text-sm font-medium"
              >
                Teacher Feedback
              </label>

              <textarea
                id="evaluation-feedback"
                name="feedback"
                value={feedback}
                onChange={(e) =>
                  setFeedback(e.target.value)
                }
                rows={5}
                maxLength={2000}
                readOnly={isPending}
                placeholder="Enter feedback for the student..."
                className={inputStyle}
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {feedback.length}/2000 characters
              </p>

            </div>

            {/* SERVER ACTION MESSAGE */}

            {state.message && (

              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {state.message}
              </div>

            )}

            {/* FORM ACTIONS */}

            <div className="flex flex-wrap justify-end gap-3 border-t pt-4">

              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-lg border px-5 py-2.5 text-sm disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  isPending ||
                  fileOperation !== null ||
                  marks.trim() === "" ||
                  Number(marks) < 0 ||
                  Number(marks) > maxMarks ||
                  !Number.isInteger(Number(marks))
                }
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending
                  ? "Saving..."
                  : submission.status === "EVALUATED"
                    ? "Update Evaluation"
                    : "Save Evaluation"}
              </button>

            </div>

          </form>

        )}

      </div>

    </div>
  );
}

// MAIN SUBMISSION MANAGER

export default function SubmissionManager({
  assignment,
  submissions,
}: Props) {
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedSubmission = submissions.find(
    (item) => item.id === selectedId
  );

  // STATISTICS

  const evaluatedCount = submissions.filter(
    (item) => item.status === "EVALUATED"
  ).length;

  const pendingCount =
    submissions.length - evaluatedCount;

  // SEARCH AND FILTER

  const filteredSubmissions = submissions.filter(
    (item) =>
      (!statusFilter ||
        item.status === statusFilter) &&
      `${item.studentName} ${item.rollNumber} ${item.admissionNumber}`
        .toLowerCase()
        .includes(search.toLowerCase().trim())
  );

  const statistics = [
    {
      title: "Total Submissions",
      value: submissions.length,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Evaluation",
      value: pendingCount,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Evaluated",
      value: evaluatedCount,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="space-y-6">

      {/* ASSIGNMENT DETAILS */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h1 className="text-2xl font-bold text-slate-800">
          {assignment.title}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {assignment.className} ·{" "}
          {assignment.subjectName}
        </p>

        <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-600">
          {assignment.description}
        </p>

        <p className="mt-3 text-sm font-medium text-blue-600">
          Maximum Marks: {assignment.maxMarks}
        </p>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm"
            >

              <div
                className={`rounded-lg p-3 ${item.color}`}
              >
                <Icon size={24} />
              </div>

              <div>

                <p className="text-sm text-slate-500">
                  {item.title}
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  {item.value}
                </h2>

              </div>

            </div>
          );
        })}

      </div>

      {/* SEARCH AND FILTER */}

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 md:grid-cols-2">

        <div className="relative">

          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search student..."
            className={`${inputStyle} pl-10`}
          />

        </div>

        <select
          aria-label="Filter submissions"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          className={inputStyle}
        >

          <option value="">
            All Statuses
          </option>

          <option value="SUBMITTED">
            Pending Evaluation
          </option>

          <option value="EVALUATED">
            Evaluated
          </option>

        </select>

      </div>

      {/* SUBMISSIONS TABLE */}

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">

        <table className="w-full text-left text-sm">

          <thead className="border-b bg-slate-50 text-slate-600">

            <tr>
              <th className="p-4">Student</th>

              <th className="p-4">
                Roll Number
              </th>

              <th className="p-4">
                Submitted At
              </th>

              <th className="p-4">
                Attachment
              </th>

              <th className="p-4">
                Status
              </th>

              <th className="p-4">
                Marks
              </th>

              <th className="p-4">
                Action
              </th>
            </tr>

          </thead>

          <tbody className="divide-y">

            {filteredSubmissions.map((item) => (

              <tr
                key={item.id}
                className="hover:bg-slate-50"
              >

                {/* STUDENT DETAILS */}

                <td className="p-4">

                  <p className="font-medium text-slate-800">
                    {item.studentName}
                  </p>

                  <p className="text-xs text-slate-500">
                    {item.admissionNumber}
                  </p>

                </td>

                {/* ROLL NUMBER */}

                <td className="p-4">
                  {item.rollNumber}
                </td>

                {/* SUBMISSION DATE */}

                <td className="p-4">
                  {formatDate(item.submittedAt)}
                </td>

                {/* ATTACHMENT INDICATOR */}

                <td className="p-4">

                  {item.hasAttachment ? (

                    <div className="flex items-start gap-2 text-blue-600">

                      <Paperclip
                        size={16}
                        className="mt-0.5 shrink-0"
                      />

                      <div className="min-w-0">

                        <p
                          title={item.attachmentFileName}
                          className="max-w-40 truncate text-xs font-medium"
                        >
                          {item.attachmentFileName ||
                            "Attachment"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatFileSize(
                            item.attachmentFileSize
                          )}
                        </p>

                      </div>

                    </div>

                  ) : (

                    <span className="text-xs text-slate-400">
                      No attachment
                    </span>

                  )}

                </td>

                {/* STATUS */}

                <td className="p-4">

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      item.status === "EVALUATED"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {item.status === "EVALUATED"
                      ? "Evaluated"
                      : "Pending"}
                  </span>

                </td>

                {/* MARKS */}

                <td className="p-4 font-medium">

                  {item.marks !== null
                    ? `${item.marks} / ${assignment.maxMarks}`
                    : "Not evaluated"}

                </td>

                {/* EVALUATION ACTION */}

                <td className="p-4">

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedId(item.id)
                    }
                    className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                  >
                    <ClipboardCheck size={16} />

                    {item.status === "EVALUATED"
                      ? "Edit Evaluation"
                      : "Evaluate"}

                  </button>

                </td>

              </tr>

            ))}

            {/* EMPTY STATE */}

            {filteredSubmissions.length === 0 && (

              <tr>

                <td
                  colSpan={7}
                  className="py-16 text-center text-slate-500"
                >
                  No matching submissions found.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* EVALUATION MODAL */}

      {selectedSubmission && (

        <EvaluationModal
          key={selectedSubmission.id}
          submission={selectedSubmission}
          maxMarks={assignment.maxMarks}
          onClose={() =>
            setSelectedId(null)
          }
        />

      )}

    </div>
  );
}