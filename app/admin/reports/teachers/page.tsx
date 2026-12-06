import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Teacher from "@/models/Teacher";
import User from "@/models/User";
import Department from "@/models/Department";
import TeachingAssignment from "@/models/TeachingAssignment";

import TeacherReports from "@/components/TeacherReports";

async function TeacherReportsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH REQUIRED RECORDS

  const [teachers, departments, assignments] =
    await Promise.all([
      Teacher.find()
        .select(
          "user employeeId department designation qualification joiningDate",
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
        .sort({ employeeId: 1 })
        .lean(),

      Department.find()
        .select("name")
        .sort({ name: 1 })
        .lean(),

      TeachingAssignment.find()
        .select("teacher class subject")
        .lean(),
    ]);

  // GROUP TEACHING ASSIGNMENTS BY TEACHER

  const assignmentMap = new Map<
    string,
    {
      classes: Set<string>;
      subjects: Set<string>;
      count: number;
    }
  >();

  for (const assignment of assignments) {
    const teacherId =
      assignment.teacher?.toString();

    if (!teacherId) {
      continue;
    }

    if (!assignmentMap.has(teacherId)) {
      assignmentMap.set(teacherId, {
        classes: new Set<string>(),
        subjects: new Set<string>(),
        count: 0,
      });
    }

    const teacherAssignments =
      assignmentMap.get(teacherId)!;

    if (assignment.class) {
      teacherAssignments.classes.add(
        assignment.class.toString(),
      );
    }

    if (assignment.subject) {
      teacherAssignments.subjects.add(
        assignment.subject.toString(),
      );
    }

    teacherAssignments.count += 1;
  }

  // CONVERT MONGODB DATA INTO SERIALIZABLE OBJECTS

  const teacherRecords = teachers.map((teacher) => {
    const teacherId = teacher._id.toString();

    const teacherAssignments =
      assignmentMap.get(teacherId);

    return {
      id: teacherId,

      name: teacher.user?.name || "Unknown Teacher",

      email: teacher.user?.email || "",

      employeeId: teacher.employeeId || "",

      departmentId:
        teacher.department?._id?.toString() || "",

      departmentName:
        teacher.department?.name || "Not Assigned",

      designation: teacher.designation || "",

      qualification: teacher.qualification || "",

      joiningDate: teacher.joiningDate
        ? new Date(teacher.joiningDate)
            .toISOString()
            .slice(0, 10)
        : "",

      isActive: teacher.user?.isActive === true,

      classCount:
        teacherAssignments?.classes.size || 0,

      subjectCount:
        teacherAssignments?.subjects.size || 0,

      assignmentCount:
        teacherAssignments?.count || 0,
    };
  });

  // DEPARTMENT RECORDS

  const departmentRecords = departments.map(
    (department) => ({
      id: department._id.toString(),
      name: department.name,
    }),
  );

  return (
    <TeacherReports
      teachers={teacherRecords}
      departments={departmentRecords}
    />
  );
}

export default function TeacherReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500">
          Loading Teacher Reports...
        </div>
      }
    >
      <TeacherReportsContent />
    </Suspense>
  );
}