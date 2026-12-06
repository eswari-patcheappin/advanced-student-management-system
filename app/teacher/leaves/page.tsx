import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireTeacher } from "@/lib/teacherAuthorization";

import LeaveRequest from "@/models/LeaveRequest";
import TeachingAssignment from "@/models/TeachingAssignment";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import User from "@/models/User";

import TeacherLeaveManager from "@/components/TeacherLeaveManager";

import type {
  LeaveType,
  LeaveStatus,
} from "@/validations/leaveRequest";

async function TeacherLeavesContent() {
  await connection();

  const { teacher } = await requireTeacher();

  await connectDB();

  // FETCH TEACHER'S ASSIGNED CLASSES

  const classIds = await TeachingAssignment.distinct(
    "class",
    {
      teacher: teacher._id,
    }
  );

  // FETCH CLASS DETAILS AND LEAVE REQUESTS

  const [classes, leaves] = await Promise.all([

    Class.find({
      _id: { $in: classIds },
    })
      .select("name")
      .sort({ name: 1 }),

    LeaveRequest.find({
      class: { $in: classIds },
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
        select: "name",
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

  ]);

  // FORMAT CLASSES

  const formattedClasses = classes.map((classItem) => ({
    id: classItem._id.toString(),
    name: classItem.name,
  }));

  // FORMAT LEAVE REQUESTS

  const formattedLeaves = leaves.map((leave) => ({
    id: leave._id.toString(),

    studentName:
      leave.student?.user?.name ?? "Unknown Student",

    admissionNumber:
      leave.student?.admissionNumber ?? "—",

    rollNumber:
      leave.student?.rollNumber ?? "—",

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
  }));

  return (
    <TeacherLeaveManager
      leaves={formattedLeaves}
      classes={formattedClasses}
    />
  );
}

export default function TeacherLeavesPage() {
  return (
    <Suspense
      fallback={<p>Loading leave requests...</p>}
    >
      <TeacherLeavesContent />
    </Suspense>
  );
}