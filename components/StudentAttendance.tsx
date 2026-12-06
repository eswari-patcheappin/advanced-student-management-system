"use client";

import { useState } from "react";
import {
  CalendarDays,
  UserCheck,
  UserX,
  Clock,
  BookOpen,
  Search,
  ClipboardList,
} from "lucide-react";

type AttendanceRecord = {
  id: string;
  assignmentId: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  semester: number;
  academicYear: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  remarks: string;
};

type Props = {
  records: AttendanceRecord[];
};

function calculatePercentage(
  present: number,
  late: number,
  total: number
) {
  return total > 0
    ? (((present + late) / total) * 100).toFixed(1)
    : "N/A";
}

function formatDate(date: string) {
  return date.split("-").reverse().join("/");
}

export default function StudentAttendance({
  records,
}: Props) {
  const [subjectFilter, setSubjectFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [yearFilter, setYearFilter] =
    useState("");

  const [semesterFilter, setSemesterFilter] =
    useState("");

  const [search, setSearch] = useState("");

  const academicYears = [
    ...new Set(
      records.map((record) => record.academicYear)
    ),
  ].sort().reverse();

  const semesters = [
    ...new Set(
      records.map((record) => record.semester)
    ),
  ].sort((a, b) => a - b);

  const academicRecords = records.filter(
    (record) =>
      (!yearFilter ||
        record.academicYear === yearFilter) &&
      (!semesterFilter ||
        record.semester === Number(semesterFilter))
  );

  // Overall attendance statistics

  const total = academicRecords.length;

  const present = academicRecords.filter(
    (record) => record.status === "PRESENT"
  ).length;

  const absent = academicRecords.filter(
    (record) => record.status === "ABSENT"
  ).length;

  const late = academicRecords.filter(
    (record) => record.status === "LATE"
  ).length;

  const percentage = calculatePercentage(
    present,
    late,
    total
  );

  // Subject-wise attendance

  const subjectIds = [
    ...new Set(
      academicRecords.map(
        (record) => record.assignmentId
      )
    ),
  ];

  const subjectSummary = subjectIds.map((id) => {
    const subjectRecords = academicRecords.filter(
      (record) => record.assignmentId === id
    );

    const subjectPresent = subjectRecords.filter(
      (record) => record.status === "PRESENT"
    ).length;

    const subjectAbsent = subjectRecords.filter(
      (record) => record.status === "ABSENT"
    ).length;

    const subjectLate = subjectRecords.filter(
      (record) => record.status === "LATE"
    ).length;

    return {
      id,
      subjectName: subjectRecords[0].subjectName,
      subjectCode: subjectRecords[0].subjectCode,
      semester: subjectRecords[0].semester,
      academicYear: subjectRecords[0].academicYear,

      total: subjectRecords.length,
      present: subjectPresent,
      absent: subjectAbsent,
      late: subjectLate,

      percentage: calculatePercentage(
        subjectPresent,
        subjectLate,
        subjectRecords.length
      ),
    };
  });

  // Attendance history filters

  const filteredRecords = academicRecords.filter(
    (record) =>
      (!subjectFilter ||
        record.assignmentId === subjectFilter) &&
      (!statusFilter ||
        record.status === statusFilter) &&
      `${record.subjectName} ${record.subjectCode} ${record.teacherName}`
        .toLowerCase()
        .includes(search.toLowerCase().trim())
  );

  const statistics = [
    {
      title: "Total Recorded Classes",
      value: total,
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Present",
      value: present,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Absent",
      value: absent,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Late",
      value: late,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const inputStyle =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  return (
    <div className="space-y-6">

      {/* Header */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Attendance
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your attendance summary and history.
        </p>
      </div>

      {/* Academic Filters */}

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-2">

        <select
          aria-label="Academic year"
          value={yearFilter}
          onChange={(e) => {
            setYearFilter(e.target.value);
            setSubjectFilter("");
          }}
          className={inputStyle}
        >
          <option value="">
            All Academic Years
          </option>

          {academicYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <select
          aria-label="Semester"
          value={semesterFilter}
          onChange={(e) => {
            setSemesterFilter(e.target.value);
            setSubjectFilter("");
          }}
          className={inputStyle}
        >
          <option value="">
            All Semesters
          </option>

          {semesters.map((semester) => (
            <option key={semester} value={semester}>
              Semester {semester}
            </option>
          ))}
        </select>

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

      {/* Overall Attendance */}

      <div className="rounded-xl border bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="font-semibold text-slate-800">
              Overall Attendance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Present and late records count towards
              attendance.
            </p>
          </div>

          <h2 className="text-3xl font-bold text-blue-600">
            {total > 0 ? `${percentage}%` : "N/A"}
          </h2>

        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{
              width: `${total > 0 ? percentage : 0}%`,
            }}
          />

        </div>

        <p className="mt-3 text-sm text-slate-500">
          Attended {present + late} out of {total}{" "}
          recorded classes.
        </p>

      </div>

      {/* Subject-wise Attendance */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex items-center gap-2 border-b p-5">

          <BookOpen
            size={20}
            className="text-blue-600"
          />

          <h2 className="font-semibold text-slate-800">
            Subject-wise Attendance
          </h2>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Present</th>
                <th className="px-5 py-3">Absent</th>
                <th className="px-5 py-3">Late</th>
                <th className="px-5 py-3">Attendance</th>
              </tr>

            </thead>

            <tbody className="divide-y">

              {subjectSummary.map((subject) => (

                <tr key={subject.id}>

                  <td className="px-5 py-4">

                    <p className="font-medium text-slate-800">
                      {subject.subjectName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {subject.subjectCode} · Semester{" "}
                      {subject.semester}
                    </p>

                    <p className="text-xs text-slate-400">
                      {subject.academicYear}
                    </p>

                  </td>

                  <td className="px-5 py-4">
                    {subject.total}
                  </td>

                  <td className="px-5 py-4 text-green-600">
                    {subject.present}
                  </td>

                  <td className="px-5 py-4 text-red-600">
                    {subject.absent}
                  </td>

                  <td className="px-5 py-4 text-orange-600">
                    {subject.late}
                  </td>

                  <td className="min-w-40 px-5 py-4">

                    <p className="mb-2 font-semibold text-blue-600">
                      {subject.percentage}%
                    </p>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${subject.percentage}%`,
                        }}
                      />

                    </div>

                  </td>

                </tr>

              ))}

              {subjectSummary.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-500"
                  >
                    No subject attendance available.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Attendance History */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex items-center gap-2 border-b p-5">

          <ClipboardList
            size={20}
            className="text-blue-600"
          />

          <h2 className="font-semibold text-slate-800">
            Attendance History
          </h2>

        </div>

        {/* Filters */}

        <div className="grid grid-cols-1 gap-3 border-b p-4 md:grid-cols-3">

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
              placeholder="Search subject or teacher..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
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
            <option value="">All Subjects</option>

            {subjectSummary.map((subject) => (
              <option
                key={subject.id}
                value={subject.id}
              >
                {subject.subjectName} -{" "}
                {subject.subjectCode} - Sem{" "}
                {subject.semester} -{" "}
                {subject.academicYear}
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
            <option value="">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="LATE">Late</option>
          </select>

        </div>

        {/* History Table */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Teacher</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Remarks</th>
              </tr>

            </thead>

            <tbody className="divide-y">

              {filteredRecords.map((record) => (

                <tr
                  key={record.id}
                  className="hover:bg-slate-50"
                >

                  <td className="whitespace-nowrap px-5 py-4">
                    {formatDate(record.date)}
                  </td>

                  <td className="px-5 py-4">

                    <p className="font-medium text-slate-800">
                      {record.subjectName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {record.subjectCode}
                    </p>

                  </td>

                  <td className="px-5 py-4">
                    {record.teacherName}
                  </td>

                  <td className="px-5 py-4">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        record.status === "PRESENT"
                          ? "bg-green-100 text-green-700"
                          : record.status === "ABSENT"
                            ? "bg-red-100 text-red-700"
                            : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {record.status.charAt(0) +
                        record.status.slice(1).toLowerCase()}
                    </span>

                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {record.remarks || "—"}
                  </td>

                </tr>

              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-slate-500"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="flex items-center justify-between border-t p-4">

          <p className="text-sm text-slate-500">
            Showing {filteredRecords.length} records
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSubjectFilter("");
              setStatusFilter("");
              setYearFilter("");
              setSemesterFilter("");
            }}
            className="text-sm text-blue-600 hover:underline"
          >
            Clear Filters
          </button>

        </div>

      </div>

    </div>
  );
}