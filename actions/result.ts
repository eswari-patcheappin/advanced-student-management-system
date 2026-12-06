"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import Exam from "@/models/Exam";
import ExamSchedule from "@/models/ExamSchedule";
import TeachingAssignment from "@/models/TeachingAssignment";
import Marks from "@/models/Marks";
import Result from "@/models/Result";
import Student from "@/models/Student";
import Subject from "@/models/Subject";
import User from "@/models/User";
import Class from "@/models/Class";

import {
  generateResultSchema,
  publishResultSchema,
  reviewMarksSchema,
  returnMarksSchema,
} from "@/validations/result";

import {
  calculateSubjectResult,
  calculateOverallResult,
} from "@/lib/resultCalculation";

type ActionState = {
  success: boolean;
  message: string;
};

class ResultError extends Error {}

function refreshPages() {
  revalidatePath("/admin/results");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  revalidatePath("/teacher/marks");
  revalidatePath("/student/results");
  revalidatePath("/student");
}

function handleError(error: unknown): ActionState {
  if (error instanceof ResultError) {
    return {
      success: false,
      message: error.message,
    };
  }

  console.error("Result operation failed:", error);

  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}

// GET CLASS EXAMINATION SCHEDULES

async function getClassSchedules(
  examId: string,
  classId: string,
  session: mongoose.ClientSession
) {
  const exam = await Exam.findById(
    examId
  ).session(session);

  if (!exam) {
    throw new ResultError("Examination not found.");
  }

  if (exam.status !== "COMPLETED") {
    throw new ResultError(
      "The examination must be completed."
    );
  }

  const classExists = await Class.exists({
    _id: classId,
    academicYear: exam.academicYear,
  }).session(session);

  if (!classExists) {
    throw new ResultError(
      "Invalid class or academic year."
    );
  }

  const assignments = await TeachingAssignment.find({
    class: classId,
    academicYear: exam.academicYear,
    semester: exam.semester,
  }).session(session);

  const schedules = await ExamSchedule.find({
    exam: examId,

    teachingAssignment: {
      $in: assignments.map(
        (assignment) => assignment._id
      ),
    },
  }).session(session);

  if (schedules.length === 0) {
    throw new ResultError(
      "No examination schedules found for this class."
    );
  }

  return {
    exam,
    assignments,
    schedules,
  };
}

// PREVENT MODIFICATION OF PUBLISHED RESULTS

async function ensureResultsNotPublished(
  examId: string,
  classId: string,
  session: mongoose.ClientSession
) {
  const published = await Result.exists({
    exam: examId,
    class: classId,
    status: "PUBLISHED",
  }).session(session);

  if (published) {
    throw new ResultError(
      "Results have already been published."
    );
  }
}

// GET ELIGIBLE STUDENTS

async function getEligibleStudents(
  classId: string,
  session: mongoose.ClientSession
) {
  const students = await Student.find({
    class: classId,
  }).session(session);

  const users = await User.find({
    _id: {
      $in: students.map(
        (student) => student.user
      ),
    },

    role: "STUDENT",

    isActive: true,
  })
    .select("_id")
    .session(session);

  const activeUserIds = new Set(
    users.map((user) => user._id.toString())
  );

  const eligibleStudents = students.filter(
    (student) =>
      activeUserIds.has(student.user.toString())
  );

  if (eligibleStudents.length === 0) {
    throw new ResultError(
      "No eligible students found."
    );
  }

  return eligibleStudents;
}

// REVIEW SUBJECT-WISE MARKS

