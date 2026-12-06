import { Suspense } from "react";
import { connection } from "next/server";

import { requireTeacher } from "@/lib/teacherAuthorization";

import StudyMaterial from "@/models/StudyMaterial";
import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";
import Subject from "@/models/Subject";

import StudyMaterialManager from "@/components/StudyMaterialManager";

async function TeacherMaterialsContent() {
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

  const formattedAssignments =
    teachingAssignments
      .filter(
        (item) => item.class && item.subject
      )
      .map((item) => ({
        id: item._id.toString(),

        className: item.class.name,

        subjectName: item.subject.name,

        subjectCode: item.subject.code,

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

  // Fetch only materials owned by the teacher

  const materials = await StudyMaterial.find({
    uploadedBy: teacher._id,

    teachingAssignment: {
      $in: formattedAssignments.map(
        (item) => item.id
      ),
    },
  }).sort({
    createdAt: -1,
  });

  // Convert MongoDB documents to plain objects

  const formattedMaterials = materials.map(
    (item) => {
      const teachingAssignment =
        assignmentMap.get(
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

        description: item.description ?? "",

        fileName: item.fileName,

        fileType: item.fileType,

        fileSize: item.fileSize,

        status: item.status as
          | "DRAFT"
          | "PUBLISHED",

        createdAt: item.createdAt.toISOString(),
      };
    }
  );

  return (
    <StudyMaterialManager
      materials={formattedMaterials}
      assignments={formattedAssignments}
    />
  );
}

export default function TeacherMaterialsPage() {
  return (
    <Suspense
      fallback={<p>Loading study materials...</p>}
    >
      <TeacherMaterialsContent />
    </Suspense>
  );
}