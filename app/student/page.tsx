import StatCard from "@/components/StatCard";
import { requireRole } from "@/lib/authorization";
import { Suspense } from "react";
import { connection } from "next/server";

import {
    BookOpen,
    CalendarCheck,
    NotebookPen,
    ClipboardList
} from "lucide-react";

async function StudentContent() {
    await connection();

    const session = await requireRole("STUDENT");

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-3xl font-bold">
                    Student Dashboard
                </h1>

                <p className="text-gray-500 mt-1">
                    Welcome, {session.user.name}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                <StatCard
                    title="Total Subjects"
                    value="—"
                    icon={BookOpen}
                    color="bg-blue-100 text-blue-600"
                />

                <StatCard
                    title="Attendance"
                    value="—"
                    icon={CalendarCheck}
                    color="bg-green-100 text-green-600"
                />

                <StatCard
                    title="Pending Assignments"
                    value="—"
                    icon={NotebookPen}
                    color="bg-purple-100 text-purple-600"
                />

                <StatCard
                    title="Upcoming Exams"
                    value="—"
                    icon={ClipboardList}
                    color="bg-orange-100 text-orange-600"
                />

            </div>

        </div>
    );
}

export default function Student() {
    return (
        <Suspense fallback={<p>Loading dashboard...</p>}>
            <StudentContent />
        </Suspense>
    );
}