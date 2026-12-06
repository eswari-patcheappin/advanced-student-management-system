import { Suspense } from "react";
import { connection } from "next/server";

import { requireStudent } from "@/lib/studentAuthorization";

import Attendance from "@/models/Attendance";
import TeachingAssignment from "@/models/TeachingAssignment";
import Subject from "@/models/Subject";
import Teacher from "@/models/Teacher";
import User from "@/models/User";

import StudentAttendance from "@/components/StudentAttendance";

async function StudentAttendanceContent() {
  await connection();

  const { student } = await requireStudent();

  // Fetch only the logged-in student's attendance

  const records = await Attendance.find({
    student: student._id,
  })
    .populate({
      path: "teachingAssignment",
      model: TeachingAssignment,
      populate: {
        path: "subject",
        model: Subject,
        select: "name code",
      },
    })
    .populate({
      path: "markedBy",
      model: Teacher,
      select: "user",
      populate: {
        path: "user",
        model: User,
        select: "name",
      },
    })
    .sort({
      date: -1,
      createdAt: -1,
    });

  // Convert MongoDB documents into plain objects

  const formattedRecords = records.map((record) => {
    const assignment = record.teachingAssignment;

    return {
      id: record._id.toString(),

      assignmentId:
        assignment?._id.toString() ??
        record._id.toString(),

      subjectName:
        assignment?.subject?.name ??
        "Unavailable Subject",

      subjectCode:
        assignment?.subject?.code ?? "N/A",

      teacherName:
        record.markedBy?.user?.name ??
        "Unavailable Teacher",

      semester: assignment?.semester ?? 0,

      academicYear:
        assignment?.academicYear ?? "Unknown",

      date: record.date.toISOString().slice(0, 10),

      status: record.status,

      remarks: record.remarks ?? "",
    };
  });

  return (
    <StudentAttendance records={formattedRecords} />
  );
}

export default function StudentAttendancePage() {
  return (
    <Suspense
      fallback={<p>Loading your attendance...</p>}
    >
      <StudentAttendanceContent />
    </Suspense>
  );
}