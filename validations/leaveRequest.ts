import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

export const leaveTypeSchema = z.enum([
  "SICK",
  "PERSONAL",
  "EMERGENCY",
  "OTHER",
]);

export const leaveStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
]);

function getTodayDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// STUDENT LEAVE APPLICATION

export const leaveRequestSchema = z
  .object({
    leaveType: leaveTypeSchema,

    startDate: z.iso.date().refine(
      (date) => date >= getTodayDate(),
      {
        message: "Start date cannot be in the past",
      }
    ),

    endDate: z.iso.date(),

    reason: z
      .string()
      .trim()
      .min(5, "Reason must contain at least 5 characters")
      .max(1000, "Reason cannot exceed 1000 characters"),
  })
  .refine(
    (data) => data.endDate >= data.startDate,
    {
      message: "End date cannot be before start date",
      path: ["endDate"],
    }
  );

// STUDENT LEAVE CANCELLATION

export const cancelLeaveSchema = z.object({
  leaveId: objectIdSchema,
});

// TEACHER LEAVE REVIEW

export const reviewLeaveSchema = z
  .object({
    leaveId: objectIdSchema,

    status: z.enum(["APPROVED", "REJECTED"]),

    remarks: z
      .string()
      .trim()
      .max(500, "Remarks cannot exceed 500 characters")
      .default(""),
  })
  .refine(
    (data) =>
      data.status !== "REJECTED" ||
      data.remarks.length >= 5,
    {
      message: "Please provide a reason for rejection",
      path: ["remarks"],
    }
  );

// TYPESCRIPT TYPES

export type LeaveType = z.infer<typeof leaveTypeSchema>;

export type LeaveStatus = z.infer<typeof leaveStatusSchema>;

export type LeaveRequestInput = z.infer<
  typeof leaveRequestSchema
>;

export type ReviewLeaveInput = z.infer<
  typeof reviewLeaveSchema
>;