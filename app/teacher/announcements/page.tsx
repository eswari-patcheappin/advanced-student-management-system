import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireTeacher } from "@/lib/teacherAuthorization";

import Announcement from "@/models/Announcement";
import TeachingAssignment from "@/models/TeachingAssignment";
import Class from "@/models/Class";

import TeacherAnnouncementManager from "@/components/TeacherAnnouncementManager";

async function AnnouncementContent() {

    await connection();

    // 1. Verify teacher authorization
    const { teacher } = await requireTeacher();

    // 2. Connect to MongoDB
    await connectDB();

    // 3. Fetch assigned class IDs
    const classIds = await TeachingAssignment.distinct(
        "class",
        {
            teacher: teacher._id
        }
    );

    // 4. Fetch classes and announcements
    const [classes, announcements] = await Promise.all([

        Class.find({
            _id: { $in: classIds }
        })
            .select("name")
            .sort({ name: 1 })
            .lean(),

        Announcement.find({
            teacher: teacher._id
        })
            .populate({
                path: "class",
                model: Class,
                select: "name"
            })
            .sort({ createdAt: -1 })
            .lean()

    ]);

    // 5. Convert classes into plain objects
    const formattedClasses = classes.map((item) => ({
        id: item._id.toString(),
        name: item.name
    }));

    // 6. Convert announcements into plain objects
    const formattedAnnouncements = announcements.map(
        (item) => ({

            id: item._id.toString(),

            classId:
                item.class?._id?.toString() ?? "",

            className:
                item.class?.name ?? "Unknown Class",

            title: item.title,

            description: item.description,

            status: item.status as
                "DRAFT" | "PUBLISHED",

            publishedAt: item.publishedAt
                ? new Date(item.publishedAt).toISOString()
                : null,

            createdAt: new Date(
                item.createdAt
            ).toISOString()

        })
    );

    // 7. Render client component
    return (
        <TeacherAnnouncementManager
            announcements={formattedAnnouncements}
            classes={formattedClasses}
        />
    );
}

export default function TeacherAnnouncementsPage() {

    return (
        <Suspense
            fallback={
                <div className="flex min-h-[400px] items-center justify-center">

                    <p className="text-sm text-slate-500">
                        Loading announcements...
                    </p>

                </div>
            }
        >
            <AnnouncementContent />
        </Suspense>
    );
}