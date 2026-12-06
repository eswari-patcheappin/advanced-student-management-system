import { z } from "zod";

export const departmentSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Department name is required")
        .max(100, "Department name is too long"),

    code: z.string()
        .trim()
        .min(2, "Department code is required")
        .max(10, "Code cannot exceed 10 characters")
        .regex(/^[a-zA-Z0-9]+$/, "Use only letters and numbers")
        .transform((value) => value.toUpperCase()),

    description: z.string()
        .trim()
        .max(500, "Description is too long")
});