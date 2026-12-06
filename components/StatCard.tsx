import type { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: number | string;
    icon: LucideIcon;
    color: string;
}

export default function StatCard({
    title,
    value,
    icon: Icon,
    color
}: StatCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">

            <div className="flex justify-between items-center">

                <div>
                    <p className="text-sm text-gray-500">
                        {title}
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                        {value}
                    </h2>
                </div>

                <div className={`p-3 rounded-xl ${color}`}>
                    <Icon size={26} />
                </div>

            </div>

        </div>
    );
}