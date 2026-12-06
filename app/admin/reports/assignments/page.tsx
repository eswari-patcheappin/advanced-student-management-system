import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Student from "@/models/Student";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import AssignmentReports from "@/components/AssignmentReports";

async function AssignmentReportsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH REQUIRED DATA

  const [
    assignments,
    submissions,
    students,
    departments,
    classes,
  ] = await Promise.all([

    Assignment.find()
      .select(
        "title teachingAssignment dueDate maxMarks status",
      )
      .populate({
        path: "teachingAssignment",
        model: TeachingAssignment,
        select: "teacher class subject",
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
            select: "name department",
            populate: {
              path: "department",
              model: Department,
              select: "name",
            },
          },
          {
            path: "subject",
            model: Subject,
            select: "name",
          },
        ],
      })
      .sort({ createdAt: -1 })
      .lean(),

    Submission.find()
      .select("assignment student status")
      .lean(),

    Student.find()
      .select("user class")
      .populate({
        path: "user",
        model: User,
        select: "isActive",
      })
      .lean(),

    Department.find()
      .select("name")
      .sort({ name: 1 })
      .lean(),

    Class.find()
      .select("name department")
      .sort({ name: 1 })
      .lean(),

  ]);

  // GROUP ACTIVE STUDENTS BY CLASS

  const classStudentMap = new Map<
    string,
    Set<string>
  >();

  for (const student of students) {
    if (student.user?.isActive !== true) {
      continue;
    }

    const classId = student.class?.toString();

    if (!classId) {
      continue;
    }

    if (!classStudentMap.has(classId)) {
      classStudentMap.set(
        classId,
        new Set<string>(),
      );
    }

    classStudentMap
      .get(classId)!
      .add(student._id.toString());
  }

  // GROUP SUBMISSIONS BY ASSIGNMENT

  const submissionMap = new Map<
    string,
    {
      students: Set<string>;
      total: number;
      evaluated: number;
      pending: number;
    }
  >();

  for (const submission of submissions) {
    const assignmentId =
      submission.assignment?.toString();

    if (!assignmentId) {
      continue;
    }

    if (!submissionMap.has(assignmentId)) {
      submissionMap.set(assignmentId, {
        students: new Set<string>(),
        total: 0,
        evaluated: 0,
        pending: 0,
      });
    }

    const assignmentSubmissions =
      submissionMap.get(assignmentId)!;

    assignmentSubmissions.total += 1;

    if (submission.student) {
      assignmentSubmissions.students.add(
        submission.student.toString(),
      );
    }

    if (submission.status === "EVALUATED") {
      assignmentSubmissions.evaluated += 1;
    }

    if (submission.status === "SUBMITTED") {
      assignmentSubmissions.pending += 1;
    }
  }

  // PREPARE ASSIGNMENT REPORT RECORDS

  const assignmentRecords = assignments.map(
    (assignment) => {
      const assignmentId =
        assignment._id.toString();

      const teachingAssignment =
        assignment.teachingAssignment;

      const classId =
        teachingAssignment?.class?._id?.toString() ||
        "";

      const activeStudents =
        classStudentMap.get(classId) ||
        new Set<string>();

      const assignmentSubmissions =
        submissionMap.get(assignmentId);

      const totalStudents =
        activeStudents.size;

      const submissionCount =
        assignmentSubmissions?.total || 0;

      const evaluatedCount =
        assignmentSubmissions?.evaluated || 0;

      const pendingEvaluationCount =
        assignmentSubmissions?.pending || 0;

      // COUNT SUBMISSIONS FROM CURRENT ACTIVE STUDENTS

      const currentStudentSubmissions = [
        ...(assignmentSubmissions?.students || []),
      ].filter((studentId) =>
        activeStudents.has(studentId),
      ).length;

      const status: "DRAFT" | "PUBLISHED" | "CLOSED" =
        assignment.status;

      // CALCULATE SUBMISSION PERCENTAGE

      const submissionPercentage =
        status !== "DRAFT" && totalStudents > 0
          ? (currentStudentSubmissions /
              totalStudents) *
            100
          : null;

      return {
        id: assignmentId,

        title: assignment.title || "",

        teacherName:
          teachingAssignment?.teacher?.user?.name ||
          "Unknown Teacher",

        subjectName:
          teachingAssignment?.subject?.name ||
          "Unknown Subject",

        departmentId:
          teachingAssignment?.class?.department?._id?.toString() ||
          "",

        departmentName:
          teachingAssignment?.class?.department?.name ||
          "Not Assigned",

        classId,

        className:
          teachingAssignment?.class?.name ||
          "Not Assigned",

        dueDate: assignment.dueDate
          ? new Date(
              assignment.dueDate,
            ).toISOString()
          : "",

        maxMarks:
          Number(assignment.maxMarks || 0),

        status,

        totalStudents,

        submissionCount,

        evaluatedCount,

        pendingEvaluationCount,

        submissionPercentage,
      };
    },
  );

  // DEPARTMENT FILTER OPTIONS

  const departmentRecords = departments.map(
    (department) => ({
      id: department._id.toString(),
      name: department.name,
    }),
  );

  // CLASS FILTER OPTIONS

  const classRecords = classes.map((classItem) => ({
    id: classItem._id.toString(),
    name: classItem.name,
    departmentId:
      classItem.department?.toString() || "",
  }));

  return (
    <AssignmentReports
      assignments={assignmentRecords}
      departments={departmentRecords}
      classes={classRecords}
    />
  );
}

export default function AssignmentReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500">
          Loading Assignment Reports...
        </div>
      }
    >
      <AssignmentReportsContent />
    </Suspense>
  );
}