
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut } from "lucide-react";
import { navigation, type Role } from "@/config/navigation";
import { logoutAction } from "@/actions/auth";

export default function Sidebar({ role }: { role: Role }) {
    const pathname = usePathname();
    const menuItems = navigation[role];

    return (
        <aside className="w-64 bg-slate-900 text-white flex flex-col h-full shrink-0">

            <div className="p-6 border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <GraduationCap size={30} />

                    <div>
                        <h1 className="text-xl font-bold">EduManage</h1>
                        <p className="text-xs text-slate-400">
                            Student Management
                        </p>
                    </div>
                </div>
            </div>

            <div className="px-6 py-4 text-xs font-semibold text-slate-400">
                {role} PORTAL
            </div>

            <nav className="flex-1 overflow-y-auto px-3 space-y-1">

                {menuItems.map((item, index) => {
                    const Icon = item.icon;

                    const isActive =
                        pathname === item.href ||
                        (index !== 0 &&
                            pathname.startsWith(item.href + "/"));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800"
                            }`}
                        >
                            <Icon size={19} />
                            {item.name}
                        </Link>
                    );
                })}

            </nav>

            <div className="p-4 border-t border-slate-700">
                <form action={logoutAction}>
                    <button
                        type="submit"
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-red-600 transition-colors cursor-pointer"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </form>
            </div>

        </aside>
    );
}
