"use server";

import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";

import LeaveRequest from "@/models/LeaveRequest";

import {
  leaveRequestSchema,
  cancelLeaveSchema,
} from "@/validations/leaveRequest";

type ActionState = {
  success: boolean;
  message: string;
};

// REFRESH RELATED PAGES

function refreshPages() {
  revalidatePath("/student/leaves");
  revalidatePath("/teacher/leaves");
  revalidatePath("/admin/leaves");
  revalidatePath("/student");
  revalidatePath("/teacher");
  revalidatePath("/admin");
}

// APPLY FOR LEAVE

export async function applyLeave(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { student } = await requireStudent();

  const result = leaveRequestSchema.safeParse({
    leaveType: formData.get("leaveType"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    reason: formData.get("reason"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    const data = result.data;

    const startDate = new Date(
      `${data.startDate}T00:00:00.000Z`
    );

    const endDate = new Date(
      `${data.endDate}T00:00:00.000Z`
    );

    // CHECK OVERLAPPING LEAVE REQUESTS

    const existingLeave = await LeaveRequest.exists({
      student: student._id,

      status: {
        $in: ["PENDING", "APPROVED"],
      },

      startDate: {
        $lte: endDate,
      },

      endDate: {
        $gte: startDate,
      },
    });

    if (existingLeave) {
      return {
        success: false,
        message:
          "A pending or approved leave request already exists for the selected dates.",
      };
    }

    // CREATE LEAVE REQUEST

    await LeaveRequest.create({
      student: student._id,
      class: student.class,
      leaveType: data.leaveType,
      startDate,
      endDate,
      reason: data.reason,
      status: "PENDING",
    });

    refreshPages();

    return {
      success: true,
      message: "Leave application submitted successfully.",
    };
  } catch (error) {
    console.error("Apply leave error:", error);

    return {
      success: false,
      message: "Unable to submit leave application.",
    };
  }
}

// CANCEL LEAVE REQUEST

export async function cancelLeave(
  leaveId: string
): Promise<ActionState> {
  const { student } = await requireStudent();

  const result = cancelLeaveSchema.safeParse({
    leaveId,
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    const leave = await LeaveRequest.findOneAndUpdate(
      {
        _id: result.data.leaveId,
        student: student._id,
        status: "PENDING",
      },
      {
        $set: {
          status: "CANCELLED",
          cancelledAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!leave) {
      return {
        success: false,
        message:
          "Leave request not found or cannot be cancelled.",
      };
    }

    refreshPages();

    return {
      success: true,
      message: "Leave request cancelled successfully.",
    };
  } catch (error) {
    console.error("Cancel leave error:", error);

    return {
      success: false,
      message: "Unable to cancel leave request.",
    };
  }
}