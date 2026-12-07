
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";

loadEnvConfig(process.cwd());

const academicYear = "2026-2027";
const semester = 1;

const departmentCodes = [
  "CSE",
  "IT",
  "ECE",
  "EEE",
  "MECH",
];

const DAY = 24 * 60 * 60 * 1000;

type AssignmentStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "CLOSED";

type AssignmentPlan = {
  section: string;
  subjectNumber: number;
  status: AssignmentStatus;
  submissionCount: number;
  evaluatedCount: number;
};

// Six assignments per department.

const assignmentPlans: AssignmentPlan[] = [
  {
    section: "A",
    subjectNumber: 101,
    status: "PUBLISHED",
    submissionCount: 6,
    evaluatedCount: 4,
  },
  {
    section: "A",
    subjectNumber: 102,
    status: "PUBLISHED",
    submissionCount: 6,
    evaluatedCount: 4,
  },
  {
    section: "A",
    subjectNumber: 103,
    status: "DRAFT",
    submissionCount: 0,
    evaluatedCount: 0,
  },
  {
    section: "B",
    subjectNumber: 101,
    status: "PUBLISHED",
    submissionCount: 6,
    evaluatedCount: 4,
  },
  {
    section: "B",
    subjectNumber: 102,
    status: "PUBLISHED",
    submissionCount: 6,
    evaluatedCount: 4,
  },
  {
    section: "B",
    subjectNumber: 103,
    status: "CLOSED",
    submissionCount: 6,
    evaluatedCount: 4,
  },
];

// Generate sample assignment instructions.

function getDescription(subjectName: string) {
  return [
    `Sample academic assignment for ${subjectName}.`,
    "",
    "Complete the following tasks:",
    "",
    `1. Explain the fundamental concepts of ${subjectName}.`,
    "2. Describe at least three important principles.",
    "3. Provide two practical examples.",
    "4. Explain real-world applications.",
    "5. Write a short conclusion.",
    "",
    "Submit your answers clearly with appropriate examples.",
    "",
    "This assignment is generated for demonstration purposes.",
  ].join("\n");
}

// Generate sample student answers.

function getStudentAnswer(
  subjectName: string,
  index: number
) {
  const answers = [
    [
      `Sample submission for ${subjectName}.`,
      "",
      "I reviewed the fundamental concepts covered in the classroom.",
      "I identified the important principles and prepared practical examples.",
      "These concepts can be applied to solve real-world engineering problems.",
      "The assignment helped me understand the relationship between theory and practical applications.",
    ],

    [
      `Sample academic answer for ${subjectName}.`,
      "",
      "The fundamental principles provide a foundation for understanding advanced topics.",
      "Practical exercises help improve analytical and problem-solving skills.",
      "I studied the classroom notes and prepared examples based on the concepts discussed.",
      "Regular practice improves understanding and application.",
    ],

    [
      `Demonstration submission for ${subjectName}.`,
      "",
      "This assignment covers the important concepts introduced during the lectures.",
      "I reviewed the theoretical principles and their practical applications.",
      "The examples demonstrate how these concepts are used in engineering.",
      "I concluded that both theoretical knowledge and practical experience are important.",
    ],
  ];

  return answers[index % answers.length].join("\n");
}

// Generate marks within maximum marks.

function getMarks(
  index: number,
  maxMarks: number
) {
  const percentages = [
    92, 85, 76, 64, 88,
    95, 58, 72, 81, 45,
  ];

  const percentage =
    percentages[index % percentages.length];

  return Math.min(
    maxMarks,
    Math.round((percentage / 100) * maxMarks)
  );
}

// Generate teacher feedback.

function getFeedback(
  marks: number,
  maxMarks: number
) {
  const percentage =
    (marks / maxMarks) * 100;

  if (percentage >= 90) {
    return "Sample evaluation: Excellent work. Clear understanding of the concepts.";
  }

  if (percentage >= 80) {
    return "Sample evaluation: Very good submission. Keep up the good work.";
  }

  if (percentage >= 70) {
    return "Sample evaluation: Good work. Include more detailed practical examples.";
  }

  if (percentage >= 60) {
    return "Sample evaluation: Satisfactory work. Improve the explanation of key concepts.";
  }

  return "Sample evaluation: Needs improvement. Review the classroom notes and practise more.";
}

