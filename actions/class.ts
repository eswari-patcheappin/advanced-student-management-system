"use server";

import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import { revalidatePath } from "next/cache";

import Class from "@/models/Class";
import Department from "@/models/Department";
import Student from "@/models/Student";
import TeachingAssignment from "@/models/TeachingAssignment";
import Result from "@/models/Result";
import LeaveRequest from "@/models/LeaveRequest";
import Announcement from "@/models/Announcement";

import { classSchema } from "@/validations/class";

type ActionState = {
  success: boolean;
  message: string;
};

// VALIDATE CLASS DATA

function validateClass(formData: FormData) {
  return classSchema.safeParse({
    name: formData.get("name"),
    department: formData.get("department"),
    year: formData.get("year"),
    section: formData.get("section"),
    academicYear: formData.get("academicYear"),
  });
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    return {
      success: false,
      message: "This class already exists.",
    };
  }

  console.error(error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// REFRESH RELATED PAGES

function refreshPages() {
  revalidatePath("/admin/classes");
  revalidatePath("/admin");
  revalidatePath("/admin/teaching-assignments");
  revalidatePath("/teacher/classes");

  // LEAVE MANAGEMENT
  revalidatePath("/admin/leaves");
  revalidatePath("/teacher/leaves");
  revalidatePath("/student/leaves");

  // ANNOUNCEMENT MANAGEMENT
  revalidatePath("/teacher/announcements");
  revalidatePath("/student/notifications");
}

// CREATE CLASS

export async function createClass(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = validateClass(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    await Class.init();

    const department = await Department.exists({
      _id: result.data.department,
    });

    if (!department) {
      return {
        success: false,
        message: "Department does not exist.",
      };
    }

    await Class.create(result.data);

    refreshPages();

    return {
      success: true,
      message: "Class created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE CLASS

export async function updateClass(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid class ID.",
    };
  }

  const result = validateClass(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    await Class.init();

    const department = await Department.exists({
      _id: result.data.department,
    });

    if (!department) {
      return {
        success: false,
        message: "Department does not exist.",
      };
    }

    // CHECK WHETHER CLASS EXISTS

    const existingClass = await Class.findById(id);

    if (!existingClass) {
      return {
        success: false,
        message: "Class not found.",
      };
    }

    // CHECK ACADEMIC CHANGES

    const hasAcademicChanges =
      existingClass.department.toString() !==
        result.data.department ||
      existingClass.year !== result.data.year ||
      existingClass.academicYear !==
        result.data.academicYear;

    if (hasAcademicChanges) {
      const hasAssignments =
        await TeachingAssignment.exists({
          class: id,
        });

      if (hasAssignments) {
        return {
          success: false,
          message:
            "Cannot change department, year or academic year while teaching assignments exist.",
        };
      }
    }

    // PREVENT DEPARTMENT CHANGES
    // WHEN STUDENTS ARE ASSIGNED

    if (
      existingClass.department.toString() !==
      result.data.department
    ) {
      const existingStudent = await Student.exists({
        class: id,
      });

      if (existingStudent) {
        return {
          success: false,
          message:
            "Cannot change department because students are assigned to this class.",
        };
      }
    }

    // UPDATE CLASS

    const updatedClass = await Class.findByIdAndUpdate(
      id,
      result.data,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedClass) {
      return {
        success: false,
        message: "Class not found.",
      };
    }

    refreshPages();

    return {
      success: true,
      message: "Class updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE CLASS

export async function deleteClass(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid class ID.",
    };
  }

  try {
    await connectDB();

    // DEPENDENCY 1: TEACHING ASSIGNMENTS

    const hasAssignments =
      await TeachingAssignment.exists({
        class: id,
      });

    if (hasAssignments) {
      return {
        success: false,
        message:
          "Cannot delete class. Teaching assignments are linked to this class.",
      };
    }

    // DEPENDENCY 2: STUDENTS

    const existingStudent = await Student.exists({
      class: id,
    });

    if (existingStudent) {
      return {
        success: false,
        message:
          "Cannot delete class because students are assigned to it.",
      };
    }

    // DEPENDENCY 3: EXAMINATION RESULTS

    const hasResults = await Result.exists({
      class: id,
    });

    if (hasResults) {
      return {
        success: false,
        message:
          "Cannot delete class. Examination results exist for this class.",
      };
    }

    // DEPENDENCY 4: LEAVE REQUESTS

    const hasLeaveRequests = await LeaveRequest.exists({
      class: id,
    });

    if (hasLeaveRequests) {
      return {
        success: false,
        message:
          "Cannot delete class. Student leave records exist for this class.",
      };
    }

    // DEPENDENCY 5: ANNOUNCEMENTS

    const hasAnnouncements = await Announcement.exists({
      class: id,
    });

    if (hasAnnouncements) {
      return {
        success: false,
        message:
          "Cannot delete class. Announcements exist for this class.",
      };
    }

    // DELETE CLASS
    // ONLY AFTER ALL DEPENDENCY CHECKS PASS

    const deletedClass = await Class.findByIdAndDelete(id);

    if (!deletedClass) {
      return {
        success: false,
        message: "Class not found.",
      };
    }

    refreshPages();

    return {
      success: true,
      message: "Class deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}