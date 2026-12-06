import ProtectedLayout from "@/components/ProtectedLayout";
import type { ReactNode } from "react";

export default function TeacherLayout({
    children
}: {
    children: ReactNode;
}) {
    return (
        <ProtectedLayout role="TEACHER">
            {children}
        </ProtectedLayout>
    );
}