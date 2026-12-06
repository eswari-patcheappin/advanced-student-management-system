import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import Teacher from "@/models/Teacher";
import Department from "@/models/Department";
import "@/models/User";
import TeacherManager from "@/components/TeacherManager";

async function TeacherContent() {
  await connection();
  await requireRole("ADMIN");
  await connectDB();

  const [teachers, departments] = await Promise.all([
    Teacher.find()
      .populate("user", "name email isActive")
      .populate("department", "name code")
      .sort({ createdAt: -1 }),

    Department.find().sort({ name: 1 }),
  ]);

  const formattedTeachers = teachers.map(teacher => ({
    id: teacher._id.toString(),
    name: teacher.user?.name || "Unknown",
    email: teacher.user?.email || "",
    employeeId: teacher.employeeId,
    departmentId: teacher.department?._id.toString() || "",
    departmentName: teacher.department?.name || "Unknown",
    phone: teacher.phone,
    designation: teacher.designation,
    qualification: teacher.qualification,
    joiningDate: teacher.joiningDate
      .toISOString()
      .split("T")[0],
    isActive: teacher.user?.isActive ?? false,
  }));

  const formattedDepartments = departments.map(department => ({
    id: department._id.toString(),
    name: department.name,
    code: department.code,
  }));

  return (
    <TeacherManager
      teachers={formattedTeachers}
      departments={formattedDepartments}
    />
  );
}

export default function TeachersPage() {
  return (
    <Suspense fallback={<p>Loading teachers...</p>}>
      <TeacherContent />
    </Suspense>
  );
}