import { Suspense } from "react";
import { connection } from "next/server";

import { requireTeacher } from "@/lib/teacherAuthorization";

import Timetable from "@/models/Timetable";
import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import WeeklyTimetable from "@/components/WeeklyTimetable";

async function TeacherTimetableContent() {
  await connection();

  const { session, teacher } = await requireTeacher();

  // Fetch only the logged-in teacher's assignments

  const assignments = await TeachingAssignment.find({
    teacher: teacher._id,
  }).select("_id");

  const assignmentIds = assignments.map(
    (item) => item._id
  );

  // Fetch timetable periods belonging to those assignments

  const periods = await Timetable.find({
    teachingAssignment: {
      $in: assignmentIds,
    },
  })
    .populate({
      path: "teachingAssignment",
      model: TeachingAssignment,
      populate: [
        {
          path: "class",
          model: Class,
          select: "name",
        },
        {
          path: "subject",
          model: Subject,
          select: "name code",
        },
      ],
    })
    .sort({ startTime: 1 });

  // Convert MongoDB documents into plain objects

  const formattedPeriods = periods
    .filter(
      (item) =>
        item.teachingAssignment &&
        item.teachingAssignment.class &&
        item.teachingAssignment.subject
    )
    .map((item) => {
      const assignment = item.teachingAssignment;

      return {
        id: item._id.toString(),
        day: item.day,
        startTime: item.startTime,
        endTime: item.endTime,
        room: item.room,

        className: assignment.class.name,
        teacherName: session.user.name ?? "Teacher",

        subjectName: assignment.subject.name,
        subjectCode: assignment.subject.code,

        semester: assignment.semester,
        academicYear: assignment.academicYear,
      };
    });

  return (
    <WeeklyTimetable
      periods={formattedPeriods}
      role="TEACHER"
    />
  );
}

export default function TeacherTimetablePage() {
  return (
    <Suspense fallback={<p>Loading your timetable...</p>}>
      <TeacherTimetableContent />
    </Suspense>
  );
}