export async function getSubmittedMarks(
  scheduleId: string
) {
  await requireRole("ADMIN");

  const validation = reviewMarksSchema.safeParse({
    examSchedule: scheduleId,
  });

  if (!validation.success) {
    return {
      success: false as const,
      message: validation.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    const schedule = await ExamSchedule.findById(
      scheduleId
    );

    if (!schedule) {
      throw new ResultError(
        "Examination schedule not found."
      );
    }

    const records = await Marks.find({
      examSchedule: scheduleId,
      status: "SUBMITTED",
    }).populate({
      path: "student",
      model: Student,

      populate: {
        path: "user",
        model: User,
        select: "name",
      },
    });

    return {
      success: true as const,

      maxMarks: schedule.maxMarks,

      passingMarks: schedule.passingMarks,

      records: records.map((record) => ({
        id: record._id.toString(),

        studentId:
          record.student?._id.toString() ?? "",

        studentName:
          record.student?.user?.name ??
          "Unknown Student",

        rollNumber:
          record.student?.rollNumber ?? "",

        admissionNumber:
          record.student?.admissionNumber ?? "",

        marksObtained:
          record.marksObtained ?? null,

        attendanceStatus:
          record.attendanceStatus,

        resultStatus:
          record.resultStatus,

        remarks: record.remarks ?? "",

        submittedAt:
          record.submittedAt?.toISOString() ??
          null,
      })),
    };
  } catch (error) {
    return {
      success: false as const,
      message: handleError(error).message,
    };
  }
}

// RETURN MARKS FOR CORRECTION

export async function returnMarks(
  scheduleId: string
): Promise<ActionState> {
  await requireRole("ADMIN");

  const validation = returnMarksSchema.safeParse({
    examSchedule: scheduleId,
  });

  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0].message,
    };
  }

  try {
    await connectDB();

    await mongoose.connection.transaction(
      async (session) => {
        const schedule =
          await ExamSchedule.findById(
            scheduleId
          ).session(session);

        if (!schedule) {
          throw new ResultError(
            "Examination schedule not found."
          );
        }

        const exam = await Exam.findById(
          schedule.exam
        ).session(session);

        if (
          !exam ||
          !["PUBLISHED", "COMPLETED"].includes(
            exam.status
          )
        ) {
          throw new ResultError(
            "Invalid examination status."
          );
        }

        const assignment =
          await TeachingAssignment.findById(
            schedule.teachingAssignment
          ).session(session);

        if (!assignment) {
          throw new ResultError(
            "Teaching assignment not found."
          );
        }

        await ensureResultsNotPublished(
          schedule.exam.toString(),
          assignment.class.toString(),
          session
        );

        const updated = await Marks.updateMany(
          {
            examSchedule: scheduleId,
            status: "SUBMITTED",
          },
          {
            $set: {
              status: "DRAFT",
              submittedAt: null,
            },
          },
          {
            session,
          }
        );

        if (updated.modifiedCount === 0) {
          throw new ResultError(
            "No submitted marks found."
          );
        }

        // REMOVE OUTDATED DRAFT RESULTS

        await Result.deleteMany(
          {
            exam: schedule.exam,
            class: assignment.class,
            status: "DRAFT",
          },
          {
            session,
          }
        );
      }
    );

    refreshPages();

    return {
      success: true,
      message:
        "Marks returned to the teacher for correction.",
    };
  } catch (error) {
    return handleError(error);
  }
}

// BUILD CONSOLIDATED STUDENT RESULTS

