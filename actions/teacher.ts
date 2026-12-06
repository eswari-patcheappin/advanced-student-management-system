"use server";

import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import { hashPassword } from "@/lib/password";
import { revalidatePath } from "next/cache";

// BREVO EMAIL INTEGRATION

import { sendEmail } from "@/lib/brevo";
import { welcomeEmailTemplate } from "@/lib/emailTemplates";

import Teacher from "@/models/Teacher";
import User from "@/models/User";
import Department from "@/models/Department";
import TeachingAssignment from "@/models/TeachingAssignment";
import Attendance from "@/models/Attendance";
import Submission from "@/models/Submission";
import StudyMaterial from "@/models/StudyMaterial";
import Marks from "@/models/Marks";
import LeaveRequest from "@/models/LeaveRequest";
import Announcement from "@/models/Announcement";

import {
  teacherSchema,
  createTeacherSchema,
} from "@/validations/teacher";

type ActionState = {
  success: boolean;
  message: string;
};

function getTeacherData(formData: FormData) {
  return {
    name: formData.get("name"),
    email: formData.get("email"),
    employeeId: formData.get("employeeId"),
    department: formData.get("department"),
    phone: formData.get("phone"),
    designation: formData.get("designation"),
    qualification: formData.get("qualification"),
    joiningDate: formData.get("joiningDate"),
  };
}

class TeacherError extends Error {}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof TeacherError) {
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
      message: "Email or Employee ID already exists.",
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
  revalidatePath("/admin/teachers");
  revalidatePath("/admin");
  revalidatePath("/admin/users");

  // LEAVE MANAGEMENT
  revalidatePath("/admin/leaves");
  revalidatePath("/teacher/leaves");
  revalidatePath("/student/leaves");

  // ANNOUNCEMENT MANAGEMENT
  revalidatePath("/teacher/announcements");
  revalidatePath("/student/notifications");
}

// CREATE TEACHER

