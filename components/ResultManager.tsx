"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  ClipboardList,
  Users,
  CheckCircle,
  XCircle,
  Eye,
  RotateCcw,
  Send,
  Calculator,
  Search,
  X,
} from "lucide-react";

import {
  getSubmittedMarks,
  returnMarks,
  generateResults,
  publishResults,
} from "@/actions/result";

type ExamItem = {
  id: string;
  name: string;
  academicYear: string;
  semester: number;
  status: string;
};

type ClassItem = {
  id: string;
  name: string;
  academicYear: string;
  studentCount: number;
};

type ScheduleItem = {
  id: string;
  examId: string;
  classId: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  maxMarks: number;
  submittedCount: number;
  draftCount: number;
};

type ResultItem = {
  id: string;
  examId: string;
  classId: string;
  studentName: string;
  rollNumber: string;
  totalMarks: number;
  totalMaxMarks: number;
  percentage: number;
  passedSubjects: number;
  failedSubjects: number;
  absentSubjects: number;
  overallResult: "PASS" | "FAIL";
  status: "DRAFT" | "PUBLISHED";
};

type ReviewRecord = {
  id: string;
  studentName: string;
  rollNumber: string;
  admissionNumber: string;
  marksObtained: number | null;
  attendanceStatus: string;
  resultStatus: string;
  remarks: string;
};

type Props = {
  exams: ExamItem[];
  classes: ClassItem[];
  schedules: ScheduleItem[];
  results: ResultItem[];
};

