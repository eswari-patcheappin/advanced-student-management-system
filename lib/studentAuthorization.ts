import "server-only";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/authorization";
import { connectDB } from "@/lib/mongodb";

import Student from "@/models/Student";

export async function requireStudent() {
  const session = await requireRole("STUDENT");

  await connectDB();

  const student = await Student.findOne({
    user: session.user.id,
  });

  if (!student) {
    redirect("/unauthorized");
  }

  return {
    session,
    student,
  };
}