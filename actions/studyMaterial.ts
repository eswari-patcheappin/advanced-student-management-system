"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";

import {
  requireTeacher,
  requireTeachingAssignment,
} from "@/lib/teacherAuthorization";

import {
  uploadStudyMaterial,
  deleteStudyMaterialFile,
  generateStudyMaterialUrl,
} from "@/lib/cloudinaryUpload";

import StudyMaterial from "@/models/StudyMaterial";
import TeachingAssignment from "@/models/TeachingAssignment";

import {
  createStudyMaterialSchema,
  updateStudyMaterialSchema,
  studyMaterialStatusSchema,
} from "@/validations/studyMaterial";

type ActionState = {
  success: boolean;
  message: string;
};

class StudyMaterialError extends Error {}

// REFRESH RELATED PAGES

function refreshPages() {
  revalidatePath("/teacher/materials");
  revalidatePath("/student/materials");
  revalidatePath("/teacher");
  revalidatePath("/student");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof StudyMaterialError) {
    return {
      success: false,
      message: error.message,
    };
  }

  console.error("Study material error:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// VERIFY MATERIAL OWNERSHIP

async function findOwnedMaterial(
  materialId: string,
  teacherId: string
) {
  if (!mongoose.isValidObjectId(materialId)) {
    throw new StudyMaterialError(
      "Invalid study material ID."
    );
  }

  const material = await StudyMaterial.findOne({
    _id: materialId,
    uploadedBy: teacherId,
  });

  if (!material) {
    throw new StudyMaterialError(
      "Study material not found or access denied."
    );
  }

  const teachingAssignment =
    await TeachingAssignment.exists({
      _id: material.teachingAssignment,
      teacher: teacherId,
    });

  if (!teachingAssignment) {
    throw new StudyMaterialError(
      "You are not authorized to manage this material."
    );
  }

  return material;
}

// CREATE STUDY MATERIAL

export async function createStudyMaterial(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireTeacher();

  const result = createStudyMaterialSchema.safeParse({
    teachingAssignment: formData.get(
      "teachingAssignment"
    ),
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    status: formData.get("status"),
    file: formData.get("file"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const data = result.data;

  const { teacher } =
    await requireTeachingAssignment(
      data.teachingAssignment
    );

  let uploadedFile:
    | Awaited<ReturnType<typeof uploadStudyMaterial>>
    | null = null;

  try {
    await connectDB();
    await StudyMaterial.init();

    // Upload file to Cloudinary

    uploadedFile = await uploadStudyMaterial(
      data.file
    );

    // Save metadata in MongoDB

    await StudyMaterial.create({
      teachingAssignment: data.teachingAssignment,
      title: data.title,
      description: data.description,
      status: data.status,
      uploadedBy: teacher._id,

      ...uploadedFile,
    });

  } catch (error) {
    // Remove uploaded file if database save fails

    if (uploadedFile) {
      try {
        await deleteStudyMaterialFile(
          uploadedFile.publicId,
          uploadedFile.resourceType
        );
      } catch (cleanupError) {
        console.error(
          "Cloudinary cleanup failed:",
          uploadedFile.publicId,
          cleanupError
        );
      }
    }

    return handleError(error);
  }

  refreshPages();

  return {
    success: true,
    message: "Study material uploaded successfully.",
  };
}

// UPDATE STUDY MATERIAL

export async function updateStudyMaterial(
  id: string,
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  const result = updateStudyMaterialSchema.safeParse({
    teachingAssignment: formData.get(
      "teachingAssignment"
    ),
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    status: formData.get("status"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const data = result.data;

  try {
    await connectDB();

    const material = await findOwnedMaterial(
      id,
      teacher._id.toString()
    );

    const validTeachingAssignment =
      await TeachingAssignment.exists({
        _id: data.teachingAssignment,
        teacher: teacher._id,
      });

    if (!validTeachingAssignment) {
      throw new StudyMaterialError(
        "You cannot upload materials for this class or subject."
      );
    }

    material.teachingAssignment =
      new mongoose.Types.ObjectId(
        data.teachingAssignment
      );

    material.title = data.title;
    material.description = data.description;
    material.status = data.status;

    await material.save();

    refreshPages();

    return {
      success: true,
      message: "Study material updated successfully.",
    };

  } catch (error) {
    return handleError(error);
  }
}

// UPDATE MATERIAL STATUS

export async function updateStudyMaterialStatus(
  id: string,
  status: string
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  const result =
    studyMaterialStatusSchema.safeParse(status);

  if (!result.success) {
    return {
      success: false,
      message: "Invalid study material status.",
    };
  }

  try {
    await connectDB();

    const material = await findOwnedMaterial(
      id,
      teacher._id.toString()
    );

    material.status = result.data;

    await material.save();

    refreshPages();

    return {
      success: true,
      message:
        result.data === "PUBLISHED"
          ? "Study material published successfully."
          : "Study material moved to draft.",
    };

  } catch (error) {
    return handleError(error);
  }
}

// DELETE STUDY MATERIAL

export async function deleteStudyMaterial(
  id: string
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  try {
    await connectDB();

    const material = await findOwnedMaterial(
      id,
      teacher._id.toString()
    );

    // Hide material from students before deletion

    material.status = "DRAFT";

    await material.save();

    // Delete actual file from Cloudinary

    await deleteStudyMaterialFile(
      material.publicId,
      material.resourceType
    );

    // Delete metadata from MongoDB

    await StudyMaterial.deleteOne({
      _id: material._id,
      uploadedBy: teacher._id,
    });

    refreshPages();

    return {
      success: true,
      message: "Study material deleted successfully.",
    };

  } catch (error) {
    refreshPages();

    return handleError(error);
  }
}

// TEACHER FILE ACCESS

export async function getTeacherMaterialUrl(
  id: string,
  download = false
): Promise<{
  success: boolean;
  message: string;
  url?: string;
}> {
  const { teacher } = await requireTeacher();

  try {
    await connectDB();

    const material = await findOwnedMaterial(
      id,
      teacher._id.toString()
    );

    const url = generateStudyMaterialUrl(
      material.publicId,
      material.resourceType,
      material.fileType,
      download
    );

    return {
      success: true,
      message: "File access granted.",
      url,
    };

  } catch (error) {
    return handleError(error);
  }
}