"use client";

import { useState, useTransition } from "react";

import {
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock,
  Save,
  Search,
  CheckCircle,
  AlertCircle,
  ClipboardList,
  Loader2,
} from "lucide-react";

import {
  getAttendance,
  saveAttendance,
} from "@/actions/attendance";

import type {
  AttendanceStatus,
} from "@/validations/attendance";

type TeachingAssignment = {
  id: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
};

type StudentAttendance = {
  studentId: string;
  name: string;
  rollNumber: string;
  admissionNumber: string;
  status: AttendanceStatus | "";
  remarks: string;
};

type Props = {
  assignments: TeachingAssignment[];
};

const attendanceStatuses: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "LATE",
];

function getTodayDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function AttendanceManager({
  assignments,
}: Props) {
  const [assignmentId, setAssignmentId] = useState("");

  const [date, setDate] = useState("");

  const [students, setStudents] = useState<
    StudentAttendance[]
  >([]);

  const [search, setSearch] = useState("");

  const [loaded, setLoaded] = useState(false);

  const [message, setMessage] = useState("");

  const [success, setSuccess] = useState(false);

  const [isLoading, startLoading] = useTransition();

  const [isSaving, startSaving] = useTransition();

  const isBusy = isLoading || isSaving;

  const selectedAssignment = assignments.find(
    (item) => item.id === assignmentId
  );

  // Attendance statistics

  const totalStudents = students.length;

  const presentCount = students.filter(
    (student) => student.status === "PRESENT"
  ).length;

  const absentCount = students.filter(
    (student) => student.status === "ABSENT"
  ).length;

  const lateCount = students.filter(
    (student) => student.status === "LATE"
  ).length;

  const unmarkedCount = students.filter(
    (student) => student.status === ""
  ).length;

  const attendancePercentage =
    totalStudents > 0 && unmarkedCount === 0
      ? (
          ((presentCount + lateCount) /
            totalStudents) *
          100
        ).toFixed(1)
      : null;

  // Search students

  const filteredStudents = students.filter(
    (student) => {
      const query = search.toLowerCase().trim();

      return (
        student.name.toLowerCase().includes(query) ||
        student.rollNumber
          .toLowerCase()
          .includes(query) ||
        student.admissionNumber
          .toLowerCase()
          .includes(query)
      );
    }
  );

  // Reset loaded attendance

  function resetAttendance() {
    setStudents([]);
    setLoaded(false);
    setMessage("");
    setSearch("");
  }

  // Load students and existing attendance

  function handleLoadAttendance() {
    if (!assignmentId || !date) {
      setSuccess(false);
      setMessage(
        "Please select a class, subject and date."
      );
      return;
    }

    resetAttendance();

    startLoading(async () => {
      try {
        const result = await getAttendance(
          assignmentId,
          date
        );

        setSuccess(result.success);
        setMessage(result.message);

        if (result.success) {
          setStudents(result.students);
          setLoaded(true);
        }
      } catch {
        setSuccess(false);
        setMessage("Unable to load attendance.");
      }
    });
  }

  // Update individual attendance status

  function handleStatusChange(
    studentId: string,
    status: AttendanceStatus
  ) {
    setStudents((previous) =>
      previous.map((student) =>
        student.studentId === studentId
          ? { ...student, status }
          : student
      )
    );

    setMessage("");
  }

  // Update student remarks

  function handleRemarksChange(
    studentId: string,
    remarks: string
  ) {
    setStudents((previous) =>
      previous.map((student) =>
        student.studentId === studentId
          ? { ...student, remarks }
          : student
      )
    );

    setMessage("");
  }

  // Mark all students present

  function markAllPresent() {
    setStudents((previous) =>
      previous.map((student) => ({
        ...student,
        status: "PRESENT",
      }))
    );

    setMessage("");
  }

  // Clear attendance selection

  function clearAttendance() {
    setStudents((previous) =>
      previous.map((student) => ({
        ...student,
        status: "",
        remarks: "",
      }))
    );

    setMessage("");
  }

  // Save attendance

  function handleSaveAttendance() {
    if (!loaded || students.length === 0) {
      setSuccess(false);
      setMessage("No students available.");
      return;
    }

    if (unmarkedCount > 0) {
      setSuccess(false);
      setMessage(
        "Please mark attendance for all students."
      );
      return;
    }

    startSaving(async () => {
      try {
        const result = await saveAttendance({
          teachingAssignment: assignmentId,
          date,

          records: students.map((student) => ({
            student: student.studentId,
            status: student.status,
            remarks: student.remarks,
          })),
        });

        setSuccess(result.success);
        setMessage(result.message);
      } catch {
        setSuccess(false);
        setMessage("Unable to save attendance.");
      }
    });
  }

  const inputStyle =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100";

  const statistics = [
    {
      title: "Total Students",
      value: totalStudents,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Present",
      value: presentCount,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Absent",
      value: absentCount,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Late",
      value: lateCount,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Attendance Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Mark and manage attendance for your
          assigned classes.
        </p>
      </div>

      {/* Assignment and Date Selection */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
          <CalendarDays
            size={20}
            className="text-blue-600"
          />
          Select Attendance Details
        </h2>

        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">

          <div>
            <label
              htmlFor="assignment"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Class & Subject
            </label>

            <select
              id="assignment"
              value={assignmentId}
              disabled={isBusy}
              onChange={(e) => {
                setAssignmentId(e.target.value);
                resetAttendance();
              }}
              className={inputStyle}
            >
              <option value="">
                Select Class & Subject
              </option>

              {assignments.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.className} -{" "}
                  {item.subjectName} -{" "}
                  {item.academicYear} - Sem{" "}
                  {item.semester}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="attendanceDate"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Attendance Date
            </label>

            <input
              id="attendanceDate"
              type="date"
              value={date}
              disabled={isBusy}
              onChange={(e) => {
                const selectedDate = e.target.value;

                if (selectedDate > getTodayDate()) {
                  setSuccess(false);
                  setMessage(
                    "Future dates are not allowed."
                  );
                  return;
                }

                setDate(selectedDate);
                resetAttendance();
              }}
              className={inputStyle}
            />
          </div>

          <button
            type="button"
            onClick={handleLoadAttendance}
            disabled={
              !assignmentId || !date || isBusy
            }
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <Users size={18} />
            )}

            {isLoading
              ? "Loading Students..."
              : "Load Students"}
          </button>

        </div>

        {assignments.length === 0 && (
          <p className="mt-4 text-sm text-orange-600">
            No teaching assignments are available.
            Please contact the administrator.
          </p>
        )}

        {selectedAssignment && (
          <div className="mt-4 flex flex-wrap gap-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">

            <span>
              Subject Code:{" "}
              <strong>
                {selectedAssignment.subjectCode}
              </strong>
            </span>

            <span>
              Semester:{" "}
              <strong>
                {selectedAssignment.semester}
              </strong>
            </span>

            <span>
              Academic Year:{" "}
              <strong>
                {selectedAssignment.academicYear}
              </strong>
            </span>

          </div>
        )}

      </div>

      {/* Feedback Message */}

      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border p-4 text-sm ${
            success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {success ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          {message}
        </div>
      )}

      {/* Attendance Statistics */}

      {loaded && (
        <>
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

          {/* Attendance Summary */}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5 shadow-sm">

            <div>
              <p className="text-sm text-slate-500">
                Attendance Percentage
              </p>

              <h2 className="text-2xl font-bold text-green-600">
                {attendancePercentage !== null
                  ? `${attendancePercentage}%`
                  : "N/A"}
              </h2>
            </div>

            <div className="text-right">
              <p className="text-sm text-slate-500">
                Unmarked Students
              </p>

              <h2 className="text-2xl font-bold text-orange-600">
                {unmarkedCount}
              </h2>
            </div>

          </div>

          {/* Attendance Table */}

          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">

              <h2 className="font-semibold text-slate-800">
                Student Attendance
              </h2>

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={markAllPresent}
                  disabled={
                    isBusy || students.length === 0
                  }
                  className="flex items-center gap-2 rounded-lg bg-green-100 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-200 disabled:opacity-50"
                >
                  <UserCheck size={16} />
                  Mark All Present
                </button>

                <button
                  type="button"
                  onClick={clearAttendance}
                  disabled={
                    isBusy || students.length === 0
                  }
                  className="rounded-lg border px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  Clear All
                </button>

              </div>

            </div>

            {/* Search */}

            <div className="border-b p-4">

              <div className="relative max-w-md">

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
                  placeholder="Search by name or roll number..."
                  className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                />

              </div>

            </div>

            {/* Student Records */}

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-600">

                  <tr>
                    <th className="px-5 py-3">S.No</th>

                    <th className="px-5 py-3">
                      Student
                    </th>

                    <th className="px-5 py-3">
                      Roll Number
                    </th>

                    <th className="px-5 py-3">
                      Attendance Status
                    </th>

                    <th className="px-5 py-3">
                      Remarks
                    </th>
                  </tr>

                </thead>

                <tbody className="divide-y">

                  {filteredStudents.map(
                    (student, index) => (
                      <tr
                        key={student.studentId}
                        className="hover:bg-slate-50"
                      >

                        <td className="px-5 py-4 text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-5 py-4">

                          <p className="whitespace-nowrap font-medium text-slate-800">
                            {student.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {student.admissionNumber}
                          </p>

                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {student.rollNumber}
                        </td>

                        <td className="px-5 py-4">

                          <div className="flex gap-2">

                            {attendanceStatuses.map(
                              (status) => {
                                const isSelected =
                                  student.status ===
                                  status;

                                const activeColor =
                                  status === "PRESENT"
                                    ? "bg-green-600 border-green-600 text-white"
                                    : status ===
                                        "ABSENT"
                                      ? "bg-red-600 border-red-600 text-white"
                                      : "bg-orange-500 border-orange-500 text-white";

                                return (
                                  <button
                                    key={status}
                                    type="button"
                                    disabled={isBusy}
                                    aria-pressed={
                                      isSelected
                                    }
                                    onClick={() =>
                                      handleStatusChange(
                                        student.studentId,
                                        status
                                      )
                                    }
                                    className={`rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50 ${
                                      isSelected
                                        ? activeColor
                                        : "bg-white text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    {status
                                      .charAt(0) +
                                      status
                                        .slice(1)
                                        .toLowerCase()}
                                  </button>
                                );
                              }
                            )}

                          </div>

                        </td>

                        <td className="px-5 py-4">

                          <input
                            type="text"
                            value={student.remarks}
                            maxLength={250}
                            disabled={isBusy}
                            aria-label={`Remarks for ${student.name}`}
                            onChange={(e) =>
                              handleRemarksChange(
                                student.studentId,
                                e.target.value
                              )
                            }
                            placeholder="Optional remarks"
                            className="min-w-40 rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />

                        </td>

                      </tr>
                    )
                  )}

                  {filteredStudents.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-slate-500"
                      >
                        {students.length === 0
                          ? "No active students found in this class."
                          : "No matching students found."}
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            {/* Save Attendance */}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t bg-slate-50 p-5">

              <p className="text-sm text-slate-500">
                {totalStudents - unmarkedCount} of{" "}
                {totalStudents} students marked
              </p>

              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={
                  isBusy ||
                  students.length === 0 ||
                  unmarkedCount > 0
                }
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={18} />
                )}

                {isSaving
                  ? "Saving Attendance..."
                  : "Save Attendance"}
              </button>

            </div>

          </div>

        </>
      )}

      {/* Initial Empty State */}

      {!loaded && !isLoading && (
        <div className="rounded-xl border bg-white p-12 text-center shadow-sm">

          <ClipboardList
            size={48}
            className="mx-auto mb-4 text-slate-300"
          />

          <h3 className="font-semibold text-slate-700">
            No Attendance Loaded
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Select a class, subject and date to
            start marking attendance.
          </p>

        </div>
      )}

    </div>
  );
}