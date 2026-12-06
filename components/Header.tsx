
import type { Role } from "@/config/navigation";

interface HeaderProps {
    name: string;
    role: Role;
}

export default function Header({ name, role }: HeaderProps) {
    return (
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">

            <div>
                <h2 className="text-xl font-semibold text-gray-900">
                    {role.charAt(0) + role.slice(1).toLowerCase()} Portal
                </h2>

                <p className="text-sm text-gray-500">
                    Student Management System
                </p>
            </div>

            <div className="flex items-center gap-3">

                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                    {name.charAt(0).toUpperCase()}
                </div>

                <div>
                    <p className="text-sm font-semibold text-gray-900">
                        {name}
                    </p>

                    <p className="text-xs text-gray-500">
                        {role}
                    </p>
                </div>

            </div>

        </header>
    );
}
