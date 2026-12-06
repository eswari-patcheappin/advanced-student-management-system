import { Suspense } from "react";
import { connection } from "next/server";

import { requireStudent } from "@/lib/studentAuthorization";
import { connectDB } from "@/lib/mongodb";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import User from "@/models/User";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import ExamTimetable from "@/components/ExamTimetable";

async function StudentExamsContent() {
  await connection();

  // VERIFY STUDENT AUTHORIZATION

  const { student } = await requireStudent();

  await connectDB();

  // FETCH TEACHING ASSIGNMENTS FOR STUDENT'S CLASS

  const teachingAssignments =
    await TeachingAssignment.find({
      class: student.class,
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
      .populate({
        path: "teacher",
        model: Teacher,
        populate: {
          path: "user",
          model: User,
          select: "name",
        },
      });

  // FILTER VALID ASSIGNMENTS

  const validAssignments = teachingAssignments.filter(
    (assignment) =>
      assignment.class &&
      assignment.subject
  );

  const assignmentIds = validAssignments.map(
    (assignment) => assignment._id
  );

  // CREATE ASSIGNMENT MAP

  type AssignmentDetails = {
    className: string;
    subjectName: string;
    subjectCode: string;
    teacherName: string;
  };

  const assignmentMap =
    new Map<string, AssignmentDetails>(
      validAssignments.map((assignment) => [
        assignment._id.toString(),
        {
          className: assignment.class.name,

          subjectName: assignment.subject.name,

          subjectCode: assignment.subject.code,

          teacherName:
            assignment.teacher?.user?.name ??
            "Unknown Teacher",
        },
      ])
    );

  // FETCH PUBLISHED AND COMPLETED EXAMS

  const visibleExams = await Exam.find({
    status: {
      $in: ["PUBLISHED", "COMPLETED"],
    },
  }).select(
    "name type status academicYear semester"
  );

  const examIds = visibleExams.map(
    (exam) => exam._id
  );

  // CREATE EXAM MAP

  type ExamDetails = {
    name: string;
    type: string;
    status: "PUBLISHED" | "COMPLETED";
    academicYear: string;
    semester: number;
  };

  const examMap = new Map<string, ExamDetails>(
    visibleExams.map((exam) => [
      exam._id.toString(),
      {
        name: exam.name,

        type: exam.type,

        status: exam.status as
          | "PUBLISHED"
          | "COMPLETED",

        academicYear: exam.academicYear,

        semester: exam.semester,
      },
    ])
  );

  // FETCH STUDENT'S CLASS EXAM SCHEDULES

  const schedules = await ExamSchedule.find({
    teachingAssignment: {
      $in: assignmentIds,
    },

    exam: {
      $in: examIds,
    },
  }).sort({
    examDate: 1,
    startTime: 1,
  });

  // CONVERT MONGODB DOCUMENTS TO PLAIN OBJECTS

  const formattedSchedules = schedules.flatMap(
    (schedule) => {
      const assignment = assignmentMap.get(
        schedule.teachingAssignment.toString()
      );

      const exam = examMap.get(
        schedule.exam.toString()
      );

      if (!assignment || !exam) {
        return [];
      }

      return [
        {
          id: schedule._id.toString(),

          examId: schedule.exam.toString(),

          examName: exam.name,

          examType: exam.type,

          examStatus: exam.status,

          academicYear: exam.academicYear,

          semester: exam.semester,

          className: assignment.className,

          subjectName: assignment.subjectName,

          subjectCode: assignment.subjectCode,

          teacherName: assignment.teacherName,

          examDate: schedule.examDate
            .toISOString()
            .slice(0, 10),

          startTime: schedule.startTime,

          endTime: schedule.endTime,

          room: schedule.room,

          maxMarks: schedule.maxMarks,

          passingMarks: schedule.passingMarks,

          instructions: schedule.instructions ?? "",
        },
      ];
    }
  );

  return (
    <ExamTimetable
      schedules={formattedSchedules}
      role="STUDENT"
    />
  );
}

export default function StudentExamsPage() {
  return (
    <Suspense
      fallback={<p>Loading examination timetable...</p>}
    >
      <StudentExamsContent />
    </Suspense>
  );
}