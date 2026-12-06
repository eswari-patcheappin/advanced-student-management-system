"use server";

import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireTeacher } from "@/lib/teacherAuthorization";

import LeaveRequest from "@/models/LeaveRequest";
import TeachingAssignment from "@/models/TeachingAssignment";

import { reviewLeaveSchema } from "@/validations/leaveRequest";

type ActionState = {
  success: boolean;
  message: string;
};

// REFRESH RELATED PAGES

function refreshPages() {
  revalidatePath("/teacher/leaves");
  revalidatePath("/student/leaves");
  revalidatePath("/admin/leaves");
  revalidatePath("/teacher");
  revalidatePath("/student");
  revalidatePath("/admin");
}

// REVIEW LEAVE REQUEST

export async function reviewLeave(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { teacher } = await requireTeacher();

  // VALIDATE FORM DATA

  const result = reviewLeaveSchema.safeParse({
    leaveId: formData.get("leaveId"),
    status: formData.get("status"),
    remarks: formData.get("remarks") ?? "",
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

    // FIND LEAVE REQUEST

    const leave = await LeaveRequest.findById(
      data.leaveId
    );

    if (!leave) {
      return {
        success: false,
        message: "Leave request not found.",
      };
    }

    // VERIFY TEACHER CLASS ACCESS

    const hasAccess = await TeachingAssignment.exists({
      teacher: teacher._id,
      class: leave.class,
    });

    if (!hasAccess) {
      return {
        success: false,
        message:
          "You are not authorized to review this leave request.",
      };
    }

    // VERIFY PENDING STATUS

    if (leave.status !== "PENDING") {
      return {
        success: false,
        message:
          "Only pending leave requests can be reviewed.",
      };
    }

    // APPROVE OR REJECT LEAVE REQUEST

    const updatedLeave =
      await LeaveRequest.findOneAndUpdate(
        {
          _id: data.leaveId,
          class: leave.class,
          status: "PENDING",
        },
        {
          $set: {
            status: data.status,
            remarks: data.remarks,
            reviewedBy: teacher._id,
            reviewedAt: new Date(),
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedLeave) {
      return {
        success: false,
        message:
          "This leave request has already been reviewed or cancelled.",
      };
    }

    // REFRESH PORTAL PAGES

    refreshPages();

    return {
      success: true,
      message:
        data.status === "APPROVED"
          ? "Leave request approved successfully."
          : "Leave request rejected successfully.",
    };
  } catch (error) {
    console.error("Review leave error:", error);

    return {
      success: false,
      message: "Unable to review leave request.",
    };
  }
}