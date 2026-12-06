"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import {
  requireTeacher,
  requireTeachingAssignment,
} from "@/lib/teacherAuthorization";

import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import TeachingAssignment from "@/models/TeachingAssignment";

import {
  assignmentSchema,
  assignmentStatusUpdateSchema,
} from "@/validations/assignment";

type ActionState = {
  success: boolean;
  message: string;
};

class AssignmentError extends Error {}

// VALIDATE FORM DATA

function validateAssignment(formData: FormData) {
  return assignmentSchema.safeParse({
    teachingAssignment: formData.get("teachingAssignment"),
    title: formData.get("title"),
    description: formData.get("description"),
    dueDate: formData.get("dueDate"),
    maxMarks: formData.get("maxMarks"),
    status: formData.get("status"),
  });
}

// REVALIDATE PAGES

function refreshPages() {
  revalidatePath("/teacher/assignments");
  revalidatePath("/student/assignments");
  revalidatePath("/teacher");
  revalidatePath("/student");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof AssignmentError) {
    return {
      success: false,
      message: error.message,
    };
  }

  console.error("Assignment error:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// FIND ASSIGNMENT OWNED BY LOGGED-IN TEACHER

async function findOwnedAssignment(
  assignmentId: string,
  teacherId: string
) {
  if (!mongoose.isValidObjectId(assignmentId)) {
    throw new AssignmentError("Invalid assignment ID.");
  }

  const assignment = await Assignment.findById(
    assignmentId
  );

  if (!assignment) {
    throw new AssignmentError("Assignment not found.");
  }

  const teachingAssignment =
    await TeachingAssignment.exists({
      _id: assignment.teachingAssignment,
      teacher: teacherId,
    });

  if (!teachingAssignment) {
    throw new AssignmentError(
      "You are not authorized to manage this assignment."
    );
  }

  return assignment;
}

// CREATE ASSIGNMENT

export async function createAssignment(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const result = validateAssignment(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const data = result.data;

  await requireTeachingAssignment(
    data.teachingAssignment
  );

  try {
    await connectDB();

    const dueDate = new Date(data.dueDate);

    if (dueDate.getTime() <= Date.now()) {
      throw new AssignmentError(
        "Due date must be in the future."
      );
    }

    if (data.status === "CLOSED") {
      throw new AssignmentError(
        "A new assignment cannot be created with Closed status."
      );
    }

    await Assignment.create({
      teachingAssignment: data.teachingAssignment,
      title: data.title,
      description: data.description,
      dueDate,
      maxMarks: data.maxMarks,
      status: data.status,
    });

    refreshPages();

    return {
      success: true,
      message: "Assignment created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE ASSIGNMENT

export async function updateAssignment(
  id: string,
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  const result = validateAssignment(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const data = result.data;

  try {
    await connectDB();

    const assignment = await findOwnedAssignment(
      id,
      teacher._id.toString()
    );

    // Verify ownership of the selected teaching assignment

    const validTeachingAssignment =
      await TeachingAssignment.exists({
        _id: data.teachingAssignment,
        teacher: teacher._id,
      });

    if (!validTeachingAssignment) {
      throw new AssignmentError(
        "You cannot assign work to this class or subject."
      );
    }

    const dueDate = new Date(data.dueDate);

    // Prevent publishing an expired assignment

    if (
      data.status === "PUBLISHED" &&
      dueDate.getTime() <= Date.now()
    ) {
      throw new AssignmentError(
        "Published assignments must have a future deadline."
      );
    }

    const hasSubmissions = await Submission.exists({
      assignment: id,
    });

    if (hasSubmissions) {
      // Protect class and subject association

      if (
        assignment.teachingAssignment.toString() !==
        data.teachingAssignment
      ) {
        throw new AssignmentError(
          "Cannot change class or subject after students have submitted."
        );
      }

      // Protect maximum marks

      if (assignment.maxMarks !== data.maxMarks) {
        throw new AssignmentError(
          "Cannot change maximum marks after submissions exist."
        );
      }

      // Protect original assignment instructions

      if (
        assignment.title !== data.title ||
        assignment.description !== data.description
      ) {
        throw new AssignmentError(
          "Cannot change assignment instructions after submissions exist."
        );
      }

      // Prevent hiding submitted assignments

      if (data.status === "DRAFT") {
        throw new AssignmentError(
          "Cannot move an assignment with submissions back to Draft."
        );
      }

      // Allow deadline extensions but not reductions

      if (
        dueDate.getTime() <
        assignment.dueDate.getTime()
      ) {
        throw new AssignmentError(
          "Cannot shorten the deadline after submissions exist."
        );
      }
    }

    assignment.teachingAssignment =
      new mongoose.Types.ObjectId(
        data.teachingAssignment
      );

    assignment.title = data.title;
    assignment.description = data.description;
    assignment.dueDate = dueDate;
    assignment.maxMarks = data.maxMarks;
    assignment.status = data.status;

    await assignment.save();

    refreshPages();

    return {
      success: true,
      message: "Assignment updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE ASSIGNMENT

export async function deleteAssignment(
  id: string
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  try {
    await connectDB();

    const assignment = await findOwnedAssignment(
      id,
      teacher._id.toString()
    );

    const hasSubmissions = await Submission.exists({
      assignment: assignment._id,
    });

    if (hasSubmissions) {
      throw new AssignmentError(
        "Cannot delete assignment. Student submissions exist."
      );
    }

    await Assignment.deleteOne({
      _id: assignment._id,
    });

    refreshPages();

    return {
      success: true,
      message: "Assignment deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE ASSIGNMENT STATUS

export async function updateAssignmentStatus(
  id: string,
  status: string
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  const result = assignmentStatusUpdateSchema.safeParse({
    assignment: id,
    status,
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    const assignment = await findOwnedAssignment(
      result.data.assignment,
      teacher._id.toString()
    );

    const newStatus = result.data.status;

    if (
      newStatus === "PUBLISHED" &&
      assignment.dueDate.getTime() <= Date.now()
    ) {
      throw new AssignmentError(
        "Cannot publish an expired assignment. Extend the deadline first."
      );
    }

    if (newStatus === "DRAFT") {
      const hasSubmissions = await Submission.exists({
        assignment: assignment._id,
      });

      if (hasSubmissions) {
        throw new AssignmentError(
          "Cannot move an assignment with submissions back to Draft."
        );
      }
    }

    assignment.status = newStatus;

    await assignment.save();

    refreshPages();

    return {
      success: true,
      message: `Assignment status changed to ${newStatus.toLowerCase()} successfully.`,
    };
  } catch (error) {
    return handleError(error);
  }
}