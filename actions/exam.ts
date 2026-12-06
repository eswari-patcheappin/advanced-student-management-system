
"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import Result from "@/models/Result";
import Marks from "@/models/Marks";

import {
  examSchema,
  examStatusUpdateSchema,
} from "@/validations/exam";

type ActionState = {
  success: boolean;
  message: string;
};

class ExamError extends Error {}

// GET FORM DATA

function getExamData(formData: FormData) {
  return {
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    type: formData.get("type"),
    academicYear: formData.get("academicYear"),
    semester: formData.get("semester"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
  };
}

// REVALIDATE PAGES

function refreshPages() {
  revalidatePath("/admin/exams");
  revalidatePath("/admin/exams/[id]/schedule", "page");
  revalidatePath("/admin");
  revalidatePath("/teacher/exams");
  revalidatePath("/student/exams");
  revalidatePath("/teacher/marks");
  revalidatePath("/admin/results");
  revalidatePath("/student/results");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof ExamError) {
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
        "An exam with this name, academic year and semester already exists.",
    };
  }

  console.error("Exam operation failed:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// CREATE EXAM

export async function createExam(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireRole("ADMIN");

  const result = examSchema.safeParse(
    getExamData(formData)
  );

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Exam.init();

    const data = result.data;

    const existingExam = await Exam.exists({
      name: data.name,
      academicYear: data.academicYear,
      semester: data.semester,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (existingExam) {
      throw new ExamError(
        "An exam with this name already exists for the selected semester.",
      );
    }

    await Exam.create({
      name: data.name,
      description: data.description,
      type: data.type,
      academicYear: data.academicYear,
      semester: data.semester,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      status: "DRAFT",
      createdBy: session.user.id,
    });

    refreshPages();

    return {
      success: true,
      message: "Exam created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE EXAM

export async function updateExam(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  const result = examSchema.safeParse(
    getExamData(formData)
  );

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Exam.init();

    const data = result.data;

    const exam = await Exam.findById(id);

    if (!exam) {
      throw new ExamError("Exam not found.");
    }

    if (exam.status !== "DRAFT") {
      throw new ExamError(
        "Only draft examinations can be edited."
      );
    }

    // PREVENT DUPLICATE EXAMS

    const duplicateExam = await Exam.exists({
      _id: { $ne: id },
      name: data.name,
      academicYear: data.academicYear,
      semester: data.semester,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (duplicateExam) {
      throw new ExamError(
        "Another exam with this name already exists."
      );
    }

    // PROTECT EXISTING EXAM SCHEDULES

    const hasSchedules = await ExamSchedule.exists({
      exam: id,
    });

    const academicDetailsChanged =
      exam.academicYear !== data.academicYear ||
      exam.semester !== data.semester;

    if (hasSchedules && academicDetailsChanged) {
      throw new ExamError(
        "Cannot change academic year or semester while exam schedules exist.",
      );
    }

    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    // CHECK EXISTING SCHEDULE DATES

    const invalidSchedule = await ExamSchedule.exists({
      exam: id,

      $or: [
        {
          examDate: { $lt: startDate },
        },
        {
          examDate: { $gt: endDate },
        },
      ],
    });

    if (invalidSchedule) {
      throw new ExamError(
        "Existing subject examinations fall outside the selected date range.",
      );
    }

    // UPDATE DRAFT EXAM

    const updatedExam = await Exam.findOneAndUpdate(
      {
        _id: id,
        status: "DRAFT",
      },
      {
        $set: {
          name: data.name,
          description: data.description,
          type: data.type,
          academicYear: data.academicYear,
          semester: data.semester,
          startDate,
          endDate,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedExam) {
      throw new ExamError(
        "Exam status has changed. Please refresh and try again.",
      );
    }

    refreshPages();

    return {
      success: true,
      message: "Exam updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE EXAM

export async function deleteExam(
  id: string
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  try {
    await connectDB();

    const exam = await Exam.findById(id);

    if (!exam) {
      throw new ExamError("Exam not found.");
    }

    if (exam.status !== "DRAFT") {
      throw new ExamError(
        "Only draft examinations can be deleted."
      );
    }

    // CHECK EXAM SCHEDULE DEPENDENCY

    const hasSchedules = await ExamSchedule.exists({
      exam: id,
    });

    if (hasSchedules) {
      throw new ExamError(
        "Cannot delete exam. Remove all subject schedules first.",
      );
    }

    // CHECK RESULT DEPENDENCY BEFORE DELETION

    const hasResults = await Result.exists({
      exam: id,
    });

    if (hasResults) {
      throw new ExamError(
        "Cannot delete examination. Student results already exist.",
      );
    }

    // DELETE ONLY AFTER ALL VALIDATIONS PASS

    const deletedExam = await Exam.findOneAndDelete({
      _id: id,
      status: "DRAFT",
    });

    if (!deletedExam) {
      throw new ExamError(
        "Exam could not be deleted. Please refresh and try again.",
      );
    }

    refreshPages();

    return {
      success: true,
      message: "Exam deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE EXAM STATUS

export async function updateExamStatus(
  id: string,
  status: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = examStatusUpdateSchema.safeParse({
    examId: id,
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

    const exam = await Exam.findById(id);

    if (!exam) {
      throw new ExamError("Exam not found.");
    }

    const newStatus = result.data.status;

    if (exam.status === newStatus) {
      return {
        success: true,
        message: "Exam status is already up to date.",
      };
    }

    // ALLOWED STATUS TRANSITIONS

    const allowedTransitions: Record<string, string[]> = {
      DRAFT: ["PUBLISHED", "CANCELLED"],
      PUBLISHED: ["COMPLETED", "CANCELLED"],
      COMPLETED: [],
      CANCELLED: [],
    };

    if (
      !allowedTransitions[exam.status]?.includes(
        newStatus
      )
    ) {
      throw new ExamError(
        `Cannot change exam status from ${exam.status} to ${newStatus}.`,
      );
    }

    // CURRENT DATE IN INDIA

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    // PUBLISH VALIDATION

    if (newStatus === "PUBLISHED") {
      const scheduleCount =
        await ExamSchedule.countDocuments({
          exam: id,
        });

      if (scheduleCount === 0) {
        throw new ExamError(
          "Add at least one subject schedule before publishing the exam.",
        );
      }

      const startDate = exam.startDate
        .toISOString()
        .slice(0, 10);

      if (startDate < today) {
        throw new ExamError(
          "Cannot publish an exam whose start date has already passed.",
        );
      }
    }

    // COMPLETE VALIDATION

    if (newStatus === "COMPLETED") {
      const endDate = exam.endDate
        .toISOString()
        .slice(0, 10);

      if (today <= endDate) {
        throw new ExamError(
          "Exam can be completed only after its end date."
        );
      }
    }

    // CANCEL VALIDATION BEFORE UPDATING STATUS

    if (newStatus === "CANCELLED") {
      const schedules = await ExamSchedule.find({
        exam: id,
      }).select("_id");

      const hasMarks = await Marks.exists({
        examSchedule: {
          $in: schedules.map(
            (schedule) => schedule._id
          ),
        },
      });

      if (hasMarks) {
        throw new ExamError(
          "Cannot cancel examination. Student marks already exist.",
        );
      }

      const hasResults = await Result.exists({
        exam: id,
      });

      if (hasResults) {
        throw new ExamError(
          "Cannot cancel examination. Student results already exist.",
        );
      }
    }

    // SAVE STATUS ONLY AFTER ALL VALIDATIONS PASS

    const updatedExam = await Exam.findOneAndUpdate(
      {
        _id: id,
        status: exam.status,
      },
      {
        $set: {
          status: newStatus,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedExam) {
      throw new ExamError(
        "Exam status has changed. Please refresh and try again.",
      );
    }

    refreshPages();

    return {
      success: true,
      message: `Exam ${newStatus.toLowerCase()} successfully.`,
    };
  } catch (error) {
    return handleError(error);
  }
}
