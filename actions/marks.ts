"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import {
  requireTeacherExamSchedule,
} from "@/lib/examAuthorization";

import Marks from "@/models/Marks";
import Result from "@/models/Result";
import Student from "@/models/Student";
import User from "@/models/User";

import {
  marksEntrySchema,
  submitMarksSchema,
} from "@/validations/marks";

import {
  calculateSubjectResult,
} from "@/lib/resultCalculation";

type ActionState = {
  success: boolean;
  message: string;
};

class MarksError extends Error {}

function refreshPages() {
  revalidatePath("/teacher/marks");
  revalidatePath("/teacher");
  revalidatePath("/admin/results");
  revalidatePath("/admin/reports");
  revalidatePath("/student/results");
}

function handleError(error: unknown): ActionState {
  if (error instanceof MarksError) {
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
        "Duplicate marks records detected. Refresh and try again.",
    };
  }

  console.error("Marks operation failed:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// CHECK WHETHER EXAMINATION HAS ENDED

function hasExamEnded(
  examDate: Date,
  endTime: string
) {
  const date = examDate
    .toISOString()
    .slice(0, 10);

  const examEnd = new Date(
    `${date}T${endTime}:00+05:30`
  );

  return Date.now() >= examEnd.getTime();
}

// FETCH ELIGIBLE STUDENTS

async function getEligibleStudents(
  classId: string,
  session?: mongoose.ClientSession
) {
  const studentQuery = Student.find({
    class: classId,
  }).sort({
    rollNumber: 1,
  });

  if (session) {
    studentQuery.session(session);
  }

  const students = await studentQuery;

  const userQuery = User.find({
    _id: {
      $in: students.map((student) => student.user),
    },
    role: "STUDENT",
    isActive: true,
  }).select("name");

  if (session) {
    userQuery.session(session);
  }

  const users = await userQuery;

  const userMap = new Map<string, string>(
    users.map((user) => [
      user._id.toString(),
      user.name,
    ])
  );

  return students
    .filter((student) =>
      userMap.has(student.user.toString())
    )
    .map((student) => ({
      id: student._id.toString(),

      name:
        userMap.get(student.user.toString()) ??
        "Unknown Student",

      rollNumber: student.rollNumber,

      admissionNumber: student.admissionNumber,
    }));
}

// CHECK WHETHER MARKS CAN BE MODIFIED

async function ensureMarksEditable(
  scheduleId: string,
  examId: string,
  classId: string,
  session: mongoose.ClientSession
) {
  const publishedResult = await Result.exists({
    exam: examId,
    class: classId,
    status: "PUBLISHED",
  }).session(session);

  if (publishedResult) {
    throw new MarksError(
      "Results have already been published. Marks cannot be modified."
    );
  }

  const submittedMarks = await Marks.exists({
    examSchedule: scheduleId,
    status: "SUBMITTED",
  }).session(session);

  if (submittedMarks) {
    throw new MarksError(
      "Marks have already been submitted for admin review."
    );
  }
}

// GET STUDENT MARKS

export async function getMarks(
  scheduleId: string
) {
  const {
    schedule,
    assignment,
    exam,
  } = await requireTeacherExamSchedule(scheduleId);

  await connectDB();

  const students = await getEligibleStudents(
    assignment.class.toString()
  );

  const existingMarks = await Marks.find({
    examSchedule: scheduleId,
  });

  type ExistingMarks = {
    marksObtained: number | null;
    attendanceStatus: "PRESENT" | "ABSENT";
    resultStatus: "PASS" | "FAIL" | "ABSENT";
    remarks: string;
    status: "DRAFT" | "SUBMITTED";
  };

  const marksMap = new Map<string, ExistingMarks>(
    existingMarks.map((record) => [
      record.student.toString(),
      {
        marksObtained:
          record.marksObtained ?? null,

        attendanceStatus:
          record.attendanceStatus,

        resultStatus:
          record.resultStatus,

        remarks: record.remarks ?? "",

        status: record.status,
      },
    ])
  );

  const isSubmitted = existingMarks.some(
    (record) => record.status === "SUBMITTED"
  );

  const isPublished = Boolean(
    await Result.exists({
      exam: exam._id,
      class: assignment.class,
      status: "PUBLISHED",
    })
  );

  const examEnded = hasExamEnded(
    schedule.examDate,
    schedule.endTime
  );

  const records = students.map((student) => {
    const existing = marksMap.get(student.id);

    return {
      ...student,

      marksObtained:
        existing?.marksObtained ?? null,

      attendanceStatus:
        existing?.attendanceStatus ?? "PRESENT",

      resultStatus:
        existing?.resultStatus ?? null,

      remarks: existing?.remarks ?? "",

      status: existing?.status ?? "DRAFT",

      isSaved: Boolean(existing),
    };
  });

  return {
    success: true,

    schedule: {
      id: schedule._id.toString(),
      maxMarks: schedule.maxMarks,
      passingMarks: schedule.passingMarks,
      examDate: schedule.examDate
        .toISOString()
        .slice(0, 10),
      startTime: schedule.startTime,
      endTime: schedule.endTime,
    },

    records,

    isSubmitted,

    isPublished,

    examEnded,

    isEditable:
      examEnded &&
      !isSubmitted &&
      !isPublished,
  };
}

// SAVE DRAFT MARKS

export async function saveMarks(
  input: unknown
): Promise<ActionState> {
  const result = marksEntrySchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const data = result.data;

  const {
    teacher,
    schedule,
    assignment,
    exam,
  } = await requireTeacherExamSchedule(
    data.examSchedule
  );

  try {
    await connectDB();
    await Marks.init();

    if (
      !hasExamEnded(
        schedule.examDate,
        schedule.endTime
      )
    ) {
      throw new MarksError(
        "Marks can be entered only after the examination ends."
      );
    }

    await mongoose.connection.transaction(
      async (session) => {
        await ensureMarksEditable(
          data.examSchedule,
          exam._id.toString(),
          assignment.class.toString(),
          session
        );

        const eligibleStudents =
          await getEligibleStudents(
            assignment.class.toString(),
            session
          );

        const eligibleIds = new Set(
          eligibleStudents.map(
            (student) => student.id
          )
        );

        const operations = data.records.map(
          (record) => {
            const studentId =
              record.student.toLowerCase();

            if (!eligibleIds.has(studentId)) {
              throw new MarksError(
                "A selected student does not belong to the eligible class."
              );
            }

            if (
              record.marksObtained !== null &&
              record.marksObtained >
                schedule.maxMarks
            ) {
              throw new MarksError(
                `Marks cannot exceed ${schedule.maxMarks}.`
              );
            }

            const resultStatus =
              calculateSubjectResult({
                maxMarks: schedule.maxMarks,

                passingMarks:
                  schedule.passingMarks,

                marksObtained:
                  record.marksObtained,

                attendanceStatus:
                  record.attendanceStatus,
              });

            return {
              updateOne: {
                filter: {
                  examSchedule:
                    new mongoose.Types.ObjectId(
                      data.examSchedule
                    ),

                  student:
                    new mongoose.Types.ObjectId(
                      studentId
                    ),

                  status: "DRAFT",
                },

                update: {
                  $set: {
                    marksObtained:
                      record.marksObtained,

                    attendanceStatus:
                      record.attendanceStatus,

                    resultStatus,

                    remarks: record.remarks,

                    enteredBy: teacher._id,

                    status: "DRAFT",

                    submittedAt: null,
                  },
                },

                upsert: true,
              },
            };
          }
        );

        await Marks.bulkWrite(
          operations,
          { session }
        );
      }
    );

    refreshPages();

    return {
      success: true,
      message: "Draft marks saved successfully.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// SUBMIT MARKS FOR ADMIN REVIEW

export async function submitMarks(
  scheduleId: string
): Promise<ActionState> {
  const result = submitMarksSchema.safeParse({
    examSchedule: scheduleId,
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const {
    schedule,
    assignment,
    exam,
  } = await requireTeacherExamSchedule(scheduleId);

  try {
    await connectDB();

    if (
      !hasExamEnded(
        schedule.examDate,
        schedule.endTime
      )
    ) {
      throw new MarksError(
        "The examination has not ended yet."
      );
    }

    await mongoose.connection.transaction(
      async (session) => {
        await ensureMarksEditable(
          scheduleId,
          exam._id.toString(),
          assignment.class.toString(),
          session
        );

        const eligibleStudents =
          await getEligibleStudents(
            assignment.class.toString(),
            session
          );

        if (eligibleStudents.length === 0) {
          throw new MarksError(
            "No eligible students found."
          );
        }

        const records = await Marks.find({
          examSchedule: scheduleId,
        }).session(session);

        const eligibleIds = new Set(
          eligibleStudents.map(
            (student) => student.id
          )
        );

        const recordIds = new Set(
          records.map(
            (record) => record.student.toString()
          )
        );

        const missingStudents =
          eligibleStudents.filter(
            (student) => !recordIds.has(student.id)
          );

        if (missingStudents.length > 0) {
          throw new MarksError(
            `Marks are missing for ${missingStudents.length} student(s).`
          );
        }

        if (
          records.some(
            (record) =>
              !eligibleIds.has(
                record.student.toString()
              )
          )
        ) {
          throw new MarksError(
            "The student roster has changed. Contact the administrator."
          );
        }

        // REVALIDATE SAVED MARKS

        for (const record of records) {
          const calculatedStatus =
            calculateSubjectResult({
              maxMarks: schedule.maxMarks,

              passingMarks:
                schedule.passingMarks,

              marksObtained:
                record.marksObtained ?? null,

              attendanceStatus:
                record.attendanceStatus,
            });

          if (
            calculatedStatus !== record.resultStatus
          ) {
            throw new MarksError(
              "Invalid result calculation detected. Save the marks again."
            );
          }
        }

        const updated = await Marks.updateMany(
          {
            examSchedule: scheduleId,
            status: "DRAFT",
          },
          {
            $set: {
              status: "SUBMITTED",
              submittedAt: new Date(),
            },
          },
          {
            session,
          }
        );

        if (
          updated.modifiedCount !==
          eligibleStudents.length
        ) {
          throw new MarksError(
            "Marks submission could not be completed."
          );
        }
      }
    );

    refreshPages();

    return {
      success: true,
      message:
        "Marks submitted successfully for admin review.",
    };
  } catch (error) {
    return handleError(error);
  }
}