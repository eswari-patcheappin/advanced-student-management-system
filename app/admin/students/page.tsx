import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Student from "@/models/Student";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";

import StudentManager from "@/components/StudentManager";

async function StudentContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  const [students, departments, classes] = await Promise.all([
    Student.find()
      .populate({
        path: "user",
        model: User,
        select: "name email isActive",
      })
      .populate("department", "name code")
      .populate("class", "name year section academicYear")
      .sort({ createdAt: -1 }),

    Department.find().sort({ name: 1 }),

    Class.find().sort({ name: 1 }),
  ]);

  const formattedStudents = students.map((student) => ({
    id: student._id.toString(),

    name: student.user?.name ?? "Unknown Student",

    email: student.user?.email ?? "",

    admissionNumber: student.admissionNumber,

    rollNumber: student.rollNumber,

    departmentId:
      student.department?._id.toString() ?? "",

    departmentName:
      student.department?.name ?? "Not Assigned",

    classId:
      student.class?._id.toString() ?? "",

    className:
      student.class?.name ?? "Not Assigned",

    dateOfBirth: student.dateOfBirth
      ? student.dateOfBirth.toISOString().slice(0, 10)
      : "",

    gender: student.gender,

    phone: student.phone,

    address: student.address,

    guardianName: student.guardianName,

    guardianPhone: student.guardianPhone,

    admissionDate: student.admissionDate
      ? student.admissionDate.toISOString().slice(0, 10)
      : "",

    isActive: student.user?.isActive ?? false,
  }));

  const formattedDepartments = departments.map(
    (department) => ({
      id: department._id.toString(),
      name: department.name,
      code: department.code,
    })
  );

  const formattedClasses = classes.map((item) => ({
    id: item._id.toString(),
    name: item.name,
    departmentId: item.department.toString(),
    year: item.year,
    section: item.section,
    academicYear: item.academicYear,
  }));

  return (
    <StudentManager
      students={formattedStudents}
      departments={formattedDepartments}
      classes={formattedClasses}
    />
  );
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<p>Loading students...</p>}>
      <StudentContent />
    </Suspense>
  );
}