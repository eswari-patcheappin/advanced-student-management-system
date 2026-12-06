
"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import TeachingAssignment from "@/models/TeachingAssignment";
import Teacher from "@/models/Teacher";
import Class from "@/models/Class";
import Subject from "@/models/Subject";
import User from "@/models/User";
import Timetable from "@/models/Timetable";
import Attendance from "@/models/Attendance";
import Assignment from "@/models/Assignment";
import StudyMaterial from "@/models/StudyMaterial";
import ExamSchedule from "@/models/ExamSchedule";

import { teachingAssignmentSchema } from "@/validations/teachingAssignment";

type ActionState = {
  success: boolean;
  message: string;
};

type AssignmentData = {
  teacher: string;
  class: string;
  subject: string;
  semester: number;
  academicYear: string;
};

class AssignmentError extends Error {}

// VALIDATE FORM DATA

function validateAssignment(formData: FormData) {
  return teachingAssignmentSchema.safeParse({
    teacher: formData.get("teacher"),
    class: formData.get("class"),
    subject: formData.get("subject"),
    semester: formData.get("semester"),
    academicYear: formData.get("academicYear"),
  });
}

// REVALIDATE PAGES

function refreshPages() {
  revalidatePath("/admin/teaching-assignments");
  revalidatePath("/admin");
  revalidatePath("/teacher");
  revalidatePath("/teacher/classes");
  revalidatePath("/student/subjects");

  // Timetable pages
  revalidatePath("/admin/timetable");
  revalidatePath("/teacher/timetable");
  revalidatePath("/student/timetable");

  // Attendance pages
  revalidatePath("/teacher/attendance");
  revalidatePath("/student/attendance");
  revalidatePath("/admin/reports/attendance");

  // Assignment pages
  revalidatePath("/teacher/assignments");
  revalidatePath("/student/assignments");

  // Study material pages
  revalidatePath("/teacher/materials");
  revalidatePath("/student/materials");

  // Examination pages
  revalidatePath("/admin/exams");
  revalidatePath("/admin/exams/[id]/schedule", "page");
  revalidatePath("/teacher/exams");
  revalidatePath("/student/exams");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof AssignmentError) {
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
        "A teacher is already assigned to this class and subject.",
    };
  }

  console.error("Teaching assignment error:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// BUSINESS RULE VALIDATION

async function validateBusinessRules(
  data: AssignmentData,
  assignmentId?: string,
) {
  const teacher = await Teacher.findById(data.teacher);

  if (!teacher) {
    throw new AssignmentError("Teacher not found.");
  }

  const teacherAccount = await User.exists({
    _id: teacher.user,
    role: "TEACHER",
    isActive: true,
  });

  if (!teacherAccount) {
    throw new AssignmentError(
      "Cannot assign an inactive teacher.",
    );
  }

  const academicClass = await Class.findById(data.class);

  if (!academicClass) {
    throw new AssignmentError("Class not found.");
  }

  const subject = await Subject.findById(data.subject);

  if (!subject) {
    throw new AssignmentError("Subject not found.");
  }

  // Subject must belong to the class department

  if (
    subject.department.toString() !==
    academicClass.department.toString()
  ) {
    throw new AssignmentError(
      "Subject does not belong to the selected class department.",
    );
  }

  // Semester must match the subject

  if (subject.semester !== data.semester) {
    throw new AssignmentError(
      "Selected semester does not match the subject semester.",
    );
  }

  // Semester must match the class year

  const expectedYear = Math.ceil(data.semester / 2);

  if (academicClass.year !== expectedYear) {
    throw new AssignmentError(
      "Selected semester does not match the class year.",
    );
  }

  // Academic year must match the class

  if (academicClass.academicYear !== data.academicYear) {
    throw new AssignmentError(
      "Academic year does not match the selected class.",
    );
  }

  // Prevent duplicate assignments

  const existingAssignment =
    await TeachingAssignment.exists({
      class: data.class,
      subject: data.subject,
      semester: data.semester,
      academicYear: data.academicYear,
      ...(assignmentId
        ? { _id: { $ne: assignmentId } }
        : {}),
    });

  if (existingAssignment) {
    throw new AssignmentError(
      "A teacher is already assigned to this class and subject.",
    );
  }
}

// CREATE TEACHING ASSIGNMENT

export async function createTeachingAssignment(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = validateAssignment(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await TeachingAssignment.init();

    await validateBusinessRules(result.data);

    await TeachingAssignment.create(result.data);

    refreshPages();

    return {
      success: true,
      message: "Teacher assigned successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// UPDATE TEACHING ASSIGNMENT

export async function updateTeachingAssignment(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid teaching assignment ID.",
    };
  }

  const result = validateAssignment(formData);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();
    await TeachingAssignment.init();

    const existingAssignment =
      await TeachingAssignment.findById(id);

    if (!existingAssignment) {
      return {
        success: false,
        message: "Teaching assignment not found.",
      };
    }

    // Check whether academic information has changed

    const hasChanges =
      existingAssignment.teacher.toString() !==
        result.data.teacher ||
      existingAssignment.class.toString() !==
        result.data.class ||
      existingAssignment.subject.toString() !==
        result.data.subject ||
      existingAssignment.semester !==
        result.data.semester ||
      existingAssignment.academicYear !==
        result.data.academicYear;

    // Protect existing academic records

    if (hasChanges) {
      // Timetable dependency

      const hasTimetable = await Timetable.exists({
        teachingAssignment: id,
      });

      if (hasTimetable) {
        return {
          success: false,
          message:
            "Cannot modify teaching assignment. Timetable records exist.",
        };
      }

      // Attendance dependency

      const hasAttendance = await Attendance.exists({
        teachingAssignment: id,
      });

      if (hasAttendance) {
        return {
          success: false,
          message:
            "Cannot modify teaching assignment. Attendance records exist.",
        };
      }

      // Academic assignment dependency

      const hasAssignments = await Assignment.exists({
        teachingAssignment: id,
      });

      if (hasAssignments) {
        return {
          success: false,
          message:
            "Cannot modify teaching assignment. Student assignments exist.",
        };
      }

      // Study material dependency

      const hasStudyMaterials =
        await StudyMaterial.exists({
          teachingAssignment: id,
        });

      if (hasStudyMaterials) {
        return {
          success: false,
          message:
            "Cannot modify teaching assignment. Study materials exist.",
        };
      }

      // Examination schedule dependency

      const hasExamSchedules =
        await ExamSchedule.exists({
          teachingAssignment: id,
        });

      if (hasExamSchedules) {
        return {
          success: false,
          message:
            "Cannot modify teaching assignment. Examination schedules exist.",
        };
      }
    }

    // Validate the updated academic information

    await validateBusinessRules(result.data, id);

    const updatedAssignment =
      await TeachingAssignment.findByIdAndUpdate(
        id,
        result.data,
        {
          new: true,
          runValidators: true,
        },
      );

    if (!updatedAssignment) {
      return {
        success: false,
        message: "Teaching assignment not found.",
      };
    }

    refreshPages();

    return {
      success: true,
      message:
        "Teaching assignment updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE TEACHING ASSIGNMENT

export async function deleteTeachingAssignment(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid teaching assignment ID.",
    };
  }

  try {
    await connectDB();

    // Timetable dependency

    const hasTimetable = await Timetable.exists({
      teachingAssignment: id,
    });

    if (hasTimetable) {
      return {
        success: false,
        message:
          "Cannot delete teaching assignment. Remove the linked timetable periods first.",
      };
    }

    // Attendance dependency

    const hasAttendance = await Attendance.exists({
      teachingAssignment: id,
    });

    if (hasAttendance) {
      return {
        success: false,
        message:
          "Cannot delete teaching assignment. Attendance records exist.",
      };
    }

    // Academic assignment dependency

    const hasAssignments = await Assignment.exists({
      teachingAssignment: id,
    });

    if (hasAssignments) {
      return {
        success: false,
        message:
          "Cannot delete teaching assignment. Academic assignments exist.",
      };
    }

    // Study material dependency

    const hasStudyMaterials =
      await StudyMaterial.exists({
        teachingAssignment: id,
      });

    if (hasStudyMaterials) {
      return {
        success: false,
        message:
          "Cannot delete teaching assignment. Study materials exist.",
      };
    }

    // Examination schedule dependency

    const hasExamSchedules =
      await ExamSchedule.exists({
        teachingAssignment: id,
      });

    if (hasExamSchedules) {
      return {
        success: false,
        message:
          "Cannot delete teaching assignment. Examination schedules exist.",
      };
    }

    // Delete only after all dependency checks pass

    const deletedAssignment =
      await TeachingAssignment.findByIdAndDelete(id);

    if (!deletedAssignment) {
      return {
        success: false,
        message: "Teaching assignment not found.",
      };
    }

    refreshPages();

    return {
      success: true,
      message:
        "Teaching assignment deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}
