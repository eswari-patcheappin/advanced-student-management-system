"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import User from "@/models/User";

type ActionState = {
  success: boolean;
  message: string;
};

// VALIDATION

const updateUserStatusSchema = z.object({
  userId: z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid user ID."
  ),

  isActive: z.boolean(),
});

// REFRESH RELATED PAGES

function refreshPages() {
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/admin/students");
  revalidatePath("/admin/teachers");
}

// UPDATE USER ACCOUNT STATUS

export async function updateUserStatus(
  userId: string,
  isActive: boolean
): Promise<ActionState> {

  // VERIFY ADMIN AUTHORIZATION

  const session = await requireRole("ADMIN");

  // VALIDATE INPUT

  const result = updateUserStatusSchema.safeParse({
    userId,
    isActive,
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  // PREVENT SELF DEACTIVATION

  if (session.user.id === result.data.userId) {
    return {
      success: false,
      message: "You cannot modify your own account status.",
    };
  }

  try {

    // CONNECT DATABASE

    await connectDB();

    // FIND USER

    const user = await User.findById(
      result.data.userId
    ).select("name role isActive");

    if (!user) {
      return {
        success: false,
        message: "User not found.",
      };
    }

    // PROTECT ADMIN ACCOUNTS

    if (user.role === "ADMIN") {
      return {
        success: false,
        message: "Administrator accounts cannot be modified.",
      };
    }

    // CHECK EXISTING STATUS

    if (user.isActive === result.data.isActive) {
      return {
        success: false,
        message: result.data.isActive
          ? "User account is already active."
          : "User account is already inactive.",
      };
    }

    // UPDATE STATUS AND INVALIDATE SESSIONS

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: result.data.userId,

        role: {
          $in: ["TEACHER", "STUDENT"],
        },

        isActive: {
          $ne: result.data.isActive,
        },
      },
      {
        $set: {
          isActive: result.data.isActive,
        },

        $inc: {
          sessionVersion: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name isActive");

    if (!updatedUser) {
      return {
        success: false,
        message:
          "Account status could not be updated. Please refresh and try again.",
      };
    }

  } catch (error) {

    console.error("User status update failed:", error);

    return {
      success: false,
      message: "Unable to update user account status.",
    };
  }

  // REFRESH PAGES

  refreshPages();

  return {
    success: true,
    message: result.data.isActive
      ? "User account activated successfully."
      : "User account deactivated successfully.",
  };
}