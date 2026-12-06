"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import {
  uploadAssignmentAttachment,
  deleteAssignmentAttachment,
  generateAssignmentAttachmentUrl,
} from "@/lib/cloudinaryUpload";

import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import TeachingAssignment from "@/models/TeachingAssignment";

import { submissionSchema } from "@/validations/assignment";

type ActionState = {
  success: boolean;
  message: string;
};

type UploadedAttachment = Awaited<
  ReturnType<typeof uploadAssignmentAttachment>
>;

class SubmissionError extends Error {}

// REVALIDATE PAGES

function refreshPages() {
  revalidatePath("/student/assignments");
  revalidatePath("/teacher/assignments");
  revalidatePath("/student");
  revalidatePath("/teacher");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof SubmissionError) {
    return {
      success: false,
      message: error.message,
    };
  }

  if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    return {
      success: false,
      message:
        "A submission already exists. Refresh the page and try again.",
    };
  }

  console.error("Submission error:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// SAFE ATTACHMENT CLEANUP

async function cleanupAttachment(
  publicId: string,
  resourceType: string
) {
  if (!publicId) return;

  if (
    resourceType !== "image" &&
    resourceType !== "raw"
  ) {
    return;
  }

  try {
    // Do not delete a file still referenced in MongoDB.

    const referenced = await Submission.exists({
      attachmentPublicId: publicId,
    });

    if (referenced) return;

    await deleteAssignmentAttachment(
      publicId,
      resourceType
    );
  } catch (error) {
    console.error(
      "Attachment cleanup failed:",
      error
    );
  }
}

// FORMAT ATTACHMENT METADATA

function getAttachmentFields(
  file: UploadedAttachment
) {
  return {
    attachmentUrl: file.fileUrl,
    attachmentPublicId: file.publicId,
    attachmentFileName: file.fileName,
    attachmentResourceType: file.resourceType,
    attachmentDeliveryType: file.deliveryType,
    attachmentFileType: file.fileType,
    attachmentFileSize: file.fileSize,
  };
}

// CREATE OR UPDATE STUDENT SUBMISSION

export async function submitAssignment(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { student } = await requireStudent();

  let uploadedAttachment:
    | UploadedAttachment
    | undefined;

  let databaseSaved = false;

  try {
    await connectDB();
    await Submission.init();

    // VALIDATE ASSIGNMENT ID

    const assignmentId = formData.get("assignment");

    if (
      typeof assignmentId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(assignmentId)
    ) {
      throw new SubmissionError(
        "Invalid assignment ID."
      );
    }

    // FIND ASSIGNMENT

    const assignment = await Assignment.findById(
      assignmentId
    );

    if (!assignment) {
      throw new SubmissionError(
        "Assignment not found."
      );
    }

    // VERIFY STUDENT CLASS

    const teachingAssignment =
      await TeachingAssignment.exists({
        _id: assignment.teachingAssignment,
        class: student.class,
      });

    if (!teachingAssignment) {
      throw new SubmissionError(
        "You are not authorized to submit this assignment."
      );
    }

    // CHECK ASSIGNMENT STATUS

    if (assignment.status !== "PUBLISHED") {
      throw new SubmissionError(
        "This assignment is not accepting submissions."
      );
    }

    // CHECK DEADLINE

    if (assignment.dueDate.getTime() <= Date.now()) {
      throw new SubmissionError(
        "The submission deadline has passed."
      );
    }

    // FIND EXISTING SUBMISSION

    const existingSubmission =
      await Submission.findOne({
        assignment: assignment._id,
        student: student._id,
      });

    if (
      existingSubmission?.status === "EVALUATED"
    ) {
      throw new SubmissionError(
        "Cannot modify an evaluated submission."
      );
    }

    // READ FORM DATA

    const answer = formData.get("answer") ?? "";

    const rawAttachment =
      formData.get("attachment");

    const attachment =
      rawAttachment instanceof File &&
      rawAttachment.size === 0 &&
      rawAttachment.name === ""
        ? undefined
        : rawAttachment ?? undefined;

    // VALIDATE INPUT

    const result = submissionSchema.safeParse({
      assignment: assignmentId,
      answer,
      attachment,
    });

    // ALLOW EXISTING ATTACHMENT TO BE RETAINED
    // WHEN NO NEW ANSWER OR FILE IS PROVIDED

    const retainingExistingAttachment =
      Boolean(
        existingSubmission?.attachmentPublicId
      ) &&
      typeof answer === "string" &&
      answer.trim() === "" &&
      attachment === undefined;

    if (
      !result.success &&
      !retainingExistingAttachment
    ) {
      throw new SubmissionError(
        result.error.issues[0].message
      );
    }

    const finalAnswer = result.success
      ? result.data.answer
      : "";

    // UPLOAD NEW ATTACHMENT

    if (
      result.success &&
      result.data.attachment
    ) {
      uploadedAttachment =
        await uploadAssignmentAttachment(
          result.data.attachment
        );
    }

    // RECHECK ASSIGNMENT AFTER FILE UPLOAD

    const acceptingSubmissions =
      await Assignment.exists({
        _id: assignment._id,
        teachingAssignment:
          assignment.teachingAssignment,
        status: "PUBLISHED",
        dueDate: {
          $gt: new Date(),
        },
      });

    if (!acceptingSubmissions) {
      throw new SubmissionError(
        "This assignment is no longer accepting submissions."
      );
    }

    const stillAuthorized =
      await TeachingAssignment.exists({
        _id: assignment.teachingAssignment,
        class: student.class,
      });

    if (!stillAuthorized) {
      throw new SubmissionError(
        "You are no longer authorized to submit this assignment."
      );
    }

    // UPDATE EXISTING SUBMISSION

    if (existingSubmission) {
      const oldPublicId =
        existingSubmission.attachmentPublicId ?? "";

      const oldResourceType =
        existingSubmission.attachmentResourceType ?? "";

      const updatedSubmission =
        await Submission.findOneAndUpdate(
          {
            _id: existingSubmission._id,
            student: student._id,
            status: "SUBMITTED",
            updatedAt: existingSubmission.updatedAt,
          },
          {
            $set: {
              answer: finalAnswer,
              submittedAt: new Date(),

              ...(uploadedAttachment
                ? getAttachmentFields(
                    uploadedAttachment
                  )
                : {}),
            },
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!updatedSubmission) {
        throw new SubmissionError(
          "Submission has changed or can no longer be modified. Please refresh and try again."
        );
      }

      databaseSaved = true;

      // DELETE OLD FILE AFTER SUCCESSFUL REPLACEMENT

      if (
        uploadedAttachment &&
        oldPublicId &&
        oldPublicId !== uploadedAttachment.publicId
      ) {
        await cleanupAttachment(
          oldPublicId,
          oldResourceType
        );
      }

      refreshPages();

      return {
        success: true,
        message: "Submission updated successfully.",
      };
    }

    // CREATE NEW SUBMISSION

    await Submission.create({
      assignment: assignment._id,
      student: student._id,
      answer: finalAnswer,
      submittedAt: new Date(),
      status: "SUBMITTED",

      ...(uploadedAttachment
        ? getAttachmentFields(uploadedAttachment)
        : {}),
    });

    databaseSaved = true;

    refreshPages();

    return {
      success: true,
      message: "Assignment submitted successfully.",
    };
  } catch (error) {
    // REMOVE NEW UPLOAD IF DATABASE SAVE FAILED

    if (
      uploadedAttachment &&
      !databaseSaved
    ) {
      await cleanupAttachment(
        uploadedAttachment.publicId,
        uploadedAttachment.resourceType
      );
    }

    return handleError(error);
  }
}

// STUDENT VIEW OR DOWNLOAD ATTACHMENT

export async function getStudentSubmissionUrl(
  submissionId: string,
  download = false
): Promise<{
  success: boolean;
  message: string;
  url?: string;
}> {
  const { student } = await requireStudent();

  try {
    await connectDB();

    if (
      !mongoose.Types.ObjectId.isValid(submissionId)
    ) {
      throw new SubmissionError(
        "Invalid submission ID."
      );
    }

    const submission = await Submission.findOne({
      _id: submissionId,
      student: student._id,
    });

    if (!submission) {
      throw new SubmissionError(
        "Submission not found."
      );
    }

    if (!submission.attachmentPublicId) {
      throw new SubmissionError(
        "No attachment is available."
      );
    }

    const resourceType =
      submission.attachmentResourceType;

    if (
      resourceType !== "image" &&
      resourceType !== "raw"
    ) {
      throw new SubmissionError(
        "Invalid attachment resource type."
      );
    }

    const url = generateAssignmentAttachmentUrl(
      submission.attachmentPublicId,
      resourceType,
      submission.attachmentFileType,
      download
    );

    return {
      success: true,
      message: "Attachment URL generated.",
      url,
    };
  } catch (error) {
    return handleError(error);
  }
}