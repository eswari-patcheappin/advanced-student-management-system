import "server-only";

import { randomUUID } from "node:crypto";

import type {
  UploadApiResponse,
} from "cloudinary";

import cloudinary from "@/lib/cloudinary";

import {
  validateFileContent,
} from "@/lib/fileValidation";

type ResourceType = "image" | "raw";

type UploadFolder =
  | "study-materials"
  | "assignment-submissions";

type UploadedFile = {
  fileName: string;
  fileUrl: string;
  publicId: string;
  resourceType: ResourceType;
  deliveryType: "authenticated";
  fileType: string;
  fileSize: number;
};

// COMMON FILE UPLOAD FUNCTION

async function uploadFile(
  file: File,
  folder: UploadFolder
): Promise<UploadedFile> {
  const validation = await validateFileContent(file);

  if (!validation.success) {
    throw new Error(validation.message);
  }

  const buffer = Buffer.from(
    await file.arrayBuffer()
  );

  const resourceType: ResourceType =
    file.type === "application/pdf"
      ? "raw"
      : "image";

  const uniqueId = randomUUID();

  const publicId =
    resourceType === "raw"
      ? `student-management/${folder}/${uniqueId}.pdf`
      : `student-management/${folder}/${uniqueId}`;

  const result = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      const uploadStream =
        cloudinary.uploader.upload_stream(
          {
            resource_type: resourceType,
            type: "authenticated",
            public_id: publicId,
            overwrite: false,
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }

            if (!result) {
              reject(
                new Error("Cloudinary upload failed.")
              );
              return;
            }

            resolve(result);
          }
        );

      uploadStream.end(buffer);
    }
  );

  return {
    fileName: file.name,
    fileUrl: result.secure_url,
    publicId: result.public_id,
    resourceType,
    deliveryType: "authenticated",
    fileType: file.type,
    fileSize: file.size,
  };
}

// UPLOAD STUDY MATERIAL

export async function uploadStudyMaterial(
  file: File
): Promise<UploadedFile> {
  return uploadFile(file, "study-materials");
}

// UPLOAD ASSIGNMENT ATTACHMENT

export async function uploadAssignmentAttachment(
  file: File
): Promise<UploadedFile> {
  return uploadFile(
    file,
    "assignment-submissions"
  );
}

// COMMON FILE DELETION

async function deleteFile(
  publicId: string,
  resourceType: ResourceType
): Promise<void> {
  const result = await cloudinary.uploader.destroy(
    publicId,
    {
      resource_type: resourceType,
      type: "authenticated",
      invalidate: true,
    }
  );

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      "Unable to delete file from Cloudinary."
    );
  }
}

// DELETE STUDY MATERIAL

export async function deleteStudyMaterialFile(
  publicId: string,
  resourceType: ResourceType
): Promise<void> {
  if (
    !publicId.startsWith(
      "student-management/study-materials/"
    )
  ) {
    throw new Error(
      "Invalid study material file reference."
    );
  }

  await deleteFile(publicId, resourceType);
}

// DELETE ASSIGNMENT ATTACHMENT

export async function deleteAssignmentAttachment(
  publicId: string,
  resourceType: ResourceType
): Promise<void> {
  if (
    !publicId.startsWith(
      "student-management/assignment-submissions/"
    )
  ) {
    throw new Error(
      "Invalid assignment attachment reference."
    );
  }

  await deleteFile(publicId, resourceType);
}

// COMMON TEMPORARY FILE ACCESS URL

function generateFileUrl(
  publicId: string,
  resourceType: ResourceType,
  fileType: string,
  download = false
): string {
  const formats: Record<string, string> = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const format = formats[fileType];

  if (!format) {
    throw new Error("Unsupported file format.");
  }

  // URL VALID FOR 5 MINUTES

  const expiresAt =
    Math.floor(Date.now() / 1000) + 300;

  // PRESERVE RAW FILE EXTENSION

  if (resourceType === "raw") {
    return cloudinary.utils.private_download_url(
      publicId,
      "",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: expiresAt,
        attachment: download,
      }
    );
  }

  // IMAGE FILE ACCESS

  return cloudinary.utils.private_download_url(
    publicId,
    format,
    {
      resource_type: "image",
      type: "authenticated",
      expires_at: expiresAt,
      attachment: download,
    }
  );
}

// GENERATE STUDY MATERIAL URL

export function generateStudyMaterialUrl(
  publicId: string,
  resourceType: ResourceType,
  fileType: string,
  download = false
): string {
  if (
    !publicId.startsWith(
      "student-management/study-materials/"
    )
  ) {
    throw new Error(
      "Invalid study material file reference."
    );
  }

  return generateFileUrl(
    publicId,
    resourceType,
    fileType,
    download
  );
}

// GENERATE ASSIGNMENT ATTACHMENT URL

export function generateAssignmentAttachmentUrl(
  publicId: string,
  resourceType: ResourceType,
  fileType: string,
  download = false
): string {
  if (
    !publicId.startsWith(
      "student-management/assignment-submissions/"
    )
  ) {
    throw new Error(
      "Invalid assignment attachment reference."
    );
  }

  return generateFileUrl(
    publicId,
    resourceType,
    fileType,
    download
  );
}