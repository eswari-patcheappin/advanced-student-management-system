"use client";

import { useState } from "react";

import {
    Bell,
    Megaphone,
    Search,
    CalendarDays,
    UserRound,
    GraduationCap,
    ChevronDown,
    ChevronUp
} from "lucide-react";

type AnnouncementItem = {
    id: string;
    title: string;
    description: string;
    teacherName: string;
    className: string;
    publishedAt: string;
};

type Props = {
    announcements: AnnouncementItem[];
};

export default function StudentAnnouncements({
    announcements
}: Props) {

    const [search, setSearch] = useState("");

    const [expandedIds, setExpandedIds] =
        useState<string[]>([]);

    // Filter announcements
    const filteredAnnouncements =
        announcements.filter((item) => {

            const searchValue =
                search.trim().toLowerCase();

            return (
                item.title.toLowerCase()
                    .includes(searchValue) ||

                item.description.toLowerCase()
                    .includes(searchValue) ||

                item.teacherName.toLowerCase()
                    .includes(searchValue)
            );
        });

    // Expand or collapse announcement
    function toggleAnnouncement(id: string) {

        setExpandedIds((previous) =>

            previous.includes(id)

                ? previous.filter(
                    (item) => item !== id
                )

                : [...previous, id]
        );
    }

    // Format published date
    function formatDate(value: string) {

        return new Date(value).toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Kolkata"
            }
        );
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}

            <div>

                <h1 className="text-2xl font-bold text-slate-900">
                    Notifications
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Stay updated with announcements
                    from your teachers.
                </p>

            </div>

            {/* Summary Card */}

            <div className="rounded-xl border border-slate-200 bg-white p-6">

                <div className="flex items-center justify-between">

                    <div>

                        <p className="text-sm font-medium text-slate-500">
                            Total Announcements
                        </p>

                        <h2 className="mt-2 text-3xl font-bold text-slate-900">
                            {announcements.length}
                        </h2>

                        <p className="mt-2 text-xs text-slate-500">
                            Published announcements for your class
                        </p>

                    </div>

                    <div className="rounded-xl bg-blue-50 p-4 text-blue-600">

                        <Bell size={28} />

                    </div>

                </div>

            </div>

            {/* Search */}

            <div className="rounded-xl border border-slate-200 bg-white p-4">

                <div className="relative">

                    <Search
                        size={18}
                        className="absolute left-3 top-3 text-slate-400"
                    />

                    <input
                        type="search"
                        aria-label="Search announcements"
                        placeholder="Search announcements..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
                    />

                </div>

            </div>

            {/* Section Heading */}

            <div className="flex items-center justify-between">

                <h2 className="text-lg font-semibold text-slate-900">
                    Latest Announcements
                </h2>

                <span className="text-sm text-slate-500">
                    {filteredAnnouncements.length} announcements
                </span>

            </div>

            {/* Empty State */}

            {filteredAnnouncements.length === 0 ? (

                <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">

                    <Bell
                        size={44}
                        className="mx-auto mb-4 text-slate-300"
                    />

                    <h3 className="font-semibold text-slate-700">
                        No announcements found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">

                        {search.trim()

                            ? "Try searching with a different keyword."

                            : "Announcements from your teachers will appear here."
                        }

                    </p>

                </div>

            ) : (

                <div className="space-y-4">

                    {filteredAnnouncements.map((item) => {

                        const isExpanded =
                            expandedIds.includes(item.id);

                        const isLongDescription =
                            item.description.length > 200;

                        const description =
                            isExpanded || !isLongDescription

                                ? item.description

                                : `${item.description.slice(0, 200)}...`;

                        return (

                            <article
                                key={item.id}
                                className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
                            >

                                <div className="flex items-start gap-4">

                                    {/* Announcement Icon */}

                                    <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">

                                        <Megaphone size={24} />

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        {/* Title */}

                                        <h3 className="break-words text-lg font-semibold text-slate-900">
                                            {item.title}
                                        </h3>

                                        {/* Teacher and Class */}

                                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">

                                            <span className="flex items-center gap-1.5">

                                                <UserRound size={14} />

                                                {item.teacherName}

                                            </span>

                                            <span className="flex items-center gap-1.5">

                                                <GraduationCap size={15} />

                                                {item.className}

                                            </span>

                                            <span className="flex items-center gap-1.5">

                                                <CalendarDays size={14} />

                                                {formatDate(item.publishedAt)}

                                            </span>

                                        </div>

                                        {/* Description */}

                                        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">

                                            {description}

                                        </p>

                                        {/* Read More */}

                                        {isLongDescription && (

                                            <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                onClick={() =>
                                                    toggleAnnouncement(item.id)
                                                }
                                                className="mt-4 flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                                            >

                                                {isExpanded ? (

                                                    <>
                                                        Show Less
                                                        <ChevronUp size={16} />
                                                    </>

                                                ) : (

                                                    <>
                                                        Read More
                                                        <ChevronDown size={16} />
                                                    </>

                                                )}

                                            </button>

                                        )}

                                    </div>

                                </div>

                            </article>

                        );
                    })}

                </div>

            )}

        </div>
    );
}