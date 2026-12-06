import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/authorization";
import DashboardLayout from "@/components/DashboardLayout";
import type { Role } from "@/config/navigation";

interface Props {
    children: ReactNode;
    role: Role;
}

async function ProtectedContent({ children, role }: Props) {
    await connection();

    const session = await requireRole(role);

    return (
        <DashboardLayout
            role={role}
            name={session.user.name || role}
        >
            {children}
        </DashboardLayout>
    );
}

export default function ProtectedLayout(props: Props) {
    return (
        <Suspense fallback={<p className="p-6">Loading portal...</p>}>
            <ProtectedContent {...props} />
        </Suspense>
    );
}