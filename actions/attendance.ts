"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireTeachingAssignment } from "@/lib/teacherAuthorization";

import Attendance from "@/models/Attendance";
import Student from "@/models/Student";
import User from "@/models/User";

import {
  attendanceSchema,
  type AttendanceStatus,
} from "@/validations/attendance";

type ActionState = {
  success: boolean;
  message: string;
};

type StudentAttendance = {
  studentId: string;
  name: string;
  rollNumber: string;
  admissionNumber: string;
  status: AttendanceStatus | "";
  remarks: string;
};

class AttendanceError extends Error {}

// Normalize date to UTC midnight

function normalizeDate(date: string) {
  return new Date(`${date}T00:00:00.000Z`);
}

// Get today's date in IST

function getTodayDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Validate selected date

function isValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = normalizeDate(date);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date &&
    date <= getTodayDate()
  );
}

// Refresh attendance pages

function refreshPages() {
  revalidatePath("/teacher/attendance");
  revalidatePath("/student/attendance");

  revalidatePath("/admin/reports");
  revalidatePath("/admin/reports/attendance");

  revalidatePath("/teacher");
  revalidatePath("/student");
}

// Handle errors

function handleError(error: unknown): ActionState {
  if (error instanceof AttendanceError) {
    return {
      success: false,
      message: error.message,
    };
  }

  console.error("Attendance error:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// FETCH STUDENTS AND EXISTING ATTENDANCE

export async function getAttendance(
  assignmentId: string,
  date: string
): Promise<{
  success: boolean;
  message: string;
  students: StudentAttendance[];
}> {
  const { assignment } =
    await requireTeachingAssignment(assignmentId);

  if (!isValidDate(date)) {
    return {
      success: false,
      message: "Select a valid attendance date.",
      students: [],
    };
  }

  try {
    await connectDB();

    const attendanceDate = normalizeDate(date);

    const [students, existingAttendance] =
      await Promise.all([
        Student.find({
          class: assignment.class,
        })
          .populate({
            path: "user",
            model: User,
            select: "name isActive",
          })
          .sort({ rollNumber: 1 }),

        Attendance.find({
          teachingAssignment: assignment._id,
          date: attendanceDate,
        }),
      ]);

    const attendanceMap = new Map(
      existingAttendance.map((record) => [
        record.student.toString(),
        record,
      ])
    );

    const formattedStudents: StudentAttendance[] =
      students
        .filter(
          (student) =>
            student.user &&
            student.user.isActive
        )
        .map((student) => {
          const existingRecord = attendanceMap.get(
            student._id.toString()
          );

          return {
            studentId: student._id.toString(),
            name: student.user.name,
            rollNumber: student.rollNumber,
            admissionNumber: student.admissionNumber,

            status: existingRecord?.status ?? "",
            remarks: existingRecord?.remarks ?? "",
          };
        });

    return {
      success: true,
      message: "Attendance loaded successfully.",
      students: formattedStudents,
    };
  } catch (error) {
    console.error("Fetch attendance error:", error);

    return {
      success: false,
      message: "Unable to load attendance.",
      students: [],
    };
  }
}

// CREATE OR UPDATE ATTENDANCE

export async function saveAttendance(
  input: unknown
): Promise<ActionState> {
  const result = attendanceSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const data = result.data;

  // Verify teacher and teaching assignment ownership

  const { teacher, assignment } =
    await requireTeachingAssignment(
      data.teachingAssignment
    );

  try {
    await connectDB();
    await Attendance.init();

    const attendanceDate = normalizeDate(data.date);

    // Save all records in a transaction

    await mongoose.connection.transaction(
      async (session) => {
        // Fetch students belonging to the assigned class

        const students = await Student.find({
          class: assignment.class,
        })
          .select("_id user")
          .session(session);

        const userIds = students.map(
          (student) => student.user
        );

        // Fetch only active student accounts

        const activeUsers = await User.find({
          _id: { $in: userIds },
          role: "STUDENT",
          isActive: true,
        })
          .select("_id")
          .session(session);

        const activeUserIds = new Set(
          activeUsers.map((user) =>
            user._id.toString()
          )
        );

        const validStudentIds = new Set(
          students
            .filter((student) =>
              activeUserIds.has(
                student.user.toString()
              )
            )
            .map((student) =>
              student._id.toString()
            )
        );

        if (validStudentIds.size === 0) {
          throw new AttendanceError(
            "No active students found in this class."
          );
        }

        // Prevent attendance for unauthorized students

        for (const record of data.records) {
          if (
            !validStudentIds.has(
              record.student.toLowerCase()
            )
          ) {
            throw new AttendanceError(
              "One or more students do not belong to this class or are inactive."
            );
          }
        }

        // Require attendance for all active students

        if (
          data.records.length !== validStudentIds.size
        ) {
          throw new AttendanceError(
            "Please mark attendance for all active students."
          );
        }

        // Create or update records in bulk

        const operations = data.records.map(
          (record) => ({
            updateOne: {
              filter: {
                teachingAssignment: assignment._id,
                student: new mongoose.Types.ObjectId(
                  record.student
                ),
                date: attendanceDate,
              },

              update: {
                $set: {
                  status: record.status,
                  remarks: record.remarks,
                  markedBy: teacher._id,
                },
              },

              upsert: true,
            },
          })
        );

        await Attendance.bulkWrite(operations, {
          session,
          ordered: true,
        });
      }
    );

    refreshPages();

    return {
      success: true,
      message: "Attendance saved successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}