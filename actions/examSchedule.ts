
"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Marks from "@/models/Marks";
import Result from "@/models/Result";

import {
  examScheduleSchema,
  type ExamScheduleInput,
} from "@/validations/examSchedule";

type ActionState = {
  success: boolean;
  message: string;
};

class ScheduleError extends Error {}

// GET FORM DATA

function getScheduleData(formData: FormData) {
  return {
    exam: formData.get("exam"),
    teachingAssignment: formData.get("teachingAssignment"),
    examDate: formData.get("examDate"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    room: formData.get("room"),
    maxMarks: formData.get("maxMarks"),
    passingMarks: formData.get("passingMarks"),
    instructions: formData.get("instructions") ?? "",
  };
}

// REVALIDATE PAGES

function refreshPages(examId: string) {
  revalidatePath("/admin/exams");
  revalidatePath(`/admin/exams/${examId}/schedule`);
  revalidatePath("/teacher/exams");
  revalidatePath("/student/exams");
  revalidatePath("/teacher/marks");
  revalidatePath("/admin/results");
  revalidatePath("/student/results");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof ScheduleError) {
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
      message: "This subject examination is already scheduled.",
    };
  }

  console.error("Exam schedule operation failed:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// BUSINESS RULE VALIDATION

async function validateBusinessRules(
  data: ExamScheduleInput,
  scheduleId?: string,
) {
  const exam = await Exam.findById(data.exam);

  if (!exam) {
    throw new ScheduleError("Exam not found.");
  }

  if (exam.status !== "DRAFT") {
    throw new ScheduleError(
      "Only draft examination schedules can be modified.",
    );
  }

  const assignment = await TeachingAssignment.findById(
    data.teachingAssignment,
  );

  if (!assignment) {
    throw new ScheduleError(
      "Teaching assignment not found.",
    );
  }

  // VALIDATE ACADEMIC YEAR

  if (assignment.academicYear !== exam.academicYear) {
    throw new ScheduleError(
      "Teaching assignment academic year does not match the exam.",
    );
  }

  // VALIDATE SEMESTER

  if (assignment.semester !== exam.semester) {
    throw new ScheduleError(
      "Teaching assignment semester does not match the exam.",
    );
  }

  // VALIDATE EXAM DATE

  const examDate = new Date(data.examDate);

  if (
    examDate < exam.startDate ||
    examDate > exam.endDate
  ) {
    throw new ScheduleError(
      "Subject examination date must fall within the exam date range.",
    );
  }

  // PREVENT DUPLICATE SCHEDULES

  const duplicate = await ExamSchedule.exists({
    exam: data.exam,
    teachingAssignment: data.teachingAssignment,

    ...(scheduleId
      ? { _id: { $ne: scheduleId } }
      : {}),
  });

  if (duplicate) {
    throw new ScheduleError(
      "This subject is already scheduled for the selected teaching assignment.",
    );
  }

  // FIND OVERLAPPING EXAMINATIONS

  const overlappingSchedules = await ExamSchedule.find({
    examDate,

    startTime: {
      $lt: data.endTime,
    },

    endTime: {
      $gt: data.startTime,
    },

    ...(scheduleId
      ? { _id: { $ne: scheduleId } }
      : {}),
  })
    .populate({
      path: "exam",
      model: Exam,
      select: "name status",
    })
    .populate({
      path: "teachingAssignment",
      model: TeachingAssignment,
      select: "teacher class subject",
    });

  for (const schedule of overlappingSchedules) {
    const existingExam = schedule.exam;
    const existingAssignment =
      schedule.teachingAssignment;

    if (!existingExam || !existingAssignment) {
      throw new ScheduleError(
        "An overlapping schedule contains missing references. Contact the administrator.",
      );
    }

    // IGNORE CANCELLED EXAMINATIONS

    if (existingExam.status === "CANCELLED") {
      continue;
    }

    // CLASS CONFLICT

    if (
      existingAssignment.class.toString() ===
      assignment.class.toString()
    ) {
      throw new ScheduleError(
        "The selected class already has an examination during this time.",
      );
    }

    // TEACHER CONFLICT

    if (
      existingAssignment.teacher.toString() ===
      assignment.teacher.toString()
    ) {
      throw new ScheduleError(
        "The assigned teacher already has an examination during this time.",
      );
    }

    // ROOM CONFLICT

    if (schedule.room === data.room) {
      throw new ScheduleError(
        "The examination room is already booked during this time.",
      );
    }
  }
}

// CREATE EXAM SCHEDULE

export async function createExamSchedule(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = examScheduleSchema.safeParse(
    getScheduleData(formData),
  );

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await ExamSchedule.init();

    const data = result.data;

    await validateBusinessRules(data);

    await ExamSchedule.create({
      ...data,
      examDate: new Date(data.examDate),
    });

    refreshPages(data.exam);

    return {
      success: true,
      message: "Exam schedule created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE EXAM SCHEDULE

export async function updateExamSchedule(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid schedule ID.",
    };
  }

  const result = examScheduleSchema.safeParse(
    getScheduleData(formData),
  );

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await ExamSchedule.init();

    const existingSchedule =
      await ExamSchedule.findById(id);

    if (!existingSchedule) {
      throw new ScheduleError(
        "Exam schedule not found.",
      );
    }

    const data = result.data;

    // PREVENT MOVING SCHEDULE TO ANOTHER EXAM

    if (
      existingSchedule.exam.toString() !== data.exam
    ) {
      throw new ScheduleError(
        "A schedule cannot be moved to another examination.",
      );
    }

    // CHECK MARKS DEPENDENCY

    const hasMarks = await Marks.exists({
      examSchedule: id,
    });

    if (hasMarks) {
      throw new ScheduleError(
        "Cannot modify examination schedule. Student marks already exist.",
      );
    }

    // CHECK RESULT DEPENDENCY

    const hasResults = await Result.exists({
      "subjects.examSchedule": id,
    });

    if (hasResults) {
      throw new ScheduleError(
        "Cannot modify examination schedule. Examination results already exist.",
      );
    }

    // VALIDATE BUSINESS RULES

    await validateBusinessRules(data, id);

    // UPDATE ONLY AFTER ALL VALIDATIONS PASS

    const updatedSchedule =
      await ExamSchedule.findByIdAndUpdate(
        id,
        {
          $set: {
            ...data,
            examDate: new Date(data.examDate),
          },
        },
        {
          new: true,
          runValidators: true,
        },
      );

    if (!updatedSchedule) {
      throw new ScheduleError(
        "Exam schedule could not be updated.",
      );
    }

    refreshPages(data.exam);

    return {
      success: true,
      message: "Exam schedule updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE EXAM SCHEDULE

export async function deleteExamSchedule(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid schedule ID.",
    };
  }

  try {
    await connectDB();

    const schedule = await ExamSchedule.findById(id);

    if (!schedule) {
      throw new ScheduleError(
        "Exam schedule not found.",
      );
    }

    // VERIFY EXAM STATUS

    const exam = await Exam.findById(schedule.exam);

    if (!exam || exam.status !== "DRAFT") {
      throw new ScheduleError(
        "Only draft examination schedules can be deleted.",
      );
    }

    // CHECK MARKS DEPENDENCY BEFORE DELETION

    const hasMarks = await Marks.exists({
      examSchedule: id,
    });

    if (hasMarks) {
      throw new ScheduleError(
        "Cannot delete examination schedule. Student marks already exist.",
      );
    }

    // CHECK RESULT DEPENDENCY BEFORE DELETION

    const hasResults = await Result.exists({
      "subjects.examSchedule": id,
    });

    if (hasResults) {
      throw new ScheduleError(
        "Cannot delete examination schedule. Examination results already exist.",
      );
    }

    // DELETE ONLY AFTER ALL VALIDATIONS PASS

    const deletedSchedule =
      await ExamSchedule.findByIdAndDelete(id);

    if (!deletedSchedule) {
      throw new ScheduleError(
        "Exam schedule could not be deleted.",
      );
    }

    refreshPages(schedule.exam.toString());

    return {
      success: true,
      message: "Exam schedule deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}
