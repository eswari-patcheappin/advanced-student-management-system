import { Suspense } from "react";
import { connection } from "next/server";

import { requireRole } from "@/lib/authorization";
import { connectDB } from "@/lib/mongodb";

import Attendance from "@/models/Attendance";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import User from "@/models/User";

import AttendanceReports from "@/components/AttendanceReports";

async function AttendanceReportsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  const records = await Attendance.find()
    .populate({
      path: "student",
      model: Student,
      select: "user rollNumber",
      populate: {
        path: "user",
        model: User,
        select: "name",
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

  const formattedRecords = records.map((record) => {
    const assignment = record.teachingAssignment;

    return {
      id: record._id.toString(),

      studentId:
        record.student?._id.toString() ??
        record._id.toString(),

      studentName:
        record.student?.user?.name ??
        "Unavailable Student",

      rollNumber:
        record.student?.rollNumber ?? "N/A",

      classId:
        assignment?.class?._id.toString() ??
        "unknown-class",

      className:
        assignment?.class?.name ??
        "Unavailable Class",

      subjectId:
        assignment?.subject?._id.toString() ??
        "unknown-subject",

      subjectName:
        assignment?.subject?.name ??
        "Unavailable Subject",

      subjectCode:
        assignment?.subject?.code ?? "N/A",

      teacherName:
        record.markedBy?.user?.name ??
        "Unavailable Teacher",

      academicYear:
        assignment?.academicYear ?? "Unknown",

      semester: assignment?.semester ?? 0,

      date: record.date.toISOString().slice(0, 10),

      status: record.status,

      remarks: record.remarks ?? "",
    };
  });

  return (
    <AttendanceReports records={formattedRecords} />
  );
}

export default function AdminAttendanceReportsPage() {
  return (
    <Suspense fallback={<p>Loading attendance reports...</p>}>
      <AttendanceReportsContent />
    </Suspense>
  );
}