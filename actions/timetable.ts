"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Timetable from "@/models/Timetable";
import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import User from "@/models/User";

import {
  timetableSchema,
  type TimetableInput,
} from "@/validations/timetable";

type ActionState = {
  success: boolean;
  message: string;
};

class TimetableError extends Error {}

// Validate form data

function validateTimetable(formData: FormData) {
  return timetableSchema.safeParse({
    teachingAssignment: formData.get("teachingAssignment"),
    day: formData.get("day"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    room: formData.get("room"),
  });
}

// Refresh affected pages

function refreshPages() {
  revalidatePath("/admin/timetable");
  revalidatePath("/teacher/timetable");
  revalidatePath("/student/timetable");
}

// Error handling

function handleError(error: unknown): ActionState {
  if (error instanceof TimetableError) {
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
      message: "This timetable period already exists.",
    };
  }

  console.error(error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// Business rules and conflict detection

async function validateBusinessRules(
  data: TimetableInput,
  timetableId?: string
) {
  const assignment = await TeachingAssignment.findById(
    data.teachingAssignment
  );

  if (!assignment) {
    throw new TimetableError(
      "Teaching assignment does not exist."
    );
  }

  // Check teacher

  const teacher = await Teacher.findById(
    assignment.teacher
  );

  if (!teacher) {
    throw new TimetableError(
      "Assigned teacher does not exist."
    );
  }

  const activeTeacher = await User.exists({
    _id: teacher.user,
    role: "TEACHER",
    isActive: true,
  });

  if (!activeTeacher) {
    throw new TimetableError(
      "Cannot schedule a period for an inactive teacher."
    );
  }

  // Check class

  const academicClass = await Class.findById(
    assignment.class
  );

  if (!academicClass) {
    throw new TimetableError(
      "Assigned class does not exist."
    );
  }

  // Check subject

  const subject = await Subject.findById(
    assignment.subject
  );

  if (!subject) {
    throw new TimetableError(
      "Assigned subject does not exist."
    );
  }

  // Find overlapping periods

  const overlappingPeriods = await Timetable.find({
    day: data.day,

    startTime: {
      $lt: data.endTime,
    },

    endTime: {
      $gt: data.startTime,
    },

    ...(timetableId
      ? {
          _id: {
            $ne: timetableId,
          },
        }
      : {}),
  }).populate({
    path: "teachingAssignment",
    model: TeachingAssignment,
    select: "teacher class subject academicYear semester",
  });

  // Check scheduling conflicts

  for (const period of overlappingPeriods) {
    const existingAssignment = period.teachingAssignment;

    if (!existingAssignment) {
      continue;
    }

    // Ignore different academic years

    if (
      existingAssignment.academicYear !==
      assignment.academicYear
    ) {
      continue;
    }

    // Teacher conflict

    if (
      existingAssignment.teacher.toString() ===
      assignment.teacher.toString()
    ) {
      throw new TimetableError(
        `Teacher is already scheduled on ${data.day} from ${period.startTime} to ${period.endTime}.`
      );
    }

    // Class conflict

    if (
      existingAssignment.class.toString() ===
      assignment.class.toString()
    ) {
      throw new TimetableError(
        `Class already has a period on ${data.day} from ${period.startTime} to ${period.endTime}.`
      );
    }

    // Room conflict

    if (
      period.room.trim().toUpperCase() === data.room
    ) {
      throw new TimetableError(
        `Room ${data.room} is already occupied on ${data.day} from ${period.startTime} to ${period.endTime}.`
      );
    }
  }
}

// CREATE TIMETABLE

export async function createTimetable(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = validateTimetable(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Timetable.init();

    await validateBusinessRules(result.data);

    await Timetable.create(result.data);

    refreshPages();

    return {
      success: true,
      message: "Timetable period created successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE TIMETABLE

export async function updateTimetable(
  id: string,
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid timetable ID.",
    };
  }

  const result = validateTimetable(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await Timetable.init();

    const existingPeriod = await Timetable.findById(id);

    if (!existingPeriod) {
      return {
        success: false,
        message: "Timetable period not found.",
      };
    }

    await validateBusinessRules(result.data, id);

    const updatedPeriod = await Timetable.findByIdAndUpdate(
      id,
      result.data,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedPeriod) {
      return {
        success: false,
        message: "Timetable period not found.",
      };
    }

    refreshPages();

    return {
      success: true,
      message: "Timetable period updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE TIMETABLE

export async function deleteTimetable(
  id: string
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid timetable ID.",
    };
  }

  try {
    await connectDB();

    const deletedPeriod =
      await Timetable.findByIdAndDelete(id);

    if (!deletedPeriod) {
      return {
        success: false,
        message: "Timetable period not found.",
      };
    }

    refreshPages();

    return {
      success: true,
      message: "Timetable period deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}