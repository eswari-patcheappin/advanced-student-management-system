"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ClipboardCheck,
  UserCheck,
  UserX,
  Clock,
  Search,
  BarChart3,
  ArrowLeft,
} from "lucide-react";

import ReportActions from "@/components/ReportActions";
import type { CsvColumn } from "@/lib/exportCsv";

type AttendanceRecord = {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  academicYear: string;
  semester: number;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  remarks: string;
};

type Props = {
  records: AttendanceRecord[];
};

type Summary = {
  id: string;
  name: string;
  description: string;
  total: number;
  present: number;
  absent: number;
  late: number;
};

// CSV EXPORT COLUMNS

const csvColumns: CsvColumn<AttendanceRecord>[] = [
  {
    header: "Date",
    accessor: (record) => record.date,
  },
  {
    header: "Student Name",
    accessor: (record) => record.studentName,
  },
  {
    header: "Roll Number",
    accessor: (record) => record.rollNumber,
  },
  {
    header: "Class",
    accessor: (record) => record.className,
  },
  {
    header: "Subject",
    accessor: (record) => record.subjectName,
  },
  {
    header: "Subject Code",
    accessor: (record) => record.subjectCode,
  },
  {
    header: "Teacher",
    accessor: (record) => record.teacherName,
  },
  {
    header: "Academic Year",
    accessor: (record) => record.academicYear,
  },
  {
    header: "Semester",
    accessor: (record) => record.semester,
  },
  {
    header: "Attendance Status",
    accessor: (record) => record.status,
  },
  {
    header: "Remarks",
    accessor: (record) => record.remarks,
  },
];

function getPercentage(
  present: number,
  late: number,
  total: number,
) {
  return total > 0
    ? (((present + late) / total) * 100).toFixed(1)
    : "N/A";
}

function formatDate(date: string) {
  return date
    ? date.split("-").reverse().join("/")
    : "-";
}

