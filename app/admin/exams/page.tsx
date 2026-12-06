import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";

import ExamManager from "@/components/ExamManager";

async function AdminExamsContent() {
  await connection();

  await requireRole("ADMIN");

  await connectDB();

  // FETCH EXAMS AND SCHEDULE COUNTS

  const [exams, scheduleCounts] =
    await Promise.all([

      Exam.find().sort({
        createdAt: -1,
      }),

      ExamSchedule.aggregate([
        {
          $group: {
            _id: "$exam",
            count: { $sum: 1 },
          },
        },
      ]),

    ]);

  // CREATE SCHEDULE COUNT MAP

  const scheduleCountMap = new Map<string, number>(
    scheduleCounts.map((item) => [
      item._id.toString(),
      item.count,
    ])
  );

  // CONVERT MONGODB DOCUMENTS TO PLAIN OBJECTS

  const formattedExams = exams.map((exam) => ({
    id: exam._id.toString(),

    name: exam.name,

    description: exam.description ?? "",

    type: exam.type as
      | "INTERNAL"
      | "MIDTERM"
      | "MODEL"
      | "SEMESTER",

    academicYear: exam.academicYear,

    semester: exam.semester,

    startDate: exam.startDate
      .toISOString()
      .slice(0, 10),

    endDate: exam.endDate
      .toISOString()
      .slice(0, 10),

    status: exam.status as
      | "DRAFT"
      | "PUBLISHED"
      | "COMPLETED"
      | "CANCELLED",

    scheduleCount:
      scheduleCountMap.get(
        exam._id.toString()
      ) ?? 0,
  }));

  return (
    <ExamManager exams={formattedExams} />
  );
}

export default function AdminExamsPage() {
  return (
    <Suspense
      fallback={<p>Loading examinations...</p>}
    >
      <AdminExamsContent />
    </Suspense>
  );
}