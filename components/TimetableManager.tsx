"use client";

import {
  useActionState,
  useState,
  useTransition,
} from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Clock,
  School,
  CheckCircle,
  List,
  Calendar,
} from "lucide-react";

import {
  createTimetable,
  updateTimetable,
  deleteTimetable,
} from "@/actions/timetable";

const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

type Day = (typeof days)[number];

type TeachingAssignment = {
  id: string;
  teacherName: string;
  classId: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
  isActive: boolean;
};

type TimetablePeriod = {
  id: string;
  teachingAssignmentId: string;
  teacherName: string;
  classId: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
  day: Day;
  startTime: string;
  endTime: string;
  room: string;
};

type AcademicClass = {
  id: string;
  name: string;
  academicYear: string;
};

type Props = {
  periods: TimetablePeriod[];
  assignments: TeachingAssignment[];
  classes: AcademicClass[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelStyle =
  "mb-1 block text-sm font-medium text-slate-700";

function formatDay(day: string) {
  return day.charAt(0) + day.slice(1).toLowerCase();
}

// TIMETABLE FORM

function TimetableForm({
  period,
  assignments,
  onClose,
}: {
  period: TimetablePeriod | null;
  assignments: TeachingAssignment[];
  onClose: () => void;
}) {
  const action = period
    ? updateTimetable.bind(null, period.id)
    : createTimetable;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [assignmentId, setAssignmentId] = useState(
    period?.teachingAssignmentId ?? ""
  );

  const [day, setDay] = useState<Day>(
    period?.day ?? "MONDAY"
  );

  const [startTime, setStartTime] = useState(
    period?.startTime ?? "09:00"
  );

  const [endTime, setEndTime] = useState(
    period?.endTime ?? "10:00"
  );

  const [room, setRoom] = useState(
    period?.room ?? ""
  );

  const selectedAssignment = assignments.find(
    (item) => item.id === assignmentId
  );

  const availableAssignments = assignments.filter(
    (item) =>
      item.isActive ||
      item.id === period?.teachingAssignmentId
  );

  const invalidTime =
    !startTime || !endTime || endTime <= startTime;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* Header */}

        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {period ? "Edit Period" : "Add Timetable Period"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Schedule a class using a teaching assignment.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close form"
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {state.success ? (
          <div className="p-8 text-center">

            <CheckCircle
              size={48}
              className="mx-auto mb-4 text-green-600"
            />

            <p className="font-medium text-green-700">
              {state.message}
            </p>

            <button
              onClick={onClose}
              className="mt-5 rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form action={formAction} className="space-y-5 p-6">

            {/* Teaching Assignment */}

            <div>
              <label
                htmlFor="teachingAssignment"
                className={labelStyle}
              >
                Teaching Assignment
              </label>

              <select
                id="teachingAssignment"
                name="teachingAssignment"
                value={assignmentId}
                onChange={(e) =>
                  setAssignmentId(e.target.value)
                }
                className={inputStyle}
                required
              >
                <option value="">
                  Select Teaching Assignment
                </option>

                {availableAssignments.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                    disabled={!item.isActive}
                  >
                    {item.className} - {item.subjectName} -
                    {" "}{item.teacherName}
                    {" "}({item.academicYear})
                    {!item.isActive ? " - Inactive" : ""}
                  </option>
                ))}
              </select>

              {availableAssignments.length === 0 && (
                <p className="mt-2 text-xs text-red-600">
                  Create an active teaching assignment first.
                </p>
              )}
            </div>

            {/* Assignment Information */}

            {selectedAssignment && (
              <div className="space-y-2 rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">

                <p>
                  <strong>Teacher:</strong>{" "}
                  {selectedAssignment.teacherName}
                </p>

                <p>
                  <strong>Class:</strong>{" "}
                  {selectedAssignment.className}
                </p>

                <p>
                  <strong>Subject:</strong>{" "}
                  {selectedAssignment.subjectName}
                  {" "}({selectedAssignment.subjectCode})
                </p>

                <p>
                  <strong>Semester:</strong>{" "}
                  {selectedAssignment.semester}
                </p>

                <p>
                  <strong>Academic Year:</strong>{" "}
                  {selectedAssignment.academicYear}
                </p>
              </div>
            )}

            {/* Day */}

            <div>
              <label htmlFor="day" className={labelStyle}>
                Day
              </label>

              <select
                id="day"
                name="day"
                value={day}
                onChange={(e) =>
                  setDay(e.target.value as Day)
                }
                className={inputStyle}
                required
              >
                {days.map((item) => (
                  <option key={item} value={item}>
                    {formatDay(item)}
                  </option>
                ))}
              </select>
            </div>

            {/* Time */}

            <div className="grid grid-cols-2 gap-4">

              <div>
                <label
                  htmlFor="startTime"
                  className={labelStyle}
                >
                  Start Time
                </label>

                <input
                  id="startTime"
                  name="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) =>
                    setStartTime(e.target.value)
                  }
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="endTime"
                  className={labelStyle}
                >
                  End Time
                </label>

                <input
                  id="endTime"
                  name="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) =>
                    setEndTime(e.target.value)
                  }
                  className={inputStyle}
                  required
                />
              </div>
            </div>

            {invalidTime && (
              <p className="text-sm text-red-600">
                End time must be after start time.
              </p>
            )}

            {/* Room */}

            <div>
              <label htmlFor="room" className={labelStyle}>
                Room Number
              </label>

              <input
                id="room"
                name="room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Example: R101"
                maxLength={30}
                className={inputStyle}
                required
              />
            </div>

            {/* Server Error */}

            {state.message && !state.success && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {state.message}
              </div>
            )}

            {/* Buttons */}

            <div className="flex justify-end gap-3 border-t pt-4">

              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-lg border px-5 py-2 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  isPending ||
                  !assignmentId ||
                  !selectedAssignment?.isActive ||
                  invalidTime ||
                  !room.trim()
                }
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending
                  ? "Saving..."
                  : period
                    ? "Update Period"
                    : "Add Period"}
              </button>

            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// MAIN COMPONENT

