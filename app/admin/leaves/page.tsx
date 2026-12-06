import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import LeaveRequest from "@/models/LeaveRequest";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import Department from "@/models/Department";
import User from "@/models/User";

import AdminLeaveManager from "@/components/AdminLeaveManager";

import type {
  LeaveType,
  LeaveStatus,
} from "@/validations/leaveRequest";

async function AdminLeavesContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH LEAVES, DEPARTMENTS AND CLASSES

  const [leaves, departments, classes] =
    await Promise.all([

      LeaveRequest.find()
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
        .populate({
          path: "reviewedBy",
          model: Teacher,
          select: "user",
          populate: {
            path: "user",
            model: User,
            select: "name",
          },
        })
        .sort({
          createdAt: -1,
        }),

      Department.find()
        .select("name")
        .sort({
          name: 1,
        }),

      Class.find()
        .select("name department")
        .sort({
          name: 1,
        }),

    ]);

  // FORMAT DEPARTMENTS

  const formattedDepartments = departments.map(
    (department) => ({
      id: department._id.toString(),
      name: department.name,
    })
  );

  // FORMAT CLASSES

  const formattedClasses = classes.map(
    (classItem) => ({
      id: classItem._id.toString(),

      name: classItem.name,

      departmentId:
        classItem.department.toString(),
    })
  );

  // FORMAT LEAVE REQUESTS

  const formattedLeaves = leaves.map((leave) => ({
    id: leave._id.toString(),

    studentName:
      leave.student?.user?.name ?? "Unknown Student",

    admissionNumber:
      leave.student?.admissionNumber ?? "—",

    rollNumber:
      leave.student?.rollNumber ?? "—",

    departmentId:
      leave.class?.department?._id?.toString() ?? "",

    departmentName:
      leave.class?.department?.name ??
      "Unknown Department",

    classId:
      leave.class?._id?.toString() ?? "",

    className:
      leave.class?.name ?? "Unknown Class",

    leaveType: leave.leaveType as LeaveType,

    startDate: leave.startDate
      .toISOString()
      .slice(0, 10),

    endDate: leave.endDate
      .toISOString()
      .slice(0, 10),

    reason: leave.reason,

    status: leave.status as LeaveStatus,

    remarks: leave.remarks ?? "",

    appliedAt: leave.createdAt.toISOString(),

    reviewedBy:
      leave.reviewedBy?.user?.name ?? "",

    reviewedAt:
      leave.reviewedAt?.toISOString() ?? "",
  }));

  return (
    <AdminLeaveManager
      leaves={formattedLeaves}
      departments={formattedDepartments}
      classes={formattedClasses}
    />
  );
}

export default function AdminLeavesPage() {
  return (
    <Suspense
      fallback={<p>Loading leave requests...</p>}
    >
      <AdminLeavesContent />
    </Suspense>
  );
}