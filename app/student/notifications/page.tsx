import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import Announcement from "@/models/Announcement";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import User from "@/models/User";

import StudentAnnouncements from "@/components/StudentAnnouncements";

async function NotificationContent() {

    await connection();

    // 1. Verify student authorization
    const { student } = await requireStudent();

    // 2. Connect to MongoDB
    await connectDB();

    // 3. Check whether student has an assigned class
    if (!student.class) {
        return (
            <StudentAnnouncements announcements={[]} />
        );
    }

    // 4. Fetch published announcements for student's class
    const announcements = await Announcement.find({
        class: student.class,
        status: "PUBLISHED",
        publishedAt: { $ne: null }
    })
        .populate({
            path: "teacher",
            model: Teacher,
            select: "user",
            populate: {
                path: "user",
                model: User,
                select: "name"
            }
        })
        .populate({
            path: "class",
            model: Class,
            select: "name"
        })
        .sort({
            publishedAt: -1,
            _id: -1
        })
        .lean();

    // 5. Convert MongoDB documents into plain objects
    const formattedAnnouncements = announcements.map(
        (item) => ({

            id: item._id.toString(),

            title: item.title,

            description: item.description,

            teacherName:
                item.teacher?.user?.name ??
                "Unknown Teacher",

            className:
                item.class?.name ??
                "Unknown Class",

            publishedAt:
                new Date(item.publishedAt).toISOString()

        })
    );

    // 6. Render Student Notifications UI
    return (
        <StudentAnnouncements
            announcements={formattedAnnouncements}
        />
    );
}

export default function StudentNotificationsPage() {

    return (
        <Suspense
            fallback={
                <div className="flex min-h-[400px] items-center justify-center">

                    <p className="text-sm text-slate-500">
                        Loading notifications...
                    </p>

                </div>
            }
        >
            <NotificationContent />
        </Suspense>
    );
}