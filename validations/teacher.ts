import { z } from "zod";

export const teacherSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Teacher name is required")
    .max(100),

  email: z.string()
    .trim()
    .email("Enter a valid email")
    .toLowerCase(),

  employeeId: z.string()
    .trim()
    .min(2, "Employee ID is required")
    .max(20)
    .regex(/^[a-zA-Z0-9-]+$/, "Invalid employee ID")
    .transform(value => value.toUpperCase()),

  department: z.string()
    .regex(
      /^[a-fA-F0-9]{24}$/,
      "Select a valid department"
    ),

  phone: z.string()
    .trim()
    .regex(/^[0-9]{10}$/, "Enter a valid 10-digit phone number"),

  designation: z.string()
    .trim()
    .min(2, "Designation is required")
    .max(100),

  qualification: z.string()
    .trim()
    .min(2, "Qualification is required")
    .max(100),

  joiningDate: z.iso.date(),
});

export const createTeacherSchema = teacherSchema.extend({
  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      value => new TextEncoder().encode(value).length <= 72,
      "Password must not exceed 72 bytes"
    ),
});