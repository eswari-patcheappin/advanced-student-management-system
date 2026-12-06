import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

async function DashboardRedirect(): Promise<never> {

    await connection();

    // 1. Get current session
    const session = await auth();

    // 2. Verify authentication
    if (!session?.user?.id) {
        redirect("/login");
    }

    // 3. Connect to MongoDB
    await connectDB();

    // 4. Fetch current user details
    const user = await User.findById(
        session.user.id
    ).select("role isActive sessionVersion");

    // 5. Verify account status
    if (!user || !user.isActive) {
        redirect("/unauthorized");
    }

    // 6. Verify session version
    const currentSessionVersion =
        user.sessionVersion ?? 0;

    if (
        session.user.sessionVersion !== currentSessionVersion
    ) {
        redirect("/login?reason=session-expired");
    }

    // 7. Verify role consistency
    if (session.user.role !== user.role) {
        redirect("/login?reason=session-expired");
    }

    // 8. Redirect based on verified database role
    switch (user.role) {

        case "ADMIN":
            redirect("/admin");

        case "TEACHER":
            redirect("/teacher");

        case "STUDENT":
            redirect("/student");

        default:
            redirect("/unauthorized");
    }
}

export default function Dashboard() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50">
                    <p className="text-sm text-slate-500">
                        Loading dashboard...
                    </p>
                </div>
            }
        >
            <DashboardRedirect />
        </Suspense>
    );
}