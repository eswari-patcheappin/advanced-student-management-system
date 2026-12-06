import { z } from "zod";

export const timetableSchema = z
  .object({
    teachingAssignment: z
      .string()
      .regex(
        /^[a-fA-F0-9]{24}$/,
        "Select a valid teaching assignment"
      ),

    day: z.enum([
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
    ]),

    startTime: z
      .string()
      .regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Enter a valid start time"
      ),

    endTime: z
      .string()
      .regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Enter a valid end time"
      ),

    room: z
      .string()
      .trim()
      .min(1, "Room number is required")
      .max(30, "Room number is too long")
      .toUpperCase(),
  })
  .refine(
    (data) => data.endTime > data.startTime,
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  );

export type TimetableInput = z.infer<
  typeof timetableSchema
>;