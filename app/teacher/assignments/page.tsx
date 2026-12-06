import { Suspense } from "react";
import { connection } from "next/server";

import { requireTeacher } from "@/lib/teacherAuthorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import AssignmentManager from "@/components/AssignmentManager";

async function TeacherAssignmentsContent() {
  await connection();

  const { teacher } = await requireTeacher();

  // Fetch teacher's assigned classes and subjects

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
      })
      .sort({
        academicYear: -1,
        semester: 1,
      });

  const formattedTeachingAssignments =
    teachingAssignments
      .filter((item) => item.class && item.subject)
      .map((item) => ({
        id: item._id.toString(),
        className: item.class.name,
        subjectName: item.subject.name,
        subjectCode: item.subject.code,
        semester: item.semester,
        academicYear: item.academicYear,
      }));

  const teachingAssignmentIds =
    teachingAssignments.map((item) => item._id);

  // Fetch assignments belonging to this teacher

  const assignments = await Assignment.find({
    teachingAssignment: {
      $in: teachingAssignmentIds,
    },
  }).sort({
    createdAt: -1,
  });

  const assignmentIds = assignments.map(
    (item) => item._id
  );

  // Count submissions for each assignment

  const submissionCounts = await Submission.aggregate([
    {
      $match: {
        assignment: {
          $in: assignmentIds,
        },
      },
    },
    {
      $group: {
        _id: "$assignment",
        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const submissionCountMap = new Map<string, number>(
    submissionCounts.map((item) => [
      item._id.toString(),
      item.count,
    ])
  );

  const teachingAssignmentMap = new Map<
    string,
    {
      id: string;
      className: string;
      subjectName: string;
      subjectCode: string;
      semester: number;
      academicYear: string;
    }
  >(
    formattedTeachingAssignments.map((item) => [
      item.id,
      item,
    ])
  );

  const formattedAssignments = assignments.map(
    (item) => {
      const teachingAssignment =
        teachingAssignmentMap.get(
          item.teachingAssignment.toString()
        );

      return {
        id: item._id.toString(),

        teachingAssignmentId:
          item.teachingAssignment.toString(),

        className:
          teachingAssignment?.className ??
          "Unavailable Class",

        subjectName:
          teachingAssignment?.subjectName ??
          "Unavailable Subject",

        subjectCode:
          teachingAssignment?.subjectCode ?? "N/A",

        title: item.title,
        description: item.description,

        dueDate: item.dueDate.toISOString(),

        maxMarks: item.maxMarks,
        status: item.status,

        submissionCount:
          submissionCountMap.get(
            item._id.toString()
          ) ?? 0,
      };
    }
  );

  return (
    <AssignmentManager
      assignments={formattedAssignments}
      teachingAssignments={
        formattedTeachingAssignments
      }
    />
  );
}

export default function TeacherAssignmentsPage() {
  return (
    <Suspense
      fallback={<p>Loading assignments...</p>}
    >
      <TeacherAssignmentsContent />
    </Suspense>
  );
}