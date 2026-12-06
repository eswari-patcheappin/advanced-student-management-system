import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

type Role = "ADMIN" | "TEACHER" | "STUDENT";

export async function requireRole(role: Role) {

    // 1. Get current session
    const session = await auth();

    // 2. Check whether the user is authenticated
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

    // 7. Verify user role
    if (
        user.role !== role ||
        session.user.role !== user.role
    ) {
        redirect("/unauthorized");
    }

    // 8. Return verified session
    return session;
}