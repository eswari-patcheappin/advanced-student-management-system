"use server";

import mongoose from "mongoose";
import Subject from "@/models/Subject";
import Department from "@/models/Department";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import { subjectSchema } from "@/validations/subject";
import { revalidatePath } from "next/cache";
import TeachingAssignment from "@/models/TeachingAssignment";
import Result from "@/models/Result";

type ActionState = {
  success: boolean;
  message: string;
};

function validateSubject(formData: FormData) {
  return subjectSchema.safeParse({
    name: formData.get("name"),
    code: formData.get("code"),
    department: formData.get("department"),
    semester: formData.get("semester"),
    credits: formData.get("credits"),
    type: formData.get("type"),
  });
}

function handleError(error: unknown): ActionState {
  if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    return {
      success: false,
      message: "Subject code already exists.",
    };
  }

  console.error(error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

export async function createSubject(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = validateSubject(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Subject.init();

    const department = await Department.exists({
      _id: result.data.department,
    });

    if (!department) {
      return {
        success: false,
        message: "Department does not exist.",
      };
    }

    await Subject.create(result.data);

    revalidatePath("/admin/subjects");

    return {
      success: true,
      message: "Subject created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateSubject(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid subject ID.",
    };
  }

  const result = validateSubject(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    await Subject.init();

    const department = await Department.exists({
      _id: result.data.department,
    });

    if (!department) {
      return {
        success: false,
        message: "Department does not exist.",
      };
    }
    const existingSubject = await Subject.findById(id);

    if (!existingSubject) {
      return {
        success: false,
        message: "Subject not found.",
      };
    }

    const hasAcademicChanges =
      existingSubject.department.toString() !== result.data.department ||
      existingSubject.semester !== result.data.semester;

    if (hasAcademicChanges) {
      const hasAssignments = await TeachingAssignment.exists({
        subject: id,
      });

      if (hasAssignments) {
        return {
          success: false,
          message:
            "Cannot change department or semester while teaching assignments exist.",
        };
      }
    }
    const subject = await Subject.findByIdAndUpdate(id, result.data, {
      new: true,
      runValidators: true,
    });

    if (!subject) {
      return {
        success: false,
        message: "Subject not found.",
      };
    }

    revalidatePath("/admin/subjects");
    revalidatePath("/admin/teaching-assignments");
    revalidatePath("/teacher/classes");
    revalidatePath("/student/subjects");

    return {
      success: true,
      message: "Subject updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteSubject(id: string): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid subject ID.",
    };
  }

  try {
    await connectDB();
    const hasAssignments = await TeachingAssignment.exists({
      subject: id,
    });

    if (hasAssignments) {
      return {
        success: false,
        message:
          "Cannot delete subject. Teaching assignments are linked to this subject.",
      };
    }
    const hasResults = await Result.exists({
      "subjects.subject": id,
    });

    if (hasResults) {
      return {
        success: false,
        message:
          "Cannot delete subject. Examination results reference this subject.",
      };
    }
    const subject = await Subject.findByIdAndDelete(id);

    if (!subject) {
      return {
        success: false,
        message: "Subject not found.",
      };
    }

    revalidatePath("/admin/subjects");
    revalidatePath("/admin/teaching-assignments");
    revalidatePath("/teacher/classes");

    return {
      success: true,
      message: "Subject deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}
