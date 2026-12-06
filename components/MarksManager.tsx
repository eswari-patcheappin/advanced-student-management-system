"use client";

import { useState, useTransition } from "react";

import {
  ClipboardList,
  Users,
  CheckCircle,
  XCircle,
  Save,
  Send,
  Search,
  Lock,
  AlertCircle,
} from "lucide-react";

import {
  getMarks,
  saveMarks,
  submitMarks,
} from "@/actions/marks";

type ExamSchedule = {
  id: string;
  examName: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  academicYear: string;
  semester: number;
  examDate: string;
  maxMarks: number;
  passingMarks: number;
};

type StudentRecord = {
  id: string;
  name: string;
  rollNumber: string;
  admissionNumber: string;
  marksObtained: number | null;
  attendanceStatus: "PRESENT" | "ABSENT";
  remarks: string;
  isSaved: boolean;
};

type Props = {
  schedules: ExamSchedule[];
};

export default function MarksManager({
  schedules,
}: Props) {
  const [scheduleId, setScheduleId] = useState("");

  const [records, setRecords] = useState<
    StudentRecord[]
  >([]);

  const [loadedScheduleId, setLoadedScheduleId] =
    useState("");

  const [search, setSearch] = useState("");

  const [isEditable, setIsEditable] =
    useState(false);

  const [isSubmitted, setIsSubmitted] =
    useState(false);

  const [isPublished, setIsPublished] =
    useState(false);

  const [examEnded, setExamEnded] =
    useState(false);

  const [hasChanges, setHasChanges] =
    useState(false);

  const [message, setMessage] = useState<{
    success: boolean;
    text: string;
  } | null>(null);

  const [isPending, startTransition] =
    useTransition();

  const selectedSchedule = schedules.find(
    (schedule) =>
      schedule.id === loadedScheduleId
  );

  // LOAD STUDENTS AND EXISTING MARKS

  function loadMarks() {
    if (!scheduleId) return;

    if (
      hasChanges &&
      !window.confirm("Discard unsaved changes?")
    ) {
      return;
    }

    setMessage(null);

    startTransition(async () => {
      try {
        const result = await getMarks(scheduleId);

        setRecords(result.records);

        setLoadedScheduleId(scheduleId);

        setIsEditable(result.isEditable);

        setIsSubmitted(result.isSubmitted);

        setIsPublished(result.isPublished);

        setExamEnded(result.examEnded);

        setHasChanges(false);

        setSearch("");
      } catch {
        setMessage({
          success: false,
          text: "Unable to load student marks.",
        });
      }
    });
  }

  // UPDATE INDIVIDUAL STUDENT RECORD

  function updateRecord(
    studentId: string,
    changes: Partial<StudentRecord>
  ) {
    setRecords((previous) =>
      previous.map((record) =>
        record.id === studentId
          ? { ...record, ...changes }
          : record
      )
    );

    setHasChanges(true);
    setMessage(null);
  }

  // CALCULATE SUBJECT RESULT

  function getResult(record: StudentRecord) {
    if (record.attendanceStatus === "ABSENT") {
      return "ABSENT";
    }

    if (
      record.marksObtained === null ||
      !selectedSchedule
    ) {
      return "PENDING";
    }

    if (
      !Number.isInteger(record.marksObtained) ||
      record.marksObtained < 0 ||
      record.marksObtained >
        selectedSchedule.maxMarks
    ) {
      return "INVALID";
    }

    return record.marksObtained >=
      selectedSchedule.passingMarks
      ? "PASS"
      : "FAIL";
  }

  // SAVE DRAFT MARKS

  function handleSave() {
    if (!selectedSchedule || !isEditable) {
      return;
    }

    const completedRecords = records.filter(
      (record) =>
        record.attendanceStatus === "ABSENT" ||
        record.marksObtained !== null
    );

    if (completedRecords.length === 0) {
      setMessage({
        success: false,
        text: "Enter marks for at least one student.",
      });

      return;
    }

    if (
      completedRecords.some(
        (record) => getResult(record) === "INVALID"
      )
    ) {
      setMessage({
        success: false,
        text: "Please correct the invalid marks.",
      });

      return;
    }

    startTransition(async () => {
      try {
        const result = await saveMarks({
          examSchedule: loadedScheduleId,

          records: completedRecords.map(
            (record) => ({
              student: record.id,

              marksObtained:
                record.attendanceStatus === "ABSENT"
                  ? null
                  : record.marksObtained,

              attendanceStatus:
                record.attendanceStatus,

              remarks: record.remarks,
            })
          ),
        });

        setMessage({
          success: result.success,
          text: result.message,
        });

        if (result.success) {
          const refreshed = await getMarks(
            loadedScheduleId
          );

          setRecords(refreshed.records);
          setIsEditable(refreshed.isEditable);
          setIsSubmitted(refreshed.isSubmitted);
          setIsPublished(refreshed.isPublished);
          setExamEnded(refreshed.examEnded);
          setHasChanges(false);
        }
      } catch {
        setMessage({
          success: false,
          text: "Unable to save marks. Reload before retrying.",
        });
      }
    });
  }

  // SUBMIT MARKS

  function handleSubmit() {
    if (!isEditable || hasChanges) return;

    const confirmed = window.confirm(
      "Submit marks for admin review? You cannot edit them after submission."
    );

    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await submitMarks(
          loadedScheduleId
        );

        setMessage({
          success: result.success,
          text: result.message,
        });

        if (result.success) {
          setIsSubmitted(true);
          setIsEditable(false);
          setHasChanges(false);
        }
      } catch {
        setMessage({
          success: false,
          text: "Unable to submit marks. Reload to check submission status.",
        });
      }
    });
  }

  // STATISTICS

  const passed = records.filter(
    (record) => getResult(record) === "PASS"
  ).length;

  const failed = records.filter(
    (record) => getResult(record) === "FAIL"
  ).length;

  const absent = records.filter(
    (record) => getResult(record) === "ABSENT"
  ).length;

  const completed = passed + failed + absent;

  const allSaved =
    records.length > 0 &&
    records.every((record) => record.isSaved);

  const canSubmit =
    isEditable &&
    allSaved &&
    !hasChanges &&
    completed === records.length &&
    !isPending;

  const filteredRecords = records.filter(
    (record) => {
      const query = search.toLowerCase();

      return (
        record.name.toLowerCase().includes(query) ||
        record.rollNumber
          .toLowerCase()
          .includes(query) ||
        record.admissionNumber
          .toLowerCase()
          .includes(query)
      );
    }
  );

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Marks Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Enter, manage and submit student examination marks.
        </p>
      </div>

      {/* EXAMINATION SELECTION */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-semibold">
          Select Examination
        </label>

        <div className="flex flex-col gap-3 md:flex-row">
          <select
            value={scheduleId}
            disabled={isPending}
            onChange={(event) =>
              setScheduleId(event.target.value)
            }
            className="flex-1 rounded-lg border px-4 py-3 text-sm"
          >
            <option value="">
              Select an examination
            </option>

            {schedules.map((schedule) => (
              <option
                key={schedule.id}
                value={schedule.id}
              >
                {schedule.examName} -{" "}
                {schedule.subjectName} -{" "}
                {schedule.className} -{" "}
                {schedule.examDate}
              </option>
            ))}
          </select>

          <button
            onClick={loadMarks}
            disabled={!scheduleId || isPending}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending ? "Processing..." : "Load Students"}
          </button>
        </div>

        {schedules.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">
            No published or completed examinations
            are assigned to you.
          </p>
        )}
      </div>

      {/* ACTION MESSAGE */}

      {message && (
        <div
          role="alert"
          className={`rounded-lg border p-4 text-sm ${
            message.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {selectedSchedule && (
        <>

          {/* EXAM DETAILS */}

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">
                  {selectedSchedule.examName}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedSchedule.subjectName} (
                  {selectedSchedule.subjectCode})
                  {" · "}
                  {selectedSchedule.className}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedSchedule.academicYear}
                  {" · "}Semester{" "}
                  {selectedSchedule.semester}
                  {" · "}{selectedSchedule.examDate}
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                {isPublished
                  ? "RESULT PUBLISHED"
                  : isSubmitted
                    ? "SUBMITTED"
                    : "DRAFT"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-600">
                  Maximum Marks
                </p>

                <p className="text-2xl font-bold text-blue-700">
                  {selectedSchedule.maxMarks}
                </p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm text-green-600">
                  Passing Marks
                </p>

                <p className="text-2xl font-bold text-green-700">
                  {selectedSchedule.passingMarks}
                </p>
              </div>
            </div>
          </div>

          {/* STATUS MESSAGE */}

          {!isEditable && (
            <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {isSubmitted || isPublished ? (
                <Lock size={18} />
              ) : (
                <AlertCircle size={18} />
              )}

              {isPublished
                ? "Results are published. Marks are locked."
                : isSubmitted
                  ? "Marks submitted for admin review. Editing is locked."
                  : !examEnded
                    ? "Marks entry is available after the examination ends."
                    : "Marks editing is unavailable."}
            </div>
          )}

          {/* STATISTICS */}

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
            {[
              {
                title: "Total Students",
                value: records.length,
                icon: Users,
                color: "text-blue-600",
              },
              {
                title: "Completed",
                value: completed,
                icon: ClipboardList,
                color: "text-purple-600",
              },
              {
                title: "Passed",
                value: passed,
                icon: CheckCircle,
                color: "text-green-600",
              },
              {
                title: "Failed",
                value: failed,
                icon: XCircle,
                color: "text-red-600",
              },
              {
                title: "Absent",
                value: absent,
                icon: AlertCircle,
                color: "text-orange-600",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border bg-white p-4 shadow-sm"
                >
                  <Icon
                    size={22}
                    className={item.color}
                  />

                  <p className="mt-2 text-sm text-slate-500">
                    {item.title}
                  </p>

                  <p className="text-2xl font-bold">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* MARKS TABLE */}

          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
              <h2 className="font-semibold">
                Student Marks
              </h2>

              <div className="flex items-center gap-2 rounded-lg border px-3 py-2">
                <Search
                  size={16}
                  className="text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search students..."
                  className="text-sm outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Roll No.</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Attendance</th>
                    <th className="p-4">Marks</th>
                    <th className="p-4">Result</th>
                    <th className="p-4">Remarks</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredRecords.map((record) => {
                    const result = getResult(record);

                    return (
                      <tr
                        key={record.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="p-4 font-medium">
                          {record.rollNumber}
                        </td>

                        <td className="p-4">
                          <p className="font-medium">
                            {record.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {record.admissionNumber}
                          </p>
                        </td>

                        <td className="p-4">
                          <select
                            value={
                              record.attendanceStatus
                            }
                            disabled={
                              !isEditable || isPending
                            }
                            onChange={(event) => {
                              const attendanceStatus =
                                event.target.value as
                                  | "PRESENT"
                                  | "ABSENT";

                              updateRecord(record.id, {
                                attendanceStatus,

                                marksObtained:
                                  attendanceStatus ===
                                  "ABSENT"
                                    ? null
                                    : record.marksObtained,
                              });
                            }}
                            className="rounded-lg border px-3 py-2 disabled:bg-slate-100"
                          >
                            <option value="PRESENT">
                              Present
                            </option>

                            <option value="ABSENT">
                              Absent
                            </option>
                          </select>
                        </td>

                        <td className="p-4">
                          <input
                            type="number"
                            min={0}
                            max={
                              selectedSchedule.maxMarks
                            }
                            step={1}
                            placeholder="—"
                            value={
                              record.marksObtained ?? ""
                            }
                            disabled={
                              !isEditable ||
                              isPending ||
                              record.attendanceStatus ===
                                "ABSENT"
                            }
                            onChange={(event) =>
                              updateRecord(record.id, {
                                marksObtained:
                                  event.target.value === ""
                                    ? null
                                    : Number(
                                        event.target.value
                                      ),
                              })
                            }
                            className="w-24 rounded-lg border px-3 py-2 disabled:bg-slate-100"
                          />
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              result === "PASS"
                                ? "bg-green-100 text-green-700"
                                : result === "FAIL" ||
                                    result === "INVALID"
                                  ? "bg-red-100 text-red-700"
                                  : result === "ABSENT"
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {result}
                          </span>
                        </td>

                        <td className="p-4">
                          <input
                            value={record.remarks}
                            maxLength={500}
                            disabled={
                              !isEditable || isPending
                            }
                            onChange={(event) =>
                              updateRecord(record.id, {
                                remarks: event.target.value,
                              })
                            }
                            placeholder="Optional remarks"
                            className="w-48 rounded-lg border px-3 py-2 disabled:bg-slate-100"
                          />
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-10 text-center text-slate-500"
                      >
                        No students found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* FOOTER ACTIONS */}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t p-4">
              <div className="text-sm text-slate-500">
                {completed} of {records.length} students
                evaluated

                {hasChanges && (
                  <p className="mt-1 text-amber-600">
                    Unsaved changes
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleSave}
                  disabled={
                    !isEditable ||
                    isPending ||
                    !hasChanges ||
                    records.length === 0
                  }
                  className="flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-600 disabled:opacity-50"
                >
                  <Save size={16} />
                  Save Draft
                </button>

                <button
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Send size={16} />
                  Submit Marks
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}