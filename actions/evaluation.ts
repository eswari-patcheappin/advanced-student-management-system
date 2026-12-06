"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireTeacher } from "@/lib/teacherAuthorization";

import {
  generateAssignmentAttachmentUrl,
} from "@/lib/cloudinaryUpload";

import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import TeachingAssignment from "@/models/TeachingAssignment";

import { evaluationSchema } from "@/validations/assignment";

// TYPES

type ActionState = {
  success: boolean;
  message: string;
};

type AttachmentActionState = {
  success: boolean;
  message: string;
  url?: string;
};

// EVALUATE STUDENT SUBMISSION

export async function evaluateSubmission(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  const rawMarks = formData.get("marks");

  if (
    typeof rawMarks !== "string" ||
    !rawMarks.trim()
  ) {
    return {
      success: false,
      message: "Please enter marks.",
    };
  }

  const result = evaluationSchema.safeParse({
    submission: formData.get("submission"),
    marks: rawMarks,
    feedback: formData.get("feedback") ?? "",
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

    // FIND STUDENT SUBMISSION

    const submission = await Submission.findById(
      data.submission
    );

    if (!submission) {
      return {
        success: false,
        message: "Submission not found.",
      };
    }

    // FIND ASSIGNMENT

    const assignment = await Assignment.findById(
      submission.assignment
    );

    if (!assignment) {
      return {
        success: false,
        message: "Assignment not found.",
      };
    }

    // VERIFY TEACHER OWNERSHIP

    const teachingAssignment =
      await TeachingAssignment.exists({
        _id: assignment.teachingAssignment,
        teacher: teacher._id,
      });

    if (!teachingAssignment) {
      return {
        success: false,
        message:
          "You are not authorized to evaluate this submission.",
      };
    }

    // VALIDATE MAXIMUM MARKS

    if (data.marks > assignment.maxMarks) {
      return {
        success: false,
        message: `Marks cannot exceed ${assignment.maxMarks}.`,
      };
    }

    // SAVE EVALUATION

    const updatedSubmission =
      await Submission.findOneAndUpdate(
        {
          _id: submission._id,
          updatedAt: submission.updatedAt,
        },
        {
          $set: {
            marks: data.marks,
            feedback: data.feedback,
            status: "EVALUATED",
            evaluatedBy: teacher._id,
            evaluatedAt: new Date(),
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedSubmission) {
      return {
        success: false,
        message:
          "The submission has changed. Refresh the page and review it again.",
      };
    }

    // REFRESH RELATED PAGES

    revalidatePath("/teacher/assignments");

    revalidatePath(
      `/teacher/assignments/${assignment._id}/submissions`
    );

    revalidatePath("/student/assignments");
    revalidatePath("/teacher");
    revalidatePath("/student");

    return {
      success: true,
      message: "Submission evaluated successfully.",
    };
  } catch (error) {
    console.error("Evaluation error:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

// VIEW OR DOWNLOAD STUDENT ATTACHMENT

export async function getTeacherSubmissionUrl(
  submissionId: string,
  download = false
): Promise<AttachmentActionState> {
  const { teacher } = await requireTeacher();

  try {
    await connectDB();

    // VALIDATE SUBMISSION ID

    if (
      typeof submissionId !== "string" ||
      !mongoose.Types.ObjectId.isValid(
        submissionId
      )
    ) {
      return {
        success: false,
        message: "Invalid submission ID.",
      };
    }

    if (typeof download !== "boolean") {
      return {
        success: false,
        message: "Invalid attachment request.",
      };
    }

    // FIND STUDENT SUBMISSION

    const submission = await Submission.findById(
      submissionId
    );

    if (!submission) {
      return {
        success: false,
        message: "Submission not found.",
      };
    }

    // FIND RELATED ASSIGNMENT

    const assignment = await Assignment.findById(
      submission.assignment
    );

    if (!assignment) {
      return {
        success: false,
        message: "Assignment not found.",
      };
    }

    // VERIFY TEACHER OWNERSHIP

    const teachingAssignment =
      await TeachingAssignment.exists({
        _id: assignment.teachingAssignment,
        teacher: teacher._id,
      });

    if (!teachingAssignment) {
      return {
        success: false,
        message:
          "You are not authorized to access this attachment.",
      };
    }

    // CHECK ATTACHMENT AVAILABILITY

    if (!submission.attachmentPublicId) {
      return {
        success: false,
        message:
          "No attachment is available for this submission.",
      };
    }

    // VALIDATE CLOUDINARY RESOURCE TYPE

    const resourceType =
      submission.attachmentResourceType;

    if (
      resourceType !== "image" &&
      resourceType !== "raw"
    ) {
      return {
        success: false,
        message: "Invalid attachment resource type.",
      };
    }

    // VERIFY AUTHENTICATED DELIVERY TYPE

    if (
      submission.attachmentDeliveryType !==
      "authenticated"
    ) {
      return {
        success: false,
        message: "Invalid attachment delivery type.",
      };
    }

    // GENERATE SECURE CLOUDINARY URL

    const url =
      generateAssignmentAttachmentUrl(
        submission.attachmentPublicId,
        resourceType,
        submission.attachmentFileType,
        download
      );

    if (!url) {
      return {
        success: false,
        message:
          "Unable to generate attachment URL.",
      };
    }

    return {
      success: true,
      message: download
        ? "Attachment ready to download."
        : "Attachment ready to view.",
      url,
    };
  } catch (error) {
    console.error(
      "Teacher submission attachment error:",
      error
    );

    return {
      success: false,
      message:
        "Unable to access attachment. Please try again.",
    };
  }
}