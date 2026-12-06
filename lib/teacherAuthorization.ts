import "server-only";

import mongoose from "mongoose";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/authorization";
import { connectDB } from "@/lib/mongodb";

import Teacher from "@/models/Teacher";
import TeachingAssignment from "@/models/TeachingAssignment";

export async function requireTeacher() {
  const session = await requireRole("TEACHER");

  await connectDB();

  const teacher = await Teacher.findOne({
    user: session.user.id,
  });

  if (!teacher) {
    redirect("/unauthorized");
  }

  return {
    session,
    teacher,
  };
}

export async function requireTeachingAssignment(
  assignmentId: string
) {
  const { session, teacher } = await requireTeacher();

  if (!mongoose.isValidObjectId(assignmentId)) {
    redirect("/unauthorized");
  }

  const assignment = await TeachingAssignment.findOne({
    _id: assignmentId,
    teacher: teacher._id,
  });

  if (!assignment) {
    redirect("/unauthorized");
  }

  return {
    session,
    teacher,
    assignment,
  };
}