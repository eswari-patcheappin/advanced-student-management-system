"use client";

import { useState, useTransition } from "react";

import {
  BookOpen,
  FileText,
  Search,
  Download,
  Eye,
  User,
  Calendar,
  X,
  Image as ImageIcon,
} from "lucide-react";

import {
  getStudentMaterialUrl,
} from "@/actions/studentMaterial";

type StudyMaterial = {
  id: string;
  title: string;
  description: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  semester: number;
  academicYear: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
};

type Props = {
  materials: StudyMaterial[];
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default function StudentStudyMaterials({
  materials,
}: Props) {
  const [search, setSearch] = useState("");

  const [subjectFilter, setSubjectFilter] =
    useState("");

  const [fileTypeFilter, setFileTypeFilter] =
    useState("");

  const [semesterFilter, setSemesterFilter] =
    useState("");

  const [message, setMessage] = useState("");

  const [isPending, startTransition] =
    useTransition();

  // UNIQUE SUBJECTS

  const subjects = Array.from(
    new Set(
      materials.map((item) => item.subjectName)
    )
  );

  // UNIQUE SEMESTERS

  const semesters = Array.from(
    new Set(
      materials.map((item) => item.semester)
    )
  ).sort((a, b) => a - b);

  // SEARCH AND FILTER

  const filteredMaterials = materials.filter(
    (item) => {
      const matchesSearch =
        `${item.title} ${item.description} ${item.subjectName} ${item.subjectCode} ${item.teacherName} ${item.fileName}`
          .toLowerCase()
          .includes(search.toLowerCase().trim());

      const matchesSubject =
        !subjectFilter ||
        item.subjectName === subjectFilter;

      const matchesFileType =
        !fileTypeFilter ||
        (fileTypeFilter === "PDF" &&
          item.fileType === "application/pdf") ||
        (fileTypeFilter === "IMAGE" &&
          item.fileType.startsWith("image/"));

      const matchesSemester =
        !semesterFilter ||
        item.semester.toString() === semesterFilter;

      return (
        matchesSearch &&
        matchesSubject &&
        matchesFileType &&
        matchesSemester
      );
    }
  );

  // STATISTICS

  const totalPDFs = materials.filter(
    (item) => item.fileType === "application/pdf"
  ).length;

  const totalImages = materials.filter(
    (item) => item.fileType.startsWith("image/")
  ).length;

  const statistics = [
    {
      title: "Total Materials",
      value: materials.length,
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Subjects",
      value: subjects.length,
      icon: BookOpen,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "PDF Documents",
      value: totalPDFs,
      icon: FileText,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Images",
      value: totalImages,
      icon: ImageIcon,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  // SECURE FILE ACCESS

  function handleFileAccess(
    id: string,
    download: boolean
  ) {
    setMessage("");

    const fileWindow = window.open(
      "about:blank",
      "_blank"
    );

    if (!fileWindow) {
      setMessage(
        "Please allow popups to access the file."
      );

      return;
    }

    fileWindow.opener = null;

    startTransition(async () => {
      try {
        const result =
          await getStudentMaterialUrl(
            id,
            download
          );

        if (result.success && result.url) {
          fileWindow.location.replace(result.url);
        } else {
          fileWindow.close();
          setMessage(result.message);
        }
      } catch {
        fileWindow.close();

        setMessage(
          "Unable to access the study material."
        );
      }
    });
  }

  // CLEAR FILTERS

  function clearFilters() {
    setSearch("");
    setSubjectFilter("");
    setFileTypeFilter("");
    setSemesterFilter("");
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>

        <h1 className="text-2xl font-bold text-slate-800">
          Study Materials
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Access learning resources shared by your teachers.
        </p>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm"
            >

              <div className={`rounded-lg p-3 ${item.color}`}>
                <Icon size={24} />
              </div>

              <div>

                <p className="text-sm text-slate-500">
                  {item.title}
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  {item.value}
                </h2>

              </div>

            </div>
          );
        })}

      </div>

      {/* ERROR MESSAGE */}

      {message && (

        <div className="flex items-center justify-between rounded-lg bg-red-50 p-4 text-sm text-red-700">

          {message}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>

        </div>

      )}

      {/* SEARCH AND FILTERS */}

      <div className="space-y-4 rounded-xl border bg-white p-4">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search materials..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm"
            />

          </div>

          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) =>
              setSubjectFilter(e.target.value)
            }
            className="rounded-lg border px-3 py-2.5 text-sm"
          >

            <option value="">All Subjects</option>

            {subjects.map((subject) => (

              <option
                key={subject}
                value={subject}
              >
                {subject}
              </option>

            ))}

          </select>

          <select
            aria-label="Filter by file type"
            value={fileTypeFilter}
            onChange={(e) =>
              setFileTypeFilter(e.target.value)
            }
            className="rounded-lg border px-3 py-2.5 text-sm"
          >

            <option value="">All File Types</option>
            <option value="PDF">PDF Documents</option>
            <option value="IMAGE">Images</option>

          </select>

          <select
            aria-label="Filter by semester"
            value={semesterFilter}
            onChange={(e) =>
              setSemesterFilter(e.target.value)
            }
            className="rounded-lg border px-3 py-2.5 text-sm"
          >

            <option value="">All Semesters</option>

            {semesters.map((semester) => (

              <option
                key={semester}
                value={semester.toString()}
              >
                Semester {semester}
              </option>

            ))}

          </select>

        </div>

        <div className="flex items-center justify-between">

          <p className="text-sm text-slate-500">
            Showing {filteredMaterials.length} of{" "}
            {materials.length} materials
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-blue-600"
          >
            Clear Filters
          </button>

        </div>

      </div>

      {/* STUDY MATERIAL CARDS */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {filteredMaterials.map((item) => {
          const isPDF =
            item.fileType === "application/pdf";

          const FileIcon = isPDF
            ? FileText
            : ImageIcon;

          return (

            <div
              key={item.id}
              className="flex flex-col rounded-xl border bg-white p-5 shadow-sm"
            >

              {/* MATERIAL HEADER */}

              <div className="flex items-start gap-4">

                <div
                  className={`rounded-xl p-4 ${
                    isPDF
                      ? "bg-red-50 text-red-600"
                      : "bg-purple-50 text-purple-600"
                  }`}
                >
                  <FileIcon size={30} />
                </div>

                <div className="min-w-0 flex-1">

                  <h2 className="break-words text-lg font-semibold text-slate-800">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-sm font-medium text-blue-600">
                    {item.subjectName} ({item.subjectCode})
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Semester {item.semester}
                    {" "}· {item.academicYear}
                  </p>

                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {isPDF ? "PDF" : "IMAGE"}
                </span>

              </div>

              {/* DESCRIPTION */}

              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                {item.description ||
                  "No description provided."}
              </p>

              {/* TEACHER INFORMATION */}

              <div className="mt-4 space-y-2 text-sm text-slate-500">

                <div className="flex items-center gap-2">

                  <User size={16} />

                  <span>
                    Uploaded by: {item.teacherName}
                  </span>

                </div>

                <div className="flex items-center gap-2">

                  <Calendar size={16} />

                  <span>
                    {formatDate(item.createdAt)}
                  </span>

                </div>

              </div>

              {/* FILE INFORMATION */}

              <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-50 p-4">

                <FileIcon
                  size={24}
                  className="shrink-0 text-slate-500"
                />

                <div className="min-w-0">

                  <p className="break-all text-sm font-medium text-slate-700">
                    {item.fileName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatFileSize(item.fileSize)}
                  </p>

                </div>

              </div>

              {/* VIEW AND DOWNLOAD */}

              <div className="mt-auto grid grid-cols-2 gap-3 pt-5">

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    handleFileAccess(item.id, false)
                  }
                  className="flex items-center justify-center gap-2 rounded-lg border border-blue-600 px-4 py-2.5 text-sm font-medium text-blue-600 disabled:opacity-50"
                >
                  <Eye size={18} />
                  View
                </button>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    handleFileAccess(item.id, true)
                  }
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  <Download size={18} />
                  Download
                </button>

              </div>

            </div>

          );
        })}

      </div>

      {/* EMPTY STATE */}

      {filteredMaterials.length === 0 && (

        <div className="rounded-xl border bg-white py-16 text-center">

          <BookOpen
            size={48}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-700">
            No study materials available
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {materials.length === 0
              ? "Your teachers have not published any study materials yet."
              : "No materials match your selected filters."}
          </p>

        </div>

      )}

    </div>
  );
}