
import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

// CONFIGURATION

const ACADEMIC_YEAR = "2026-2027";
const SEMESTER = 1;

const DEPARTMENTS = [
  "CSE",
  "IT",
  "ECE",
  "EEE",
  "MECH",
];

const SECTIONS = ["A", "B"];

// TYPESCRIPT TYPES

type ObjectId = mongoose.Types.ObjectId;

type LeaveType =
  | "SICK"
  | "PERSONAL"
  | "EMERGENCY"
  | "OTHER";

type LeaveStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

type AnnouncementStatus =
  | "DRAFT"
  | "PUBLISHED";

type SeedUser = {
  _id: ObjectId;
};

type SeedStudent = {
  _id: ObjectId;
  user: ObjectId;
  admissionDate: Date;
  rollNumber: string;
};

type SeedTeacher = {
  _id: ObjectId;
  user: ObjectId;
};

type SeedClass = {
  _id: ObjectId;
};

type SeedTeachingAssignment = {
  _id: ObjectId;
  teacher: ObjectId;
};

type SeedClassTarget = {
  code: string;
  section: string;
  classData: SeedClass;
  students: SeedStudent[];
  teacher: SeedTeacher;
};

type LeavePlan = {
  status: LeaveStatus;
  leaveType: LeaveType;
  reason: string;
  startOffset: number;
  duration: number;
  remarks: string;
};

type AnnouncementPlan = {
  title: string;
  description: string;
  status: AnnouncementStatus;
};

// DATE HELPERS

function getToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(
  date: string,
  days: number
): string {
  const value = new Date(
    `${date}T00:00:00.000Z`
  );

  value.setUTCDate(
    value.getUTCDate() + days
  );

  return value.toISOString().slice(0, 10);
}

function normalizeDate(date: string): Date {
  return new Date(
    `${date}T00:00:00.000Z`
  );
}

// MAIN SEED FUNCTION

