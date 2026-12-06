import { Suspense } from "react";
import { connection } from "next/server";

import { requireRole } from "@/lib/authorization";
import { connectDB } from "@/lib/mongodb";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Marks from "@/models/Marks";
import Result from "@/models/Result";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Subject from "@/models/Subject";
import Class from "@/models/Class";
import User from "@/models/User";

import ResultManager from "@/components/ResultManager";

async function AdminResultsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH REQUIRED DATA

  const [
    exams,
    classes,
    students,
    schedules,
    marksCounts,
    results,
  ] = await Promise.all([
    Exam.find({
      status: {
        $in: ["PUBLISHED", "COMPLETED"],
      },
    }).sort({ createdAt: -1 }),

    Class.find().sort({ name: 1 }),

    Student.find().populate({
      path: "user",
      model: User,
      select: "name role isActive",
    }),

    ExamSchedule.find().populate({
      path: "teachingAssignment",
      model: TeachingAssignment,

      populate: [
        {
          path: "subject",
          model: Subject,
          select: "name code",
        },
        {
          path: "teacher",
          model: Teacher,

          populate: {
            path: "user",
            model: User,
            select: "name",
          },
        },
      ],
    }),

    Marks.aggregate([
      {
        $group: {
          _id: {
            examSchedule: "$examSchedule",
            status: "$status",
          },

          count: {
            $sum: 1,
          },
        },
      },
    ]),

    Result.find()
      .populate({
        path: "student",
        model: Student,

        populate: {
          path: "user",
          model: User,
          select: "name",
        },
      })
      .sort({ percentage: -1 }),
  ]);

  // ACTIVE STUDENT COUNT PER CLASS

  const studentCountMap = new Map<string, number>();

  for (const student of students) {
    if (
      student.user?.isActive &&
      student.user?.role === "STUDENT"
    ) {
      const classId = student.class.toString();

      studentCountMap.set(
        classId,
        (studentCountMap.get(classId) ?? 0) + 1
      );
    }
  }

  // MARKS SUBMISSION COUNT

  const marksCountMap = new Map<string, number>();

  for (const item of marksCounts) {
    const key =
      `${item._id.examSchedule}:${item._id.status}`;

    marksCountMap.set(key, item.count);
  }

  // FORMAT EXAMINATIONS

  const formattedExams = exams.map((exam) => ({
    id: exam._id.toString(),
    name: exam.name,
    academicYear: exam.academicYear,
    semester: exam.semester,
    status: exam.status,
  }));

  // FORMAT CLASSES

  const formattedClasses = classes.map((item) => ({
    id: item._id.toString(),
    name: item.name,
    academicYear: item.academicYear,

    studentCount:
      studentCountMap.get(item._id.toString()) ?? 0,
  }));

  const visibleExamIds = new Set(
    exams.map((exam) => exam._id.toString())
  );

  // FORMAT EXAM SCHEDULES

  const formattedSchedules = schedules.flatMap(
    (schedule) => {
      const assignment = schedule.teachingAssignment;

      if (
        !assignment?.class ||
        !assignment?.subject ||
        !visibleExamIds.has(schedule.exam.toString())
      ) {
        return [];
      }

      const scheduleId = schedule._id.toString();

      return [
        {
          id: scheduleId,

          examId: schedule.exam.toString(),

          classId: assignment.class.toString(),

          subjectName: assignment.subject.name,

          subjectCode: assignment.subject.code,

          teacherName:
            assignment.teacher?.user?.name ??
            "Unknown Teacher",

          maxMarks: schedule.maxMarks,

          submittedCount:
            marksCountMap.get(
              `${scheduleId}:SUBMITTED`
            ) ?? 0,

          draftCount:
            marksCountMap.get(
              `${scheduleId}:DRAFT`
            ) ?? 0,
        },
      ];
    }
  );

  // FORMAT CONSOLIDATED RESULTS

  const formattedResults = results.map((result) => ({
    id: result._id.toString(),

    examId: result.exam.toString(),

    classId: result.class.toString(),

    studentName:
      result.student?.user?.name ??
      "Unknown Student",

    rollNumber:
      result.student?.rollNumber ?? "",

    totalMarks: result.totalMarks,

    totalMaxMarks: result.totalMaxMarks,

    percentage: result.percentage,

    passedSubjects: result.passedSubjects,

    failedSubjects: result.failedSubjects,

    absentSubjects: result.absentSubjects,

    overallResult: result.overallResult as
      | "PASS"
      | "FAIL",

    status: result.status as
      | "DRAFT"
      | "PUBLISHED",
  }));

  return (
    <ResultManager
      exams={formattedExams}
      classes={formattedClasses}
      schedules={formattedSchedules}
      results={formattedResults}
    />
  );
}

export default function AdminResultsPage() {
  return (
    <Suspense
      fallback={<p>Loading Result Management...</p>}
    >
      <AdminResultsContent />
    </Suspense>
  );
}