"use client";

import {
  useState,
  useActionState,
  useTransition,
} from "react";

import Link from "next/link";

import {
  ClipboardList,
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  CheckCircle,
  XCircle,
  Clock,
  X,
  Send,
} from "lucide-react";

import {
  createExam,
  updateExam,
  deleteExam,
  updateExamStatus,
} from "@/actions/exam";

type Exam = {
  id: string;
  name: string;
  description: string;
  type: "INTERNAL" | "MIDTERM" | "MODEL" | "SEMESTER";
  academicYear: string;
  semester: number;
  startDate: string;
  endDate: string;
  status: "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED";
  scheduleCount: number;
};

type Props = {
  exams: Exam[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

const statusColors = {
  DRAFT: "bg-orange-100 text-orange-700",
  PUBLISHED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(date));
}

// CREATE AND EDIT EXAM FORM

function ExamForm({
  exam,
  onClose,
}: {
  exam?: Exam;
  onClose: () => void;
}) {
  const action = exam
    ? updateExam.bind(null, exam.id)
    : createExam;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [form, setForm] = useState({
    name: exam?.name ?? "",
    description: exam?.description ?? "",
    type: exam?.type ?? "INTERNAL",
    academicYear: exam?.academicYear ?? "",
    semester: exam?.semester.toString() ?? "1",
    startDate: exam?.startDate ?? "",
    endDate: exam?.endDate ?? "",
  });

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement |
      HTMLSelectElement |
      HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* MODAL HEADER */}

        <div className="flex items-center justify-between border-b p-5">

          <h2 className="text-xl font-semibold text-slate-800">
            {exam ? "Edit Examination" : "Create Examination"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close form"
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

            {/* EXAM NAME */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Exam Name
              </label>

              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                minLength={3}
                maxLength={150}
                required
                placeholder="Enter examination name"
                className={inputStyle}
              />

            </div>

            {/* DESCRIPTION */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                maxLength={2000}
                placeholder="Enter examination description"
                className={inputStyle}
              />

            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* EXAM TYPE */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Exam Type
                </label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                >
                  <option value="INTERNAL">Internal</option>
                  <option value="MIDTERM">Midterm</option>
                  <option value="MODEL">Model</option>
                  <option value="SEMESTER">Semester</option>
                </select>

              </div>

              {/* ACADEMIC YEAR */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Academic Year
                </label>

                <input
                  name="academicYear"
                  type="text"
                  value={form.academicYear}
                  onChange={handleChange}
                  placeholder="2026-2027"
                  pattern="[0-9]{4}-[0-9]{4}"
                  required
                  className={inputStyle}
                />

              </div>

              {/* SEMESTER */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Semester
                </label>

                <select
                  name="semester"
                  value={form.semester}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                >

                  {Array.from(
                    { length: 8 },
                    (_, index) => index + 1
                  ).map((semester) => (

                    <option
                      key={semester}
                      value={semester}
                    >
                      Semester {semester}
                    </option>

                  ))}

                </select>

              </div>

              {/* START DATE */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Start Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />

              </div>

              {/* END DATE */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  End Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  min={form.startDate || undefined}
                  required
                  className={inputStyle}
                />

              </div>

            </div>

            {exam && exam.scheduleCount > 0 && (

              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">

                This exam contains subject schedules.
                Academic year and semester cannot be
                changed until the schedules are removed.

              </div>

            )}

            {!exam && (

              <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">

                New examinations are created in Draft status.
                Add subject schedules before publishing.

              </div>

            )}

            {/* ERROR MESSAGE */}

            {state.message && (

              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {state.message}
              </div>

            )}

            {/* FORM FOOTER */}

            <div className="flex justify-end gap-3 border-t pt-4">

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
                disabled={isPending}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {isPending
                  ? "Saving..."
                  : exam
                    ? "Save Changes"
                    : "Create Exam"}
              </button>

            </div>

          </form>

        )}

      </div>

    </div>
  );
}

// MAIN EXAM MANAGER

export default function ExamManager({
  exams,
}: Props) {
  const [search, setSearch] = useState("");

  const [typeFilter, setTypeFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [yearFilter, setYearFilter] =
    useState("");

  const [semesterFilter, setSemesterFilter] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [editingExam, setEditingExam] =
    useState<Exam | undefined>();

  const [message, setMessage] =
    useState(initialState);

  const [isPending, startTransition] =
    useTransition();

  // UNIQUE ACADEMIC YEARS

  const academicYears = Array.from(
    new Set(
      exams.map((exam) => exam.academicYear)
    )
  ).sort().reverse();

  // FILTER EXAMINATIONS

  const filteredExams = exams.filter((exam) => {
    const matchesSearch =
      `${exam.name} ${exam.description} ${exam.academicYear}`
        .toLowerCase()
        .includes(search.toLowerCase().trim());

    return (
      matchesSearch &&
      (!typeFilter || exam.type === typeFilter) &&
      (!statusFilter || exam.status === statusFilter) &&
      (!yearFilter || exam.academicYear === yearFilter) &&
      (!semesterFilter ||
        exam.semester.toString() === semesterFilter)
    );
  });

  // STATISTICS

  const statistics = [
    {
      title: "Total Exams",
      value: exams.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Draft",
      value: exams.filter(
        (exam) => exam.status === "DRAFT"
      ).length,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Published",
      value: exams.filter(
        (exam) => exam.status === "PUBLISHED"
      ).length,
      icon: Send,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed",
      value: exams.filter(
        (exam) => exam.status === "COMPLETED"
      ).length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Cancelled",
      value: exams.filter(
        (exam) => exam.status === "CANCELLED"
      ).length,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
  ];

  // DELETE EXAM

  function handleDelete(id: string) {
    if (
      !window.confirm(
        "Are you sure you want to delete this examination?"
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await deleteExam(id);

        setMessage(result);
      } catch {
        setMessage({
          success: false,
          message: "Unable to delete examination.",
        });
      }
    });
  }

  // CHANGE EXAM STATUS

  function handleStatus(
    id: string,
    status: "PUBLISHED" | "COMPLETED" | "CANCELLED"
  ) {
    const confirmationMessages = {
      PUBLISHED:
        "Publish this exam? The schedule will become visible to teachers and students.",
      COMPLETED:
        "Mark this examination as completed?",
      CANCELLED:
        "Cancel this examination permanently?",
    };

    if (!window.confirm(confirmationMessages[status])) {
      return;
    }

    startTransition(async () => {
      try {
        const result =
          await updateExamStatus(id, status);

        setMessage(result);
      } catch {
        setMessage({
          success: false,
          message: "Unable to update examination status.",
        });
      }
    });
  }

  function clearFilters() {
    setSearch("");
    setTypeFilter("");
    setStatusFilter("");
    setYearFilter("");
    setSemesterFilter("");
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-slate-800">
            Exam Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create, schedule and manage examinations.
          </p>

        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setEditingExam(undefined);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
        >
          <Plus size={18} />
          Create Exam
        </button>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (

            <div
              key={item.title}
              className="flex items-center gap-3 rounded-xl border bg-white p-4 shadow-sm"
            >

              <div className={`rounded-lg p-3 ${item.color}`}>
                <Icon size={23} />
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

      {/* ACTION MESSAGE */}

      {message.message && (

        <div
          className={`flex items-center justify-between rounded-lg p-4 text-sm ${
            message.success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >

          {message.message}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage(initialState)}
          >
            <X size={18} />
          </button>

        </div>

      )}

      {/* SEARCH AND FILTERS */}

      <div className="space-y-4 rounded-xl border bg-white p-4">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exams..."
              className={`${inputStyle} pl-10`}
            />

          </div>

          <select
            aria-label="Filter by exam type"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value)
            }
            className={inputStyle}
          >
            <option value="">All Exam Types</option>
            <option value="INTERNAL">Internal</option>
            <option value="MIDTERM">Midterm</option>
            <option value="MODEL">Model</option>
            <option value="SEMESTER">Semester</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className={inputStyle}
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            aria-label="Filter by academic year"
            value={yearFilter}
            onChange={(e) =>
              setYearFilter(e.target.value)
            }
            className={inputStyle}
          >

            <option value="">All Academic Years</option>

            {academicYears.map((year) => (

              <option key={year} value={year}>
                {year}
              </option>

            ))}

          </select>

          <select
            aria-label="Filter by semester"
            value={semesterFilter}
            onChange={(e) =>
              setSemesterFilter(e.target.value)
            }
            className={inputStyle}
          >

            <option value="">All Semesters</option>

            {Array.from(
              { length: 8 },
              (_, index) => index + 1
            ).map((semester) => (

              <option
                key={semester}
                value={semester}
              >
                Semester {semester}
              </option>

            ))}

          </select>

        </div>

        <div className="flex items-center justify-between">

          <p className="text-sm text-slate-500">
            Showing {filteredExams.length} of{" "}
            {exams.length} examinations
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-blue-600"
          >
            Clear Filters
          </button>

        </div>

      </div>

      {/* EXAM TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>

                <th className="px-5 py-4">Exam Name</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Academic Year</th>
                <th className="px-5 py-4">Semester</th>
                <th className="px-5 py-4">Date Range</th>
                <th className="px-5 py-4">Schedules</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>

              </tr>

            </thead>

            <tbody className="divide-y">

              {filteredExams.map((exam) => (

                <tr
                  key={exam.id}
                  className="hover:bg-slate-50"
                >

                  <td className="px-5 py-4">

                    <p className="font-semibold text-slate-800">
                      {exam.name}
                    </p>

                    <p className="mt-1 max-w-56 truncate text-xs text-slate-500">
                      {exam.description || "No description"}
                    </p>

                  </td>

                  <td className="px-5 py-4">
                    {exam.type}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    {exam.academicYear}
                  </td>

                  <td className="px-5 py-4">
                    Sem {exam.semester}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">

                    <p>{formatDate(exam.startDate)}</p>

                    <p className="mt-1 text-xs text-slate-500">
                      to {formatDate(exam.endDate)}
                    </p>

                  </td>

                  <td className="px-5 py-4">

                    <span className="rounded-lg bg-slate-100 px-3 py-1 font-medium">
                      {exam.scheduleCount}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        statusColors[exam.status]
                      }`}
                    >
                      {exam.status}
                    </span>

                  </td>

                  {/* ACTION BUTTONS */}

                  <td className="px-5 py-4">

                    <div className="flex min-w-48 flex-wrap gap-2">

                      <Link
                        href={`/admin/exams/${exam.id}/schedule`}
                        prefetch={false}
                        className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
                      >
                        <CalendarDays size={15} />

                        {exam.status === "DRAFT"
                          ? "Manage Schedule"
                          : "View Schedule"}
                      </Link>

                      {exam.status === "DRAFT" && (

                        <>

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => {
                              setEditingExam(exam);
                              setShowForm(true);
                            }}
                            className="rounded-lg bg-slate-100 p-2 text-slate-700"
                            title="Edit exam"
                            aria-label="Edit exam"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            disabled={
                              isPending ||
                              exam.scheduleCount === 0
                            }
                            onClick={() =>
                              handleStatus(
                                exam.id,
                                "PUBLISHED"
                              )
                            }
                            className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700 disabled:opacity-40"
                          >
                            Publish
                          </button>

                          <button
                            type="button"
                            disabled={
                              isPending ||
                              exam.scheduleCount > 0
                            }
                            onClick={() =>
                              handleDelete(exam.id)
                            }
                            className="rounded-lg bg-red-50 p-2 text-red-600 disabled:opacity-40"
                            title="Delete exam"
                            aria-label="Delete exam"
                          >
                            <Trash2 size={16} />
                          </button>

                        </>

                      )}

                      {exam.status === "PUBLISHED" && (

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleStatus(
                              exam.id,
                              "COMPLETED"
                            )
                          }
                          className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700"
                        >
                          Complete
                        </button>

                      )}

                      {(exam.status === "DRAFT" ||
                        exam.status === "PUBLISHED") && (

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleStatus(
                              exam.id,
                              "CANCELLED"
                            )
                          }
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                        >
                          Cancel
                        </button>

                      )}

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* EMPTY STATE */}

        {filteredExams.length === 0 && (

          <div className="py-16 text-center">

            <ClipboardList
              size={48}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-700">
              No examinations found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create an examination or change your filters.
            </p>

          </div>

        )}

      </div>

      {/* CREATE / EDIT MODAL */}

      {showForm && (

        <ExamForm
          key={editingExam?.id ?? "new"}
          exam={editingExam}
          onClose={() => {
            setShowForm(false);
            setEditingExam(undefined);
          }}
        />

      )}

    </div>
  );
}