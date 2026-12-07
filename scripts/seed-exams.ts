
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

const TIME_SLOTS = [
  { startTime: "09:00", endTime: "10:30" },
  { startTime: "11:00", endTime: "12:30" },
  { startTime: "13:00", endTime: "14:30" },
  { startTime: "15:00", endTime: "16:30" },
];

// TYPESCRIPT TYPES

type ExamStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "COMPLETED";

type ExamType =
  | "INTERNAL"
  | "MIDTERM"
  | "MODEL"
  | "SEMESTER";

type SeedUser = {
  _id: mongoose.Types.ObjectId;
};

type SeedStudent = {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  admissionDate: Date;
  rollNumber: string;
};

type SeedClass = {
  _id: mongoose.Types.ObjectId;
};

type SeedSubject = {
  _id: mongoose.Types.ObjectId;
  name: string;
  code: string;
};

type SeedTeacher = {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
};

type SeedTeachingAssignment = {
  _id: mongoose.Types.ObjectId;
};

type SeedAssignmentTarget = {
  assignment: SeedTeachingAssignment;
  subject: SeedSubject;
  teacher: SeedTeacher;
};

type SeedClassTarget = {
  code: string;
  section: string;
  classData: SeedClass;
  students: SeedStudent[];
  assignments: SeedAssignmentTarget[];
};

type SeedSchedule = {
  _id: mongoose.Types.ObjectId;
  examDate: Date;
  endTime: string;
  maxMarks: number;
  passingMarks: number;
};

type SeedScheduleTarget = {
  schedule: SeedSchedule;
  subject: SeedSubject;
  teacher: SeedTeacher;
};

type SeedScheduledClass = SeedClassTarget & {
  schedules: SeedScheduleTarget[];
};

type SeedSubjectResult = {
  examSchedule: mongoose.Types.ObjectId;
  subject: mongoose.Types.ObjectId;
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  passingMarks: number;
  marksObtained: number | null;
  attendanceStatus: "PRESENT" | "ABSENT";
  resultStatus: "PASS" | "FAIL" | "ABSENT";
};

type ExamConfig = {
  name: string;
  description: string;
  type: ExamType;
  status: ExamStatus;
  startDate: string;
  endDate: string;
  subjectCount: number;
};

// DATE HELPERS

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(date: string, days: number) {
  const value = new Date(
    `${date}T00:00:00.000Z`
  );

  value.setUTCDate(
    value.getUTCDate() + days
  );

  return value.toISOString().slice(0, 10);
}

function normalizeDate(date: string) {
  return new Date(
    `${date}T00:00:00.000Z`
  );
}

function isSunday(date: string) {
  return normalizeDate(date).getUTCDay() === 0;
}

function getDateRange(
  start: string,
  end: string
) {
  const dates: string[] = [];

  let current = start;

  while (current <= end) {
    if (!isSunday(current)) {
      dates.push(current);
    }

    current = addDays(current, 1);
  }

  return dates;
}

// MAIN SEED FUNCTION

