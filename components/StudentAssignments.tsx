"use client";

import {
  useState,
  useActionState,
  useRef,
} from "react";

import {
  ClipboardList,
  CalendarDays,
  CheckCircle,
  Clock,
  Search,
  X,
  FileText,
  Award,
  Send,
  Upload,
  Paperclip,
  Eye,
  Download,
} from "lucide-react";

import {
  submitAssignment,
  getStudentSubmissionUrl,
} from "@/actions/submission";

// TYPES

type Assignment = {
  id: string;
  title: string;
  description: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  dueDate: string;
  maxMarks: number;
  status: "PUBLISHED" | "CLOSED";
  isExpired: boolean;

  submission: {
    id: string;
    answer: string;
    submittedAt: string;
    status: "SUBMITTED" | "EVALUATED";
    marks: number | null;
    feedback: string;

    hasAttachment: boolean;
    attachmentFileName: string;
    attachmentFileType: string;
    attachmentFileSize: number;
  } | null;
};

type Props = {
  assignments: Assignment[];
};

// FILE CONFIGURATION

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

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
  if (bytes <= 0) return "Unknown size";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(2)} MB`;
}

// GET ASSIGNMENT STATUS

function getStatus(assignment: Assignment) {
  if (
    assignment.submission?.status === "EVALUATED"
  ) {
    return "EVALUATED";
  }

  if (assignment.submission) {
    return "SUBMITTED";
  }

  if (
    assignment.isExpired ||
    assignment.status === "CLOSED"
  ) {
    return "MISSED";
  }

  return "PENDING";
}

// CHECK SUBMISSION PERMISSION

function canSubmit(assignment: Assignment) {
  return (
    assignment.status === "PUBLISHED" &&
    !assignment.isExpired &&
    assignment.submission?.status !== "EVALUATED"
  );
}

const statusStyles = {
  PENDING: "bg-orange-100 text-orange-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  EVALUATED: "bg-green-100 text-green-700",
  MISSED: "bg-red-100 text-red-700",
};

// SUBMISSION MODAL

function SubmissionModal({
  assignment,
  onClose,
}: {
  assignment: Assignment;
  onClose: () => void;
}) {
  // DECLARE ALL STATES FIRST

  const [answer, setAnswer] = useState(
    assignment.submission?.answer ?? ""
  );

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [fileError, setFileError] =
    useState("");

  const [attachmentError, setAttachmentError] =
    useState("");

  const [fileOperation, setFileOperation] =
    useState<"VIEW" | "DOWNLOAD" | null>(null);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  // SUBMISSION SERVER ACTION

  const [state, formAction, isPending] =
    useActionState(
      async (
        previousState: typeof initialState,
        formData: FormData
      ) => {
        if (selectedFile) {
          formData.set(
            "attachment",
            selectedFile
          );
        } else {
          formData.delete("attachment");
        }

        return submitAssignment(
          previousState,
          formData
        );
      },
      initialState
    );

  const editable = canSubmit(assignment);

  const hasExistingAttachment = Boolean(
    assignment.submission?.hasAttachment
  );

  const hasValidSubmission = Boolean(
    answer.trim() ||
      selectedFile ||
      hasExistingAttachment
  );

  // FILE SELECTION

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setFileError("");
    setSelectedFile(null);

    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setFileError(
        "Only PDF, JPG, PNG and WEBP files are allowed."
      );

      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setFileError(
        "The selected file is empty."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError(
        "File size cannot exceed 4 MB."
      );

      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  // REMOVE NEWLY SELECTED FILE

  function clearSelectedFile() {
    setSelectedFile(null);
    setFileError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // VIEW OR DOWNLOAD EXISTING ATTACHMENT

  async function handleAttachment(
    download = false
  ) {
    const submissionId =
      assignment.submission?.id;

    if (!submissionId || fileOperation) {
      return;
    }

    setAttachmentError("");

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
        await getStudentSubmissionUrl(
          submissionId,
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

        <div className="flex items-start justify-between border-b p-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {assignment.title}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {assignment.subjectName} ·{" "}
              {assignment.subjectCode}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close assignment"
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
          <div className="space-y-5 p-6">

            {/* ASSIGNMENT DETAILS */}

            <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-500">
                  Assigned By
                </p>

                <p className="mt-1 text-sm font-medium">
                  {assignment.teacherName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Maximum Marks
                </p>

                <p className="mt-1 text-sm font-medium">
                  {assignment.maxMarks}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Due Date (IST)
                </p>

                <p className="mt-1 text-sm font-medium">
                  {formatDate(assignment.dueDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Status
                </p>

                <p className="mt-1 text-sm font-medium">
                  {getStatus(assignment)}
                </p>
              </div>
            </div>

            {/* ASSIGNMENT INSTRUCTIONS */}

            <div>
              <h3 className="mb-2 font-semibold text-slate-800">
                Assignment Instructions
              </h3>

              <p className="whitespace-pre-wrap break-words rounded-lg border p-4 text-sm leading-relaxed text-slate-600">
                {assignment.description}
              </p>
            </div>

            {/* SUBMISSION FORM */}

            <form
              action={formAction}
              className="space-y-4"
            >
              <input
                type="hidden"
                name="assignment"
                value={assignment.id}
              />

              {/* WRITTEN ANSWER */}

              <div>
                <label
                  htmlFor="assignment-answer"
                  className="mb-2 block font-semibold text-slate-800"
                >
                  Your Answer{" "}

                  {editable && (
                    <span className="text-xs font-normal text-slate-500">
                      (Optional)
                    </span>
                  )}
                </label>

                <textarea
                  id="assignment-answer"
                  name="answer"
                  value={answer}
                  onChange={(e) =>
                    setAnswer(e.target.value)
                  }
                  placeholder={
                    editable
                      ? "Write your assignment answer here..."
                      : "No written answer provided."
                  }
                  rows={10}
                  readOnly={
                    !editable || isPending
                  }
                  maxLength={10000}
                  className={`${inputStyle} ${
                    !editable
                      ? "bg-slate-50"
                      : ""
                  }`}
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {answer.length}/10000 characters
                </p>
              </div>

              {/* EXISTING ATTACHMENT */}

              {hasExistingAttachment && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-800">
                    Submitted Attachment
                  </h3>

                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <div className="flex items-start gap-3">

                      <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                        <FileText size={24} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-medium text-slate-800">
                          {assignment.submission
                            ?.attachmentFileName ||
                            "Assignment attachment"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatFileSize(
                            assignment.submission
                              ?.attachmentFileSize ??
                              0
                          )}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">

                          {/* VIEW ATTACHMENT */}

                          <button
                            type="button"
                            disabled={
                              fileOperation !== null ||
                              isPending
                            }
                            onClick={() =>
                              handleAttachment(false)
                            }
                            className="flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-medium text-blue-700 disabled:opacity-50"
                          >
                            <Eye size={15} />

                            {fileOperation === "VIEW"
                              ? "Opening..."
                              : "View"}
                          </button>

                          {/* DOWNLOAD ATTACHMENT */}

                          <button
                            type="button"
                            disabled={
                              fileOperation !== null ||
                              isPending
                            }
                            onClick={() =>
                              handleAttachment(true)
                            }
                            className="flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-medium text-blue-700 disabled:opacity-50"
                          >
                            <Download size={15} />

                            {fileOperation === "DOWNLOAD"
                              ? "Preparing..."
                              : "Download"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {attachmentError && (
                    <p
                      role="alert"
                      className="text-sm text-red-600"
                    >
                      {attachmentError}
                    </p>
                  )}
                </div>
              )}

              {/* FILE UPLOAD */}

              {editable && (
                <div className="space-y-3">
                  <label
                    htmlFor="assignment-attachment"
                    className="block font-semibold text-slate-800"
                  >
                    {hasExistingAttachment
                      ? "Replace Attachment"
                      : "Upload Attachment"}

                    <span className="ml-1 text-xs font-normal text-slate-500">
                      (Optional)
                    </span>
                  </label>

                  <input
                    ref={fileInputRef}
                    id="assignment-attachment"
                    type="file"
                    name="attachment"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    disabled={isPending}
                    className="sr-only"
                  />

                  {!selectedFile ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        fileInputRef.current?.click()
                      }
                      className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50"
                    >
                      <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                        <Upload size={25} />
                      </div>

                      <span className="text-sm font-semibold text-slate-700">
                        Click to upload a file
                      </span>

                      <span className="text-xs text-slate-500">
                        PDF, JPG, PNG or WEBP
                      </span>

                      <span className="text-xs text-slate-500">
                        Maximum file size: 4 MB
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4">

                      <div className="rounded-lg bg-green-100 p-3 text-green-600">
                        <Paperclip size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-medium text-slate-800">
                          {selectedFile.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatFileSize(
                            selectedFile.size
                          )}
                        </p>

                        <p className="mt-1 text-xs font-medium text-green-700">
                          Ready to upload
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={clearSelectedFile}
                        aria-label="Remove selected file"
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  )}

                  {/* FILE VALIDATION ERROR */}

                  {fileError && (
                    <div
                      role="alert"
                      className="flex items-center justify-between gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                      <span>{fileError}</span>

                      <button
                        type="button"
                        onClick={clearSelectedFile}
                        disabled={isPending}
                        aria-label="Dismiss file error"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}

                  {/* REPLACEMENT WARNING */}

                  {hasExistingAttachment &&
                    selectedFile && (
                      <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                        The existing attachment will
                        be replaced after your
                        submission is successfully
                        updated.
                      </div>
                    )}

                  {hasExistingAttachment &&
                    !selectedFile && (
                      <p className="text-xs text-slate-500">
                        Your existing attachment will
                        be retained unless you upload
                        a replacement.
                      </p>
                    )}

                  <div className="rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
                    You can submit a written answer,
                    an attachment, or both. At least
                    one is required.
                  </div>
                </div>
              )}

              {/* SUBMISSION DATE */}

              {assignment.submission && (
                <p className="text-sm text-slate-500">
                  Last submitted:{" "}

                  {formatDate(
                    assignment.submission.submittedAt
                  )}
                </p>
              )}

              {/* EVALUATION DETAILS */}

              {assignment.submission?.status ===
                "EVALUATED" && (
                <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-5">

                  <div className="flex items-center gap-2 font-semibold text-green-800">
                    <Award size={20} />
                    Evaluation Result
                  </div>

                  <p className="text-3xl font-bold text-green-700">
                    {assignment.submission.marks}

                    <span className="text-lg font-normal">
                      {" "}/ {assignment.maxMarks}
                    </span>
                  </p>

                  <div>
                    <p className="text-sm font-semibold">
                      Teacher Feedback
                    </p>

                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                      {assignment.submission.feedback ||
                        "No feedback provided."}
                    </p>
                  </div>
                </div>
              )}

              {/* SUBMISSION RESTRICTIONS */}

              {!editable && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                  {assignment.submission?.status ===
                  "EVALUATED"
                    ? "Your assignment has been evaluated. You cannot modify your submission."
                    : assignment.status === "CLOSED"
                      ? "This assignment is closed."
                      : "The submission deadline has passed."}
                </div>
              )}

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
                  Close
                </button>

                {editable && (
                  <button
                    type="submit"
                    disabled={
                      isPending ||
                      !hasValidSubmission ||
                      Boolean(fileError) ||
                      fileOperation !== null
                    }
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isPending ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Send size={16} />
                    )}

                    {isPending
                      ? selectedFile
                        ? "Uploading & Submitting..."
                        : "Submitting..."
                      : assignment.submission
                        ? "Update Submission"
                        : "Submit Assignment"}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// MAIN STUDENT ASSIGNMENTS COMPONENT

export default function StudentAssignments({
  assignments,
}: Props) {
  const [search, setSearch] = useState("");

  const [subjectFilter, setSubjectFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedAssignment = assignments.find(
    (item) => item.id === selectedId
  );

  const subjects = Array.from(
    new Set(
      assignments.map(
        (item) => item.subjectName
      )
    )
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
      title: "Pending",
      value: assignments.filter(
        (item) => getStatus(item) === "PENDING"
      ).length,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Submitted",
      value: assignments.filter(
        (item) => getStatus(item) === "SUBMITTED"
      ).length,
      icon: FileText,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Evaluated",
      value: assignments.filter(
        (item) => getStatus(item) === "EVALUATED"
      ).length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
  ];

  // SEARCH AND FILTER

  const filteredAssignments = assignments.filter(
    (item) =>
      (!subjectFilter ||
        item.subjectName === subjectFilter) &&
      (!statusFilter ||
        getStatus(item) === statusFilter) &&
      `${item.title} ${item.subjectName} ${item.subjectCode} ${item.teacherName}`
        .toLowerCase()
        .includes(
          search.toLowerCase().trim()
        )
  );

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Assignments
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View assignments, submit your work and
          check your results.
        </p>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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

      {/* SEARCH AND FILTERS */}

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">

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
            placeholder="Search assignments..."
            className={`${inputStyle} pl-10`}
          />
        </div>

        <select
          aria-label="Filter by subject"
          value={subjectFilter}
          onChange={(e) =>
            setSubjectFilter(e.target.value)
          }
          className={inputStyle}
        >
          <option value="">
            All Subjects
          </option>

          {subjects.map((subject) => (
            <option
              key={subject}
              value={subject}
            >
              {subject}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          className={inputStyle}
        >
          <option value="">
            All Statuses
          </option>

          <option value="PENDING">
            Pending
          </option>

          <option value="SUBMITTED">
            Submitted
          </option>

          <option value="EVALUATED">
            Evaluated
          </option>

          <option value="MISSED">
            Missed
          </option>
        </select>
      </div>

      {/* ASSIGNMENT CARDS */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {filteredAssignments.map((item) => {
          const status = getStatus(item);

          return (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border bg-white p-5 shadow-sm"
            >

              {/* ASSIGNMENT HEADER */}

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.subjectName} ·{" "}
                    {item.subjectCode}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Assigned by {item.teacherName}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status]}`}
                >
                  {status}
                </span>
              </div>

              {/* DESCRIPTION */}

              <p className="mt-4 line-clamp-3 whitespace-pre-wrap text-sm text-slate-600">
                {item.description}
              </p>

              {/* ASSIGNMENT INFORMATION */}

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
                  <p className="text-xs text-slate-500">
                    Maximum Marks
                  </p>

                  <p className="mt-1 text-sm font-medium">
                    {item.maxMarks}
                  </p>
                </div>

                {/* ATTACHMENT INDICATOR */}

                {item.submission?.hasAttachment && (
                  <div className="col-span-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-blue-600">
                      <Paperclip size={15} />

                      <span className="break-all">
                        {item.submission
                          .attachmentFileName ||
                          "Attachment submitted"}
                      </span>
                    </div>
                  </div>
                )}

                {/* MARKS */}

                {status === "EVALUATED" && (
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500">
                      Marks Obtained
                    </p>

                    <p className="mt-1 text-xl font-bold text-green-600">
                      {item.submission?.marks} /{" "}
                      {item.maxMarks}
                    </p>
                  </div>
                )}
              </div>

              {/* ASSIGNMENT BUTTON */}

              <div className="mt-auto pt-5">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedId(item.id)
                  }
                  className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {status === "EVALUATED"
                    ? "View Result"
                    : canSubmit(item)
                      ? item.submission
                        ? "View / Update Submission"
                        : "View & Submit"
                      : "View Assignment"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* EMPTY STATE */}

      {filteredAssignments.length === 0 && (
        <div className="rounded-xl border bg-white py-16 text-center shadow-sm">
          <ClipboardList
            size={48}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-700">
            No assignments found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            No matching assignments are available.
          </p>
        </div>
      )}

      {/* SUBMISSION MODAL */}

      {selectedAssignment && (
        <SubmissionModal
          key={selectedAssignment.id}
          assignment={selectedAssignment}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}