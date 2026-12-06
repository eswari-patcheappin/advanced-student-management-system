import { Suspense } from "react";
import { connection } from "next/server";

import { requireTeacher } from "@/lib/teacherAuthorization";
import { connectDB } from "@/lib/mongodb";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import MarksManager from "@/components/MarksManager";

async function TeacherMarksContent() {
  await connection();

  const { teacher } = await requireTeacher();

  await connectDB();

  // FETCH TEACHER'S ASSIGNMENTS

  const assignments =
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

  const validAssignments = assignments.filter(
    (assignment) =>
      assignment.class && assignment.subject
  );

  const assignmentIds = validAssignments.map(
    (assignment) => assignment._id
  );

  type AssignmentDetails = {
    className: string;
    subjectName: string;
    subjectCode: string;
  };

  const assignmentMap = new Map<
    string,
    AssignmentDetails
  >(
    validAssignments.map((assignment) => [
      assignment._id.toString(),
      {
        className: assignment.class.name,
        subjectName: assignment.subject.name,
        subjectCode: assignment.subject.code,
      },
    ])
  );

  // FETCH PUBLISHED AND COMPLETED EXAMS

  const exams = await Exam.find({
    status: {
      $in: ["PUBLISHED", "COMPLETED"],
    },
  }).select("name academicYear semester");

  const examIds = exams.map((exam) => exam._id);

  type ExamDetails = {
    name: string;
    academicYear: string;
    semester: number;
  };

  const examMap = new Map<string, ExamDetails>(
    exams.map((exam) => [
      exam._id.toString(),
      {
        name: exam.name,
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
    examDate: -1,
    startTime: 1,
  });

  // FORMAT DATA FOR CLIENT COMPONENT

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

          examName: exam.name,

          className: assignment.className,

          subjectName: assignment.subjectName,

          subjectCode: assignment.subjectCode,

          academicYear: exam.academicYear,

          semester: exam.semester,

          examDate: schedule.examDate
            .toISOString()
            .slice(0, 10),

          maxMarks: schedule.maxMarks,

          passingMarks: schedule.passingMarks,
        },
      ];
    }
  );

  return (
    <MarksManager
      schedules={formattedSchedules}
    />
  );
}

export default function TeacherMarksPage() {
  return (
    <Suspense
      fallback={<p>Loading Marks Management...</p>}
    >
      <TeacherMarksContent />
    </Suspense>
  );
}