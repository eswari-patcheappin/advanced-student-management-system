"use client";

import {
  useState,
  useActionState,
  useTransition,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  BookOpen,
  School,
  Search,
  X,
  CheckCircle,
} from "lucide-react";

import {
  createExamSchedule,
  updateExamSchedule,
  deleteExamSchedule,
} from "@/actions/examSchedule";

type Exam = {
  id: string;
  name: string;
  type: string;
  academicYear: string;
  semester: number;
  startDate: string;
  endDate: string;
  status: string;
};

type TeachingAssignment = {
  id: string;
  teacherName: string;
  className: string;
  subjectName: string;
  subjectCode: string;
};

type Schedule = {
  id: string;
  teachingAssignmentId: string;
  teacherName: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  examDate: string;
  startTime: string;
  endTime: string;
  room: string;
  maxMarks: number;
  passingMarks: number;
  instructions: string;
};

type Props = {
  exam: Exam;
  schedules: Schedule[];
  teachingAssignments: TeachingAssignment[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(date));
}

// CREATE AND EDIT SCHEDULE FORM

function ScheduleForm({
  exam,
  schedule,
  teachingAssignments,
  onClose,
}: {
  exam: Exam;
  schedule?: Schedule;
  teachingAssignments: TeachingAssignment[];
  onClose: () => void;
}) {
  const action = schedule
    ? updateExamSchedule.bind(null, schedule.id)
    : createExamSchedule;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [form, setForm] = useState({
    teachingAssignment:
      schedule?.teachingAssignmentId ?? "",
    examDate: schedule?.examDate ?? exam.startDate,
    startTime: schedule?.startTime ?? "09:00",
    endTime: schedule?.endTime ?? "11:00",
    room: schedule?.room ?? "",
    maxMarks: schedule?.maxMarks.toString() ?? "100",
    passingMarks:
      schedule?.passingMarks.toString() ?? "35",
    instructions: schedule?.instructions ?? "",
  });

  const selectedAssignment =
    teachingAssignments.find(
      (item) => item.id === form.teachingAssignment
    );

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

        <div className="flex items-center justify-between border-b p-5">

          <h2 className="text-xl font-semibold">
            {schedule
              ? "Edit Exam Schedule"
              : "Add Exam Schedule"}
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

            <input
              type="hidden"
              name="exam"
              value={exam.id}
            />

            {/* TEACHING ASSIGNMENT */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Subject / Teaching Assignment
              </label>

              <select
                name="teachingAssignment"
                value={form.teachingAssignment}
                onChange={handleChange}
                required
                className={inputStyle}
              >

                <option value="">
                  Select teaching assignment
                </option>

                {teachingAssignments.map((item) => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.className} - {item.subjectName}
                    {" "}({item.subjectCode})
                  </option>

                ))}

              </select>

            </div>

            {/* SELECTED ASSIGNMENT DETAILS */}

            {selectedAssignment && (

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-blue-50 p-4 text-sm">

                <div>
                  <p className="text-slate-500">Teacher</p>
                  <p className="font-medium">
                    {selectedAssignment.teacherName}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">Class</p>
                  <p className="font-medium">
                    {selectedAssignment.className}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">Semester</p>
                  <p className="font-medium">
                    {exam.semester}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">
                    Academic Year
                  </p>
                  <p className="font-medium">
                    {exam.academicYear}
                  </p>
                </div>

              </div>

            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* EXAM DATE */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Exam Date
                </label>

                <input
                  type="date"
                  name="examDate"
                  value={form.examDate}
                  onChange={handleChange}
                  min={exam.startDate}
                  max={exam.endDate}
                  required
                  className={inputStyle}
                />

              </div>

              {/* ROOM */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Examination Room
                </label>

                <input
                  type="text"
                  name="room"
                  value={form.room}
                  onChange={handleChange}
                  placeholder="R101"
                  maxLength={30}
                  required
                  className={inputStyle}
                />

              </div>

              {/* START TIME */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Start Time
                </label>

                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />

              </div>

              {/* END TIME */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  End Time
                </label>

                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />

              </div>

              {/* MAXIMUM MARKS */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Maximum Marks
                </label>

                <input
                  type="number"
                  name="maxMarks"
                  value={form.maxMarks}
                  onChange={handleChange}
                  min={1}
                  max={100}
                  step={1}
                  required
                  className={inputStyle}
                />

              </div>

              {/* PASSING MARKS */}

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Passing Marks
                </label>

                <input
                  type="number"
                  name="passingMarks"
                  value={form.passingMarks}
                  onChange={handleChange}
                  min={1}
                  max={Number(form.maxMarks) || 100}
                  step={1}
                  required
                  className={inputStyle}
                />

              </div>

            </div>

            {/* INSTRUCTIONS */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Examination Instructions
              </label>

              <textarea
                name="instructions"
                value={form.instructions}
                onChange={handleChange}
                rows={3}
                maxLength={2000}
                placeholder="Enter instructions for students"
                className={inputStyle}
              />

            </div>

            {state.message && (

              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {state.message}
              </div>

            )}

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
                  : schedule
                    ? "Save Changes"
                    : "Add Schedule"}
              </button>

            </div>

          </form>

        )}

      </div>

    </div>
  );
}

// MAIN COMPONENT

export default function ExamScheduleManager({
  exam,
  schedules,
  teachingAssignments,
}: Props) {
  const [search, setSearch] = useState("");

  const [classFilter, setClassFilter] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [editingSchedule, setEditingSchedule] =
    useState<Schedule | undefined>();

  const [message, setMessage] =
    useState(initialState);

  const [isPending, startTransition] =
    useTransition();

  const isDraft = exam.status === "DRAFT";

  const classes = Array.from(
    new Set(
      schedules.map((item) => item.className)
    )
  ).sort();

  const filteredSchedules = schedules.filter(
    (item) => {
      const matchesSearch =
        `${item.subjectName} ${item.subjectCode} ${item.teacherName} ${item.className} ${item.room}`
          .toLowerCase()
          .includes(search.toLowerCase().trim());

      return (
        matchesSearch &&
        (!classFilter ||
          item.className === classFilter)
      );
    }
  );

  const availableAssignments =
    teachingAssignments.filter((assignment) => {
      return !schedules.some(
        (schedule) =>
          schedule.teachingAssignmentId ===
            assignment.id &&
          schedule.id !== editingSchedule?.id
      );
    });

  const statistics = [
    {
      title: "Scheduled Exams",
      value: schedules.length,
      icon: CalendarDays,
    },
    {
      title: "Unique Subjects",
      value: new Set(
        schedules.map((item) => item.subjectCode)
      ).size,
      icon: BookOpen,
    },
    {
      title: "Classes",
      value: classes.length,
      icon: School,
    },
  ];

  function handleDelete(id: string) {
    if (
      !window.confirm(
        "Are you sure you want to delete this exam schedule?"
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await deleteExamSchedule(id);

        setMessage(result);
      } catch {
        setMessage({
          success: false,
          message: "Unable to delete schedule.",
        });
      }
    });
  }

  return (
    <div className="space-y-6">

      {/* BACK BUTTON */}

      <Link
        href="/admin/exams"
        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Examinations
      </Link>

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-slate-800">
            Exam Schedule Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage subject examination schedules.
          </p>

        </div>

        {isDraft && (

          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setEditingSchedule(undefined);
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
          >
            <Plus size={18} />
            Add Schedule
          </button>

        )}

      </div>

      {/* EXAM INFORMATION */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <div className="flex items-center justify-between">

          <h2 className="text-lg font-semibold">
            {exam.name}
          </h2>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
            {exam.status}
          </span>

        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">

          <div>
            <p className="text-sm text-slate-500">Exam Type</p>
            <p className="font-medium">{exam.type}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Academic Year
            </p>
            <p className="font-medium">
              {exam.academicYear}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Semester</p>
            <p className="font-medium">{exam.semester}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Date Range</p>
            <p className="text-sm font-medium">
              {formatDate(exam.startDate)} -{" "}
              {formatDate(exam.endDate)}
            </p>
          </div>

        </div>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (

            <div
              key={item.title}
              className="flex items-center gap-4 rounded-xl border bg-white p-5"
            >

              <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                <Icon size={24} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  {item.title}
                </p>
                <h2 className="text-2xl font-bold">
                  {item.value}
                </h2>
              </div>

            </div>

          );
        })}

      </div>

      {!isDraft && (

        <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
          This examination is {exam.status.toLowerCase()}.
          Its schedules are read-only.
        </div>

      )}

      {message.message && (

        <div
          className={`rounded-lg p-4 text-sm ${
            message.success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.message}
        </div>

      )}

      {/* SEARCH AND FILTER */}

      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">

        <div className="relative min-w-56 flex-1">

          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject, teacher or room..."
            className={`${inputStyle} pl-10`}
          />

        </div>

        <select
          aria-label="Filter by class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="rounded-lg border px-4 py-2 text-sm"
        >

          <option value="">All Classes</option>

          {classes.map((className) => (

            <option
              key={className}
              value={className}
            >
              {className}
            </option>

          ))}

        </select>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setClassFilter("");
          }}
          className="px-3 text-sm font-medium text-blue-600"
        >
          Clear Filters
        </button>

      </div>

      {/* SCHEDULE TABLE */}

      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="px-5 py-4">Subject</th>
                <th className="px-5 py-4">Class</th>
                <th className="px-5 py-4">Teacher</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Time</th>
                <th className="px-5 py-4">Room</th>
                <th className="px-5 py-4">Max Marks</th>
                <th className="px-5 py-4">Pass Marks</th>

                {isDraft && (
                  <th className="px-5 py-4">Actions</th>
                )}
              </tr>

            </thead>

            <tbody className="divide-y">

              {filteredSchedules.map((item) => (

                <tr
                  key={item.id}
                  className="hover:bg-slate-50"
                >

                  <td className="px-5 py-4">

                    <p className="font-semibold">
                      {item.subjectName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {item.subjectCode}
                    </p>

                  </td>

                  <td className="px-5 py-4">
                    {item.className}
                  </td>

                  <td className="px-5 py-4">
                    {item.teacherName}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    {formatDate(item.examDate)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    {item.startTime} - {item.endTime}
                  </td>

                  <td className="px-5 py-4">
                    {item.room}
                  </td>

                  <td className="px-5 py-4">
                    {item.maxMarks}
                  </td>

                  <td className="px-5 py-4">
                    {item.passingMarks}
                  </td>

                  {isDraft && (

                    <td className="px-5 py-4">

                      <div className="flex gap-2">

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => {
                            setEditingSchedule(item);
                            setShowForm(true);
                          }}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600"
                          aria-label="Edit schedule"
                          title="Edit schedule"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleDelete(item.id)
                          }
                          className="rounded-lg bg-red-50 p-2 text-red-600"
                          aria-label="Delete schedule"
                          title="Delete schedule"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </td>

                  )}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {filteredSchedules.length === 0 && (

          <div className="py-16 text-center">

            <CalendarDays
              size={48}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-700">
              No examination schedules found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {isDraft
                ? "Add a subject schedule or change your filters."
                : "No schedules match your filters."}
            </p>

          </div>

        )}

      </div>

      {/* SCHEDULE FORM */}

      {showForm && isDraft && (

        <ScheduleForm
          key={editingSchedule?.id ?? "new"}
          exam={exam}
          schedule={editingSchedule}
          teachingAssignments={availableAssignments}
          onClose={() => {
            setShowForm(false);
            setEditingSchedule(undefined);
          }}
        />

      )}

    </div>
  );
}