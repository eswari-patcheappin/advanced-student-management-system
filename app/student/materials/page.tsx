import { Suspense } from "react";
import { connection } from "next/server";

import {
  requireStudent,
} from "@/lib/studentAuthorization";

import StudyMaterial from "@/models/StudyMaterial";
import TeachingAssignment from "@/models/TeachingAssignment";
import Subject from "@/models/Subject";
import Teacher from "@/models/Teacher";
import User from "@/models/User";

import StudentStudyMaterials from "@/components/StudentStudyMaterials";

async function StudentMaterialsContent() {
  await connection();

  const { student } = await requireStudent();

  // GET TEACHING ASSIGNMENTS FOR STUDENT'S CLASS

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

  // FORMAT TEACHING ASSIGNMENTS

  const formattedAssignments =
    teachingAssignments
      .filter((item) => item.subject)
      .map((item) => ({
        id: item._id.toString(),

        subjectName: item.subject.name,

        subjectCode: item.subject.code,

        teacherName:
          item.teacher?.user?.name ??
          "Teacher unavailable",

        semester: item.semester,

        academicYear: item.academicYear,
      }));

  const assignmentMap = new Map<
    string,
    (typeof formattedAssignments)[number]
  >(
    formattedAssignments.map((item) => [
      item.id,
      item,
    ])
  );

  // FETCH ONLY PUBLISHED MATERIALS

  const materials = await StudyMaterial.find({
    teachingAssignment: {
      $in: formattedAssignments.map(
        (item) => item.id
      ),
    },

    status: "PUBLISHED",
  }).sort({
    createdAt: -1,
  });

  // CONVERT MONGODB DOCUMENTS TO PLAIN OBJECTS

  const formattedMaterials = materials.map(
    (item) => {
      const assignment = assignmentMap.get(
        item.teachingAssignment.toString()
      );

      return {
        id: item._id.toString(),

        title: item.title,

        description: item.description ?? "",

        subjectName:
          assignment?.subjectName ??
          "Unavailable Subject",

        subjectCode:
          assignment?.subjectCode ?? "N/A",

        teacherName:
          assignment?.teacherName ??
          "Teacher unavailable",

        semester: assignment?.semester ?? 0,

        academicYear:
          assignment?.academicYear ?? "",

        fileName: item.fileName,

        fileType: item.fileType,

        fileSize: item.fileSize,

        createdAt: item.createdAt.toISOString(),
      };
    }
  );

  return (
    <StudentStudyMaterials
      materials={formattedMaterials}
    />
  );
}

export default function StudentMaterialsPage() {
  return (
    <Suspense
      fallback={<p>Loading study materials...</p>}
    >
      <StudentMaterialsContent />
    </Suspense>
  );
}