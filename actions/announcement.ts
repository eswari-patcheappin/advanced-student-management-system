"use server";

import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireTeacher } from "@/lib/teacherAuthorization";

import Announcement from "@/models/Announcement";
import TeachingAssignment from "@/models/TeachingAssignment";

import {
    announcementSchema,
    updateAnnouncementSchema,
    deleteAnnouncementSchema,
    publishAnnouncementSchema
} from "@/validations/announcement";

type ActionState = {
    success: boolean;
    message: string;
};

// Refresh related pages
function refreshPages() {
    revalidatePath("/teacher/announcements");
    revalidatePath("/student/notifications");
    revalidatePath("/teacher");
    revalidatePath("/student");
}

// ==========================================
// CREATE ANNOUNCEMENT
// ==========================================

export async function createAnnouncement(
    previousState: ActionState,
    formData: FormData
): Promise<ActionState> {

    const { teacher } = await requireTeacher();

    const result = announcementSchema.safeParse({
        classId: formData.get("classId"),
        title: formData.get("title"),
        description: formData.get("description"),
        status: formData.get("status") ?? "DRAFT"
    });

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    const data = result.data;

    try {

        await connectDB();

        // Verify teacher has access to selected class
        const assignedClass = await TeachingAssignment.exists({
            teacher: teacher._id,
            class: data.classId
        });

        if (!assignedClass) {
            return {
                success: false,
                message: "You are not assigned to this class."
            };
        }

        await Announcement.create({
            teacher: teacher._id,
            class: data.classId,
            title: data.title,
            description: data.description,
            status: data.status,
            publishedAt:
                data.status === "PUBLISHED"
                    ? new Date()
                    : null
        });

    } catch (error) {

        console.error("Create announcement error:", error);

        return {
            success: false,
            message: "Unable to create announcement."
        };
    }

    refreshPages();

    return {
        success: true,
        message: data.status === "PUBLISHED"
            ? "Announcement published successfully."
            : "Announcement saved as draft."
    };
}

// ==========================================
// UPDATE ANNOUNCEMENT
// ==========================================

export async function updateAnnouncement(
    previousState: ActionState,
    formData: FormData
): Promise<ActionState> {

    const { teacher } = await requireTeacher();

    const result = updateAnnouncementSchema.safeParse({
        announcementId: formData.get("announcementId"),
        classId: formData.get("classId"),
        title: formData.get("title"),
        description: formData.get("description"),
        status: formData.get("status")
    });

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    const data = result.data;

    try {

        await connectDB();

        // Verify announcement ownership
        const announcement = await Announcement.findOne({
            _id: data.announcementId,
            teacher: teacher._id
        });

        if (!announcement) {
            return {
                success: false,
                message: "Announcement not found."
            };
        }

        // Verify access to the existing class
        const existingClassAccess =
            await TeachingAssignment.exists({
                teacher: teacher._id,
                class: announcement.class
            });

        // Verify access to the selected class
        const selectedClassAccess =
            await TeachingAssignment.exists({
                teacher: teacher._id,
                class: data.classId
            });

        if (!existingClassAccess || !selectedClassAccess) {
            return {
                success: false,
                message: "You do not have access to this class."
            };
        }

        // Published announcements cannot return to draft
        if (
            announcement.status === "PUBLISHED" &&
            data.status === "DRAFT"
        ) {
            return {
                success: false,
                message:
                    "A published announcement cannot be changed to draft."
            };
        }

        // Published announcements cannot change class
        if (
            announcement.status === "PUBLISHED" &&
            announcement.class.toString() !== data.classId
        ) {
            return {
                success: false,
                message:
                    "The class of a published announcement cannot be changed."
            };
        }

        const publishedAt =
            data.status === "PUBLISHED"
                ? announcement.publishedAt ?? new Date()
                : null;

        const updatedAnnouncement =
            await Announcement.findOneAndUpdate(
                {
                    _id: data.announcementId,
                    teacher: teacher._id,
                    status: announcement.status,
                    class: announcement.class
                },
                {
                    $set: {
                        class: data.classId,
                        title: data.title,
                        description: data.description,
                        status: data.status,
                        publishedAt
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!updatedAnnouncement) {
            return {
                success: false,
                message:
                    "Announcement has changed. Please refresh and try again."
            };
        }

    } catch (error) {

        console.error("Update announcement error:", error);

        return {
            success: false,
            message: "Unable to update announcement."
        };
    }

    refreshPages();

    return {
        success: true,
        message: "Announcement updated successfully."
    };
}

// ==========================================
// DELETE ANNOUNCEMENT
// ==========================================

export async function deleteAnnouncement(
    announcementId: string
): Promise<ActionState> {

    const { teacher } = await requireTeacher();

    const result = deleteAnnouncementSchema.safeParse({
        announcementId
    });

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    try {

        await connectDB();

        const announcement = await Announcement.findOne({
            _id: result.data.announcementId,
            teacher: teacher._id
        });

        if (!announcement) {
            return {
                success: false,
                message: "Announcement not found."
            };
        }

        const assignedClass = await TeachingAssignment.exists({
            teacher: teacher._id,
            class: announcement.class
        });

        if (!assignedClass) {
            return {
                success: false,
                message: "You do not have access to this class."
            };
        }

        const deletedAnnouncement =
            await Announcement.findOneAndDelete({
                _id: result.data.announcementId,
                teacher: teacher._id,
                class: announcement.class
            });

        if (!deletedAnnouncement) {
            return {
                success: false,
                message: "Announcement not found or already deleted."
            };
        }

    } catch (error) {

        console.error("Delete announcement error:", error);

        return {
            success: false,
            message: "Unable to delete announcement."
        };
    }

    refreshPages();

    return {
        success: true,
        message: "Announcement deleted successfully."
    };
}

// ==========================================
// PUBLISH ANNOUNCEMENT
// ==========================================

export async function publishAnnouncement(
    announcementId: string
): Promise<ActionState> {

    const { teacher } = await requireTeacher();

    const result = publishAnnouncementSchema.safeParse({
        announcementId
    });

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    try {

        await connectDB();

        const announcement = await Announcement.findOne({
            _id: result.data.announcementId,
            teacher: teacher._id
        });

        if (!announcement) {
            return {
                success: false,
                message: "Announcement not found."
            };
        }

        const assignedClass = await TeachingAssignment.exists({
            teacher: teacher._id,
            class: announcement.class
        });

        if (!assignedClass) {
            return {
                success: false,
                message: "You do not have access to this class."
            };
        }

        if (announcement.status === "PUBLISHED") {
            return {
                success: false,
                message: "Announcement is already published."
            };
        }

        const publishedAnnouncement =
            await Announcement.findOneAndUpdate(
                {
                    _id: result.data.announcementId,
                    teacher: teacher._id,
                    class: announcement.class,
                    status: "DRAFT"
                },
                {
                    $set: {
                        status: "PUBLISHED",
                        publishedAt: new Date()
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!publishedAnnouncement) {
            return {
                success: false,
                message:
                    "Announcement has changed. Please refresh and try again."
            };
        }

    } catch (error) {

        console.error("Publish announcement error:", error);

        return {
            success: false,
            message: "Unable to publish announcement."
        };
    }

    refreshPages();

    return {
        success: true,
        message: "Announcement published successfully."
    };
}