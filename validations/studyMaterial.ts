import { z } from "zod";

export const MAX_FILE_SIZE = 4 * 1024 * 1024;

export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const studyMaterialStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
]);

export const studyMaterialSchema = z.object({
  teachingAssignment: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid teaching assignment"),

  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(150, "Title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .default(""),

  status: studyMaterialStatusSchema,
});

export const studyMaterialFileSchema = z
  .instanceof(File, {
    message: "Please select a valid file",
  })
  .refine(
    (file) => file.size > 0,
    "Please select a file"
  )
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    "File size cannot exceed 4 MB"
  )
  .refine(
    (file) =>
      ALLOWED_FILE_TYPES.some(
        (type) => type === file.type
      ),
    "Only PDF, JPEG, PNG and WebP files are allowed"
  );

export const createStudyMaterialSchema =
  studyMaterialSchema.extend({
    file: studyMaterialFileSchema,
  });

export const updateStudyMaterialSchema =
  studyMaterialSchema;

export type StudyMaterialInput = z.infer<
  typeof studyMaterialSchema
>;

export type CreateStudyMaterialInput = z.infer<
  typeof createStudyMaterialSchema
>;

export type StudyMaterialStatus = z.infer<
  typeof studyMaterialStatusSchema
>;