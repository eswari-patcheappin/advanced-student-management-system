"use client";

import {
  useState,
  useActionState,
  useTransition,
} from "react";

import {
  BookOpen,
  Upload,
  FileText,
  Search,
  Pencil,
  Trash2,
  Download,
  Eye,
  X,
  CheckCircle,
  CloudUpload,
} from "lucide-react";

import {
  createStudyMaterial,
  updateStudyMaterial,
  updateStudyMaterialStatus,
  deleteStudyMaterial,
  getTeacherMaterialUrl,
} from "@/actions/studyMaterial";

import {
  MAX_FILE_SIZE,
  ALLOWED_FILE_TYPES,
} from "@/validations/studyMaterial";

type TeachingAssignment = {
  id: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
};

type StudyMaterial = {
  id: string;
  teachingAssignmentId: string;
  className: string;
  subjectName: string;
  subjectCode: string;
  title: string;
  description: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  status: "DRAFT" | "PUBLISHED";
  createdAt: string;
};

type Props = {
  materials: StudyMaterial[];
  assignments: TeachingAssignment[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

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

// UPLOAD AND EDIT MODAL

function MaterialForm({
  material,
  assignments,
  onClose,
}: {
  material?: StudyMaterial;
  assignments: TeachingAssignment[];
  onClose: () => void;
}) {
  const action = material
    ? updateStudyMaterial.bind(null, material.id)
    : createStudyMaterial;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [assignmentId, setAssignmentId] = useState(
    material?.teachingAssignmentId ?? ""
  );

  const [title, setTitle] = useState(
    material?.title ?? ""
  );

  const [description, setDescription] = useState(
    material?.description ?? ""
  );

  const [status, setStatus] = useState<
    "DRAFT" | "PUBLISHED"
  >(material?.status ?? "DRAFT");

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [fileError, setFileError] = useState("");

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setSelectedFile(null);
    setFileError("");

    if (!file) return;

    if (file.size === 0) {
      setFileError("Empty files are not allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError("File size cannot exceed 4 MB.");
      event.target.value = "";
      return;
    }

    if (
      !ALLOWED_FILE_TYPES.some(
        (type) => type === file.type
      )
    ) {
      setFileError(
        "Only PDF, JPEG, PNG and WebP files are allowed."
      );

      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* Modal Header */}

        <div className="flex items-center justify-between border-b p-5">

          <h2 className="text-xl font-semibold text-slate-800">
            {material
              ? "Edit Study Material"
              : "Upload Study Material"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close form"
          >
            <X size={22} />
          </button>

        </div>

        {state.success ? (

          <div className="space-y-4 p-10 text-center">

            <CheckCircle
              size={48}
              className="mx-auto text-green-600"
            />

            <p className="font-medium text-green-700">
              {state.message}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
              Done
            </button>

          </div>

        ) : (

          <form
            action={formAction}
            className="space-y-5 p-6"
          >

            {/* Teaching Assignment */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Class & Subject
              </label>

              <select
                name="teachingAssignment"
                value={assignmentId}
                onChange={(e) =>
                  setAssignmentId(e.target.value)
                }
                required
                className={inputStyle}
              >

                <option value="">
                  Select Class & Subject
                </option>

                {assignments.map((item) => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.className} - {item.subjectName}
                    {" "}({item.subjectCode})
                    {" "}· Sem {item.semester}
                    {" "}· {item.academicYear}
                  </option>

                ))}

              </select>

            </div>

            {/* Title */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Material Title
              </label>

              <input
                type="text"
                name="title"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                minLength={3}
                maxLength={150}
                required
                placeholder="Enter material title"
                className={inputStyle}
              />

            </div>

            {/* Description */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                rows={4}
                maxLength={2000}
                placeholder="Enter material description..."
                className={inputStyle}
              />

            </div>

            {/* File Upload */}

            {!material ? (

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Upload File
                </label>

                <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">

                  <CloudUpload
                    size={42}
                    className="mx-auto text-blue-500"
                  />

                  <p className="mt-3 text-sm font-medium">
                    Select a study material file
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    PDF, JPEG, PNG, WebP — Maximum 4 MB
                  </p>

                  <input
                    type="file"
                    name="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    required
                    onChange={handleFileChange}
                    className="mt-4 w-full text-sm"
                  />

                </div>

                {selectedFile && (

                  <div className="mt-3 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-3">

                    <FileText
                      size={24}
                      className="text-green-600"
                    />

                    <div className="min-w-0">

                      <p className="break-all text-sm font-medium">
                        {selectedFile.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {formatFileSize(selectedFile.size)}
                      </p>

                    </div>

                  </div>

                )}

                {fileError && (

                  <p className="mt-2 text-sm text-red-600">
                    {fileError}
                  </p>

                )}

              </div>

            ) : (

              <div className="flex items-center gap-3 rounded-lg border bg-slate-50 p-4">

                <FileText
                  size={28}
                  className="text-blue-600"
                />

                <div className="min-w-0">

                  <p className="break-all text-sm font-medium">
                    {material.fileName}
                  </p>

                  <p className="text-xs text-slate-500">
                    {formatFileSize(material.fileSize)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    File replacement is not supported.
                  </p>

                </div>

              </div>

            )}

            {/* Status */}

            <div>

              <label className="mb-2 block text-sm font-medium">
                Status
              </label>

              <select
                name="status"
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as
                      | "DRAFT"
                      | "PUBLISHED"
                  )
                }
                className={inputStyle}
              >

                <option value="DRAFT">
                  Draft
                </option>

                <option value="PUBLISHED">
                  Published
                </option>

              </select>

              <p className="mt-1 text-xs text-slate-500">
                Only published materials are visible to students.
              </p>

            </div>

            {state.message && (

              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {state.message}
              </div>

            )}

            {/* Footer */}

            <div className="flex justify-end gap-3 border-t pt-4">

              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-lg border px-5 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  isPending ||
                  !assignmentId ||
                  title.trim().length < 3 ||
                  (!material && !selectedFile) ||
                  !!fileError
                }
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >

                <Upload size={16} />

                {isPending
                  ? material
                    ? "Saving..."
                    : "Uploading..."
                  : material
                    ? "Save Changes"
                    : "Upload Material"}

              </button>

            </div>

          </form>

        )}

      </div>

    </div>
  );
}

// MAIN STUDY MATERIAL MANAGER

export default function StudyMaterialManager({
  materials,
  assignments,
}: Props) {
  const [search, setSearch] = useState("");

  const [subjectFilter, setSubjectFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [editingMaterial, setEditingMaterial] =
    useState<StudyMaterial | undefined>();

  const [message, setMessage] = useState({
    success: false,
    message: "",
  });

  const [isPending, startTransition] =
    useTransition();

  const subjects = Array.from(
    new Set(
      materials.map((item) => item.subjectName)
    )
  );

  const filteredMaterials = materials.filter(
    (item) =>
      (!subjectFilter ||
        item.subjectName === subjectFilter) &&
      (!statusFilter ||
        item.status === statusFilter) &&
      `${item.title} ${item.subjectName} ${item.className} ${item.fileName}`
        .toLowerCase()
        .includes(search.toLowerCase().trim())
  );

  const statistics = [
    {
      title: "Total Materials",
      value: materials.length,
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Published",
      value: materials.filter(
        (item) => item.status === "PUBLISHED"
      ).length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Draft",
      value: materials.filter(
        (item) => item.status === "DRAFT"
      ).length,
      icon: FileText,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  function handleStatus(material: StudyMaterial) {
    startTransition(async () => {
      const result = await updateStudyMaterialStatus(
        material.id,
        material.status === "DRAFT"
          ? "PUBLISHED"
          : "DRAFT"
      );

      setMessage(result);
    });
  }

  function handleDelete(id: string) {
    if (
      !window.confirm(
        "Delete this material permanently from MongoDB and Cloudinary?"
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result =
        await deleteStudyMaterial(id);

      setMessage(result);
    });
  }

  function handleFileAccess(
    id: string,
    download: boolean
  ) {
    // Open immediately to avoid popup blocking

    const fileWindow = window.open(
      "about:blank",
      "_blank"
    );

    if (!fileWindow) {
      setMessage({
        success: false,
        message:
          "Please allow popups to access the file.",
      });

      return;
    }

    fileWindow.opener = null;

    startTransition(async () => {
      try {
        const result =
          await getTeacherMaterialUrl(
            id,
            download
          );

        if (result.success && result.url) {
          fileWindow.location.replace(result.url);
        } else {
          fileWindow.close();
          setMessage(result);
        }
      } catch {
        fileWindow.close();

        setMessage({
          success: false,
          message: "Unable to access file.",
        });
      }
    });
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-slate-800">
            Study Materials
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Upload and manage learning resources for your classes.
          </p>

        </div>

        <button
          type="button"
          disabled={
            assignments.length === 0 ||
            isPending
          }
          onClick={() => {
            setEditingMaterial(undefined);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          <Upload size={18} />
          Upload Material
        </button>

      </div>

      {assignments.length === 0 && (

        <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
          No teaching assignments are available.
          Contact the administrator.
        </div>

      )}

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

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

      {/* Action Message */}

      {message.message && (

        <div
          className={`flex items-center justify-between rounded-lg p-4 text-sm ${
            message.success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >

          {message.message}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage(initialState)}
          >
            <X size={18} />
          </button>

        </div>

      )}

      {/* Search and Filters */}

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 md:grid-cols-3">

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
            className={`${inputStyle} pl-10`}
          />

        </div>

        <select
          aria-label="Filter by subject"
          value={subjectFilter}
          onChange={(e) =>
            setSubjectFilter(e.target.value)
          }
          className={inputStyle}
        >

          <option value="">All Subjects</option>

          {subjects.map((subject) => (

            <option key={subject} value={subject}>
              {subject}
            </option>

          ))}

        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          className={inputStyle}
        >

          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>

        </select>

      </div>

      {/* Material Cards */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {filteredMaterials.map((item) => (

          <div
            key={item.id}
            className="flex flex-col rounded-xl border bg-white p-5 shadow-sm"
          >

            <div className="flex items-start justify-between gap-3">

              <div className="flex min-w-0 items-start gap-3">

                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                  <FileText size={26} />
                </div>

                <div className="min-w-0">

                  <h2 className="break-words text-lg font-semibold text-slate-800">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.className} · {item.subjectName}
                  </p>

                </div>

              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  item.status === "PUBLISHED"
                    ? "bg-green-100 text-green-700"
                    : "bg-orange-100 text-orange-700"
                }`}
              >
                {item.status}
              </span>

            </div>

            <p className="mt-4 line-clamp-3 whitespace-pre-wrap break-words text-sm text-slate-600">
              {item.description || "No description provided."}
            </p>

            {/* File Information */}

            <div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">

              <p className="break-all font-medium">
                {item.fileName}
              </p>

              <p className="text-slate-500">
                {formatFileSize(item.fileSize)}
                {" "}· {item.fileType}
              </p>

              <p className="text-xs text-slate-500">
                Uploaded: {formatDate(item.createdAt)}
              </p>

            </div>

            {/* Actions */}

            <div className="mt-auto flex flex-wrap gap-2 pt-5">

              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  handleFileAccess(item.id, false)
                }
                className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
              >
                <Eye size={16} />
                View
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  handleFileAccess(item.id, true)
                }
                className="flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-2 text-xs font-medium text-purple-700"
              >
                <Download size={16} />
                Download
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleStatus(item)}
                className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700"
              >
                {item.status === "DRAFT"
                  ? "Publish"
                  : "Unpublish"}
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setEditingMaterial(item);
                  setShowForm(true);
                }}
                className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium"
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  handleDelete(item.id)
                }
                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                <Trash2 size={15} />
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

      {/* Empty State */}

      {filteredMaterials.length === 0 && (

        <div className="rounded-xl border bg-white py-16 text-center">

          <BookOpen
            size={48}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-700">
            No study materials found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Upload learning resources or change your filters.
          </p>

        </div>

      )}

      {/* Upload / Edit Modal */}

      {showForm && (

        <MaterialForm
          key={editingMaterial?.id ?? "new"}
          material={editingMaterial}
          assignments={assignments}
          onClose={() => {
            setShowForm(false);
            setEditingMaterial(undefined);
          }}
        />

      )}

    </div>
  );
}