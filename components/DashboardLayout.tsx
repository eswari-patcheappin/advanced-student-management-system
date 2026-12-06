
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import type { Role } from "@/config/navigation";
import type { ReactNode } from "react";

interface DashboardLayoutProps {
    children: ReactNode;
    role: Role;
    name: string;
}

export default function DashboardLayout({
    children,
    role,
    name
}: DashboardLayoutProps) {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-100 text-gray-900">

            <Sidebar role={role} />

            <div className="flex flex-col flex-1 min-w-0">

                <Header name={name} role={role} />

                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>

            </div>

        </div>
    );
}
