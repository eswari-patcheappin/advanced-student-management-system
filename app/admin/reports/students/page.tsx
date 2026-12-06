import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Student from "@/models/Student";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";

import StudentReports from "@/components/StudentReports";

async function StudentReportsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH STUDENTS, DEPARTMENTS AND CLASSES

  const [students, departments, classes] =
    await Promise.all([
      Student.find()
        .select(
          "user admissionNumber rollNumber department class gender admissionDate",
        )
        .populate({
          path: "user",
          model: User,
          select: "name email isActive",
        })
        .populate({
          path: "department",
          model: Department,
          select: "name",
        })
        .populate({
          path: "class",
          model: Class,
          select: "name",
        })
        .sort({ admissionNumber: 1 })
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

  // CONVERT MONGODB DATA INTO SERIALIZABLE OBJECTS

  const studentRecords = students.map((student) => ({
    id: student._id.toString(),

    name: student.user?.name || "Unknown Student",

    email: student.user?.email || "",

    admissionNumber: student.admissionNumber || "",

    rollNumber: student.rollNumber || "",

    departmentId:
      student.department?._id?.toString() || "",

    departmentName:
      student.department?.name || "Not Assigned",

    classId:
      student.class?._id?.toString() || "",

    className:
      student.class?.name || "Not Assigned",

    gender: student.gender || "Not Specified",

    admissionDate: student.admissionDate
      ? new Date(student.admissionDate)
          .toISOString()
          .slice(0, 10)
      : "",

    isActive: student.user?.isActive === true,
  }));

  // DEPARTMENT RECORDS

  const departmentRecords = departments.map(
    (department) => ({
      id: department._id.toString(),
      name: department.name,
    }),
  );

  // CLASS RECORDS

  const classRecords = classes.map((classItem) => ({
    id: classItem._id.toString(),
    name: classItem.name,
    departmentId:
      classItem.department?.toString() || "",
  }));

  return (
    <StudentReports
      students={studentRecords}
      departments={departmentRecords}
      classes={classRecords}
    />
  );
}

export default function StudentReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500">
          Loading Student Reports...
        </div>
      }
    >
      <StudentReportsContent />
    </Suspense>
  );
}