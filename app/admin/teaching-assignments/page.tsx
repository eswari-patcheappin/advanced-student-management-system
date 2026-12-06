import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import Department from "@/models/Department";
import User from "@/models/User";

import TeachingAssignmentManager from "@/components/TeachingAssignmentManager";

async function TeachingAssignmentContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  const [assignments, teachers, classes, subjects] =
    await Promise.all([
      TeachingAssignment.find()
        .populate({
          path: "teacher",
          model: Teacher,
          select: "user employeeId",
          populate: {
            path: "user",
            model: User,
            select: "name",
          },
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
        .sort({ createdAt: -1 }),

      Teacher.find()
        .populate({
          path: "user",
          model: User,
          select: "name isActive",
        })
        .populate({
          path: "department",
          model: Department,
          select: "name",
        })
        .sort({ employeeId: 1 }),

      Class.find()
        .populate({
          path: "department",
          model: Department,
          select: "name",
        })
        .sort({ name: 1 }),

      Subject.find().sort({
        semester: 1,
        name: 1,
      }),
    ]);

  const formattedAssignments = assignments.map(
    (item) => ({
      id: item._id.toString(),

      teacherId:
        item.teacher?._id.toString() ?? "",

      teacherName:
        item.teacher?.user?.name ?? "Unknown Teacher",

      employeeId:
        item.teacher?.employeeId ?? "",

      classId:
        item.class?._id.toString() ?? "",

      className:
        item.class?.name ?? "Unknown Class",

      subjectId:
        item.subject?._id.toString() ?? "",

      subjectName:
        item.subject?.name ?? "Unknown Subject",

      subjectCode:
        item.subject?.code ?? "",

      semester: item.semester,

      academicYear: item.academicYear,
    })
  );

  const formattedTeachers = teachers.map(
    (teacher) => ({
      id: teacher._id.toString(),

      name: teacher.user?.name ?? "Unknown Teacher",

      employeeId: teacher.employeeId,

      departmentName:
        teacher.department?.name ?? "Not Assigned",

      isActive: teacher.user?.isActive ?? false,
    })
  );

  const formattedClasses = classes.map((item) => ({
    id: item._id.toString(),

    name: item.name,

    departmentId:
      item.department?._id.toString() ?? "",

    departmentName:
      item.department?.name ?? "Not Assigned",

    year: item.year,

    academicYear: item.academicYear,
  }));

  const formattedSubjects = subjects.map(
    (subject) => ({
      id: subject._id.toString(),

      name: subject.name,

      code: subject.code,

      departmentId: subject.department.toString(),

      semester: subject.semester,
    })
  );

  return (
    <TeachingAssignmentManager
      assignments={formattedAssignments}
      teachers={formattedTeachers}
      classes={formattedClasses}
      subjects={formattedSubjects}
    />
  );
}

export default function TeachingAssignmentsPage() {
  return (
    <Suspense
      fallback={<p>Loading teaching assignments...</p>}
    >
      <TeachingAssignmentContent />
    </Suspense>
  );
}