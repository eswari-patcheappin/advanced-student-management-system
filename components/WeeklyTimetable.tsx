"use client";

import { useState } from "react";
import {
  CalendarDays,
  Clock,
  BookOpen,
  MapPin,
  School,
  User,
} from "lucide-react";

const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

type Period = {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  className: string;
  teacherName: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
};

type Props = {
  periods: Period[];
  role: "TEACHER" | "STUDENT";
};

function formatDay(day: string) {
  return day.charAt(0) + day.slice(1).toLowerCase();
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function WeeklyTimetable({
  periods,
  role,
}: Props) {
  const [dayFilter, setDayFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");

  const academicYears = [
    ...new Set(periods.map((item) => item.academicYear)),
  ].sort().reverse();

  const semesters = [
    ...new Set(periods.map((item) => item.semester)),
  ].sort((a, b) => a - b);

  const filteredPeriods = periods.filter(
    (item) =>
      (!dayFilter || item.day === dayFilter) &&
      (!yearFilter || item.academicYear === yearFilter) &&
      (!semesterFilter ||
        item.semester === Number(semesterFilter))
  );

  const visibleDays = dayFilter
    ? days.filter((day) => day === dayFilter)
    : days;

  const totalSubjects = new Set(
    filteredPeriods.map((item) => item.subjectCode)
  ).size;

  const scheduledDays = new Set(
    filteredPeriods.map((item) => item.day)
  ).size;

  const inputStyle =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  return (
    <div className="space-y-6">

      {/* Header */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Timetable
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your weekly academic schedule.
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <CalendarDays size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Weekly Periods
            </p>

            <h2 className="text-2xl font-bold">
              {filteredPeriods.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <BookOpen size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Subjects
            </p>

            <h2 className="text-2xl font-bold">
              {totalSubjects}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
            <Clock size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Scheduled Days
            </p>

            <h2 className="text-2xl font-bold">
              {scheduledDays}
            </h2>
          </div>
        </div>

      </div>

      {/* Filters */}

      <div className="rounded-xl border bg-white p-4 shadow-sm">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

          <select
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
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
            onChange={(e) => setYearFilter(e.target.value)}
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

          <select
            value={semesterFilter}
            onChange={(e) =>
              setSemesterFilter(e.target.value)
            }
            aria-label="Filter by semester"
            className={inputStyle}
          >
            <option value="">All Semesters</option>

            {semesters.map((semester) => (
              <option key={semester} value={semester}>
                Semester {semester}
              </option>
            ))}
          </select>

        </div>

        <div className="mt-3 flex justify-between text-sm">

          <span className="text-slate-500">
            Showing {filteredPeriods.length} periods
          </span>

          <button
            onClick={() => {
              setDayFilter("");
              setYearFilter("");
              setSemesterFilter("");
            }}
            className="text-blue-600 hover:underline"
          >
            Clear Filters
          </button>

        </div>
      </div>

      {/* Timetable */}

      <h2 className="text-lg font-semibold text-slate-800">
        Weekly Schedule
      </h2>

      {filteredPeriods.length === 0 ? (

        <div className="rounded-xl border bg-white p-12 text-center shadow-sm">

          <CalendarDays
            size={48}
            className="mx-auto mb-4 text-slate-300"
          />

          <h3 className="font-semibold text-slate-700">
            No Timetable Available
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {periods.length === 0
              ? "Your timetable has not been scheduled yet."
              : "No periods match the selected filters."}
          </p>

        </div>

      ) : (

        <div className="overflow-x-auto rounded-xl border bg-white p-4 shadow-sm">

          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${visibleDays.length}, minmax(180px, 1fr))`,
            }}
          >

            {visibleDays.map((day) => {

              const dayPeriods = filteredPeriods
                .filter((item) => item.day === day)
                .sort((a, b) =>
                  a.startTime.localeCompare(b.startTime)
                );

              return (
                <div
                  key={day}
                  className="rounded-lg border bg-slate-50"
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
                        No periods scheduled
                      </p>
                    )}

                    {dayPeriods.map((item) => (

                      <div
                        key={item.id}
                        className="rounded-lg border border-blue-200 border-l-4 border-l-blue-600 bg-white p-3 shadow-sm"
                      >

                        <div className="mb-3 flex items-center gap-1 text-xs font-medium text-blue-600">

                          <Clock size={13} />

                          {formatTime(item.startTime)} -{" "}
                          {formatTime(item.endTime)}

                        </div>

                        <h4 className="font-semibold text-slate-800">
                          {item.subjectName}
                        </h4>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.subjectCode}
                        </p>

                        <div className="mt-3 space-y-2 text-xs text-slate-600">

                          {role === "TEACHER" ? (
                            <div className="flex items-center gap-2">
                              <School size={14} />
                              {item.className}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <User size={14} />
                              {item.teacherName}
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <MapPin size={14} />
                            Room {item.room}
                          </div>

                          <div className="flex items-center gap-2">
                            <BookOpen size={14} />
                            Semester {item.semester}
                          </div>

                          <p className="text-slate-400">
                            {item.academicYear}
                          </p>

                        </div>

                      </div>

                    ))}

                  </div>
                </div>
              );
            })}

          </div>
        </div>
      )}
    </div>
  );
}