async function seedExams() {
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

  const { default: Subject } = await import(
    "../models/Subject"
  );

  const { default: Teacher } = await import(
    "../models/Teacher"
  );

  const { default: Student } = await import(
    "../models/Student"
  );

  const { default: TeachingAssignment } =
    await import("../models/TeachingAssignment");

  const { default: Exam } = await import(
    "../models/Exam"
  );

  const { default: ExamSchedule } = await import(
    "../models/ExamSchedule"
  );

  const { default: Marks } = await import(
    "../models/Marks"
  );

  const { default: Result } = await import(
    "../models/Result"
  );

  const {
    examSchema,
    examStatusUpdateSchema,
  } = await import("../validations/exam");

  const { examScheduleSchema } = await import(
    "../validations/examSchedule"
  );

  const {
    marksEntrySchema,
    submitMarksSchema,
  } = await import("../validations/marks");

  const {
    generateResultSchema,
    publishResultSchema,
  } = await import("../validations/result");

  const {
    calculateSubjectResult,
    calculateOverallResult,
  } = await import("../lib/resultCalculation");

  await connectDB();

  console.log(
    "MongoDB connected successfully"
  );

  await Promise.all([
    Exam.init(),
    ExamSchedule.init(),
    Marks.init(),
    Result.init(),
  ]);

  // FIND ACTIVE ADMINISTRATOR

  const admin = await User.findOne({
    role: "ADMIN",
    isActive: true,
  }).sort({ _id: 1 });

  if (!admin) {
    throw new Error(
      "No active administrator found."
    );
  }

  const today = getToday();
  const now = new Date();

  // EXAM CONFIGURATION

  const examConfigs: ExamConfig[] = [
    {
      name: "Demo Internal Assessment - I",
      description:
        "Completed internal assessment for first semester students.",
      type: "INTERNAL",
      status: "COMPLETED",
      startDate: addDays(today, -5),
      endDate: addDays(today, -1),
      subjectCount: 3,
    },
    {
      name: "Demo Internal Assessment - II",
      description:
        "Upcoming internal assessment for first semester students.",
      type: "INTERNAL",
      status: "PUBLISHED",
      startDate: addDays(today, 7),
      endDate: addDays(today, 14),
      subjectCount: 1,
    },
    {
      name: "Demo Model Examination",
      description:
        "Draft model examination for first semester students.",
      type: "MODEL",
      status: "DRAFT",
      startDate: addDays(today, 21),
      endDate: addDays(today, 28),
      subjectCount: 1,
    },
  ];

  // VERIFY ACADEMIC YEAR RANGE

  const academicStart = "2026-06-01";
  const academicEnd = "2027-05-31";

  for (const config of examConfigs) {
    if (
      config.startDate < academicStart ||
      config.endDate > academicEnd
    ) {
      throw new Error(
        `${config.name} falls outside the academic year.`
      );
    }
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
      const classData = await Class.findOne({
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
        }).sort({
          rollNumber: 1,
          _id: 1,
        });

      // FIND ACTIVE STUDENT ACCOUNTS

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
        activeUsers.map((user) =>
          user._id.toString()
        )
      );

      const activeStudents =
        students.filter((student) =>
          activeUserIds.has(
            student.user.toString()
          )
        );

      if (activeStudents.length === 0) {
        throw new Error(
          `No active students in ${code}-${section}.`
        );
      }

      // FIND REQUIRED SUBJECTS

      const subjects: SeedSubject[] =
        await Subject.find({
          department: department._id,
          semester: SEMESTER,
          code: {
            $in: [
              `${code}101`,
              `${code}102`,
              `${code}103`,
              `${code}104`,
              `${code}105`,
            ],
          },
        }).sort({ code: 1 });

      if (subjects.length !== 5) {
        throw new Error(
          `Required subjects missing in ${code}.`
        );
      }

      const assignments: SeedAssignmentTarget[] =
        [];

      for (const subject of subjects) {
        const assignment =
          await TeachingAssignment.findOne({
            class: classData._id,
            subject: subject._id,
            academicYear: ACADEMIC_YEAR,
            semester: SEMESTER,
          });

        if (!assignment) {
          throw new Error(
            `Teaching assignment missing: ${code}-${section} ${subject.code}`
          );
        }

        const teacher = await Teacher.findById(
          assignment.teacher
        );

        if (!teacher) {
          throw new Error(
            "Assigned teacher not found."
          );
        }

        const activeTeacher = await User.exists({
          _id: teacher.user,
          role: "TEACHER",
          isActive: true,
        });

        if (!activeTeacher) {
          throw new Error(
            `Inactive teacher for ${subject.code}.`
          );
        }

        assignments.push({
          assignment,
          subject,
          teacher,
        });
      }

      classTargets.push({
        code,
        section,
        classData,
        students: activeStudents,
        assignments,
      });

      console.log(
        `${code}-${section}: ${activeStudents.length} active students`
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

  let newExams = 0;
  let newSchedules = 0;
  let newMarks = 0;
  let newResults = 0;

  let skippedExams = 0;
  let skippedClasses = 0;

  let passedMarks = 0;
  let failedMarks = 0;
  let absentMarks = 0;

  let passedResults = 0;
  let failedResults = 0;

  let publishedResults = 0;
  let draftResults = 0;

  // CREATE EXAMINATIONS

  for (const config of examConfigs) {
    console.log(
      `\nProcessing: ${config.name}`
    );

    const validatedExam = examSchema.parse({
      name: config.name,
      description: config.description,
      type: config.type,
      academicYear: ACADEMIC_YEAR,
      semester: SEMESTER,
      startDate: config.startDate,
      endDate: config.endDate,
    });

    // CHECK EXISTING EXAMINATION

    const existingExam = await Exam.findOne({
      name: validatedExam.name,
      academicYear: ACADEMIC_YEAR,
      semester: SEMESTER,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (existingExam) {
      skippedExams++;

      console.log(
        `Skipped existing exam: ${config.name}`
      );

      continue;
    }

    // START TRANSACTION

    const session =
      await mongoose.startSession();

    try {
      const stats =
        await session.withTransaction(
          async () => {
            const counts = {
              exams: 0,
              schedules: 0,
              marks: 0,
              results: 0,
              skippedClasses: 0,
              passedMarks: 0,
              failedMarks: 0,
              absentMarks: 0,
              passedResults: 0,
              failedResults: 0,
              publishedResults: 0,
              draftResults: 0,
            };

            // CREATE EXAM

            const [exam] = await Exam.create(
              [
                {
                  ...validatedExam,

                  startDate: normalizeDate(
                    validatedExam.startDate
                  ),

                  endDate: normalizeDate(
                    validatedExam.endDate
                  ),

                  status: "DRAFT",

                  createdBy: admin._id,
                },
              ],
              { session }
            );

            counts.exams++;

            const dates = getDateRange(
              config.startDate,
              config.endDate
            );

            const scheduledClasses:
              SeedScheduledClass[] = [];

            // CREATE EXAM SCHEDULES

            for (const target of classTargets) {
              const {
                code,
                section,
                classData,
                students,
                assignments,
              } = target;

              // RECHECK CURRENT STUDENTS

              const currentStudents:
                SeedStudent[] =
                await Student.find({
                  class: classData._id,
                }).session(session);

              const currentUsers: SeedUser[] =
                await User.find({
                  _id: {
                    $in: currentStudents.map(
                      (student) => student.user
                    ),
                  },
                  role: "STUDENT",
                  isActive: true,
                })
                  .select("_id")
                  .session(session);

              const currentUserIds = new Set(
                currentUsers.map((user) =>
                  user._id.toString()
                )
              );

              const currentIds = new Set(
                currentStudents
                  .filter((student) =>
                    currentUserIds.has(
                      student.user.toString()
                    )
                  )
                  .map((student) =>
                    student._id.toString()
                  )
              );

              if (
                currentIds.size !==
                  students.length ||
                students.some(
                  (student) =>
                    !currentIds.has(
                      student._id.toString()
                    )
                )
              ) {
                throw new Error(
                  `Student roster changed in ${code}-${section}. Run again.`
                );
              }

              // CHECK STUDENT ADMISSION DATES

              const latestAdmission =
                students
                  .map((student) =>
                    new Date(
                      student.admissionDate
                    )
                      .toISOString()
                      .slice(0, 10)
                  )
                  .sort()
                  .at(-1)!;

              const eligibleDates =
                dates.filter(
                  (date) =>
                    date >= latestAdmission
                );

              if (
                eligibleDates.length <
                config.subjectCount
              ) {
                counts.skippedClasses++;

                console.log(
                  `Skipped ${code}-${section}: insufficient examination dates after student admission.`
                );

                continue;
              }

              // SELECT SUBJECTS

              const selectedAssignments =
                config.status === "COMPLETED"
                  ? assignments.slice(0, 3)
                  : config.status === "PUBLISHED"
                    ? assignments.slice(3, 4)
                    : assignments.slice(4, 5);

              const classSchedules:
                SeedScheduleTarget[] = [];

              for (
                let subjectIndex = 0;
                subjectIndex <
                selectedAssignments.length;
                subjectIndex++
              ) {
                const item =
                  selectedAssignments[
                    subjectIndex
                  ];

                // RECHECK TEACHING ASSIGNMENT

                const currentAssignment =
                  await TeachingAssignment.findOne({
                    _id: item.assignment._id,
                    teacher: item.teacher._id,
                    class: classData._id,
                    subject: item.subject._id,
                    academicYear: ACADEMIC_YEAR,
                    semester: SEMESTER,
                  }).session(session);

                if (!currentAssignment) {
                  throw new Error(
                    "Teaching assignment changed."
                  );
                }

                const teacherActive =
                  await User.exists({
                    _id: item.teacher.user,
                    role: "TEACHER",
                    isActive: true,
                  }).session(session);

                if (!teacherActive) {
                  throw new Error(
                    "Assigned teacher is inactive."
                  );
                }

                let createdSchedule:
                  SeedSchedule | null = null;

                const preferredDates = [
                  ...eligibleDates.slice(
                    subjectIndex
                  ),
                  ...eligibleDates.slice(
                    0,
                    subjectIndex
                  ),
                ];

                // FIND AVAILABLE EXAM SLOT

                for (
                  const examDate of preferredDates
                ) {
                  if (createdSchedule) {
                    break;
                  }

                  for (const slot of TIME_SLOTS) {
                    const room =
                      `DEMO-EXAM-${code}-${section}`;

                    const scheduleData =
                      examScheduleSchema.parse({
                        exam:
                          exam._id.toString(),

                        teachingAssignment:
                          item.assignment._id.toString(),

                        examDate,

                        startTime:
                          slot.startTime,

                        endTime:
                          slot.endTime,

                        room,

                        maxMarks: 100,

                        passingMarks: 40,

                        instructions:
                          "Bring your student ID and required writing materials.",
                      });

                    // CHECK SCHEDULE CONFLICTS

                    const overlaps =
                      await ExamSchedule.find({
                        examDate:
                          normalizeDate(
                            examDate
                          ),

                        startTime: {
                          $lt: slot.endTime,
                        },

                        endTime: {
                          $gt: slot.startTime,
                        },
                      })
                        .populate({
                          path: "exam",
                          model: Exam,
                          select: "status",
                        })
                        .populate({
                          path: "teachingAssignment",
                          model: TeachingAssignment,
                          select: "teacher class",
                        })
                        .session(session);

                    let conflict = false;

                    for (
                      const overlap of overlaps
                    ) {
                      if (
                        !overlap.exam ||
                        !overlap.teachingAssignment
                      ) {
                        throw new Error(
                          "Overlapping examination contains missing references."
                        );
                      }

                      if (
                        overlap.exam.status ===
                        "CANCELLED"
                      ) {
                        continue;
                      }

                      const other =
                        overlap.teachingAssignment;

                      if (
                        other.class.toString() ===
                          classData._id.toString() ||
                        other.teacher.toString() ===
                          item.teacher._id.toString() ||
                        overlap.room === room
                      ) {
                        conflict = true;
                        break;
                      }
                    }

                    if (conflict) {
                      continue;
                    }

                    // SAVE EXAM SCHEDULE

                    const [schedule] =
                      await ExamSchedule.create(
                        [
                          {
                            ...scheduleData,

                            examDate:
                              normalizeDate(
                                examDate
                              ),
                          },
                        ],
                        { session }
                      );

                    createdSchedule = schedule;

                    counts.schedules++;

                    classSchedules.push({
                      schedule,
                      subject: item.subject,
                      teacher: item.teacher,
                    });

                    break;
                  }
                }

                if (!createdSchedule) {
                  throw new Error(
                    `No conflict-free schedule available for ${code}-${section} ${item.subject.code}.`
                  );
                }
              }

              scheduledClasses.push({
                ...target,
                schedules: classSchedules,
              });

              console.log(
                `${code}-${section}: ${classSchedules.length} schedules created`
              );
            }

            if (counts.schedules === 0) {
              throw new Error(
                "No eligible examination schedules."
              );
            }

            // UPDATE EXAM STATUS

            examStatusUpdateSchema.parse({
              examId: exam._id.toString(),
              status: config.status,
            });

            if (
              config.status === "PUBLISHED" &&
              config.startDate < today
            ) {
              throw new Error(
                "Cannot publish an expired examination."
              );
            }

            if (
              config.status === "COMPLETED" &&
              config.endDate >= today
            ) {
              throw new Error(
                "Examination has not ended."
              );
            }

            exam.status = config.status;

            await exam.save({ session });

            // FUTURE EXAMS DO NOT HAVE MARKS

            if (config.status !== "COMPLETED") {
              return counts;
            }

            // CREATE MARKS FOR COMPLETED EXAM

            for (
              let classIndex = 0;
              classIndex <
              scheduledClasses.length;
              classIndex++
            ) {
              const target =
                scheduledClasses[classIndex];

              const {
                code,
                section,
                classData,
                students,
                schedules,
              } = target;

              const studentResultMap = new Map<
                string,
                SeedSubjectResult[]
              >();

              for (
                let subjectIndex = 0;
                subjectIndex <
                schedules.length;
                subjectIndex++
              ) {
                const {
                  schedule,
                  subject,
                  teacher,
                } = schedules[subjectIndex];

                const examDate =
                  schedule.examDate
                    .toISOString()
                    .slice(0, 10);

                const examEnd = new Date(
                  `${examDate}T${schedule.endTime}:00+05:30`
                );

                if (
                  examEnd.getTime() >
                  now.getTime()
                ) {
                  throw new Error(
                    "Cannot enter marks before examination ends."
                  );
                }

                // GENERATE SAMPLE MARKS

                const records = students.map(
                  (student, studentIndex) => {
                    const score =
                      (
                        studentIndex * 17 +
                        subjectIndex * 23 +
                        classIndex * 11
                      ) % 100;

                    const absent = score < 5;

                    const failed =
                      score >= 5 &&
                      score < 17;

                    const attendanceStatus:
                      | "PRESENT"
                      | "ABSENT" = absent
                      ? "ABSENT"
                      : "PRESENT";

                    const marksObtained =
                      absent
                        ? null
                        : failed
                          ? 20 + (score % 20)
                          : 45 + (score % 56);

                    return {
                      student:
                        student._id.toString(),

                      marksObtained,

                      attendanceStatus,

                      remarks: absent
                        ? "Absent for examination."
                        : failed
                          ? "Needs improvement."
                          : marksObtained! >= 80
                            ? "Excellent performance."
                            : "Satisfactory performance.",
                    };
                  }
                );

                // VALIDATE MARKS

                const validatedMarks =
                  marksEntrySchema.parse({
                    examSchedule:
                      schedule._id.toString(),

                    records,
                  });

                submitMarksSchema.parse({
                  examSchedule:
                    schedule._id.toString(),
                });

                // CALCULATE SUBJECT RESULTS

                const marksDocuments =
                  validatedMarks.records.map(
                    (record) => {
                      const resultStatus =
                        calculateSubjectResult({
                          maxMarks:
                            schedule.maxMarks,

                          passingMarks:
                            schedule.passingMarks,

                          marksObtained:
                            record.marksObtained,

                          attendanceStatus:
                            record.attendanceStatus,
                        });

                      if (
                        resultStatus === "PASS"
                      ) {
                        counts.passedMarks++;
                      } else if (
                        resultStatus === "FAIL"
                      ) {
                        counts.failedMarks++;
                      } else {
                        counts.absentMarks++;
                      }

                      const subjectResult:
                        SeedSubjectResult = {
                          examSchedule:
                            schedule._id,

                          subject:
                            subject._id,

                          subjectName:
                            subject.name,

                          subjectCode:
                            subject.code,

                          maxMarks:
                            schedule.maxMarks,

                          passingMarks:
                            schedule.passingMarks,

                          marksObtained:
                            record.marksObtained,

                          attendanceStatus:
                            record.attendanceStatus,

                          resultStatus,
                        };

                      const studentResults =
                        studentResultMap.get(
                          record.student
                        ) ?? [];

                      studentResults.push(
                        subjectResult
                      );

                      studentResultMap.set(
                        record.student,
                        studentResults
                      );

                      return {
                        examSchedule:
                          schedule._id,

                        student:
                          record.student,

                        marksObtained:
                          record.marksObtained,

                        attendanceStatus:
                          record.attendanceStatus,

                        resultStatus,

                        remarks:
                          record.remarks,

                        enteredBy:
                          teacher._id,

                        status: "SUBMITTED",

                        submittedAt: now,
                      };
                    }
                  );

                // SAVE STUDENT MARKS

                await Marks.insertMany(
                  marksDocuments,
                  { session }
                );

                counts.marks +=
                  marksDocuments.length;
              }

              // GENERATE CONSOLIDATED RESULTS

              generateResultSchema.parse({
                exam: exam._id.toString(),
                class: classData._id.toString(),
              });

              // SECTION A - PUBLISHED
              // SECTION B - DRAFT

              const shouldPublish =
                section === "A";

              if (shouldPublish) {
                publishResultSchema.parse({
                  exam: exam._id.toString(),
                  class:
                    classData._id.toString(),
                });
              }

              const resultDocuments =
                students.map((student) => {
                  const subjects =
                    studentResultMap.get(
                      student._id.toString()
                    );

                  if (
                    !subjects ||
                    subjects.length !==
                      schedules.length
                  ) {
                    throw new Error(
                      "Submitted marks are incomplete."
                    );
                  }

                  // USE EXISTING RESULT LOGIC

                  const calculated =
                    calculateOverallResult(
                      subjects
                    );

                  if (
                    calculated.overallResult ===
                    "PASS"
                  ) {
                    counts.passedResults++;
                  } else {
                    counts.failedResults++;
                  }

                  if (shouldPublish) {
                    counts.publishedResults++;
                  } else {
                    counts.draftResults++;
                  }

                  return {
                    exam: exam._id,

                    student: student._id,

                    class: classData._id,

                    academicYear:
                      ACADEMIC_YEAR,

                    semester: SEMESTER,

                    subjects,

                    ...calculated,

                    status: shouldPublish
                      ? "PUBLISHED"
                      : "DRAFT",

                    publishedBy: shouldPublish
                      ? admin._id
                      : null,

                    publishedAt: shouldPublish
                      ? now
                      : null,
                  };
                });

              // SAVE RESULTS

              await Result.insertMany(
                resultDocuments,
                { session }
              );

              counts.results +=
                resultDocuments.length;

              console.log(
                `${code}-${section} | Marks: ${
                  students.length *
                  schedules.length
                } | Results: ${
                  resultDocuments.length
                } | ${
                  shouldPublish
                    ? "PUBLISHED"
                    : "DRAFT"
                }`
              );
            }

            return counts;
          }
        );

      if (!stats) {
        throw new Error(
          "Examination transaction did not complete."
        );
      }

      // COUNT COMMITTED RECORDS

      newExams += stats.exams;
      newSchedules += stats.schedules;
      newMarks += stats.marks;
      newResults += stats.results;

      skippedClasses += stats.skippedClasses;

      passedMarks += stats.passedMarks;
      failedMarks += stats.failedMarks;
      absentMarks += stats.absentMarks;

      passedResults += stats.passedResults;
      failedResults += stats.failedResults;

      publishedResults +=
        stats.publishedResults;

      draftResults += stats.draftResults;

      console.log(
        `Completed: ${config.name} (${config.status})`
      );
    } finally {
      await session.endSession();
    }
  }

  // FINAL STATISTICS

  console.log(
    "\n================================="
  );

  console.log("EXAMINATION SEED COMPLETED");

  console.log(
    "================================="
  );

  console.log(
    `Active Students: ${totalStudents}`
  );

  console.log(
    `New Exams: ${newExams}`
  );

  console.log(
    `Existing Exams Skipped: ${skippedExams}`
  );

  console.log(
    `Skipped Class Targets: ${skippedClasses}`
  );

  console.log(
    `New Exam Schedules: ${newSchedules}`
  );

  console.log(
    `New Marks: ${newMarks}`
  );

  console.log(
    `New Results: ${newResults}`
  );

  console.log(
    "\nSubject Marks Distribution:"
  );

  console.log(
    `Passed: ${passedMarks}`
  );

  console.log(
    `Failed: ${failedMarks}`
  );

  console.log(
    `Absent: ${absentMarks}`
  );

  console.log(
    "\nOverall Result Distribution:"
  );

  console.log(
    `Passed Students: ${passedResults}`
  );

  console.log(
    `Failed Students: ${failedResults}`
  );

  console.log(
    "\nResult Publication:"
  );

  console.log(
    `Published Results: ${publishedResults}`
  );

  console.log(
    `Draft Results: ${draftResults}`
  );

  console.log(
    "\nDatabase Totals:"
  );

  console.log(
    `Total Exams: ${await Exam.countDocuments()}`
  );

  console.log(
    `Total Exam Schedules: ${await ExamSchedule.countDocuments()}`
  );

  console.log(
    `Total Marks: ${await Marks.countDocuments()}`
  );

  console.log(
    `Total Results: ${await Result.countDocuments()}`
  );
}

// EXECUTE SCRIPT

seedExams()
  .catch((error) => {
    console.error(
      "\nExamination seeding failed:",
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
