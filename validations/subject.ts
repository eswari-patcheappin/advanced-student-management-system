import { z } from "zod";

export const subjectSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Subject name is required")
        .max(100),

    code: z.string()
        .trim()
        .min(2, "Subject code is required")
        .max(15)
        .regex(
            /^[a-zA-Z0-9-]+$/,
            "Invalid subject code"
        )
        .transform(value => value.toUpperCase()),

    department: z.string()
        .regex(
            /^[a-fA-F0-9]{24}$/,
            "Select a valid department"
        ),

    semester: z.coerce.number()
        .int()
        .min(1, "Select a semester")
        .max(8),

    credits: z.coerce.number()
        .int()
        .min(1, "Credits must be at least 1")
        .max(10),

    type: z.enum(["THEORY", "PRACTICAL"])
});