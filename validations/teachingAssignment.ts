import { z } from "zod";

export const teachingAssignmentSchema = z.object({
  teacher: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid teacher"),

  class: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid class"),

  subject: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid subject"),

  semester: z.coerce
    .number()
    .int()
    .min(1, "Semester must be at least 1")
    .max(8, "Semester cannot exceed 8"),

  academicYear: z
    .string()
    .trim()
    .regex(
      /^\d{4}-\d{4}$/,
      "Academic year must be in YYYY-YYYY format"
    )
    .refine((value) => {
      const [start, end] = value.split("-").map(Number);

      return end === start + 1;
    }, "Academic year must contain consecutive years"),
});