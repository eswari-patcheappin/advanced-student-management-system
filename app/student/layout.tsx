import ProtectedLayout from "@/components/ProtectedLayout";
import type { ReactNode } from "react";

export default function StudentLayout({
    children
}: {
    children: ReactNode;
}) {
    return (
        <ProtectedLayout role="STUDENT">
            {children}
        </ProtectedLayout>
    );
}