async function buildClassResults(
  examId: string,
  classId: string,
  session: mongoose.ClientSession
) {
  const {
    exam,
    assignments,
    schedules,
  } = await getClassSchedules(
    examId,
    classId,
    session
  );

  const students = await getEligibleStudents(
    classId,
    session
  );

  const assignmentMap = new Map<string, string>(
    assignments.map((assignment) => [
      assignment._id.toString(),
      assignment.subject.toString(),
    ])
  );

  const subjects = await Subject.find({
    _id: {
      $in: assignments.map(
        (assignment) => assignment.subject
      ),
    },
  }).session(session);

  const subjectMap = new Map<
    string,
    { name: string; code: string }
  >(
    subjects.map((subject) => [
      subject._id.toString(),
      {
        name: subject.name,
        code: subject.code,
      },
    ])
  );

  const scheduleIds = schedules.map(
    (schedule) => schedule._id
  );

  const marks = await Marks.find({
    examSchedule: {
      $in: scheduleIds,
    },
  }).session(session);

  const eligibleIds = new Set(
    students.map(
      (student) => student._id.toString()
    )
  );

  if (
    marks.some(
      (record) =>
        !eligibleIds.has(
          record.student.toString()
        )
    )
  ) {
    throw new ResultError(
      "The student roster has changed. Resolve the roster mismatch before generating results."
    );
  }

  type MarksRecord = {
    marksObtained: number | null;
    attendanceStatus: "PRESENT" | "ABSENT";
    status: "DRAFT" | "SUBMITTED";
  };

  const marksMap = new Map<string, MarksRecord>(
    marks.map((record) => [
      `${record.examSchedule}:${record.student}`,
      {
        marksObtained:
          record.marksObtained ?? null,

        attendanceStatus:
          record.attendanceStatus,

        status: record.status,
      },
    ])
  );

  return students.map((student) => {
    const subjectResults = schedules.map(
      (schedule) => {
        const subjectId = assignmentMap.get(
          schedule.teachingAssignment.toString()
        );

        const subject = subjectId
          ? subjectMap.get(subjectId)
          : undefined;

        if (!subjectId || !subject) {
          throw new ResultError(
            "Subject information is missing."
          );
        }

        const record = marksMap.get(
          `${schedule._id}:${student._id}`
        );

        if (
          !record ||
          record.status !== "SUBMITTED"
        ) {
          throw new ResultError(
            `Submitted marks are missing for ${subject.name}, Roll No: ${student.rollNumber}.`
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
          examSchedule: schedule._id,

          subject: new mongoose.Types.ObjectId(
            subjectId
          ),

          subjectName: subject.name,

          subjectCode: subject.code,

          maxMarks: schedule.maxMarks,

          passingMarks:
            schedule.passingMarks,

          marksObtained:
            record.marksObtained,

          attendanceStatus:
            record.attendanceStatus,

          resultStatus,
        };
      }
    );

    const calculated =
      calculateOverallResult(subjectResults);

    return {
      exam: exam._id,

      student: student._id,

      class: new mongoose.Types.ObjectId(
        classId
      ),

      academicYear: exam.academicYear,

      semester: exam.semester,

      subjects: subjectResults,

      ...calculated,
    };
  });
}

// GENERATE DRAFT CLASS RESULTS

export async function generateResults(
  input: unknown
): Promise<ActionState> {
  await requireRole("ADMIN");

  const validation =
    generateResultSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0].message,
    };
  }

  const {
    exam: examId,
    class: classId,
  } = validation.data;

  try {
    await connectDB();
    await Result.init();

    let generatedCount = 0;

    await mongoose.connection.transaction(
      async (session) => {
        await ensureResultsNotPublished(
          examId,
          classId,
          session
        );

        const results = await buildClassResults(
          examId,
          classId,
          session
        );

        // REPLACE EXISTING DRAFT RESULTS

        await Result.deleteMany(
          {
            exam: examId,
            class: classId,
            status: "DRAFT",
          },
          {
            session,
          }
        );

        await Result.insertMany(
          results.map((result) => ({
            ...result,
            status: "DRAFT",
            publishedBy: null,
            publishedAt: null,
          })),
          {
            session,
          }
        );

        generatedCount = results.length;
      }
    );

    refreshPages();

    return {
      success: true,
      message:
        `${generatedCount} student result(s) generated successfully.`,
    };
  } catch (error) {
    return handleError(error);
  }
}

// PUBLISH CLASS RESULTS

export async function publishResults(
  input: unknown
): Promise<ActionState> {
  const adminSession = await requireRole(
    "ADMIN"
  );

  const validation =
    publishResultSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0].message,
    };
  }

  const {
    exam: examId,
    class: classId,
  } = validation.data;

  try {
    await connectDB();
    await Result.init();

    let publishedCount = 0;

    await mongoose.connection.transaction(
      async (session) => {
        await ensureResultsNotPublished(
          examId,
          classId,
          session
        );

        const existingDrafts = await Result.find({
          exam: examId,
          class: classId,
          status: "DRAFT",
        }).session(session);

        if (existingDrafts.length === 0) {
          throw new ResultError(
            "Generate results before publishing."
          );
        }

        // RECALCULATE USING CURRENT SUBMITTED MARKS

        const results = await buildClassResults(
          examId,
          classId,
          session
        );

        const draftStudentIds = new Set(
          existingDrafts.map(
            (result) => result.student.toString()
          )
        );

        if (
          existingDrafts.length !== results.length ||
          results.some(
            (result) =>
              !draftStudentIds.has(
                result.student.toString()
              )
          )
        ) {
          throw new ResultError(
            "Student records have changed. Generate results again."
          );
        }

        const publishedAt = new Date();

        const operations = results.map(
          (result) => ({
            updateOne: {
              filter: {
                exam: examId,
                student: result.student,
                class: classId,
                status: "DRAFT",
              },

              update: {
                $set: {
                  ...result,

                  status: "PUBLISHED",

                  publishedBy:
                    new mongoose.Types.ObjectId(
                      adminSession.user.id
                    ),

                  publishedAt,
                },
              },
            },
          })
        );

        const updated = await Result.bulkWrite(
          operations,
          {
            session,
          }
        );

        if (
          updated.matchedCount !== results.length
        ) {
          throw new ResultError(
            "Result publication could not be completed."
          );
        }

        publishedCount = results.length;
      }
    );

    refreshPages();

    return {
      success: true,
      message:
        `${publishedCount} student result(s) published successfully.`,
    };
  } catch (error) {
    return handleError(error);
  }
}