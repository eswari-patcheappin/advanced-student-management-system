import { Suspense } from "react";
import { connection } from "next/server";

import { requireTeacher } from "@/lib/teacherAuthorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import AttendanceManager from "@/components/AttendanceManager";

async function TeacherAttendanceContent() {
  await connection();

  const { teacher } = await requireTeacher();

  // Fetch only the logged-in teacher's assignments

  const assignments = await TeachingAssignment.find({
    teacher: teacher._id,
  })
    .populate({
      path: "class",
      model: Class,
      select: "name",
    })
    .populate({
      path: "subject",
      model: Subject,
      select: "name code",
    })
    .sort({
      academicYear: -1,
      semester: 1,
    });

  // Convert MongoDB documents into plain objects

  const formattedAssignments = assignments
    .filter(
      (item) => item.class && item.subject
    )
    .map((item) => ({
      id: item._id.toString(),

      className: item.class.name,

      subjectName: item.subject.name,
      subjectCode: item.subject.code,

      semester: item.semester,
      academicYear: item.academicYear,
    }));

  return (
    <AttendanceManager
      assignments={formattedAssignments}
    />
  );
}

export default function TeacherAttendancePage() {
  return (
    <Suspense
      fallback={<p>Loading attendance management...</p>}
    >
      <TeacherAttendanceContent />
    </Suspense>
  );
}