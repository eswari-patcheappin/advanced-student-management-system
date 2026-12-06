"use server";

import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import Department from "@/models/Department";
import { departmentSchema } from "@/validations/department";
import { revalidatePath } from "next/cache";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import Teacher from "@/models/Teacher";
import Student from "@/models/Student";

type ActionState = {
  success: boolean;
  message: string;
};

function validateDepartment(formData: FormData) {
  return departmentSchema.safeParse({
    name: formData.get("name"),
    code: formData.get("code"),
    description: formData.get("description") ?? "",
  });
}

function handleError(error: unknown): ActionState {
  if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    return {
      success: false,
      message: "Department name or code already exists.",
    };
  }

  console.error(error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

export async function createDepartment(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = validateDepartment(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Department.init();

    const existing = await Department.findOne({
      $or: [{ name: result.data.name }, { code: result.data.code }],
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (existing) {
      return {
        success: false,
        message: "Department name or code already exists.",
      };
    }

    await Department.create(result.data);

    revalidatePath("/admin/departments");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Department created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateDepartment(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid department ID.",
    };
  }

  const result = validateDepartment(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Department.init();

    const existing = await Department.findOne({
      _id: { $ne: id },
      $or: [{ name: result.data.name }, { code: result.data.code }],
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (existing) {
      return {
        success: false,
        message: "Department name or code already exists.",
      };
    }

    const department = await Department.findByIdAndUpdate(id, result.data, {
      runValidators: true,
      new: true,
    });

    if (!department) {
      return {
        success: false,
        message: "Department not found.",
      };
    }

    revalidatePath("/admin/departments");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Department updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteDepartment(id: string): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid department ID.",
    };
  }

  try {
    await connectDB();
    const existingClass = await Class.exists({
      department: id,
    });

    if (existingClass) {
      return {
        success: false,
        message: "Cannot delete department because classes are assigned to it.",
      };
    }
    const existingSubject = await Subject.exists({
      department: id,
    });

    if (existingSubject) {
      return {
        success: false,
        message:
          "Cannot delete department because subjects are assigned to it.",
      };
    }
    const existingTeacher = await Teacher.exists({
      department: id,
    });

    if (existingTeacher) {
      return {
        success: false,
        message:
          "Cannot delete department because teachers are assigned to it.",
      };
    }
    const existingStudent = await Student.exists({
      department: id,
    });

    if (existingStudent) {
      return {
        success: false,
        message:
          "Cannot delete department because students are assigned to it.",
      };
    }
    const department = await Department.findByIdAndDelete(id);

    if (!department) {
      return {
        success: false,
        message: "Department not found.",
      };
    }

    revalidatePath("/admin/departments");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Department deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}
