import { Suspense } from "react";
import { connection } from "next/server";

import { requireStudent } from "@/lib/studentAuthorization";

import Timetable from "@/models/Timetable";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import User from "@/models/User";

import WeeklyTimetable from "@/components/WeeklyTimetable";

async function StudentTimetableContent() {
  await connection();

  const { student } = await requireStudent();

  // Fetch assignments belonging to the student's class

  const assignments = await TeachingAssignment.find({
    class: student.class,
  }).select("_id");

  const assignmentIds = assignments.map(
    (item) => item._id
  );

  // Fetch timetable periods for the student's class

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
          path: "teacher",
          model: Teacher,
          select: "user",
          populate: {
            path: "user",
            model: User,
            select: "name",
          },
        },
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

        teacherName:
          assignment.teacher?.user?.name ??
          "Not Assigned",

        subjectName: assignment.subject.name,
        subjectCode: assignment.subject.code,

        semester: assignment.semester,
        academicYear: assignment.academicYear,
      };
    });

  return (
    <WeeklyTimetable
      periods={formattedPeriods}
      role="STUDENT"
    />
  );
}

export default function StudentTimetablePage() {
  return (
    <Suspense fallback={<p>Loading your timetable...</p>}>
      <StudentTimetableContent />
    </Suspense>
  );
}