import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import mongoose from "mongoose";

import { ArrowLeft } from "lucide-react";

import { connectDB } from "@/lib/mongodb";
import { requireTeacher } from "@/lib/teacherAuthorization";

import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import TeachingAssignment from "@/models/TeachingAssignment";
import Student from "@/models/Student";
import User from "@/models/User";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import SubmissionManager from "@/components/SubmissionManager";

// TYPES

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function SubmissionsContent({
  params,
}: Props) {
  await connection();

  const { teacher } = await requireTeacher();

  await connectDB();

  const { id } = await params;

  // VALIDATE ASSIGNMENT ID

  if (!mongoose.isValidObjectId(id)) {
    notFound();
  }

  // FIND ASSIGNMENT

  const assignment = await Assignment.findById(id);

  if (!assignment) {
    notFound();
  }

  // VERIFY TEACHER OWNERSHIP

  const teachingAssignment =
    await TeachingAssignment.findOne({
      _id: assignment.teachingAssignment,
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
        select: "name",
      });

  if (!teachingAssignment) {
    notFound();
  }

  // FETCH STUDENT SUBMISSIONS

  const submissions = await Submission.find({
    assignment: assignment._id,
  })
    .populate({
      path: "student",
      model: Student,
      select: "user rollNumber admissionNumber",
      populate: {
        path: "user",
        model: User,
        select: "name",
      },
    })
    .sort({
      submittedAt: -1,
    });

  // FORMAT ASSIGNMENT DETAILS

  const formattedAssignment = {
    id: assignment._id.toString(),

    title: assignment.title,

    description: assignment.description,

    className:
      teachingAssignment.class?.name ??
      "Unavailable Class",

    subjectName:
      teachingAssignment.subject?.name ??
      "Unavailable Subject",

    maxMarks: assignment.maxMarks,
  };

  // FORMAT STUDENT SUBMISSIONS

  const formattedSubmissions = submissions.map(
    (item) => ({
      id: item._id.toString(),

      studentName:
        item.student?.user?.name ??
        "Unavailable Student",

      rollNumber:
        item.student?.rollNumber ?? "N/A",

      admissionNumber:
        item.student?.admissionNumber ?? "N/A",

      answer: item.answer ?? "",

      submittedAt:
        item.submittedAt.toISOString(),

      status: item.status as
        | "SUBMITTED"
        | "EVALUATED",

      marks: item.marks ?? null,

      feedback: item.feedback ?? "",

      // ATTACHMENT INFORMATION

      hasAttachment: Boolean(
        item.attachmentPublicId
      ),

      attachmentFileName:
        item.attachmentFileName ?? "",

      attachmentFileType:
        item.attachmentFileType ?? "",

      attachmentFileSize:
        item.attachmentFileSize ?? 0,
    })
  );

  return (
    <div className="space-y-5">

      {/* BACK TO ASSIGNMENTS */}

      <Link
        href="/teacher/assignments"
        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Assignments
      </Link>

      {/* SUBMISSION MANAGER */}

      <SubmissionManager
        assignment={formattedAssignment}
        submissions={formattedSubmissions}
      />

    </div>
  );
}

export default function SubmissionsPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={<p>Loading submissions...</p>}
    >
      <SubmissionsContent params={params} />
    </Suspense>
  );
}