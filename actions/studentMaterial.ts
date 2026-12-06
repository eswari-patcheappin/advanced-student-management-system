"use server";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import StudyMaterial from "@/models/StudyMaterial";
import TeachingAssignment from "@/models/TeachingAssignment";

import {
  generateStudyMaterialUrl,
} from "@/lib/cloudinaryUpload";

export async function getStudentMaterialUrl(
  id: string,
  download = false
): Promise<{
  success: boolean;
  message: string;
  url?: string;
}> {
  const { student } = await requireStudent();

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid study material ID.",
    };
  }

  try {
    await connectDB();

    // Only published materials

    const material = await StudyMaterial.findOne({
      _id: id,
      status: "PUBLISHED",
    });

    if (!material) {
      return {
        success: false,
        message: "Study material not available.",
      };
    }

    // Verify student belongs to the assigned class

    const teachingAssignment =
      await TeachingAssignment.exists({
        _id: material.teachingAssignment,
        class: student.class,
      });

    if (!teachingAssignment) {
      return {
        success: false,
        message:
          "You are not authorized to access this material.",
      };
    }

    // Generate temporary access URL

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
    console.error(
      "Student material access error:",
      error
    );

    return {
      success: false,
      message: "Unable to access study material.",
    };
  }
}