import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID.");

export const resultStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
]);

export const overallResultSchema = z.enum([
  "PASS",
  "FAIL",
]);

// GENERATE CLASS RESULTS

export const generateResultSchema = z.object({
  exam: objectIdSchema,
  class: objectIdSchema,
});

// PUBLISH CLASS RESULTS

export const publishResultSchema = z.object({
  exam: objectIdSchema,
  class: objectIdSchema,
});

// ADMIN MARKS REVIEW

export const reviewMarksSchema = z.object({
  examSchedule: objectIdSchema,
});

// RETURN SUBMITTED MARKS FOR CORRECTION

export const returnMarksSchema = z.object({
  examSchedule: objectIdSchema,
});

// TYPE EXPORTS

export type ResultStatus = z.infer<
  typeof resultStatusSchema
>;

export type OverallResult = z.infer<
  typeof overallResultSchema
>;

export type GenerateResultInput = z.infer<
  typeof generateResultSchema
>;

export type PublishResultInput = z.infer<
  typeof publishResultSchema
>;