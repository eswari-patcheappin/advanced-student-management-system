import { Suspense } from "react";
import { connection } from "next/server";

import { requireTeacher } from "@/lib/teacherAuthorization";
import { connectDB } from "@/lib/mongodb";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import ExamTimetable from "@/components/ExamTimetable";

async function TeacherExamsContent() {
  await connection();

  // VERIFY TEACHER AUTHORIZATION

  const { session, teacher } = await requireTeacher();

  await connectDB();

  // FETCH ONLY THIS TEACHER'S ASSIGNMENTS

  const teachingAssignments =
    await TeachingAssignment.find({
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
      });

  const validAssignments = teachingAssignments.filter(
    (assignment) =>
      assignment.class && assignment.subject
  );

  const assignmentIds = validAssignments.map(
    (assignment) => assignment._id
  );

  // CREATE ASSIGNMENT MAP

  type AssignmentDetails = {
    className: string;
    subjectName: string;
    subjectCode: string;
  };

  const assignmentMap =
    new Map<string, AssignmentDetails>(
      validAssignments.map((assignment) => [
        assignment._id.toString(),
        {
          className: assignment.class.name,
          subjectName: assignment.subject.name,
          subjectCode: assignment.subject.code,
        },
      ])
    );

  // FETCH VISIBLE EXAMINATIONS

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

  // FETCH AUTHORIZED EXAM SCHEDULES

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

          teacherName: session.user.name ?? "Teacher",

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
      role="TEACHER"
    />
  );
}

export default function TeacherExamsPage() {
  return (
    <Suspense
      fallback={<p>Loading examination schedules...</p>}
    >
      <TeacherExamsContent />
    </Suspense>
  );
}