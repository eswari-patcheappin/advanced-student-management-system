import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import LeaveRequest from "@/models/LeaveRequest";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";

import LeaveReports from "@/components/LeaveReports";

async function LeaveReportsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH LEAVE RECORDS AND FILTER OPTIONS

  const [leaves, departments, classes] =
    await Promise.all([

      LeaveRequest.find()
        .select(
          "student class leaveType startDate endDate status reviewedBy createdAt",
        )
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

  // PREPARE LEAVE REPORT RECORDS

  const leaveRecords = leaves.map((leave) => {
    const startDate = new Date(leave.startDate)
      .toISOString()
      .slice(0, 10);

    const endDate = new Date(leave.endDate)
      .toISOString()
      .slice(0, 10);

    // CALCULATE INCLUSIVE LEAVE DURATION

    const totalDays = Math.max(
      0,
      Math.floor(
        (Date.parse(endDate) - Date.parse(startDate)) /
          86400000,
      ) + 1,
    );

    const status:
      | "PENDING"
      | "APPROVED"
      | "REJECTED"
      | "CANCELLED" = leave.status;

    return {
      id: leave._id.toString(),

      studentName:
        leave.student?.user?.name ||
        "Unknown Student",

      admissionNumber:
        leave.student?.admissionNumber || "",

      rollNumber:
        leave.student?.rollNumber || "",

      departmentId:
        leave.class?.department?._id?.toString() ||
        "",

      departmentName:
        leave.class?.department?.name ||
        "Not Assigned",

      classId:
        leave.class?._id?.toString() || "",

      className:
        leave.class?.name || "Not Assigned",

      leaveType: leave.leaveType,

      startDate,

      endDate,

      totalDays,

      status,

      appliedAt: leave.createdAt
        ? new Date(leave.createdAt).toISOString()
        : "",

      reviewedBy:
        leave.reviewedBy?.user?.name || "",
    };
  });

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
    <LeaveReports
      leaves={leaveRecords}
      departments={departmentRecords}
      classes={classRecords}
    />
  );
}

export default function LeaveReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500">
          Loading Leave Reports...
        </div>
      }
    >
      <LeaveReportsContent />
    </Suspense>
  );
}