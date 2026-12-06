"use client";

import {
    useActionState,
    useState,
    useTransition
} from "react";

import {
    Megaphone,
    Plus,
    Search,
    FileText,
    Send,
    Pencil,
    Trash2,
    X
} from "lucide-react";

import {
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    publishAnnouncement
} from "@/actions/announcement";

type ClassOption = {
    id: string;
    name: string;
};

type AnnouncementItem = {
    id: string;
    classId: string;
    className: string;
    title: string;
    description: string;
    status: "DRAFT" | "PUBLISHED";
    publishedAt: string | null;
    createdAt: string;
};

type Props = {
    announcements: AnnouncementItem[];
    classes: ClassOption[];
};

const initialState = {
    success: false,
    message: ""
};

// ==========================================
// ANNOUNCEMENT FORM
// ==========================================

function AnnouncementForm({
    announcement,
    classes,
    onClose
}: {
    announcement: AnnouncementItem | null;
    classes: ClassOption[];
    onClose: () => void;
}) {

    const isEditing = announcement !== null;

    const isPublished =
        announcement?.status === "PUBLISHED";

    const [state, formAction, isPending] =
        useActionState(
            isEditing
                ? updateAnnouncement
                : createAnnouncement,
            initialState
        );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="announcement-form-title"
                className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl"
            >

                <div className="flex items-center justify-between border-b border-slate-200 p-5">

                    <h2
                        id="announcement-form-title"
                        className="text-xl font-semibold text-slate-900"
                    >
                        {isEditing
                            ? "Edit Announcement"
                            : "Create Announcement"}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isPending}
                        aria-label="Close announcement form"
                        className="rounded-lg p-2 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>

                </div>

                <form
                    action={formAction}
                    className="space-y-5 p-6"
                >

                    {isEditing && (
                        <input
                            type="hidden"
                            name="announcementId"
                            value={announcement.id}
                        />
                    )}

                    {/* Class */}

                    <div>

                        <label
                            htmlFor="announcement-class"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Select Class
                        </label>

                        {isPublished && (
                            <input
                                type="hidden"
                                name="classId"
                                value={announcement.classId}
                            />
                        )}

                        <select
                            id="announcement-class"
                            name="classId"
                            defaultValue={
                                announcement?.classId ?? ""
                            }
                            required
                            disabled={
                                isPublished || isPending
                            }
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 disabled:bg-slate-100"
                        >

                            <option value="">
                                Select a class
                            </option>

                            {classes.map((item) => (
                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {item.name}
                                </option>
                            ))}

                        </select>

                    </div>

                    {/* Title */}

                    <div>

                        <label
                            htmlFor="announcement-title"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Announcement Title
                        </label>

                        <input
                            id="announcement-title"
                            type="text"
                            name="title"
                            defaultValue={
                                announcement?.title ?? ""
                            }
                            placeholder="Enter announcement title"
                            minLength={3}
                            maxLength={150}
                            required
                            disabled={isPending}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
                        />

                    </div>

                    {/* Description */}

                    <div>

                        <label
                            htmlFor="announcement-description"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Description
                        </label>

                        <textarea
                            id="announcement-description"
                            name="description"
                            defaultValue={
                                announcement?.description ?? ""
                            }
                            placeholder="Enter announcement details"
                            rows={6}
                            minLength={5}
                            maxLength={3000}
                            required
                            disabled={isPending}
                            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                        />

                    </div>

                    {/* Status */}

                    <div>

                        <label
                            htmlFor="announcement-status"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Status
                        </label>

                        {isPublished && (
                            <input
                                type="hidden"
                                name="status"
                                value="PUBLISHED"
                            />
                        )}

                        <select
                            id="announcement-status"
                            name="status"
                            defaultValue={
                                announcement?.status ?? "DRAFT"
                            }
                            disabled={
                                isPublished || isPending
                            }
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 disabled:bg-slate-100"
                        >

                            {!isPublished && (
                                <option value="DRAFT">
                                    Save as Draft
                                </option>
                            )}

                            <option value="PUBLISHED">
                                Published
                            </option>

                        </select>

                        <p className="mt-2 text-xs text-slate-500">
                            Published announcements are visible
                            to students in the selected class.
                        </p>

                    </div>

                    {/* Response message */}

                    {state.message && (

                        <div
                            role="status"
                            className={`rounded-lg p-3 text-sm ${
                                state.success
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-700"
                            }`}
                        >
                            {state.message}
                        </div>

                    )}

                    {/* Form buttons */}

                    <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isPending}
                            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
                        >
                            {state.success ? "Done" : "Cancel"}
                        </button>

                        {!state.success && (

                            <button
                                type="submit"
                                disabled={isPending}
                                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isPending
                                    ? "Saving..."
                                    : isEditing
                                        ? "Update Announcement"
                                        : "Create Announcement"}
                            </button>

                        )}

                    </div>

                </form>

            </div>

        </div>
    );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function TeacherAnnouncementManager({
    announcements,
    classes
}: Props) {

    const [search, setSearch] = useState("");

    const [selectedClass, setSelectedClass] =
        useState("ALL");

    const [selectedStatus, setSelectedStatus] =
        useState("ALL");

    const [showForm, setShowForm] =
        useState(false);

    const [editingAnnouncement, setEditingAnnouncement] =
        useState<AnnouncementItem | null>(null);

    const [message, setMessage] = useState<{
        success: boolean;
        message: string;
    } | null>(null);

    const [isPending, startTransition] =
        useTransition();

    // Summary counts

    const totalAnnouncements =
        announcements.length;

    const publishedCount =
        announcements.filter(
            (item) => item.status === "PUBLISHED"
        ).length;

    const draftCount =
        announcements.filter(
            (item) => item.status === "DRAFT"
        ).length;

    // Filter announcements

    const filteredAnnouncements =
        announcements.filter((item) => {

            const searchValue =
                search.trim().toLowerCase();

            const matchesSearch =
                item.title.toLowerCase()
                    .includes(searchValue) ||
                item.description.toLowerCase()
                    .includes(searchValue) ||
                item.className.toLowerCase()
                    .includes(searchValue);

            const matchesClass =
                selectedClass === "ALL" ||
                item.classId === selectedClass;

            const matchesStatus =
                selectedStatus === "ALL" ||
                item.status === selectedStatus;

            return (
                matchesSearch &&
                matchesClass &&
                matchesStatus
            );
        });

    // Create form

    function handleCreate() {

        setMessage(null);
        setEditingAnnouncement(null);
        setShowForm(true);
    }

    // Edit form

    function handleEdit(
        announcement: AnnouncementItem
    ) {

        setMessage(null);
        setEditingAnnouncement(announcement);
        setShowForm(true);
    }

    // Delete announcement

    function handleDelete(id: string) {

        const confirmed = window.confirm(
            "Are you sure you want to delete this announcement?"
        );

        if (!confirmed) {
            return;
        }

        setMessage(null);

        startTransition(async () => {

            const result =
                await deleteAnnouncement(id);

            setMessage(result);
        });
    }

    // Publish announcement

    function handlePublish(id: string) {

        const confirmed = window.confirm(
            "Publish this announcement to students?"
        );

        if (!confirmed) {
            return;
        }

        setMessage(null);

        startTransition(async () => {

            const result =
                await publishAnnouncement(id);

            setMessage(result);
        });
    }

    // Format date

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

            {/* Page header */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-bold text-slate-900">
                        Announcements
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Create and manage announcements for your classes.
                    </p>

                </div>

                <button
                    type="button"
                    onClick={handleCreate}
                    disabled={
                        classes.length === 0 || isPending
                    }
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    <Plus size={18} />
                    Create Announcement
                </button>

            </div>

            {/* No assigned classes */}

            {classes.length === 0 && (

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                    You have no assigned classes.
                    Contact your administrator to create
                    a teaching assignment.
                </div>

            )}

            {/* Summary cards */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-slate-500">
                                Total Announcements
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-slate-900">
                                {totalAnnouncements}
                            </h2>

                        </div>

                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <Megaphone size={24} />
                        </div>

                    </div>

                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-slate-500">
                                Published
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-green-600">
                                {publishedCount}
                            </h2>

                        </div>

                        <div className="rounded-xl bg-green-50 p-3 text-green-600">
                            <Send size={24} />
                        </div>

                    </div>

                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-slate-500">
                                Drafts
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-amber-600">
                                {draftCount}
                            </h2>

                        </div>

                        <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                            <FileText size={24} />
                        </div>

                    </div>

                </div>

            </div>

            {/* Action response */}

            {message && (

                <div
                    role="status"
                    className={`flex items-center justify-between rounded-lg p-4 text-sm ${
                        message.success
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                    }`}
                >

                    <span>{message.message}</span>

                    <button
                        type="button"
                        onClick={() => setMessage(null)}
                        aria-label="Dismiss message"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {/* Search and filters */}

            <div className="rounded-xl border border-slate-200 bg-white p-4">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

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

                    <select
                        aria-label="Filter by class"
                        value={selectedClass}
                        onChange={(event) =>
                            setSelectedClass(event.target.value)
                        }
                        className="rounded-lg border border-slate-300 px-4 py-2.5"
                    >

                        <option value="ALL">
                            All Classes
                        </option>

                        {classes.map((item) => (

                            <option
                                key={item.id}
                                value={item.id}
                            >
                                {item.name}
                            </option>

                        ))}

                    </select>

                    <select
                        aria-label="Filter by status"
                        value={selectedStatus}
                        onChange={(event) =>
                            setSelectedStatus(event.target.value)
                        }
                        className="rounded-lg border border-slate-300 px-4 py-2.5"
                    >

                        <option value="ALL">
                            All Status
                        </option>

                        <option value="DRAFT">
                            Draft
                        </option>

                        <option value="PUBLISHED">
                            Published
                        </option>

                    </select>

                </div>

            </div>

            {/* Announcement list */}

            {filteredAnnouncements.length === 0 ? (

                <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">

                    <Megaphone
                        size={42}
                        className="mx-auto mb-4 text-slate-300"
                    />

                    <h3 className="font-semibold text-slate-700">
                        No announcements found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Create an announcement or change your filters.
                    </p>

                </div>

            ) : (

                <div className="space-y-4">

                    {filteredAnnouncements.map((item) => {

                        const hasClassAccess =
                            classes.some(
                                (classItem) =>
                                    classItem.id === item.classId
                            );

                        return (

                            <div
                                key={item.id}
                                className="rounded-xl border border-slate-200 bg-white p-5"
                            >

                                <div className="flex flex-wrap items-start justify-between gap-3">

                                    <div>

                                        <div className="flex flex-wrap items-center gap-3">

                                            <h2 className="text-lg font-semibold text-slate-900">
                                                {item.title}
                                            </h2>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    item.status === "PUBLISHED"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-amber-100 text-amber-700"
                                                }`}
                                            >
                                                {item.status}
                                            </span>

                                        </div>

                                        <p className="mt-2 text-sm text-blue-600">
                                            {item.className}
                                        </p>

                                    </div>

                                    <div className="flex flex-wrap gap-2">

                                        {item.status === "DRAFT" && (

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePublish(item.id)
                                                }
                                                disabled={
                                                    isPending ||
                                                    !hasClassAccess
                                                }
                                                className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
                                            >
                                                <Send size={15} />
                                                Publish
                                            </button>

                                        )}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleEdit(item)
                                            }
                                            disabled={
                                                isPending ||
                                                !hasClassAccess
                                            }
                                            aria-label={`Edit ${item.title}`}
                                            className="rounded-lg bg-blue-50 p-2.5 text-blue-600 hover:bg-blue-100 disabled:opacity-50"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(item.id)
                                            }
                                            disabled={
                                                isPending ||
                                                !hasClassAccess
                                            }
                                            aria-label={`Delete ${item.title}`}
                                            className="rounded-lg bg-red-50 p-2.5 text-red-600 hover:bg-red-100 disabled:opacity-50"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>

                                </div>

                                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                                    {item.description}
                                </p>

                                {!hasClassAccess && (

                                    <p className="mt-3 text-xs text-amber-600">
                                        You are no longer assigned to this class.
                                        This announcement is read-only.
                                    </p>

                                )}

                                <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">

                                    <span>
                                        Created: {formatDate(item.createdAt)}
                                    </span>

                                    {item.publishedAt && (

                                        <span>
                                            Published: {formatDate(item.publishedAt)}
                                        </span>

                                    )}

                                </div>

                            </div>

                        );
                    })}

                </div>

            )}

            {/* Create/Edit modal */}

            {showForm && (

                <AnnouncementForm
                    key={
                        editingAnnouncement?.id ?? "create"
                    }
                    announcement={editingAnnouncement}
                    classes={classes}
                    onClose={() => {

                        setShowForm(false);
                        setEditingAnnouncement(null);

                    }}
                />

            )}

        </div>
    );
}