import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";

import { requireStudent } from "@/lib/studentAuthorization";

import LeaveRequest from "@/models/LeaveRequest";

import StudentLeaveManager from "@/components/StudentLeaveManager";

import type {
  LeaveType,
  LeaveStatus,
} from "@/validations/leaveRequest";

async function StudentLeavesContent() {
  await connection();

  const { student } = await requireStudent();

  await connectDB();

  // FETCH CURRENT STUDENT'S LEAVE REQUESTS

  const leaves = await LeaveRequest.find({
    student: student._id,
  })
    .sort({
      createdAt: -1,
    })
    .lean();

  // CONVERT MONGODB DATA TO PLAIN OBJECTS

  const formattedLeaves = leaves.map((leave) => ({
    id: leave._id.toString(),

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
  }));

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <StudentLeaveManager
      leaves={formattedLeaves}
      today={today}
    />
  );
}

export default function StudentLeavesPage() {
  return (
    <Suspense fallback={<p>Loading leave applications...</p>}>
      <StudentLeavesContent />
    </Suspense>
  );
}