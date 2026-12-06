import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID.");

export const attendanceStatusSchema = z.enum([
  "PRESENT",
  "ABSENT",
]);

export const marksStatusSchema = z.enum([
  "DRAFT",
  "SUBMITTED",
]);

export const subjectResultStatusSchema = z.enum([
  "PASS",
  "FAIL",
  "ABSENT",
]);

// INDIVIDUAL STUDENT MARKS

export const studentMarksSchema = z
  .object({
    student: objectIdSchema,

    marksObtained: z
      .number()
      .int("Marks must be a whole number.")
      .min(0, "Marks cannot be negative.")
      .max(100, "Marks cannot exceed 100.")
      .nullable(),

    attendanceStatus: attendanceStatusSchema,

    remarks: z
      .string()
      .trim()
      .max(500, "Remarks cannot exceed 500 characters.")
      .default(""),
  })
  .superRefine((data, ctx) => {
    if (
      data.attendanceStatus === "PRESENT" &&
      data.marksObtained === null
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["marksObtained"],
        message: "Enter marks for present students.",
      });
    }

    if (
      data.attendanceStatus === "ABSENT" &&
      data.marksObtained !== null
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["marksObtained"],
        message: "Absent students cannot have marks.",
      });
    }
  });

// BULK MARKS ENTRY

export const marksEntrySchema = z
  .object({
    examSchedule: objectIdSchema,

    records: z
      .array(studentMarksSchema)
      .min(1, "At least one student is required."),
  })
  .superRefine((data, ctx) => {
    const studentIds = data.records.map(
      (record) => record.student.toLowerCase()
    );

    if (
      new Set(studentIds).size !== studentIds.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["records"],
        message: "Duplicate student records are not allowed.",
      });
    }
  });

// SUBMIT MARKS FOR ADMIN REVIEW

export const submitMarksSchema = z.object({
  examSchedule: objectIdSchema,
});

// TYPE EXPORTS

export type AttendanceStatus = z.infer<
  typeof attendanceStatusSchema
>;

export type MarksStatus = z.infer<
  typeof marksStatusSchema
>;

export type SubjectResultStatus = z.infer<
  typeof subjectResultStatusSchema
>;

export type StudentMarksInput = z.infer<
  typeof studentMarksSchema
>;

export type MarksEntryInput = z.infer<
  typeof marksEntrySchema
>;