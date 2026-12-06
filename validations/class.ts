import { z } from "zod";

export const classSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Class name is required")
        .max(100),

    department: z.string()
        .regex(
            /^[a-fA-F0-9]{24}$/,
            "Select a valid department"
        ),

    year: z.coerce.number()
        .int()
        .min(1)
        .max(4),

    section: z.string()
        .trim()
        .min(1, "Section is required")
        .max(5)
        .regex(/^[a-zA-Z0-9]+$/, "Invalid section")
        .transform(value => value.toUpperCase()),

    academicYear: z.string()
        .regex(
            /^\d{4}-\d{4}$/,
            "Use format YYYY-YYYY"
        )
        .refine(value => {
            const [start, end] = value.split("-").map(Number);
            return end === start + 1;
        }, "Invalid academic year")
});