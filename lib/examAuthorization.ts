import "server-only";

import mongoose from "mongoose";
import { notFound } from "next/navigation";

import { requireTeacher } from "@/lib/teacherAuthorization";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";

export async function requireTeacherExamSchedule(
  scheduleId: string
) {
  const { session, teacher } = await requireTeacher();

  if (!mongoose.isValidObjectId(scheduleId)) {
    notFound();
  }

  const schedule = await ExamSchedule.findById(
    scheduleId
  );

  if (!schedule) {
    notFound();
  }

  const assignment = await TeachingAssignment.findOne({
    _id: schedule.teachingAssignment,
    teacher: teacher._id,
  });

  if (!assignment) {
    notFound();
  }

  const exam = await Exam.findOne({
    _id: schedule.exam,
    status: {
      $in: ["PUBLISHED", "COMPLETED"],
    },
  });

  if (!exam) {
    notFound();
  }

  return {
    session,
    teacher,
    schedule,
    assignment,
    exam,
  };
}