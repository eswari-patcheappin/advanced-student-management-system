import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

// Get today's date in Indian Standard Time

function getTodayDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Attendance status

export const attendanceStatusSchema = z.enum([
  "PRESENT",
  "ABSENT",
  "LATE",
]);

// Individual student attendance

export const attendanceRecordSchema = z.object({
  student: objectIdSchema,

  status: attendanceStatusSchema,

  remarks: z
    .string()
    .trim()
    .max(250, "Remarks cannot exceed 250 characters")
    .default(""),
});

// Bulk attendance validation

export const attendanceSchema = z
  .object({
    teachingAssignment: objectIdSchema,

    date: z.iso.date().refine(
      (date) => date <= getTodayDate(),
      "Attendance cannot be marked for a future date"
    ),

    records: z
      .array(attendanceRecordSchema)
      .min(1, "At least one student is required"),
  })
  .refine(
    (data) => {
      const studentIds = data.records.map(
        (record) => record.student.toLowerCase()
      );

      return (
        new Set(studentIds).size === studentIds.length
      );
    },
    {
      message: "Duplicate student attendance is not allowed",
      path: ["records"],
    }
  );

// TypeScript types

export type AttendanceStatus = z.infer<
  typeof attendanceStatusSchema
>;

export type AttendanceRecord = z.infer<
  typeof attendanceRecordSchema
>;

export type AttendanceInput = z.infer<
  typeof attendanceSchema
>;