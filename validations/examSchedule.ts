import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

const timeSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Invalid time format"
  );

export const examScheduleSchema = z
  .object({
    exam: objectIdSchema,

    teachingAssignment: objectIdSchema,

    examDate: z.iso.date(),

    startTime: timeSchema,

    endTime: timeSchema,

    room: z
      .string()
      .trim()
      .min(1, "Exam room is required")
      .max(30)
      .transform((value) => value.toUpperCase()),

    maxMarks: z.coerce
      .number()
      .int()
      .min(1, "Maximum marks must be at least 1")
      .max(100, "Maximum marks cannot exceed 100"),

    passingMarks: z.coerce
      .number()
      .int()
      .min(1, "Passing marks must be at least 1")
      .max(100),

    instructions: z
      .string()
      .trim()
      .max(2000)
      .default(""),
  })
  .refine(
    (data) => data.endTime > data.startTime,
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  )
  .refine(
    (data) => data.passingMarks <= data.maxMarks,
    {
      message: "Passing marks cannot exceed maximum marks",
      path: ["passingMarks"],
    }
  );

export type ExamScheduleInput = z.infer<
  typeof examScheduleSchema
>;