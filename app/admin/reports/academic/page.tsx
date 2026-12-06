import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Result from "@/models/Result";
import Exam from "@/models/Exam";
import Student from "@/models/Student";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";

import AcademicReports from "@/components/AcademicReports";

async function AcademicReportsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH PUBLISHED RESULTS AND FILTER OPTIONS

  const [results, exams, departments, classes] =
    await Promise.all([
      Result.find({
        status: "PUBLISHED",
      })
        .populate({
          path: "exam",
          model: Exam,
          select: "name",
        })
        .populate({
          path: "student",
          model: Student,
          select: "user admissionNumber rollNumber",
          populate: {
            path: "user",
            model: User,
            select: "name",
          },
        })
        .populate({
          path: "class",
          model: Class,
          select: "name department",
          populate: {
            path: "department",
            model: Department,
            select: "name",
          },
        })
        .sort({ publishedAt: -1 })
        .lean(),

      Exam.find()
        .select("name academicYear semester")
        .sort({ createdAt: -1 })
        .lean(),

      Department.find()
        .select("name")
        .sort({ name: 1 })
        .lean(),

      Class.find()
        .select("name department")
        .sort({ name: 1 })
        .lean(),
    ]);

  // CONVERT RESULTS INTO SERIALIZABLE OBJECTS

  const academicRecords = results.map((result) => {
    // CALCULATE MARK TOTALS FROM SUBJECT SNAPSHOTS

    const subjects = Array.isArray(result.subjects)
      ? result.subjects
      : [];

    const totalMarks = subjects.reduce(
      (
        total: number,
        subject: { maxMarks: number },
      ) => total + Number(subject.maxMarks || 0),
      0,
    );

    const obtainedMarks = subjects.reduce(
      (
        total: number,
        subject: {
          marksObtained: number | null;
        },
      ) => total + Number(subject.marksObtained ?? 0),
      0,
    );

    return {
      id: result._id.toString(),

      studentName:
        result.student?.user?.name || "Unknown Student",

      admissionNumber:
        result.student?.admissionNumber || "",

      rollNumber:
        result.student?.rollNumber || "",

      examId:
        result.exam?._id?.toString() || "",

      examName:
        result.exam?.name || "Unknown Examination",

      departmentId:
        result.class?.department?._id?.toString() || "",

      departmentName:
        result.class?.department?.name || "Not Assigned",

      classId:
        result.class?._id?.toString() || "",

      className:
        result.class?.name || "Not Assigned",

      academicYear:
        result.academicYear || "",

      semester:
        Number(result.semester || 0),

      totalMarks,

      obtainedMarks,

      percentage:
        Number(result.percentage || 0),

      overallResult:
        result.overallResult === "PASS"
          ? ("PASS" as const)
          : ("FAIL" as const),
    };
  });

  // EXAMINATION FILTER OPTIONS

  const publishedExamIds = new Set(
    academicRecords.map((result) => result.examId),
  );

  const examRecords = exams
    .filter((exam) =>
      publishedExamIds.has(exam._id.toString()),
    )
    .map((exam) => ({
      id: exam._id.toString(),
      name: `${exam.name} (${exam.academicYear} - Sem ${exam.semester})`,
    }));

  // DEPARTMENT FILTER OPTIONS

  const departmentRecords = departments.map(
    (department) => ({
      id: department._id.toString(),
      name: department.name,
    }),
  );

  // CLASS FILTER OPTIONS

  const classRecords = classes.map((classItem) => ({
    id: classItem._id.toString(),
    name: classItem.name,
    departmentId:
      classItem.department?.toString() || "",
  }));

  return (
    <AcademicReports
      results={academicRecords}
      exams={examRecords}
      departments={departmentRecords}
      classes={classRecords}
    />
  );
}

export default function AcademicReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500">
          Loading Academic Reports...
        </div>
      }
    >
      <AcademicReportsContent />
    </Suspense>
  );
}