async function seedAssignments() {
  try {
    const { connectDB } = await import(
      "../lib/mongodb"
    );

    const { default: Assignment } = await import(
      "../models/Assignment"
    );

    const { default: Submission } = await import(
      "../models/Submission"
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

    const { default: TeachingAssignment } =
      await import("../models/TeachingAssignment");

    const { default: Teacher } = await import(
      "../models/Teacher"
    );

    const { default: Student } = await import(
      "../models/Student"
    );

    const { default: User } = await import(
      "../models/User"
    );

    const {
      assignmentSchema,
      submissionSchema,
      evaluationSchema,
      assignmentStatusUpdateSchema,
    } = await import("../validations/assignment");

    await connectDB();

    await Promise.all([
      Assignment.init(),
      Submission.init(),
    ]);

    console.log("MongoDB connected successfully");

    let assignmentsCreated = 0;
    let assignmentsSkipped = 0;
    let submissionsCreated = 0;
    let evaluatedCreated = 0;
    let pendingCreated = 0;

    const statusCounts = {
      DRAFT: 0,
      PUBLISHED: 0,
      CLOSED: 0,
    };

    const targets = [];

    // =====================================
    // VERIFY REQUIRED ACADEMIC RECORDS
    // =====================================

    for (const code of departmentCodes) {
      const department =
        await Department.findOne({ code });

      if (!department) {
        throw new Error(
          `Department ${code} not found.`
        );
      }

      for (const plan of assignmentPlans) {
        const classData = await Class.findOne({
          department: department._id,
          academicYear,
          year: 1,
          section: plan.section,
        });

        if (!classData) {
          throw new Error(
            `Class ${code}-${plan.section} not found.`
          );
        }

        const subject = await Subject.findOne({
          department: department._id,
          semester,
          code: `${code}${plan.subjectNumber}`,
        });

        if (!subject) {
          throw new Error(
            `Subject ${code}${plan.subjectNumber} not found.`
          );
        }

        const teachingAssignment =
          await TeachingAssignment.findOne({
            class: classData._id,
            subject: subject._id,
            semester,
            academicYear,
          });

        if (!teachingAssignment) {
          throw new Error(
            `Teaching assignment missing: ${code}-${plan.section} - ${subject.code}`
          );
        }

        const teacher = await Teacher.findById(
          teachingAssignment.teacher
        );

        if (!teacher) {
          throw new Error(
            `Teacher not found for ${subject.code}.`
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

        const students = await Student.find({
          class: classData._id,
          admissionDate: {
            $lte: new Date(),
          },
        }).sort({
          rollNumber: 1,
          _id: 1,
        });

        const activeUsers = await User.find({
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

        const activeStudents = students.filter(
          (student) =>
            activeUserIds.has(
              student.user.toString()
            )
        );

        if (
          activeStudents.length <
          plan.submissionCount
        ) {
          throw new Error(
            `Not enough active students in ${code}-${plan.section}.`
          );
        }

        const title =
          `[DEMO-2026] ${subject.name} - Assignment 1`;

        targets.push({
          code,
          plan,
          classData,
          subject,
          teachingAssignment,
          teacher,
          students: activeStudents,
          title,
        });
      }
    }

    console.log("\n=================================");
    console.log("ACADEMIC RECORDS VERIFIED");
    console.log("=================================");

    console.log(
      `Assignment targets: ${targets.length}`
    );

    // =====================================
    // CREATE ASSIGNMENTS AND SUBMISSIONS
    // =====================================

    for (const target of targets) {
      const {
        code,
        plan,
        classData,
        subject,
        teachingAssignment,
        teacher,
        students,
        title,
      } = target;

      // Skip existing demo assignments entirely.
      // Do not modify existing submissions.

      const existingAssignment =
        await Assignment.findOne({
          teachingAssignment:
            teachingAssignment._id,
          title,
        });

      if (existingAssignment) {
        assignmentsSkipped++;

        console.log(
          `Skipped existing: ${code}-${plan.section} | ${title}`
        );

        continue;
      }

      const now = new Date();

      // Published and draft assignments receive
      // future deadlines.

      const dueDate = new Date(
        now.getTime() +
          (plan.status === "DRAFT" ? 14 : 7) * DAY
      );

      const maxMarks =
        plan.subjectNumber === 102 ? 50 : 100;

      // Closed assignments must first be published.

      const initialStatus =
        plan.status === "CLOSED"
          ? "PUBLISHED"
          : plan.status;

      const assignmentResult =
        assignmentSchema.safeParse({
          teachingAssignment:
            teachingAssignment._id.toString(),

          title,

          description: getDescription(
            subject.name
          ),

          dueDate: dueDate.toISOString(),

          maxMarks,

          status: initialStatus,
        });

      if (!assignmentResult.success) {
        throw new Error(
          assignmentResult.error.issues[0].message
        );
      }

      if (dueDate.getTime() <= Date.now()) {
        throw new Error(
          "Assignment deadline must be in the future."
        );
      }

      // Create assignment and related submissions
      // together in a database transaction.

      const transactionResult =
        await mongoose.connection.transaction(
          async (session) => {
            const duplicate =
              await Assignment.exists({
                teachingAssignment:
                  teachingAssignment._id,
                title,
              }).session(session);

            if (duplicate) {
              return {
                skipped: true,
                submissions: 0,
                evaluated: 0,
                pending: 0,
              };
            }

            // Recheck teacher account.

            const validTeacher =
              await User.exists({
                _id: teacher.user,
                role: "TEACHER",
                isActive: true,
              }).session(session);

            if (!validTeacher) {
              throw new Error(
                `Teacher is no longer active: ${subject.code}`
              );
            }

            // Recheck teaching assignment.

            const validTeachingAssignment =
              await TeachingAssignment.exists({
                _id: teachingAssignment._id,
                teacher: teacher._id,
                class: classData._id,
                subject: subject._id,
                semester,
                academicYear,
              }).session(session);

            if (!validTeachingAssignment) {
              throw new Error(
                "Teaching assignment has changed."
              );
            }

            const assignment = new Assignment({
              ...assignmentResult.data,

              teachingAssignment:
                teachingAssignment._id,

              dueDate,

              attachmentUrl: "",
              attachmentPublicId: "",
            });

            await assignment.save({ session });

            let localSubmissions = 0;
            let localEvaluated = 0;
            let localPending = 0;

            // Draft assignments cannot receive
            // student submissions.

            if (assignment.status === "PUBLISHED") {
              const offset =
                (plan.subjectNumber - 101) * 2;

              const selectedStudents =
                Array.from(
                  {
                    length: plan.submissionCount,
                  },
                  (_, index) =>
                    students[
                      (index + offset) %
                        students.length
                    ]
                );

              for (
                let index = 0;
                index < selectedStudents.length;
                index++
              ) {
                const student =
                  selectedStudents[index];

                // Verify class membership.

                const validStudent =
                  await Student.exists({
                    _id: student._id,
                    class: classData._id,
                    admissionDate: {
                      $lte: new Date(),
                    },
                  }).session(session);

                const validStudentUser =
                  await User.exists({
                    _id: student.user,
                    role: "STUDENT",
                    isActive: true,
                  }).session(session);

                if (
                  !validStudent ||
                  !validStudentUser
                ) {
                  throw new Error(
                    "Student is no longer eligible."
                  );
                }

                if (
                  assignment.dueDate.getTime() <=
                  Date.now()
                ) {
                  throw new Error(
                    "Submission deadline has passed."
                  );
                }

                const submissionResult =
                  submissionSchema.safeParse({
                    assignment:
                      assignment._id.toString(),

                    answer: getStudentAnswer(
                      subject.name,
                      index
                    ),

                    attachment: undefined,
                  });

                if (!submissionResult.success) {
                  throw new Error(
                    submissionResult.error
                      .issues[0].message
                  );
                }

                const submission =
                  new Submission({
                    assignment: assignment._id,

                    student: student._id,

                    answer:
                      submissionResult.data.answer,

                    submittedAt: new Date(),

                    status: "SUBMITTED",

                    attachmentUrl: "",
                    attachmentPublicId: "",
                    attachmentFileName: "",
                    attachmentResourceType: "",
                    attachmentDeliveryType: "",
                    attachmentFileType: "",
                    attachmentFileSize: 0,
                  });

                // Evaluate the selected submissions.

                if (
                  index < plan.evaluatedCount
                ) {
                  const marks = getMarks(
                    index +
                      plan.subjectNumber,
                    assignment.maxMarks
                  );

                  const evaluationResult =
                    evaluationSchema.safeParse({
                      submission:
                        submission._id.toString(),

                      marks,

                      feedback: getFeedback(
                        marks,
                        assignment.maxMarks
                      ),
                    });

                  if (!evaluationResult.success) {
                    throw new Error(
                      evaluationResult.error
                        .issues[0].message
                    );
                  }

                  if (
                    evaluationResult.data.marks >
                    assignment.maxMarks
                  ) {
                    throw new Error(
                      "Marks exceed maximum marks."
                    );
                  }

                  submission.marks =
                    evaluationResult.data.marks;

                  submission.feedback =
                    evaluationResult.data.feedback;

                  submission.status = "EVALUATED";

                  submission.evaluatedBy =
                    teacher._id;

                  submission.evaluatedAt =
                    new Date();

                  localEvaluated++;
                } else {
                  localPending++;
                }

                await submission.save({
                  session,
                });

                localSubmissions++;
              }
            }

            // Close the assignment only after
            // creating the student submissions.

            if (plan.status === "CLOSED") {
              const statusResult =
                assignmentStatusUpdateSchema.safeParse({
                  assignment:
                    assignment._id.toString(),

                  status: "CLOSED",
                });

              if (!statusResult.success) {
                throw new Error(
                  statusResult.error
                    .issues[0].message
                );
              }

              assignment.status =
                statusResult.data.status;

              await assignment.save({
                session,
              });
            }

            return {
              skipped: false,
              submissions: localSubmissions,
              evaluated: localEvaluated,
              pending: localPending,
            };
          }
        );

      if (transactionResult.skipped) {
        assignmentsSkipped++;
        continue;
      }

      assignmentsCreated++;

      statusCounts[plan.status]++;

      submissionsCreated +=
        transactionResult.submissions;

      evaluatedCreated +=
        transactionResult.evaluated;

      pendingCreated +=
        transactionResult.pending;

      console.log(
        `${code}-${plan.section} | ` +
          `${subject.code} | ` +
          `${plan.status} | ` +
          `Submissions: ${transactionResult.submissions} | ` +
          `Evaluated: ${transactionResult.evaluated} | ` +
          `Pending: ${transactionResult.pending}`
      );
    }

    // =====================================
    // DISPLAY SUMMARY
    // =====================================

    console.log("\n=================================");
    console.log("ASSIGNMENT SEED COMPLETED");
    console.log("=================================");

    console.log(
      `New Assignments: ${assignmentsCreated}`
    );

    console.log(
      `Existing Assignments Skipped: ${assignmentsSkipped}`
    );

    console.log("\nAssignment Distribution:");

    console.log(
      `Draft: ${statusCounts.DRAFT}`
    );

    console.log(
      `Published: ${statusCounts.PUBLISHED}`
    );

    console.log(
      `Closed: ${statusCounts.CLOSED}`
    );

    console.log("\nSubmission Distribution:");

    console.log(
      `New Submissions: ${submissionsCreated}`
    );

    console.log(
      `Evaluated: ${evaluatedCreated}`
    );

    console.log(
      `Pending Evaluation: ${pendingCreated}`
    );

    console.log(
      `\nTotal Assignments in Database: ${
        await Assignment.countDocuments()
      }`
    );

    console.log(
      `Total Submissions in Database: ${
        await Submission.countDocuments()
      }`
    );
  } catch (error) {
    console.error(
      "Assignment seeding failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
}

seedAssignments();
