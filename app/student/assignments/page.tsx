import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Subject from "@/models/Subject";
import User from "@/models/User";

import StudentAssignments from "@/components/StudentAssignments";

// GET CURRENT SERVER TIME

function getCurrentTime(): number {
  return Date.now();
}

async function StudentAssignmentsContent() {
  await connection();

  const { student } = await requireStudent();

  await connectDB();

  // FETCH TEACHING ASSIGNMENTS

  const teachingAssignments =
    await TeachingAssignment.find({
      class: student.class,
    })
      .populate({
        path: "subject",
        model: Subject,
        select: "name code",
      })
      .populate({
        path: "teacher",
        model: Teacher,
        select: "user",
        populate: {
          path: "user",
          model: User,
          select: "name",
        },
      });

  const teachingAssignmentIds =
    teachingAssignments.map((item) => item._id);

  // FETCH PUBLISHED AND CLOSED ASSIGNMENTS

  const assignments = await Assignment.find({
    teachingAssignment: {
      $in: teachingAssignmentIds,
    },

    status: {
      $in: ["PUBLISHED", "CLOSED"],
    },
  }).sort({
    dueDate: 1,
  });

  const assignmentIds = assignments.map(
    (item) => item._id
  );

  // FETCH LOGGED-IN STUDENT'S SUBMISSIONS

  const submissions = await Submission.find({
    student: student._id,

    assignment: {
      $in: assignmentIds,
    },
  });

  // SUBMISSION DATA TYPE

  type SubmissionData = {
    id: string;
    answer: string;
    submittedAt: string;
    status: "SUBMITTED" | "EVALUATED";
    marks: number | null;
    feedback: string;

    hasAttachment: boolean;
    attachmentFileName: string;
    attachmentFileType: string;
    attachmentFileSize: number;
  };

  // CREATE SUBMISSION MAP

  const submissionMap = new Map<
    string,
    SubmissionData
  >(
    submissions.map((item) => [
      item.assignment.toString(),
      {
        id: item._id.toString(),

        answer: item.answer ?? "",

        submittedAt:
          item.submittedAt.toISOString(),

        status: item.status,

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
      },
    ])
  );

  // CREATE TEACHING ASSIGNMENT MAP

  const teachingAssignmentMap = new Map<
    string,
    {
      subjectName: string;
      subjectCode: string;
      teacherName: string;
    }
  >(
    teachingAssignments.map((item) => [
      item._id.toString(),
      {
        subjectName:
          item.subject?.name ??
          "Unavailable Subject",

        subjectCode:
          item.subject?.code ?? "N/A",

        teacherName:
          item.teacher?.user?.name ??
          "Unavailable Teacher",
      },
    ])
  );

  // GET CURRENT SERVER TIME

  const currentTime = getCurrentTime();

  // CONVERT MONGODB DOCUMENTS INTO PLAIN OBJECTS

  const formattedAssignments = assignments.map(
    (item) => {
      const teachingAssignment =
        teachingAssignmentMap.get(
          item.teachingAssignment.toString()
        );

      return {
        id: item._id.toString(),

        title: item.title,

        description: item.description,

        subjectName:
          teachingAssignment?.subjectName ??
          "Unavailable Subject",

        subjectCode:
          teachingAssignment?.subjectCode ??
          "N/A",

        teacherName:
          teachingAssignment?.teacherName ??
          "Unavailable Teacher",

        dueDate: item.dueDate.toISOString(),

        maxMarks: item.maxMarks,

        status: item.status as
          | "PUBLISHED"
          | "CLOSED",

        isExpired:
          item.dueDate.getTime() <= currentTime,

        submission:
          submissionMap.get(
            item._id.toString()
          ) ?? null,
      };
    }
  );

  return (
    <StudentAssignments
      assignments={formattedAssignments}
    />
  );
}

export default function StudentAssignmentsPage() {
  return (
    <Suspense
      fallback={
        <p>Loading your assignments...</p>
      }
    >
      <StudentAssignmentsContent />
    </Suspense>
  );
}