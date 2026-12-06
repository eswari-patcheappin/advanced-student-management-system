import ProtectedLayout from "@/components/ProtectedLayout";
import type { ReactNode } from "react";

export default function AdminLayout({
    children
}: {
    children: ReactNode;
}) {
    return (
        <ProtectedLayout role="ADMIN">
            {children}
        </ProtectedLayout>
    );
}