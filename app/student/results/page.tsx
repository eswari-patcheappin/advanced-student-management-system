import { Suspense } from "react";
import { connection } from "next/server";

import { requireStudent } from "@/lib/studentAuthorization";
import { connectDB } from "@/lib/mongodb";

import Result from "@/models/Result";
import Exam from "@/models/Exam";
import Class from "@/models/Class";
import Department from "@/models/Department";

import StudentResults from "@/components/StudentResults";

async function StudentResultsContent() {
  await connection();

  const { session, student } =
    await requireStudent();

  await connectDB();

  // FETCH ONLY THE LOGGED-IN STUDENT'S
  // PUBLISHED RESULTS

  const results = await Result.find({
    student: student._id,
    status: "PUBLISHED",
  })
    .populate({
      path: "exam",
      model: Exam,
      select: "name type",
    })
    .populate({
      path: "class",
      model: Class,
      select: "name",
    })
    .sort({
      publishedAt: -1,
    });

  const department = await Department.findById(
    student.department
  ).select("name");

  // CONVERT MONGODB DOCUMENTS TO PLAIN DATA

  const formattedResults = results.map(
    (result) => ({
      id: result._id.toString(),

      examName:
        result.exam?.name ?? "Examination",

      examType:
        result.exam?.type ?? "EXAM",

      className:
        result.class?.name ?? "Unknown Class",

      academicYear: result.academicYear,

      semester: result.semester,

      subjects: result.subjects.map(
        (subject: {
          subjectName: string;
          subjectCode: string;
          maxMarks: number;
          passingMarks: number;
          marksObtained: number | null;
          attendanceStatus: "PRESENT" | "ABSENT";
          resultStatus: "PASS" | "FAIL" | "ABSENT";
        }) => ({
          subjectName: subject.subjectName,

          subjectCode: subject.subjectCode,

          maxMarks: subject.maxMarks,

          passingMarks: subject.passingMarks,

          marksObtained:
            subject.marksObtained ?? null,

          attendanceStatus:
            subject.attendanceStatus,

          resultStatus: subject.resultStatus,
        })
      ),

      totalSubjects: result.totalSubjects,

      totalMarks: result.totalMarks,

      totalMaxMarks: result.totalMaxMarks,

      percentage: result.percentage,

      passedSubjects: result.passedSubjects,

      failedSubjects: result.failedSubjects,

      absentSubjects: result.absentSubjects,

      overallResult: result.overallResult as
        | "PASS"
        | "FAIL",

      publishedAt:
        result.publishedAt?.toISOString() ?? null,
    })
  );

  const studentDetails = {
    name: session.user.name ?? "Student",

    admissionNumber: student.admissionNumber,

    rollNumber: student.rollNumber,

    departmentName:
      department?.name ?? "Unknown Department",
  };

  return (
    <StudentResults
      student={studentDetails}
      results={formattedResults}
    />
  );
}

export default function StudentResultsPage() {
  return (
    <Suspense
      fallback={<p>Loading Examination Results...</p>}
    >
      <StudentResultsContent />
    </Suspense>
  );
}