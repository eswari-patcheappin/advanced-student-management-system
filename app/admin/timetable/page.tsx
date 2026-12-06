import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Timetable from "@/models/Timetable";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import User from "@/models/User";

import TimetableManager from "@/components/TimetableManager";

const assignmentPopulate = [
  {
    path: "teacher",
    model: Teacher,
    select: "user employeeId",
    populate: {
      path: "user",
      model: User,
      select: "name isActive",
    },
  },
  {
    path: "class",
    model: Class,
    select: "name academicYear",
  },
  {
    path: "subject",
    model: Subject,
    select: "name code",
  },
];

async function TimetableContent() {
  await connection();
  await requireRole("ADMIN");
  await connectDB();

  const [periods, assignments, classes] =
    await Promise.all([
      Timetable.find()
        .populate({
          path: "teachingAssignment",
          model: TeachingAssignment,
          populate: assignmentPopulate,
        })
        .sort({ startTime: 1 }),

      TeachingAssignment.find()
        .populate(assignmentPopulate)
        .sort({ createdAt: -1 }),

      Class.find().sort({ name: 1 }),
    ]);

  const formattedAssignments = assignments
    .filter(
      (item) =>
        item.teacher &&
        item.teacher.user &&
        item.class &&
        item.subject
    )
    .map((item) => ({
      id: item._id.toString(),
      teacherName: item.teacher.user.name,
      classId: item.class._id.toString(),
      className: item.class.name,
      subjectName: item.subject.name,
      subjectCode: item.subject.code,
      semester: item.semester,
      academicYear: item.academicYear,
      isActive: item.teacher.user.isActive,
    }));

  const formattedPeriods = periods
    .filter((item) => {
      const assignment = item.teachingAssignment;

      return (
        assignment &&
        assignment.teacher &&
        assignment.teacher.user &&
        assignment.class &&
        assignment.subject
      );
    })
    .map((item) => {
      const assignment = item.teachingAssignment;

      return {
        id: item._id.toString(),
        teachingAssignmentId: assignment._id.toString(),

        teacherName: assignment.teacher.user.name,

        classId: assignment.class._id.toString(),
        className: assignment.class.name,

        subjectName: assignment.subject.name,
        subjectCode: assignment.subject.code,

        semester: assignment.semester,
        academicYear: assignment.academicYear,

        day: item.day,
        startTime: item.startTime,
        endTime: item.endTime,
        room: item.room,
      };
    });

  const formattedClasses = classes.map((item) => ({
    id: item._id.toString(),
    name: item.name,
    academicYear: item.academicYear,
  }));

  return (
    <TimetableManager
      periods={formattedPeriods}
      assignments={formattedAssignments}
      classes={formattedClasses}
    />
  );
}

export default function TimetablePage() {
  return (
    <Suspense fallback={<p>Loading timetable...</p>}>
      <TimetableContent />
    </Suspense>
  );
}