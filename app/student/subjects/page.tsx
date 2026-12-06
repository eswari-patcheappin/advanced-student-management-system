import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Subject from "@/models/Subject";
import Teacher from "@/models/Teacher";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";

import StudentSubjects from "@/components/StudentSubjects";

// STUDENT SUBJECTS CONTENT

async function SubjectsContent() {
  await connection();

  // VERIFY STUDENT AUTHORIZATION

  const { student } = await requireStudent();

  // CONNECT DATABASE

  await connectDB();

  // CHECK STUDENT CLASS

  if (!student.class) {
    return <StudentSubjects subjects={[]} />;
  }

  // FETCH STUDENT CLASS

  const studentClass = await Class.findById(
    student.class
  )
    .select("academicYear")
    .lean();

  if (!studentClass) {
    return <StudentSubjects subjects={[]} />;
  }

  // FETCH TEACHING ASSIGNMENTS

  const assignments = await TeachingAssignment.find({
    class: student.class,
    academicYear: studentClass.academicYear,
  })
    .populate({
      path: "subject",
      model: Subject,
      select: "name code department credits type",
      populate: {
        path: "department",
        model: Department,
        select: "name",
      },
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
    })
    .sort({
      semester: 1,
      createdAt: 1,
    })
    .lean();

  // CONVERT DATABASE DOCUMENTS INTO PLAIN OBJECTS

  const formattedSubjects = assignments
    .filter((item) => item.subject)
    .map((item) => ({
      id: item._id.toString(),

      subjectId:
        item.subject._id.toString(),

      subjectName:
        item.subject.name ?? "",

      subjectCode:
        item.subject.code ?? "",

      departmentName:
        item.subject.department?.name ??
        "Not available",

      teacherId:
        item.teacher?._id?.toString() ?? "",

      teacherName:
        item.teacher?.user?.name ??
        "Not assigned",

      semester:
        item.semester,

      credits:
        item.subject.credits,

      type:
        item.subject.type as "THEORY" | "PRACTICAL",

      academicYear:
        item.academicYear,
    }));

  // RENDER STUDENT SUBJECTS COMPONENT

  return (
    <StudentSubjects
      subjects={formattedSubjects}
    />
  );
}

// STUDENT SUBJECTS PAGE

export default function StudentSubjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">

          <p className="text-sm text-slate-500">
            Loading your subjects...
          </p>

        </div>
      }
    >
      <SubjectsContent />
    </Suspense>
  );
}