export default function AttendanceReports({
  records,
}: Props) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [reportType, setReportType] = useState<
    "STUDENT" | "CLASS" | "SUBJECT"
  >("STUDENT");

  // FILTER OPTIONS

  const classes = Array.from(
    new Map(
      records.map((record) => [
        record.classId,
        {
          id: record.classId,
          name: record.className,
        },
      ]),
    ).values(),
  );

  const subjects = Array.from(
    new Map(
      records
        .filter(
          (record) =>
            !classFilter ||
            record.classId === classFilter,
        )
        .map((record) => [
          record.subjectId,
          {
            id: record.subjectId,
            name: record.subjectName,
            code: record.subjectCode,
          },
        ]),
    ).values(),
  );

  const academicYears = [
    ...new Set(
      records.map((record) => record.academicYear),
    ),
  ].sort().reverse();

  const semesters = [
    ...new Set(
      records.map((record) => record.semester),
    ),
  ].sort((a, b) => a - b);

  // DATE RANGE VALIDATION

  const invalidDateRange = Boolean(
    fromDate && toDate && fromDate > toDate,
  );

  // ACADEMIC AND DATE FILTERS

  const filteredRecords = records.filter(
    (record) =>
      !invalidDateRange &&
      (!classFilter ||
        record.classId === classFilter) &&
      (!subjectFilter ||
        record.subjectId === subjectFilter) &&
      (!yearFilter ||
        record.academicYear === yearFilter) &&
      (!semesterFilter ||
        record.semester === Number(semesterFilter)) &&
      (!fromDate || record.date >= fromDate) &&
      (!toDate || record.date <= toDate) &&
      `${record.studentName} ${record.rollNumber} ${record.className} ${record.subjectName} ${record.teacherName}`
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );

  // STATUS FILTER APPLIES ONLY TO DETAILED RECORDS

  const detailedRecords = filteredRecords.filter(
    (record) =>
      !statusFilter ||
      record.status === statusFilter,
  );

  // STATISTICS

  const total = filteredRecords.length;

  const present = filteredRecords.filter(
    (record) => record.status === "PRESENT",
  ).length;

  const absent = filteredRecords.filter(
    (record) => record.status === "ABSENT",
  ).length;

  const late = filteredRecords.filter(
    (record) => record.status === "LATE",
  ).length;

  const percentage = getPercentage(
    present,
    late,
    total,
  );

  // GENERATE GROUPED REPORTS

  const summaryMap = new Map<string, Summary>();

  filteredRecords.forEach((record) => {
    let id: string;
    let name: string;
    let description: string;

    if (reportType === "STUDENT") {
      id = record.studentId;
      name = record.studentName;
      description = record.rollNumber;
    } else if (reportType === "CLASS") {
      id = record.classId;
      name = record.className;
      description = record.academicYear;
    } else {
      id = record.subjectId;
      name = record.subjectName;
      description = record.subjectCode;
    }

    if (!summaryMap.has(id)) {
      summaryMap.set(id, {
        id,
        name,
        description,
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
      });
    }

    const summary = summaryMap.get(id)!;

    summary.total += 1;

    if (record.status === "PRESENT") {
      summary.present += 1;
    } else if (record.status === "ABSENT") {
      summary.absent += 1;
    } else if (record.status === "LATE") {
      summary.late += 1;
    }
  });

  const summaries = Array.from(
    summaryMap.values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setClassFilter("");
    setSubjectFilter("");
    setYearFilter("");
    setSemesterFilter("");
    setStatusFilter("");
    setFromDate("");
    setToDate("");
  }

  const statistics = [
    {
      title: "Total Records",
      value: total,
      icon: ClipboardCheck,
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

  const reportTypeLabel =
    reportType.charAt(0) +
    reportType.slice(1).toLowerCase();

  return (
    <div className="report-print-area space-y-6">

      {/* BACK BUTTON */}

      <Link
        href="/admin/reports"
        className="no-print inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft size={16} />
        Back to Reports
      </Link>

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and analyze student attendance.
          </p>
        </div>

        {/* CSV EXPORT AND PRINT */}

        <ReportActions
          filename="attendance-report"
          columns={csvColumns}
          rows={detailedRecords}
        />

      </div>

      {/* FILTERS */}

      <div className="no-print rounded-xl border bg-white p-5 shadow-sm">

        <div className="mb-4 flex items-center justify-between">

          <h2 className="font-semibold text-slate-800">
            Report Filters
          </h2>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:underline"
          >
            Clear Filters
          </button>

        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

          {/* SEARCH */}

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              aria-label="Search attendance records"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or teacher..."
              className={`${inputStyle} pl-10`}
            />

          </div>

          {/* CLASS FILTER */}

          <select
            aria-label="Class"
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setSubjectFilter("");
            }}
            className={inputStyle}
          >
            <option value="">All Classes</option>

            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          {/* SUBJECT FILTER */}

          <select
            aria-label="Subject"
            value={subjectFilter}
            onChange={(e) =>
              setSubjectFilter(e.target.value)
            }
            className={inputStyle}
          >
            <option value="">All Subjects</option>

            {subjects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.code})
              </option>
            ))}
          </select>

          {/* ACADEMIC YEAR FILTER */}

          <select
            aria-label="Academic year"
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

          {/* SEMESTER FILTER */}

          <select
            aria-label="Semester"
            value={semesterFilter}
            onChange={(e) =>
              setSemesterFilter(e.target.value)
            }
            className={inputStyle}
          >
            <option value="">All Semesters</option>

            {semesters.map((semester) => (
              <option key={semester} value={semester}>
                Semester {semester}
              </option>
            ))}
          </select>

          {/* FROM DATE */}

          <div>
            <label
              htmlFor="attendance-from"
              className="mb-1 block text-xs text-slate-500"
            >
              From Date
            </label>

            <input
              id="attendance-from"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) =>
                setFromDate(e.target.value)
              }
              className={inputStyle}
            />
          </div>

          {/* TO DATE */}

          <div>
            <label
              htmlFor="attendance-to"
              className="mb-1 block text-xs text-slate-500"
            >
              To Date
            </label>

            <input
              id="attendance-to"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) =>
                setToDate(e.target.value)
              }
              className={inputStyle}
            />
          </div>

        </div>

        {invalidDateRange && (
          <p className="mt-3 text-sm text-red-600">
            From date must not be after to date.
          </p>
        )}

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

      {/* OVERALL PERCENTAGE */}

      <div className="rounded-xl border bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="font-semibold text-slate-800">
              Overall Attendance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {present + late} attended out of {total} records
            </p>
          </div>

          <h2 className="text-3xl font-bold text-blue-600">
            {total > 0 ? `${percentage}%` : "N/A"}
          </h2>

        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-blue-600"
            style={{
              width: `${total > 0 ? percentage : 0}%`,
            }}
          />

        </div>

      </div>

      {/* SUMMARY REPORTS */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">

          <h2 className="flex items-center gap-2 font-semibold text-slate-800">
            <BarChart3
              size={20}
              className="text-blue-600"
            />
            {reportTypeLabel}-wise Attendance Summary
          </h2>

          <div className="no-print flex flex-wrap gap-2">

            {(["STUDENT", "CLASS", "SUBJECT"] as const).map(
              (type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setReportType(type)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium ${
                    reportType === type
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {type.charAt(0) +
                    type.slice(1).toLowerCase()}-wise
                </button>
              ),
            )}

          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Present</th>
                <th className="px-5 py-3">Absent</th>
                <th className="px-5 py-3">Late</th>
                <th className="px-5 py-3">Attendance</th>
              </tr>

            </thead>

            <tbody className="divide-y">

              {summaries.map((item) => {
                const attendance = getPercentage(
                  item.present,
                  item.late,
                  item.total,
                );

                return (
                  <tr key={item.id}>

                    <td className="px-5 py-4">

                      <p className="font-medium text-slate-800">
                        {item.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {item.description}
                      </p>

                    </td>

                    <td className="px-5 py-4">
                      {item.total}
                    </td>

                    <td className="px-5 py-4 text-green-600">
                      {item.present}
                    </td>

                    <td className="px-5 py-4 text-red-600">
                      {item.absent}
                    </td>

                    <td className="px-5 py-4 text-orange-600">
                      {item.late}
                    </td>

                    <td className="min-w-40 px-5 py-4">

                      <p className="mb-2 font-semibold text-blue-600">
                        {item.total > 0
                          ? `${attendance}%`
                          : "N/A"}
                      </p>

                      <div className="h-2 rounded-full bg-slate-100">

                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{
                            width: `${
                              item.total > 0
                                ? attendance
                                : 0
                            }%`,
                          }}
                        />

                      </div>

                    </td>

                  </tr>
                );
              })}

              {summaries.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-500"
                  >
                    No attendance summary available.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* DETAILED ATTENDANCE */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">

          <div>
            <h2 className="font-semibold text-slate-800">
              Detailed Attendance Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Status: {statusFilter || "All Statuses"}
            </p>
          </div>

          <select
            aria-label="Attendance status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="no-print rounded-lg border px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="LATE">Late</option>
          </select>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Class</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Teacher</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Remarks</th>
              </tr>

            </thead>

            <tbody className="divide-y">

              {detailedRecords.map((record) => (

                <tr
                  key={record.id}
                  className="hover:bg-slate-50"
                >

                  <td className="whitespace-nowrap px-5 py-4">
                    {formatDate(record.date)}
                  </td>

                  <td className="px-5 py-4">

                    <p className="font-medium text-slate-800">
                      {record.studentName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {record.rollNumber}
                    </p>

                  </td>

                  <td className="px-5 py-4">
                    {record.className}
                  </td>

                  <td className="px-5 py-4">

                    <p>{record.subjectName}</p>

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

              {detailedRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-500"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="border-t p-4 text-sm text-slate-500">
          Showing {detailedRecords.length} attendance records
        </div>

      </div>

      {/* REPORT INFORMATION */}

      <p className="text-xs text-slate-500">
        Attendance percentage includes both present and late
        records. The attendance status filter applies only
        to detailed records and CSV exports, not to the
        overall statistics or grouped summaries.
      </p>

    </div>
  );
}