export default function ResultManager({
  exams,
  classes,
  schedules,
  results,
}: Props) {
  const router = useRouter();

  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");
  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState("ALL");

  const [isPending, startTransition] = useTransition();

  const [message, setMessage] = useState<{
    success: boolean;
    text: string;
  } | null>(null);

  const [review, setReview] = useState<{
    schedule: ScheduleItem;
    records: ReviewRecord[];
  } | null>(null);

  const selectedExam = exams.find(
    (exam) => exam.id === examId
  );

  const availableClasses = classes.filter(
    (item) =>
      item.academicYear === selectedExam?.academicYear &&
      schedules.some(
        (schedule) =>
          schedule.examId === examId &&
          schedule.classId === item.id
      )
  );

  const selectedClass = availableClasses.find(
    (item) => item.id === classId
  );

  const classSchedules = schedules.filter(
    (schedule) =>
      schedule.examId === examId &&
      schedule.classId === classId
  );

  const classResults = results.filter(
    (result) =>
      result.examId === examId &&
      result.classId === classId
  );

  const studentCount = selectedClass?.studentCount ?? 0;

  const submittedSubjects = classSchedules.filter(
    (schedule) =>
      studentCount > 0 &&
      schedule.submittedCount === studentCount &&
      schedule.draftCount === 0
  ).length;

  const allSubmitted =
    classSchedules.length > 0 &&
    submittedSubjects === classSchedules.length;

  const isPublished = classResults.some(
    (result) => result.status === "PUBLISHED"
  );

  const passedStudents = classResults.filter(
    (result) => result.overallResult === "PASS"
  ).length;

  const failedStudents = classResults.filter(
    (result) => result.overallResult === "FAIL"
  ).length;

  const canGenerate =
    selectedExam?.status === "COMPLETED" &&
    allSubmitted &&
    !isPublished;

  const canPublish =
    canGenerate &&
    classResults.length === studentCount &&
    classResults.length > 0 &&
    classResults.every(
      (result) => result.status === "DRAFT"
    );

  const filteredResults = classResults.filter(
    (result) => {
      const query = search.toLowerCase();

      const matchesSearch =
        result.studentName.toLowerCase().includes(query) ||
        result.rollNumber.toLowerCase().includes(query);

      const matchesFilter =
        resultFilter === "ALL" ||
        result.overallResult === resultFilter;

      return matchesSearch && matchesFilter;
    }
  );

  // REVIEW SUBMITTED MARKS

  function handleReview(schedule: ScheduleItem) {
    setMessage(null);

    startTransition(async () => {
      try {
        const result = await getSubmittedMarks(schedule.id);

        if (!result.success) {
          setMessage({
            success: false,
            text: result.message,
          });

          return;
        }

        setReview({
          schedule,
          records: result.records,
        });
      } catch {
        setMessage({
          success: false,
          text: "Unable to load submitted marks.",
        });
      }
    });
  }

  // RETURN MARKS FOR CORRECTION

  function handleReturn(scheduleId: string) {
    if (isPublished) return;

    if (
      !window.confirm(
        "Return marks to the teacher for correction? Existing draft results will be removed."
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await returnMarks(scheduleId);

        setMessage({
          success: result.success,
          text: result.message,
        });

        if (result.success) {
          setReview(null);
          router.refresh();
        }
      } catch {
        setMessage({
          success: false,
          text: "Unable to return marks.",
        });
      }
    });
  }

  // GENERATE CLASS RESULTS

  function handleGenerate() {
    if (!canGenerate) return;

    startTransition(async () => {
      try {
        const result = await generateResults({
          exam: examId,
          class: classId,
        });

        setMessage({
          success: result.success,
          text: result.message,
        });

        if (result.success) {
          router.refresh();
        }
      } catch {
        setMessage({
          success: false,
          text: "Unable to generate results.",
        });
      }
    });
  }

  // PUBLISH CLASS RESULTS

  function handlePublish() {
    if (!canPublish) return;

    if (
      !window.confirm(
        "Publish results for all students in this class? Published results cannot be edited through the normal workflow."
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await publishResults({
          exam: examId,
          class: classId,
        });

        setMessage({
          success: result.success,
          text: result.message,
        });

        if (result.success) {
          router.refresh();
        }
      } catch {
        setMessage({
          success: false,
          text: "Unable to publish results.",
        });
      }
    });
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Result Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Review, generate and publish examination results.
        </p>
      </div>

      {/* EXAM AND CLASS SELECTION */}

      <div className="grid gap-4 rounded-xl border bg-white p-5 shadow-sm md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold">
            Select Examination
          </label>

          <select
            value={examId}
            disabled={isPending}
            onChange={(event) => {
              setExamId(event.target.value);
              setClassId("");
              setMessage(null);
              setReview(null);
              setSearch("");
              setResultFilter("ALL");
            }}
            className="w-full rounded-lg border px-4 py-3 text-sm"
          >
            <option value="">Select examination</option>

            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.name} - {exam.academicYear}
                {" - Semester "}{exam.semester}
                {" - "}{exam.status}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Select Class
          </label>

          <select
            value={classId}
            disabled={!examId || isPending}
            onChange={(event) => {
              setClassId(event.target.value);
              setMessage(null);
              setReview(null);
              setSearch("");
              setResultFilter("ALL");
            }}
            className="w-full rounded-lg border px-4 py-3 text-sm disabled:bg-slate-100"
          >
            <option value="">Select class</option>

            {availableClasses.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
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

      {selectedExam && selectedClass && (
        <>

          {/* EXAMINATION DETAILS */}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5 shadow-sm">
            <div>
              <h2 className="text-lg font-bold">
                {selectedExam.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {selectedClass.name}
                {" · Semester "}{selectedExam.semester}
                {" · "}{selectedExam.academicYear}
              </p>
            </div>

            <div className="flex gap-2">
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                {selectedExam.status}
              </span>

              {isPublished && (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  RESULTS PUBLISHED
                </span>
              )}
            </div>
          </div>

          {/* STATISTICS */}

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              {
                title: "Total Students",
                value: studentCount,
                icon: Users,
                color: "text-blue-600",
              },
              {
                title: "Subjects Submitted",
                value: `${submittedSubjects}/${classSchedules.length}`,
                icon: ClipboardList,
                color: "text-purple-600",
              },
              {
                title: "Passed Students",
                value: classResults.length
                  ? passedStudents
                  : "—",
                icon: CheckCircle,
                color: "text-green-600",
              },
              {
                title: "Failed Students",
                value: classResults.length
                  ? failedStudents
                  : "—",
                icon: XCircle,
                color: "text-red-600",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border bg-white p-4 shadow-sm"
                >
                  <Icon size={22} className={item.color} />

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

          {/* SUBJECT-WISE MARKS REVIEW */}

          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="border-b p-4">
              <h2 className="font-semibold">
                Subject-wise Marks Submission
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Teacher</th>
                    <th className="p-4">Maximum Marks</th>
                    <th className="p-4">Submitted</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {classSchedules.map((schedule) => {
                    const complete =
                      studentCount > 0 &&
                      schedule.submittedCount === studentCount &&
                      schedule.draftCount === 0;

                    return (
                      <tr key={schedule.id}>
                        <td className="p-4">
                          <p className="font-medium">
                            {schedule.subjectName}
                          </p>

                          <p className="text-xs text-slate-500">
                            {schedule.subjectCode}
                          </p>
                        </td>

                        <td className="p-4">
                          {schedule.teacherName}
                        </td>

                        <td className="p-4">
                          {schedule.maxMarks}
                        </td>

                        <td className="p-4">
                          {schedule.submittedCount}/{studentCount}
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              complete
                                ? "bg-green-100 text-green-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {complete ? "SUBMITTED" : "PENDING"}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex gap-3">
                            <button
                              title="Review marks"
                              disabled={
                                isPending ||
                                schedule.submittedCount === 0
                              }
                              onClick={() => handleReview(schedule)}
                              className="text-blue-600 disabled:opacity-40"
                            >
                              <Eye size={19} />
                            </button>

                            <button
                              title="Return for correction"
                              disabled={
                                isPending ||
                                isPublished ||
                                schedule.submittedCount === 0
                              }
                              onClick={() => handleReturn(schedule.id)}
                              className="text-orange-600 disabled:opacity-40"
                            >
                              <RotateCcw size={19} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {classSchedules.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-slate-500"
                      >
                        No examination schedules found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* RESULT ACTIONS */}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5 shadow-sm">
            <div>
              <h2 className="font-semibold">
                Result Generation & Publication
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isPublished
                  ? "Results have been published."
                  : selectedExam.status !== "COMPLETED"
                    ? "Complete the examination before generating results."
                    : !allSubmitted
                      ? "Waiting for all scheduled subject marks."
                      : "All scheduled subject marks are submitted."}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleGenerate}
                disabled={!canGenerate || isPending}
                className="flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 disabled:opacity-40"
              >
                <Calculator size={17} />

                {classResults.length > 0
                  ? "Regenerate Results"
                  : "Generate Results"}
              </button>

              <button
                onClick={handlePublish}
                disabled={!canPublish || isPending}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
              >
                <Send size={17} />
                Publish Results
              </button>
            </div>
          </div>

          {/* CONSOLIDATED RESULTS TABLE */}

          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
              <h2 className="font-semibold">
                Student Results
              </h2>

              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-lg border px-3 py-2">
                  <Search size={16} className="text-slate-400" />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search students..."
                    className="text-sm outline-none"
                  />
                </div>

                <select
                  value={resultFilter}
                  onChange={(event) =>
                    setResultFilter(event.target.value)
                  }
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="ALL">All Results</option>
                  <option value="PASS">Passed</option>
                  <option value="FAIL">Failed</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Roll No.</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Total Marks</th>
                    <th className="p-4">Percentage</th>
                    <th className="p-4">Passed</th>
                    <th className="p-4">Failed</th>
                    <th className="p-4">Absent</th>
                    <th className="p-4">Result</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredResults.map((result) => (
                    <tr key={result.id}>
                      <td className="p-4">
                        {result.rollNumber}
                      </td>

                      <td className="p-4 font-medium">
                        {result.studentName}
                      </td>

                      <td className="p-4">
                        {result.totalMarks}/{result.totalMaxMarks}
                      </td>

                      <td className="p-4 font-semibold">
                        {result.percentage.toFixed(2)}%
                      </td>

                      <td className="p-4 text-green-600">
                        {result.passedSubjects}
                      </td>

                      <td className="p-4 text-red-600">
                        {result.failedSubjects}
                      </td>

                      <td className="p-4">
                        {result.absentSubjects}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            result.overallResult === "PASS"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {result.overallResult}
                        </span>
                      </td>

                      <td className="p-4">
                        {result.status}
                      </td>
                    </tr>
                  ))}

                  {filteredResults.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="p-10 text-center text-slate-500"
                      >
                        {classResults.length === 0
                          ? "No results generated yet."
                          : "No matching students found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* MARKS REVIEW MODAL */}

      {review && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-title"
            className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2
                  id="review-title"
                  className="text-lg font-bold"
                >
                  Submitted Marks
                </h2>

                <p className="text-sm text-slate-500">
                  {review.schedule.subjectName}
                  {" · "}
                  {review.schedule.teacherName}
                </p>
              </div>

              <button
                aria-label="Close marks review"
                onClick={() => setReview(null)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="overflow-x-auto p-5">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-3">Roll No.</th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Attendance</th>
                    <th className="p-3">Marks</th>
                    <th className="p-3">Result</th>
                    <th className="p-3">Remarks</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {review.records.map((record) => (
                    <tr key={record.id}>
                      <td className="p-3">
                        {record.rollNumber}
                      </td>

                      <td className="p-3">
                        {record.studentName}
                      </td>

                      <td className="p-3">
                        {record.attendanceStatus}
                      </td>

                      <td className="p-3">
                        {record.marksObtained === null
                          ? "—"
                          : `${record.marksObtained}/${review.schedule.maxMarks}`}
                      </td>

                      <td className="p-3">
                        {record.resultStatus}
                      </td>

                      <td className="p-3">
                        {record.remarks || "—"}
                      </td>
                    </tr>
                  ))}

                  {review.records.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-6 text-center text-slate-500"
                      >
                        No submitted marks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3 border-t p-5">
              <button
                onClick={() => setReview(null)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Close
              </button>

              <button
                disabled={
                  isPending ||
                  isPublished ||
                  review.records.length === 0
                }
                onClick={() =>
                  handleReturn(review.schedule.id)
                }
                className="rounded-lg bg-orange-600 px-4 py-2 text-sm text-white disabled:opacity-40"
              >
                Return for Correction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}