export default function TimetableManager({
  periods,
  assignments,
  classes,
}: Props) {

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [dayFilter, setDayFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");

  const [view, setView] = useState<"list" | "weekly">(
    "weekly"
  );

  const [showForm, setShowForm] = useState(false);

  const [selectedPeriod, setSelectedPeriod] =
    useState<TimetablePeriod | null>(null);

  const [feedback, setFeedback] = useState(initialState);

  const [isPending, startTransition] = useTransition();

  const academicYears = [
    ...new Set(
      classes.map((item) => item.academicYear)
    ),
  ].sort().reverse();

  const scheduledClasses = new Set(
    periods.map((item) => item.classId)
  ).size;

  const occupiedRooms = new Set(
    periods.map((item) => item.room)
  ).size;

  // Search and Filters

  const filteredPeriods = periods
    .filter((item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        item.teacherName,
        item.className,
        item.subjectName,
        item.subjectCode,
        item.room,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      const matchesClass =
        !classFilter || item.classId === classFilter;

      const matchesDay =
        !dayFilter || item.day === dayFilter;

      const matchesYear =
        !yearFilter || item.academicYear === yearFilter;

      return (
        matchesSearch &&
        matchesClass &&
        matchesDay &&
        matchesYear
      );
    })
    .sort(
      (a, b) =>
        days.indexOf(a.day) - days.indexOf(b.day) ||
        a.startTime.localeCompare(b.startTime)
    );

  function clearFilters() {
    setSearch("");
    setClassFilter("");
    setDayFilter("");
    setYearFilter("");
  }

  function handleEdit(period: TimetablePeriod) {
    setSelectedPeriod(period);
    setShowForm(true);
  }

  function handleDelete(period: TimetablePeriod) {
    const confirmed = window.confirm(
      `Delete ${period.subjectName} period on ${formatDay(period.day)}?`
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteTimetable(period.id);
      setFeedback(result);
    });
  }

  const visibleDays = dayFilter
    ? days.filter((day) => day === dayFilter)
    : days;

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Timetable Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage weekly class schedules and periods.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedPeriod(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Period
        </button>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">

          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <CalendarDays size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Periods
            </p>

            <h2 className="text-2xl font-bold">
              {periods.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">

          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <School size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Scheduled Classes
            </p>

            <h2 className="text-2xl font-bold">
              {scheduledClasses}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">

          <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
            <Clock size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Rooms Used
            </p>

            <h2 className="text-2xl font-bold">
              {occupiedRooms}
            </h2>
          </div>
        </div>
      </div>

      {/* Feedback */}

      {feedback.message && (
        <div
          role="status"
          className={`rounded-lg p-3 text-sm ${
            feedback.success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Search and Filters */}

      <div className="rounded-xl border bg-white p-4 shadow-sm">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search timetable..."
              aria-label="Search timetable"
              className={`${inputStyle} pl-10`}
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) =>
              setClassFilter(e.target.value)
            }
            aria-label="Filter by class"
            className={inputStyle}
          >
            <option value="">All Classes</option>

            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} - {item.academicYear}
              </option>
            ))}
          </select>

          <select
            value={dayFilter}
            onChange={(e) =>
              setDayFilter(e.target.value)
            }
            aria-label="Filter by day"
            className={inputStyle}
          >
            <option value="">All Days</option>

            {days.map((day) => (
              <option key={day} value={day}>
                {formatDay(day)}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) =>
              setYearFilter(e.target.value)
            }
            aria-label="Filter by academic year"
            className={inputStyle}
          >
            <option value="">All Academic Years</option>

            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex justify-between text-sm">

          <span className="text-slate-500">
            Showing {filteredPeriods.length} of{" "}
            {periods.length} periods
          </span>

          <button
            onClick={clearFilters}
            className="text-blue-600 hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* View Switcher */}

      <div className="flex items-center justify-between">

        <h2 className="text-lg font-semibold text-slate-800">
          {view === "weekly"
            ? "Weekly Timetable"
            : "Timetable Periods"}
        </h2>

        <div className="flex rounded-lg border bg-white p-1">

          <button
            onClick={() => setView("weekly")}
            aria-pressed={view === "weekly"}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
              view === "weekly"
                ? "bg-blue-600 text-white"
                : "text-slate-600"
            }`}
          >
            <Calendar size={16} />
            Weekly
          </button>

          <button
            onClick={() => setView("list")}
            aria-pressed={view === "list"}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
              view === "list"
                ? "bg-blue-600 text-white"
                : "text-slate-600"
            }`}
          >
            <List size={16} />
            List
          </button>
        </div>
      </div>

      {/* Empty State */}

      {filteredPeriods.length === 0 ? (

        <div className="rounded-xl border bg-white p-12 text-center shadow-sm">

          <CalendarDays
            size={48}
            className="mx-auto mb-4 text-slate-300"
          />

          <h3 className="font-semibold text-slate-700">
            No Timetable Periods Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Add a period or change your filters.
          </p>
        </div>

      ) : view === "weekly" ? (

        /* Weekly View */

        <div className="overflow-x-auto rounded-xl border bg-white p-4 shadow-sm">

          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${visibleDays.length}, minmax(180px, 1fr))`,
            }}
          >

            {visibleDays.map((day) => {

              const dayPeriods = filteredPeriods.filter(
                (item) => item.day === day
              );

              return (
                <div
                  key={day}
                  className="rounded-lg border border-slate-200 bg-slate-50"
                >

                  <div className="rounded-t-lg border-b bg-white p-3 text-center">

                    <h3 className="font-semibold text-slate-700">
                      {formatDay(day)}
                    </h3>

                    <p className="text-xs text-slate-500">
                      {dayPeriods.length} periods
                    </p>
                  </div>

                  <div className="min-h-48 space-y-3 p-2">

                    {dayPeriods.length === 0 && (
                      <p className="py-8 text-center text-xs text-slate-400">
                        No periods
                      </p>
                    )}

                    {dayPeriods.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-blue-200 border-l-4 border-l-blue-600 bg-white p-3 shadow-sm"
                      >

                        <div className="mb-2 flex items-center gap-1 text-xs font-medium text-blue-600">

                          <Clock size={13} />

                          {item.startTime} - {item.endTime}
                        </div>

                        <h4 className="font-semibold text-slate-800">
                          {item.subjectName}
                        </h4>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.subjectCode}
                        </p>

                        <p className="mt-2 text-xs font-medium text-slate-700">
                          {item.className}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.teacherName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.academicYear} · Sem {item.semester}
                        </p>

                        <div className="mt-3 flex items-center justify-between">

                          <span className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700">
                            {item.room}
                          </span>

                          <div className="flex gap-1">

                            <button
                              onClick={() => handleEdit(item)}
                              disabled={isPending}
                              aria-label="Edit period"
                              className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={14} />
                            </button>

                            <button
                              onClick={() => handleDelete(item)}
                              disabled={isPending}
                              aria-label="Delete period"
                              className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} />
                            </button>

                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      ) : (

        /* List View */

        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Day",
                  "Time",
                  "Class",
                  "Subject",
                  "Teacher",
                  "Academic Year",
                  "Room",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-4 font-semibold"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {filteredPeriods.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50"
                >

                  <td className="px-4 py-4">
                    {formatDay(item.day)}
                  </td>

                  <td className="px-4 py-4 font-medium">
                    {item.startTime} - {item.endTime}
                  </td>

                  <td className="px-4 py-4">
                    {item.className}
                  </td>

                  <td className="px-4 py-4">
                    <p className="font-medium">
                      {item.subjectName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {item.subjectCode} · Sem {item.semester}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    {item.teacherName}
                  </td>

                  <td className="px-4 py-4">
                    {item.academicYear}
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                      {item.room}
                    </span>
                  </td>

                  <td className="px-4 py-4">

                    <div className="flex gap-2">

                      <button
                        onClick={() => handleEdit(item)}
                        disabled={isPending}
                        aria-label="Edit period"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(item)}
                        disabled={isPending}
                        aria-label="Delete period"
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}

      {showForm && (
        <TimetableForm
          period={selectedPeriod}
          assignments={assignments}
          onClose={() => {
            setShowForm(false);
            setSelectedPeriod(null);
          }}
        />
      )}
    </div>
  );
}