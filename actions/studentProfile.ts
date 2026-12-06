"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";

import cloudinary from "@/lib/cloudinary";
import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import Student from "@/models/Student";

type ActionState = {
  success: boolean;
  message: string;
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const PROFILE_FOLDER = "edumanage/student-profiles";

// VALIDATE IMAGE CONTENT

function isValidImage(buffer: Buffer, type: string) {
  if (type === "image/jpeg") {
    return (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (type === "image/png") {
    return buffer
      .subarray(0, 8)
      .equals(
        Buffer.from([
          137, 80, 78, 71, 13, 10, 26, 10,
        ])
      );
  }

  if (type === "image/webp") {
    return (
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }

  return false;
}

// DELETE CLOUDINARY IMAGE

async function deleteCloudinaryImage(
  publicId: string,
  studentId: string
) {
  if (
    !publicId.startsWith(
      `${PROFILE_FOLDER}/${studentId}/`
    )
  ) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: "authenticated",
      invalidate: true,
    });
  } catch {
    console.error("Profile image cleanup failed.");
  }
}

// UPLOAD PROFILE IMAGE

export async function uploadProfileImage(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { student } = await requireStudent();

  const image = formData.get("image");

  // VALIDATE FILE

  if (!(image instanceof File) || image.size === 0) {
    return {
      success: false,
      message: "Please select an image.",
    };
  }

  if (!ALLOWED_TYPES.includes(image.type)) {
    return {
      success: false,
      message: "Only JPG, PNG and WEBP images are allowed.",
    };
  }

  if (image.size > MAX_FILE_SIZE) {
    return {
      success: false,
      message: "Image size must not exceed 2 MB.",
    };
  }

  const studentId = student._id.toString();

  let uploadedPublicId = "";

  try {
    await connectDB();

    const buffer = Buffer.from(
      await image.arrayBuffer()
    );

    if (!isValidImage(buffer, image.type)) {
      return {
        success: false,
        message: "Invalid image file.",
      };
    }

    // FETCH EXISTING PROFILE IMAGE

    const existingStudent = await Student.findById(
      studentId
    ).select("profileImage");

    if (!existingStudent) {
      return {
        success: false,
        message: "Student profile not found.",
      };
    }

    const oldImage =
      existingStudent.profileImage ?? "";

    // UPLOAD TO CLOUDINARY

    const uploadResult = await cloudinary.uploader.upload(
      `data:${image.type};base64,${buffer.toString("base64")}`,
      {
        public_id:
          `${PROFILE_FOLDER}/${studentId}/${randomUUID()}`,

        resource_type: "image",

        type: "authenticated",

        overwrite: false,

        transformation: [
          {
            width: 400,
            height: 400,
            crop: "fill",
            gravity: "auto",
          },
        ],

        format: "webp",
      }
    );

    uploadedPublicId = uploadResult.public_id;

    // UPDATE MONGODB

    const updatedStudent = await Student.findOneAndUpdate(
      {
        _id: studentId,
        profileImage: oldImage,
      },
      {
        $set: {
          profileImage: uploadedPublicId,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedStudent) {
      await deleteCloudinaryImage(
        uploadedPublicId,
        studentId
      );

      return {
        success: false,
        message:
          "Profile was changed. Please refresh and try again.",
      };
    }

    // DELETE PREVIOUS IMAGE AFTER DATABASE UPDATE

    if (oldImage) {
      await deleteCloudinaryImage(
        oldImage,
        studentId
      );
    }

  } catch {
    // Do not delete an image here because the database
    // update may have succeeded before a connection error.

    console.error("Profile image upload failed.");

    return {
      success: false,
      message:
        "Unable to upload profile image. Please try again.",
    };
  }

  revalidatePath("/student/profile");
  revalidatePath("/student");

  return {
    success: true,
    message: "Profile image updated successfully.",
  };
}

// REMOVE PROFILE IMAGE

export async function removeProfileImage(): Promise<ActionState> {
  const { student } = await requireStudent();

  const studentId = student._id.toString();

  try {
    await connectDB();

    // CLEAR IMAGE REFERENCE AND RETURN PREVIOUS RECORD

    const previousStudent = await Student.findOneAndUpdate(
      {
        _id: studentId,
        profileImage: {
          $exists: true,
          $nin: ["", null],
        },
      },
      {
        $set: {
          profileImage: "",
        },
      },
      {
        new: false,
        runValidators: true,
      }
    );

    if (!previousStudent) {
      return {
        success: false,
        message: "No profile image is available to remove.",
      };
    }

    // DELETE IMAGE FROM CLOUDINARY

    await deleteCloudinaryImage(
      previousStudent.profileImage,
      studentId
    );

  } catch {
    console.error("Profile image removal failed.");

    return {
      success: false,
      message: "Unable to remove profile image.",
    };
  }

  revalidatePath("/student/profile");
  revalidatePath("/student");

  return {
    success: true,
    message: "Profile image removed successfully.",
  };
}