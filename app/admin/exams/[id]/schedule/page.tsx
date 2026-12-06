import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import User from "@/models/User";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import ExamScheduleManager from "@/components/ExamScheduleManager";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function ExamScheduleContent({
  params,
}: PageProps) {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  const { id } = await params;

  if (!mongoose.isValidObjectId(id)) {
    notFound();
  }

  const exam = await Exam.findById(id);

  if (!exam) {
    notFound();
  }

  const [schedules, teachingAssignments] =
    await Promise.all([

      ExamSchedule.find({
        exam: id,
      })
        .populate({
          path: "teachingAssignment",
          model: TeachingAssignment,
          populate: [
            {
              path: "teacher",
              model: Teacher,
              populate: {
                path: "user",
                model: User,
                select: "name",
              },
            },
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
        .sort({
          examDate: 1,
          startTime: 1,
        }),

      TeachingAssignment.find({
        academicYear: exam.academicYear,
        semester: exam.semester,
      })
        .populate({
          path: "teacher",
          model: Teacher,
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
        }),

    ]);

  const formattedExam = {
    id: exam._id.toString(),
    name: exam.name,
    type: exam.type,
    academicYear: exam.academicYear,
    semester: exam.semester,

    startDate: exam.startDate
      .toISOString()
      .slice(0, 10),

    endDate: exam.endDate
      .toISOString()
      .slice(0, 10),

    status: exam.status,
  };

  const formattedSchedules = schedules.map(
    (schedule) => {
      const assignment =
        schedule.teachingAssignment;

      return {
        id: schedule._id.toString(),

        teachingAssignmentId:
          assignment?._id.toString() ?? "",

        teacherName:
          assignment?.teacher?.user?.name ??
          "Unknown Teacher",

        className:
          assignment?.class?.name ??
          "Unknown Class",

        subjectName:
          assignment?.subject?.name ??
          "Unknown Subject",

        subjectCode:
          assignment?.subject?.code ?? "",

        examDate: schedule.examDate
          .toISOString()
          .slice(0, 10),

        startTime: schedule.startTime,
        endTime: schedule.endTime,
        room: schedule.room,
        maxMarks: schedule.maxMarks,
        passingMarks: schedule.passingMarks,
        instructions: schedule.instructions ?? "",
      };
    }
  );

  const formattedAssignments = teachingAssignments
    .filter(
      (assignment) =>
        assignment.teacher?.user &&
        assignment.class &&
        assignment.subject
    )
    .map((assignment) => ({
      id: assignment._id.toString(),
      teacherName: assignment.teacher.user.name,
      className: assignment.class.name,
      subjectName: assignment.subject.name,
      subjectCode: assignment.subject.code,
    }));

  return (
    <ExamScheduleManager
      exam={formattedExam}
      schedules={formattedSchedules}
      teachingAssignments={formattedAssignments}
    />
  );
}

export default function ExamSchedulePage({
  params,
}: PageProps) {
  return (
    <Suspense
      fallback={<p>Loading exam schedules...</p>}
    >
      <ExamScheduleContent params={params} />
    </Suspense>
  );
}