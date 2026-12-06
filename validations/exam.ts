import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

export const examTypeSchema = z.enum([
  "INTERNAL",
  "MIDTERM",
  "MODEL",
  "SEMESTER",
]);

export const examStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "COMPLETED",
  "CANCELLED",
]);

const academicYearSchema = z
  .string()
  .regex(
    /^\d{4}-\d{4}$/,
    "Academic year must be in YYYY-YYYY format"
  )
  .refine((value) => {
    const [start, end] = value.split("-").map(Number);

    return end === start + 1;
  }, "Invalid academic year");

export const examSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Exam name must contain at least 3 characters")
      .max(150, "Exam name cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .max(2000)
      .default(""),

    type: examTypeSchema,

    academicYear: academicYearSchema,

    semester: z.coerce
      .number()
      .int()
      .min(1)
      .max(8),

    startDate: z.iso.date(),

    endDate: z.iso.date(),
  })
  .refine(
    (data) => data.endDate >= data.startDate,
    {
      message: "End date cannot be before start date",
      path: ["endDate"],
    }
  );

export const examStatusUpdateSchema = z.object({
  examId: objectIdSchema,

  status: examStatusSchema,
});

export type ExamInput = z.infer<typeof examSchema>;

export type ExamType = z.infer<typeof examTypeSchema>;

export type ExamStatus = z.infer<typeof examStatusSchema>;