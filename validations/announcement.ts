import { z } from "zod";

// MongoDB ObjectId validation
const objectIdSchema = z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid ID."
);

// Announcement status
export const announcementStatusSchema = z.enum([
    "DRAFT",
    "PUBLISHED"
]);

// Create announcement
export const announcementSchema = z.object({

    classId: objectIdSchema,

    title: z.string()
        .trim()
        .min(3, "Title must contain at least 3 characters.")
        .max(150, "Title must not exceed 150 characters."),

    description: z.string()
        .trim()
        .min(5, "Description must contain at least 5 characters.")
        .max(3000, "Description must not exceed 3000 characters."),

    status: announcementStatusSchema.default("DRAFT")
});

// Update announcement
export const updateAnnouncementSchema =
    announcementSchema.extend({

        announcementId: objectIdSchema

    });

// Delete announcement
export const deleteAnnouncementSchema = z.object({

    announcementId: objectIdSchema

});

// Publish announcement
export const publishAnnouncementSchema = z.object({

    announcementId: objectIdSchema

});

// TypeScript types
export type AnnouncementInput =
    z.infer<typeof announcementSchema>;

export type UpdateAnnouncementInput =
    z.infer<typeof updateAnnouncementSchema>;