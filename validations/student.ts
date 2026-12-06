import { z } from "zod";

export const studentSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),

  email: z.string().trim().email("Invalid email address").toLowerCase(),

  admissionNumber: z
    .string()
    .trim()
    .min(2, "Admission number is required")
    .max(20)
    .regex(/^[a-zA-Z0-9-]+$/, "Invalid admission number")
    .toUpperCase(),

  rollNumber: z
    .string()
    .trim()
    .min(1, "Roll number is required")
    .max(20)
    .regex(/^[a-zA-Z0-9-]+$/, "Invalid roll number")
    .toUpperCase(),

  department: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid department"),

  class: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Select a valid class"),

  dateOfBirth: z.iso.date().refine(
    (date) => new Date(date) < new Date(),
    "Date of birth must be in the past"
  ),

  gender: z.enum(["MALE", "FEMALE", "OTHER"]),

  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must contain 10 digits"),

  address: z
    .string()
    .trim()
    .min(5, "Enter a valid address")
    .max(500),

  guardianName: z
    .string()
    .trim()
    .min(2, "Guardian name is required")
    .max(100),

  guardianPhone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Guardian phone must contain 10 digits"),

  admissionDate: z.iso.date(),
}).refine(
  (data) => data.admissionDate > data.dateOfBirth,
  {
    message: "Admission date must be after date of birth",
    path: ["admissionDate"],
  }
);

export const createStudentSchema = studentSchema.safeExtend({
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      "Password is too long"
    ),
});