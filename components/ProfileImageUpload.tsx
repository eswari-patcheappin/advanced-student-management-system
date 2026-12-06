"use client";

import {
  useState,
  useEffect,
  useRef,
  useTransition,
} from "react";

import {
  Camera,
  Trash2,
  Upload,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  uploadProfileImage,
  removeProfileImage,
} from "@/actions/studentProfile";

type Props = {
  studentName: string;
  imageUrl: string;
};

type ActionState = {
  success: boolean;
  message: string;
};

type SelectedImage = {
  file: File;
  previewUrl: string;
};

export default function ProfileImageUpload({
  studentName,
  imageUrl,
}: Props) {
  const [selectedImage, setSelectedImage] =
    useState<SelectedImage | null>(null);

  const [failedImageUrl, setFailedImageUrl] =
    useState("");

  const [message, setMessage] =
    useState<ActionState | null>(null);

  const [isPending, startTransition] =
    useTransition();

  const [operation, setOperation] =
    useState<"UPLOAD" | "REMOVE" | null>(null);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const previewUrl =
    selectedImage?.previewUrl ?? "";

  const displayImage =
    previewUrl || imageUrl;

  // GENERATE INITIALS

  const initials =
    studentName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "S";

  // CLEAN UP TEMPORARY PREVIEW URL

  useEffect(() => {
    if (!previewUrl) return;

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // HANDLE IMAGE SELECTION

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage(null);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage({
        success: false,
        message:
          "Only JPG, PNG and WEBP images are allowed.",
      });

      setSelectedImage(null);
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setMessage({
        success: false,
        message: "Please select a valid image.",
      });

      setSelectedImage(null);
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage({
        success: false,
        message:
          "Image size must not exceed 2 MB.",
      });

      setSelectedImage(null);
      event.target.value = "";
      return;
    }

    // CREATE PREVIEW INSIDE EVENT HANDLER

    const url = URL.createObjectURL(file);

    setSelectedImage({
      file,
      previewUrl: url,
    });

    setFailedImageUrl("");
  }

  // CLEAR IMAGE SELECTION

  function clearSelection() {
    setSelectedImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // CANCEL IMAGE SELECTION

  function handleCancel() {
    clearSelection();
    setMessage(null);
  }

  // UPLOAD PROFILE IMAGE

  function handleUpload(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedImage || isPending) return;

    setMessage(null);
    setOperation("UPLOAD");

    const formData = new FormData();

    formData.append(
      "image",
      selectedImage.file
    );

    startTransition(async () => {
      try {
        const result = await uploadProfileImage(
          {
            success: false,
            message: "",
          },
          formData
        );

        setMessage(result);

        if (result.success) {
          clearSelection();
          setFailedImageUrl("");
        }
      } catch {
        setMessage({
          success: false,
          message:
            "Unable to upload profile image.",
        });
      } finally {
        setOperation(null);
      }
    });
  }

  // REMOVE PROFILE IMAGE

  function handleRemove() {
    if (isPending) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) return;

    setMessage(null);
    setOperation("REMOVE");

    startTransition(async () => {
      try {
        const result =
          await removeProfileImage();

        setMessage(result);

        if (result.success) {
          clearSelection();
          setFailedImageUrl("");
        }
      } catch {
        setMessage({
          success: false,
          message:
            "Unable to remove profile image.",
        });
      } finally {
        setOperation(null);
      }
    });
  }

  return (
    <div className="flex flex-col items-center gap-4">

      {/* PROFILE IMAGE */}

      <div className="relative">

        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-100 shadow-md">

          {displayImage &&
          failedImageUrl !== displayImage ? (

            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayImage}
              alt={`${studentName}'s profile photo`}
              onError={() =>
                setFailedImageUrl(displayImage)
              }
              className="h-full w-full object-cover"
            />

          ) : (

            <span className="text-3xl font-bold text-blue-700">
              {initials}
            </span>

          )}

        </div>

        {/* CAMERA BUTTON */}

        <button
          type="button"
          aria-label="Select profile photo"
          disabled={isPending}
          onClick={() =>
            fileInputRef.current?.click()
          }
          className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-blue-600 p-2 text-white shadow hover:bg-blue-700 disabled:opacity-50"
        >
          <Camera size={17} />
        </button>

      </div>

      {/* IMAGE UPLOAD FORM */}

      <form
        onSubmit={handleUpload}
        className="flex flex-col items-center gap-3"
      >

        <input
          ref={fileInputRef}
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={isPending}
        />

        {selectedImage ? (

          <>

            <p className="max-w-48 truncate text-xs text-slate-500">
              {selectedImage.file.name}
            </p>

            <div className="flex flex-wrap justify-center gap-2">

              {/* SAVE PHOTO */}

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >

                {isPending &&
                operation === "UPLOAD" ? (

                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />

                ) : (

                  <Upload size={15} />

                )}

                {isPending &&
                operation === "UPLOAD"
                  ? "Uploading..."
                  : "Save Photo"}

              </button>

              {/* CANCEL */}

              <button
                type="button"
                disabled={isPending}
                onClick={handleCancel}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <X size={15} />
                Cancel
              </button>

            </div>

          </>

        ) : (

          <div className="flex flex-wrap justify-center gap-2">

            {/* UPLOAD OR CHANGE PHOTO */}

            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                fileInputRef.current?.click()
              }
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
            >

              <Camera size={15} />

              {imageUrl
                ? "Change Photo"
                : "Upload Photo"}

            </button>

            {/* REMOVE PHOTO */}

            {imageUrl && (

              <button
                type="button"
                disabled={isPending}
                onClick={handleRemove}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >

                {isPending &&
                operation === "REMOVE" ? (

                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />

                ) : (

                  <Trash2 size={15} />

                )}

                {isPending &&
                operation === "REMOVE"
                  ? "Removing..."
                  : "Remove"}

              </button>

            )}

          </div>

        )}

      </form>

      {/* IMAGE REQUIREMENTS */}

      <p className="text-center text-xs text-slate-400">
        JPG, PNG or WEBP. Max 2 MB.
      </p>

      {/* SUCCESS OR ERROR MESSAGE */}

      {message?.message && (

        <div
          role={message.success ? "status" : "alert"}
          className={`max-w-64 rounded-lg px-3 py-2 text-center text-xs ${
            message.success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.message}
        </div>

      )}

    </div>
  );
}