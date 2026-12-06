import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

// FILE CONFIGURATION

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

// ASSIGNMENT STATUS

export const assignmentStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "CLOSED",
]);

// ASSIGNMENT CREATION AND UPDATE VALIDATION

export const assignmentSchema = z.object({
  teachingAssignment: objectIdSchema,

  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(150, "Title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(5000, "Description cannot exceed 5000 characters"),

  dueDate: z.iso.datetime({
    offset: true,
  }),

  maxMarks: z.coerce
    .number()
    .int("Maximum marks must be a whole number")
    .min(1, "Maximum marks must be at least 1")
    .max(100, "Maximum marks cannot exceed 100"),

  status: assignmentStatusSchema,
});

// ATTACHMENT VALIDATION

const attachmentSchema = z.preprocess(
  (value) => {
    if (value === null || value === undefined) {
      return undefined;
    }

    if (
      value instanceof File &&
      value.size === 0 &&
      value.name === ""
    ) {
      return undefined;
    }

    return value;
  },

  z
    .instanceof(File, {
      message: "Please select a valid file",
    })
    .refine(
      (file) => file.size > 0,
      "Selected file is empty"
    )
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      "File size cannot exceed 4 MB"
    )
    .refine(
      (file) => ALLOWED_FILE_TYPES.includes(file.type),
      "Only PDF, JPG, PNG and WEBP files are allowed"
    )
    .optional()
);

// STUDENT SUBMISSION VALIDATION

export const submissionSchema = z
  .object({
    assignment: objectIdSchema,

    answer: z
      .string()
      .trim()
      .max(
        10000,
        "Answer cannot exceed 10000 characters"
      )
      .default(""),

    attachment: attachmentSchema,
  })
  .superRefine((data, ctx) => {
    if (!data.answer && !data.attachment) {
      ctx.addIssue({
        code: "custom",
        path: ["answer"],
        message:
          "Please enter your answer or upload an attachment",
      });
    }
  });

// TEACHER EVALUATION VALIDATION

export const evaluationSchema = z.object({
  submission: objectIdSchema,

  marks: z.coerce
    .number()
    .int("Marks must be a whole number")
    .min(0, "Marks cannot be negative")
    .max(100, "Marks cannot exceed 100"),

  feedback: z
    .string()
    .trim()
    .max(2000, "Feedback cannot exceed 2000 characters")
    .default(""),
});

// ASSIGNMENT STATUS UPDATE VALIDATION

export const assignmentStatusUpdateSchema = z.object({
  assignment: objectIdSchema,
  status: assignmentStatusSchema,
});

// TYPESCRIPT TYPES

export type AssignmentInput = z.infer<
  typeof assignmentSchema
>;

export type SubmissionInput = z.infer<
  typeof submissionSchema
>;

export type EvaluationInput = z.infer<
  typeof evaluationSchema
>;

export type AssignmentStatus = z.infer<
  typeof assignmentStatusSchema
>;