async function seedLeavesAnnouncements() {
  const { connectDB } = await import(
    "../lib/mongodb"
  );

  const { default: User } = await import(
    "../models/User"
  );

  const { default: Department } = await import(
    "../models/Department"
  );

  const { default: Class } = await import(
    "../models/Class"
  );

  const { default: Student } = await import(
    "../models/Student"
  );

  const { default: Teacher } = await import(
    "../models/Teacher"
  );

  const { default: TeachingAssignment } =
    await import("../models/TeachingAssignment");

  const { default: LeaveRequest } = await import(
    "../models/LeaveRequest"
  );

  const { default: Announcement } = await import(
    "../models/Announcement"
  );

  const {
    leaveRequestSchema,
    reviewLeaveSchema,
    cancelLeaveSchema,
    leaveStatusSchema,
  } = await import(
    "../validations/leaveRequest"
  );

  const { announcementSchema } = await import(
    "../validations/announcement"
  );

  await connectDB();

  console.log(
    "MongoDB connected successfully"
  );

  await Promise.all([
    LeaveRequest.init(),
    Announcement.init(),
  ]);

  const today = getToday();

  const academicStart = "2026-06-01";
  const academicEnd = "2027-05-31";

  if (
    today < academicStart ||
    addDays(today, 45) > academicEnd
  ) {
    throw new Error(
      "Demo leave dates fall outside the academic year."
    );
  }

  // VERIFY ACADEMIC RECORDS

  const classTargets: SeedClassTarget[] = [];

  for (const code of DEPARTMENTS) {
    const department =
      await Department.findOne({ code });

    if (!department) {
      throw new Error(
        `Department ${code} not found.`
      );
    }

    for (const section of SECTIONS) {
      const classData: SeedClass | null =
        await Class.findOne({
          department: department._id,
          year: 1,
          section,
          academicYear: ACADEMIC_YEAR,
        });

      if (!classData) {
        throw new Error(
          `Class ${code}-${section} not found.`
        );
      }

      // FIND STUDENTS

      const students: SeedStudent[] =
        await Student.find({
          class: classData._id,
          admissionDate: {
            $lte: new Date(),
          },
        }).sort({
          rollNumber: 1,
          _id: 1,
        });

      // FIND ACTIVE STUDENT USERS

      const activeUsers: SeedUser[] =
        await User.find({
          _id: {
            $in: students.map(
              (student) => student.user
            ),
          },
          role: "STUDENT",
          isActive: true,
        }).select("_id");

      const activeUserIds = new Set(
        activeUsers.map(
          (user) => user._id.toString()
        )
      );

      const activeStudents =
        students.filter((student) =>
          activeUserIds.has(
            student.user.toString()
          )
        );

      if (activeStudents.length < 3) {
        throw new Error(
          `Insufficient active students in ${code}-${section}.`
        );
      }

      // FIND ASSIGNED TEACHERS

      const assignments:
        SeedTeachingAssignment[] =
        await TeachingAssignment.find({
          class: classData._id,
          academicYear: ACADEMIC_YEAR,
          semester: SEMESTER,
        }).sort({ _id: 1 });

      let assignedTeacher:
        SeedTeacher | null = null;

      for (const assignment of assignments) {
        const teacher: SeedTeacher | null =
          await Teacher.findById(
            assignment.teacher
          );

        if (!teacher) {
          continue;
        }

        const activeTeacher =
          await User.exists({
            _id: teacher.user,
            role: "TEACHER",
            isActive: true,
          });

        if (activeTeacher) {
          assignedTeacher = teacher;
          break;
        }
      }

      if (!assignedTeacher) {
        throw new Error(
          `No active assigned teacher in ${code}-${section}.`
        );
      }

      classTargets.push({
        code,
        section,
        classData,
        students: activeStudents,
        teacher: assignedTeacher,
      });

      console.log(
        `${code}-${section}: ${activeStudents.length} active students, assigned teacher verified`
      );
    }
  }

  const totalStudents = classTargets.reduce(
    (total, target) =>
      total + target.students.length,
    0
  );

  console.log(
    "\n================================="
  );

  console.log("ACADEMIC RECORDS VERIFIED");

  console.log(
    "================================="
  );

  console.log(
    `Classes: ${classTargets.length}`
  );

  console.log(
    `Active Students: ${totalStudents}`
  );

  // STATISTICS

  let newLeaves = 0;
  let skippedLeaves = 0;

  let pendingLeaves = 0;
  let approvedLeaves = 0;
  let rejectedLeaves = 0;
  let cancelledLeaves = 0;

  let newAnnouncements = 0;
  let skippedAnnouncements = 0;

  let publishedAnnouncements = 0;
  let draftAnnouncements = 0;

  // CREATE LEAVE REQUESTS

  console.log(
    "\n================================="
  );

  console.log("CREATING LEAVE REQUESTS");

  console.log(
    "================================="
  );

  for (
    let classIndex = 0;
    classIndex < classTargets.length;
    classIndex++
  ) {
    const target = classTargets[classIndex];

    const {
      code,
      section,
      classData,
      students,
      teacher,
    } = target;

    // ONE PENDING LEAVE PER CLASS

    const leavePlans: LeavePlan[] = [
      {
        status: "PENDING",
        leaveType: "PERSONAL",
        reason:
          "Requesting leave to attend a family function.",
        startOffset: 3,
        duration: 2,
        remarks: "",
      },
    ];

    // FIRST EIGHT CLASSES:
    // APPROVED LEAVE REQUEST

    if (classIndex < 8) {
      leavePlans.push({
        status: "APPROVED",
        leaveType: "SICK",
        reason:
          "Requesting leave for a scheduled medical appointment.",
        startOffset: 7,
        duration: 2,
        remarks:
          "Leave approved. Please complete the missed academic work.",
      });
    }

    // FIRST FIVE CLASSES:
    // REJECTED LEAVE REQUEST

    if (classIndex < 5) {
      leavePlans.push({
        status: "REJECTED",
        leaveType: "OTHER",
        reason:
          "Requesting leave due to a personal commitment.",
        startOffset: 12,
        duration: 1,
        remarks:
          "Leave cannot be approved due to a scheduled academic assessment.",
      });
    }

    // LAST TWO CLASSES:
    // CANCELLED LEAVE REQUEST

    if (classIndex >= 8) {
      leavePlans.push({
        status: "CANCELLED",
        leaveType: "EMERGENCY",
        reason:
          "Requesting leave due to an urgent family commitment.",
        startOffset: 16,
        duration: 2,
        remarks: "",
      });
    }

    for (
      let planIndex = 0;
      planIndex < leavePlans.length;
      planIndex++
    ) {
      const plan = leavePlans[planIndex];

      const student = students[planIndex];

      const reason =
        `[DEMO-2026-${code}-${section}-${plan.status}] ` +
        plan.reason;

      // PREVENT DUPLICATES

      const existingLeave =
        await LeaveRequest.exists({
          student: student._id,
          class: classData._id,
          reason,
        });

      if (existingLeave) {
        skippedLeaves++;

        console.log(
          `Skipped existing leave: ${code}-${section} ${plan.status}`
        );

        continue;
      }

      // FIND NON-OVERLAPPING LEAVE DATES

      let selectedDates: {
        startDate: string;
        endDate: string;
      } | null = null;

      for (
        let shift = 0;
        shift <= 28;
        shift++
      ) {
        const startDate = addDays(
          today,
          plan.startOffset + shift
        );

        const endDate = addDays(
          startDate,
          plan.duration - 1
        );

        if (endDate > academicEnd) {
          break;
        }

        const overlappingLeave =
          await LeaveRequest.exists({
            student: student._id,

            status: {
              $in: ["PENDING", "APPROVED"],
            },

            startDate: {
              $lte: normalizeDate(endDate),
            },

            endDate: {
              $gte: normalizeDate(startDate),
            },
          });

        if (!overlappingLeave) {
          selectedDates = {
            startDate,
            endDate,
          };

          break;
        }
      }

      if (!selectedDates) {
        skippedLeaves++;

        console.log(
          `Skipped leave: no available dates for ${student.rollNumber}`
        );

        continue;
      }

      // VALIDATE LEAVE APPLICATION

      const validatedLeave =
        leaveRequestSchema.parse({
          leaveType: plan.leaveType,
          startDate:
            selectedDates.startDate,
          endDate:
            selectedDates.endDate,
          reason,
        });

      leaveStatusSchema.parse(
        plan.status
      );

      // TRANSACTION PER LEAVE REQUEST

      const session =
        await mongoose.startSession();

      try {
        const created =
          await session.withTransaction(
            async (): Promise<boolean> => {
              // RECHECK STUDENT

              const currentStudent =
                await Student.exists({
                  _id: student._id,
                  user: student.user,
                  class: classData._id,
                  admissionDate: {
                    $lte: new Date(),
                  },
                }).session(session);

              const studentActive =
                await User.exists({
                  _id: student.user,
                  role: "STUDENT",
                  isActive: true,
                }).session(session);

              if (
                !currentStudent ||
                !studentActive
              ) {
                throw new Error(
                  "Student record changed or became inactive."
                );
              }

              // RECHECK DUPLICATE

              const duplicate =
                await LeaveRequest.exists({
                  student: student._id,
                  class: classData._id,
                  reason,
                }).session(session);

              if (duplicate) {
                return false;
              }

              const startDate =
                normalizeDate(
                  validatedLeave.startDate
                );

              const endDate =
                normalizeDate(
                  validatedLeave.endDate
                );

              // RECHECK OVERLAPPING LEAVES

              const overlap =
                await LeaveRequest.exists({
                  student: student._id,

                  status: {
                    $in: [
                      "PENDING",
                      "APPROVED",
                    ],
                  },

                  startDate: {
                    $lte: endDate,
                  },

                  endDate: {
                    $gte: startDate,
                  },
                }).session(session);

              if (overlap) {
                throw new Error(
                  "Overlapping leave request detected. Run again."
                );
              }

              // CREATE PENDING LEAVE

              const [leave] =
                await LeaveRequest.create(
                  [
                    {
                      student: student._id,
                      class: classData._id,

                      leaveType:
                        validatedLeave.leaveType,

                      startDate,
                      endDate,

                      reason:
                        validatedLeave.reason,

                      status: "PENDING",

                      reviewedBy: null,
                      reviewedAt: null,
                      remarks: "",
                      cancelledAt: null,
                    },
                  ],
                  { session }
                );

              // APPROVE OR REJECT LEAVE

              if (
                plan.status === "APPROVED" ||
                plan.status === "REJECTED"
              ) {
                const teacherActive =
                  await User.exists({
                    _id: teacher.user,
                    role: "TEACHER",
                    isActive: true,
                  }).session(session);

                const teacherExists =
                  await Teacher.exists({
                    _id: teacher._id,
                    user: teacher.user,
                  }).session(session);

                const hasAccess =
                  await TeachingAssignment.exists({
                    teacher: teacher._id,
                    class: classData._id,
                  }).session(session);

                if (
                  !teacherActive ||
                  !teacherExists ||
                  !hasAccess
                ) {
                  throw new Error(
                    "Teacher is not authorized to review leave."
                  );
                }

                const review =
                  reviewLeaveSchema.parse({
                    leaveId:
                      leave._id.toString(),

                    status: plan.status,

                    remarks: plan.remarks,
                  });

                leave.status =
                  review.status;

                leave.remarks =
                  review.remarks;

                leave.reviewedBy =
                  teacher._id;

                leave.reviewedAt =
                  new Date();

                await leave.save({
                  session,
                });
              }

              // CANCEL LEAVE

              if (
                plan.status === "CANCELLED"
              ) {
                cancelLeaveSchema.parse({
                  leaveId:
                    leave._id.toString(),
                });

                if (
                  leave.status !== "PENDING"
                ) {
                  throw new Error(
                    "Only pending leave can be cancelled."
                  );
                }

                leave.status =
                  "CANCELLED";

                leave.cancelledAt =
                  new Date();

                await leave.save({
                  session,
                });
              }

              return true;
            }
          );

        if (!created) {
          skippedLeaves++;
          continue;
        }

        // COUNT COMMITTED RECORDS

        newLeaves++;

        switch (plan.status) {
          case "PENDING":
            pendingLeaves++;
            break;

          case "APPROVED":
            approvedLeaves++;
            break;

          case "REJECTED":
            rejectedLeaves++;
            break;

          case "CANCELLED":
            cancelledLeaves++;
            break;
        }

        console.log(
          `${code}-${section} | ${student.rollNumber} | ${plan.status}`
        );
      } finally {
        await session.endSession();
      }
    }
  }

  // CREATE ANNOUNCEMENTS

  console.log(
    "\n================================="
  );

  console.log("CREATING ANNOUNCEMENTS");

  console.log(
    "================================="
  );

  for (
    let classIndex = 0;
    classIndex < classTargets.length;
    classIndex++
  ) {
    const target = classTargets[classIndex];

    const {
      code,
      section,
      classData,
      teacher,
    } = target;

    // FIRST ANNOUNCEMENT:
    // PUBLISHED FOR ALL TEN CLASSES

    const announcementPlans:
      AnnouncementPlan[] = [
        {
          title:
            "Upcoming Internal Assessment",

          description:
            "Students are requested to prepare for the upcoming internal assessment. Revise the completed units, review classroom notes and clarify doubts with the respective subject teachers.",

          status: "PUBLISHED",
        },
      ];

    // SECOND ANNOUNCEMENT:
    // FIVE PUBLISHED AND FIVE DRAFT

    if (classIndex < 5) {
      announcementPlans.push({
        title:
          "Assignment Submission Reminder",

        description:
          "All students must check their assignment deadlines and submit the required work through the student portal. Ensure that submissions are complete and follow the instructions provided by the subject teacher.",

        status: "PUBLISHED",
      });
    } else {
      announcementPlans.push({
        title:
          "Upcoming Academic Workshop",

        description:
          "An academic workshop is being planned for first semester students. The final schedule and participation instructions will be shared after confirmation.",

        status: "DRAFT",
      });
    }

    for (const plan of announcementPlans) {
      const title =
        `[DEMO-2026] ${code}-${section} - ${plan.title}`;

      // VALIDATE ANNOUNCEMENT

      const validatedAnnouncement =
        announcementSchema.parse({
          classId:
            classData._id.toString(),

          title,

          description:
            plan.description,

          status:
            plan.status,
        });

      // PREVENT DUPLICATES

      const existingAnnouncement =
        await Announcement.exists({
          class: classData._id,
          title:
            validatedAnnouncement.title,
        });

      if (existingAnnouncement) {
        skippedAnnouncements++;

        console.log(
          `Skipped existing announcement: ${title}`
        );

        continue;
      }

      const session =
        await mongoose.startSession();

      try {
        const created =
          await session.withTransaction(
            async (): Promise<boolean> => {
              // VERIFY CLASS

              const classExists =
                await Class.exists({
                  _id: classData._id,
                  academicYear: ACADEMIC_YEAR,
                }).session(session);

              // VERIFY TEACHER

              const teacherExists =
                await Teacher.exists({
                  _id: teacher._id,
                  user: teacher.user,
                }).session(session);

              const teacherActive =
                await User.exists({
                  _id: teacher.user,
                  role: "TEACHER",
                  isActive: true,
                }).session(session);

              // VERIFY CLASS ACCESS

              const assignedClass =
                await TeachingAssignment.exists({
                  teacher: teacher._id,
                  class: classData._id,
                }).session(session);

              if (
                !classExists ||
                !teacherExists ||
                !teacherActive ||
                !assignedClass
              ) {
                throw new Error(
                  `Teacher is not authorized for ${code}-${section}.`
                );
              }

              // RECHECK DUPLICATE

              const duplicate =
                await Announcement.exists({
                  class: classData._id,
                  title:
                    validatedAnnouncement.title,
                }).session(session);

              if (duplicate) {
                return false;
              }

              // CREATE ANNOUNCEMENT

              await Announcement.create(
                [
                  {
                    teacher: teacher._id,

                    class: classData._id,

                    title:
                      validatedAnnouncement.title,

                    description:
                      validatedAnnouncement.description,

                    status:
                      validatedAnnouncement.status,

                    publishedAt:
                      validatedAnnouncement.status ===
                      "PUBLISHED"
                        ? new Date()
                        : null,
                  },
                ],
                { session }
              );

              return true;
            }
          );

        if (!created) {
          skippedAnnouncements++;
          continue;
        }

        // COUNT COMMITTED RECORDS

        newAnnouncements++;

        if (
          plan.status === "PUBLISHED"
        ) {
          publishedAnnouncements++;
        } else {
          draftAnnouncements++;
        }

        console.log(
          `${code}-${section} | ${plan.title} | ${plan.status}`
        );
      } finally {
        await session.endSession();
      }
    }
  }

  // FINAL STATISTICS

  console.log(
    "\n================================="
  );

  console.log(
    "LEAVE AND ANNOUNCEMENT SEED COMPLETED"
  );

  console.log(
    "================================="
  );

  console.log(
    `Classes: ${classTargets.length}`
  );

  console.log(
    `Active Students: ${totalStudents}`
  );

  console.log(
    "\nLeave Requests:"
  );

  console.log(
    `New Leave Requests: ${newLeaves}`
  );

  console.log(
    `Skipped Leave Requests: ${skippedLeaves}`
  );

  console.log(
    `Pending: ${pendingLeaves}`
  );

  console.log(
    `Approved: ${approvedLeaves}`
  );

  console.log(
    `Rejected: ${rejectedLeaves}`
  );

  console.log(
    `Cancelled: ${cancelledLeaves}`
  );

  console.log(
    "\nAnnouncements:"
  );

  console.log(
    `New Announcements: ${newAnnouncements}`
  );

  console.log(
    `Skipped Announcements: ${skippedAnnouncements}`
  );

  console.log(
    `Published: ${publishedAnnouncements}`
  );

  console.log(
    `Draft: ${draftAnnouncements}`
  );

  // DATABASE TOTALS

  console.log(
    "\nDatabase Totals:"
  );

  console.log(
    `Total Leave Requests: ${await LeaveRequest.countDocuments()}`
  );

  console.log(
    `Total Pending Leaves: ${await LeaveRequest.countDocuments({
      status: "PENDING",
    })}`
  );

  console.log(
    `Total Approved Leaves: ${await LeaveRequest.countDocuments({
      status: "APPROVED",
    })}`
  );

  console.log(
    `Total Rejected Leaves: ${await LeaveRequest.countDocuments({
      status: "REJECTED",
    })}`
  );

  console.log(
    `Total Cancelled Leaves: ${await LeaveRequest.countDocuments({
      status: "CANCELLED",
    })}`
  );

  console.log(
    `Total Announcements: ${await Announcement.countDocuments()}`
  );

  console.log(
    `Total Published Announcements: ${await Announcement.countDocuments({
      status: "PUBLISHED",
    })}`
  );

  console.log(
    `Total Draft Announcements: ${await Announcement.countDocuments({
      status: "DRAFT",
    })}`
  );
}

// EXECUTE SCRIPT

seedLeavesAnnouncements()
  .catch((error) => {
    console.error(
      "\nLeave and announcement seeding failed:",
      error
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();

    console.log(
      "MongoDB disconnected"
    );
  });