export async function createTeacher(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = createTeacherSchema.safeParse({
    ...getTeacherData(formData),
    password: formData.get("password"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const { name, email, password, ...profile } =
    result.data;

  try {
    await connectDB();

    await User.init();
    await Teacher.init();

    const passwordHash = await hashPassword(password);

    await mongoose.connection.transaction(
      async (session) => {
        const department = await Department.exists({
          _id: profile.department,
        }).session(session);

        if (!department) {
          throw new TeacherError(
            "Department does not exist.",
          );
        }

        const existingUser = await User.exists({
          email,
        }).session(session);

        if (existingUser) {
          throw new TeacherError("Email already exists.");
        }

        const existingTeacher = await Teacher.exists({
          employeeId: profile.employeeId,
        }).session(session);

        if (existingTeacher) {
          throw new TeacherError(
            "Employee ID already exists.",
          );
        }

        const user = new User({
          name,
          email,
          passwordHash,
          role: "TEACHER",
          isActive: true,
        });

        await user.save({ session });

        const teacher = new Teacher({
          ...profile,
          user: user._id,
        });

        await teacher.save({ session });
      },
    );
  } catch (error) {
    return handleError(error);
  }

  // DATABASE TRANSACTION COMPLETED SUCCESSFULLY

  refreshPages();

  // SEND WELCOME EMAIL USING BREVO
  // EMAIL FAILURE MUST NOT AFFECT ACCOUNT CREATION

  try {
    const emailTemplate = welcomeEmailTemplate({
      name,
      email,
      role: "TEACHER",
    });

    const emailResult = await sendEmail({
      to: [
        {
          email,
          name,
        },
      ],

      subject: emailTemplate.subject,

      htmlContent: emailTemplate.htmlContent,

      textContent: emailTemplate.textContent,
    });

    if (!emailResult.success) {
      console.error(
        "Teacher welcome email failed:",
        emailResult.message,
      );

      return {
        success: true,
        message:
          "Teacher created successfully, but welcome email could not be sent.",
      };
    }

    console.log(
      "Teacher welcome email accepted by Brevo.",
    );

    return {
      success: true,
      message:
        "Teacher created successfully. Welcome email submitted for delivery.",
    };
  } catch (emailError) {
    console.error(
      "Teacher welcome email error:",
      emailError instanceof Error
        ? emailError.name
        : "Unknown error",
    );

    return {
      success: true,
      message:
        "Teacher created successfully, but welcome email could not be sent.",
    };
  }
}

// UPDATE TEACHER

export async function updateTeacher(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid teacher ID.",
    };
  }

  const result = teacherSchema.safeParse(
    getTeacherData(formData),
  );

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    const { name, email, ...profile } = result.data;

    await mongoose.connection.transaction(
      async (session) => {
        const teacher = await Teacher.findById(id).session(
          session,
        );

        if (!teacher) {
          throw new TeacherError("Teacher not found.");
        }

        const department = await Department.exists({
          _id: profile.department,
        }).session(session);

        if (!department) {
          throw new TeacherError(
            "Department does not exist.",
          );
        }

        const existingUser = await User.exists({
          email,
          _id: { $ne: teacher.user },
        }).session(session);

        if (existingUser) {
          throw new TeacherError("Email already exists.");
        }

        const existingTeacher = await Teacher.exists({
          employeeId: profile.employeeId,
          _id: { $ne: id },
        }).session(session);

        if (existingTeacher) {
          throw new TeacherError(
            "Employee ID already exists.",
          );
        }

        const user = await User.findOneAndUpdate(
          {
            _id: teacher.user,
            role: "TEACHER",
          },
          {
            name,
            email,
          },
          {
            session,
            runValidators: true,
            new: true,
          },
        );

        if (!user) {
          throw new TeacherError(
            "Teacher login account not found.",
          );
        }

        teacher.set(profile);

        await teacher.save({ session });
      },
    );

    refreshPages();

    return {
      success: true,
      message: "Teacher updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// ACTIVATE / DEACTIVATE TEACHER

export async function toggleTeacherStatus(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid teacher ID.",
    };
  }

  try {
    await connectDB();

    const teacher = await Teacher.findById(id);

    if (!teacher) {
      throw new TeacherError("Teacher not found.");
    }

    const user = await User.findOne({
      _id: teacher.user,
      role: "TEACHER",
    });

    if (!user) {
      throw new TeacherError("Login account not found.");
    }

    user.isActive = !user.isActive;

    await user.save();

    refreshPages();

    return {
      success: true,
      message: user.isActive
        ? "Teacher account activated."
        : "Teacher account deactivated.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE TEACHER

export async function deleteTeacher(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid teacher ID.",
    };
  }

  try {
    await connectDB();

    await mongoose.connection.transaction(
      async (session) => {
        const teacher = await Teacher.findById(id).session(
          session,
        );

        if (!teacher) {
          throw new TeacherError("Teacher not found.");
        }

        // DEPENDENCY 1: EXAMINATION MARKS

        const hasMarks = await Marks.exists({
          enteredBy: id,
        }).session(session);

        if (hasMarks) {
          throw new TeacherError(
            "Cannot delete teacher. Examination marks have been entered by this teacher.",
          );
        }

        // DEPENDENCY 2: ASSIGNMENT EVALUATIONS

        const hasEvaluations = await Submission.exists({
          evaluatedBy: id,
        }).session(session);

        if (hasEvaluations) {
          throw new TeacherError(
            "Cannot delete teacher. Assignment evaluation records exist for this teacher.",
          );
        }

        // DEPENDENCY 3: STUDY MATERIALS

        const hasStudyMaterials = await StudyMaterial.exists({
          uploadedBy: id,
        }).session(session);

        if (hasStudyMaterials) {
          throw new TeacherError(
            "Cannot delete teacher. Study materials exist for this teacher.",
          );
        }

        // DEPENDENCY 4: ATTENDANCE RECORDS

        const hasAttendance = await Attendance.exists({
          markedBy: id,
        }).session(session);

        if (hasAttendance) {
          throw new TeacherError(
            "Cannot delete teacher. Attendance records exist for this teacher.",
          );
        }

        // DEPENDENCY 5: TEACHING ASSIGNMENTS

        const hasAssignments = await TeachingAssignment.exists({
          teacher: id,
        }).session(session);

        if (hasAssignments) {
          throw new TeacherError(
            "Cannot delete teacher. Remove the teaching assignments first.",
          );
        }

        // DEPENDENCY 6: REVIEWED LEAVE REQUESTS

        const hasReviewedLeaves = await LeaveRequest.exists({
          reviewedBy: id,
        }).session(session);

        if (hasReviewedLeaves) {
          throw new TeacherError(
            "Cannot delete teacher. Leave approval or rejection records exist for this teacher.",
          );
        }

        // DEPENDENCY 7: ANNOUNCEMENTS

        const hasAnnouncements = await Announcement.exists({
          teacher: id,
        }).session(session);

        if (hasAnnouncements) {
          throw new TeacherError(
            "Cannot delete teacher. Announcements exist for this teacher.",
          );
        }

        // DELETE USER ACCOUNT
        // ONLY AFTER ALL DEPENDENCY CHECKS PASS

        await User.deleteOne({
          _id: teacher.user,
          role: "TEACHER",
        }).session(session);

        // DELETE TEACHER PROFILE

        await Teacher.deleteOne({
          _id: id,
        }).session(session);
      },
    );

    refreshPages();

    return {
      success: true,
      message:
        "Teacher and login account deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}