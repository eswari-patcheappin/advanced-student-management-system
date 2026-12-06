"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import { hashPassword } from "@/lib/password";

// BREVO EMAIL INTEGRATION

import { sendEmail } from "@/lib/brevo";
import { welcomeEmailTemplate } from "@/lib/emailTemplates";

import Student from "@/models/Student";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";
import Attendance from "@/models/Attendance";
import Submission from "@/models/Submission";
import Marks from "@/models/Marks";
import Result from "@/models/Result";
import LeaveRequest from "@/models/LeaveRequest";

import {
  studentSchema,
  createStudentSchema,
} from "@/validations/student";

type ActionState = {
  success: boolean;
  message: string;
};

class StudentError extends Error {}

function getStudentData(formData: FormData) {
  return {
    name: formData.get("name"),
    email: formData.get("email"),
    admissionNumber: formData.get("admissionNumber"),
    rollNumber: formData.get("rollNumber"),
    department: formData.get("department"),
    class: formData.get("class"),
    dateOfBirth: formData.get("dateOfBirth"),
    gender: formData.get("gender"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    guardianName: formData.get("guardianName"),
    guardianPhone: formData.get("guardianPhone"),
    admissionDate: formData.get("admissionDate"),
  };
}

// REFRESH RELATED PAGES

function refreshPages() {
  revalidatePath("/admin/students");
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/student");
  revalidatePath("/student/profile");

  // LEAVE MANAGEMENT

  revalidatePath("/admin/leaves");
  revalidatePath("/teacher/leaves");
  revalidatePath("/student/leaves");
}

// ERROR HANDLING

function handleError(error: unknown): ActionState {
  if (error instanceof StudentError) {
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
        "Email, admission number or roll number already exists.",
    };
  }

  console.error("Student operation failed:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// CREATE STUDENT

export async function createStudent(
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  const result = createStudentSchema.safeParse({
    ...getStudentData(formData),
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
    await Student.init();

    const passwordHash = await hashPassword(password);

    await mongoose.connection.transaction(
      async (session) => {
        const departmentExists = await Department.exists({
          _id: profile.department,
        }).session(session);

        if (!departmentExists) {
          throw new StudentError("Department not found.");
        }

        const classExists = await Class.exists({
          _id: profile.class,
          department: profile.department,
        }).session(session);

        if (!classExists) {
          throw new StudentError(
            "Selected class does not belong to the department.",
          );
        }

        const existingUser = await User.exists({
          email,
        }).session(session);

        if (existingUser) {
          throw new StudentError("Email already exists.");
        }

        const existingAdmission = await Student.exists({
          admissionNumber: profile.admissionNumber,
        }).session(session);

        if (existingAdmission) {
          throw new StudentError(
            "Admission number already exists.",
          );
        }

        const existingRollNumber = await Student.exists({
          class: profile.class,
          rollNumber: profile.rollNumber,
        }).session(session);

        if (existingRollNumber) {
          throw new StudentError(
            "Roll number already exists in this class.",
          );
        }

        const user = new User({
          name,
          email,
          passwordHash,
          role: "STUDENT",
          isActive: true,
        });

        await user.save({ session });

        const student = new Student({
          ...profile,
          user: user._id,
        });

        await student.save({ session });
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
      role: "STUDENT",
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
        "Student welcome email failed:",
        emailResult.message,
      );

      return {
        success: true,
        message:
          "Student created successfully, but welcome email could not be sent.",
      };
    }

    console.log(
      "Student welcome email accepted by Brevo.",
    );

    return {
      success: true,
      message:
        "Student created successfully. Welcome email submitted for delivery.",
    };
  } catch (emailError) {
    console.error(
      "Student welcome email error:",
      emailError instanceof Error
        ? emailError.name
        : "Unknown error",
    );

    return {
      success: true,
      message:
        "Student created successfully, but welcome email could not be sent.",
    };
  }
}

// UPDATE STUDENT

export async function updateStudent(
  id: string,
  previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid student ID.",
    };
  }

  const result = studentSchema.safeParse(
    getStudentData(formData),
  );

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const { name, email, ...profile } = result.data;

  try {
    await connectDB();

    await mongoose.connection.transaction(
      async (session) => {
        const student = await Student.findById(id).session(
          session,
        );

        if (!student) {
          throw new StudentError("Student not found.");
        }

        const departmentExists = await Department.exists({
          _id: profile.department,
        }).session(session);

        if (!departmentExists) {
          throw new StudentError("Department not found.");
        }

        const classExists = await Class.exists({
          _id: profile.class,
          department: profile.department,
        }).session(session);

        if (!classExists) {
          throw new StudentError(
            "Selected class does not belong to the department.",
          );
        }

        const existingUser = await User.exists({
          email,
          _id: { $ne: student.user },
        }).session(session);

        if (existingUser) {
          throw new StudentError("Email already exists.");
        }

        const existingAdmission = await Student.exists({
          admissionNumber: profile.admissionNumber,
          _id: { $ne: id },
        }).session(session);

        if (existingAdmission) {
          throw new StudentError(
            "Admission number already exists.",
          );
        }

        const existingRollNumber = await Student.exists({
          class: profile.class,
          rollNumber: profile.rollNumber,
          _id: { $ne: id },
        }).session(session);

        if (existingRollNumber) {
          throw new StudentError(
            "Roll number already exists in this class.",
          );
        }

        const user = await User.findOneAndUpdate(
          {
            _id: student.user,
            role: "STUDENT",
          },
          {
            name,
            email,
          },
          {
            session,
            new: true,
            runValidators: true,
          },
        );

        if (!user) {
          throw new StudentError(
            "Student login account not found.",
          );
        }

        student.set(profile);

        await student.save({ session });
      },
    );

    refreshPages();

    return {
      success: true,
      message: "Student updated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// ACTIVATE / DEACTIVATE STUDENT

export async function toggleStudentStatus(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid student ID.",
    };
  }

  try {
    await connectDB();

    const student = await Student.findById(id);

    if (!student) {
      throw new StudentError("Student not found.");
    }

    const user = await User.findOne({
      _id: student.user,
      role: "STUDENT",
    });

    if (!user) {
      throw new StudentError(
        "Student login account not found.",
      );
    }

    user.isActive = !user.isActive;

    await user.save();

    refreshPages();

    return {
      success: true,
      message: user.isActive
        ? "Student account activated successfully."
        : "Student account deactivated successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// DELETE STUDENT

export async function deleteStudent(
  id: string,
): Promise<ActionState> {
  await requireRole("ADMIN");

  if (!mongoose.isValidObjectId(id)) {
    return {
      success: false,
      message: "Invalid student ID.",
    };
  }

  try {
    await connectDB();

    await mongoose.connection.transaction(
      async (session) => {
        const student = await Student.findById(id).session(
          session,
        );

        if (!student) {
          throw new StudentError("Student not found.");
        }

        // DEPENDENCY 1: EXAMINATION MARKS

        const hasMarks = await Marks.exists({
          student: id,
        }).session(session);

        if (hasMarks) {
          throw new StudentError(
            "Cannot delete student. Examination marks exist for this student.",
          );
        }

        // DEPENDENCY 2: EXAMINATION RESULTS

        const hasResults = await Result.exists({
          student: id,
        }).session(session);

        if (hasResults) {
          throw new StudentError(
            "Cannot delete student. Examination results exist for this student.",
          );
        }

        // DEPENDENCY 3: ASSIGNMENT SUBMISSIONS

        const hasSubmissions = await Submission.exists({
          student: id,
        }).session(session);

        if (hasSubmissions) {
          throw new StudentError(
            "Cannot delete student. Assignment submissions exist for this student.",
          );
        }

        // DEPENDENCY 4: ATTENDANCE RECORDS

        const hasAttendance = await Attendance.exists({
          student: id,
        }).session(session);

        if (hasAttendance) {
          throw new StudentError(
            "Cannot delete student. Attendance records exist for this student.",
          );
        }

        // DEPENDENCY 5: LEAVE REQUESTS

        const hasLeaveRequests = await LeaveRequest.exists({
          student: id,
        }).session(session);

        if (hasLeaveRequests) {
          throw new StudentError(
            "Cannot delete student. Leave records exist for this student.",
          );
        }

        // DELETE USER ACCOUNT
        // ONLY AFTER ALL DEPENDENCY CHECKS PASS

        await User.deleteOne({
          _id: student.user,
          role: "STUDENT",
        }).session(session);

        // DELETE STUDENT PROFILE

        await Student.deleteOne({
          _id: id,
        }).session(session);
      },
    );

    refreshPages();

    return {
      success: true,
      message: "Student deleted successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}