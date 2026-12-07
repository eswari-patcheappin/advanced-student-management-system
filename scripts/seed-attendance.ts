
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

const weekdays = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

// Get today's date in IST.

function getTodayDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Generate two previous dates matching
// the scheduled timetable weekday.

function getAttendanceDates(day: string) {
  const targetDay = weekdays.indexOf(day);

  if (targetDay < 0) {
    throw new Error(`Invalid timetable day: ${day}`);
  }

  const currentDate = new Date(
    `${getTodayDate()}T00:00:00.000Z`
  );

  // Exclude today because its class may not be completed.

  currentDate.setUTCDate(
    currentDate.getUTCDate() - 1
  );

  const dates: string[] = [];

  while (dates.length < 2) {
    if (currentDate.getUTCDay() === targetDay) {
      dates.push(
        currentDate.toISOString().slice(0, 10)
      );
    }

    currentDate.setUTCDate(
      currentDate.getUTCDate() - 1
    );
  }

  return dates.reverse();
}

// Generate attendance distribution.

function getAttendanceStatus(
  index: number
): AttendanceStatus {
  const value = (index * 37 + 13) % 100;

  if (value < 85) {
    return "PRESENT";
  }

  if (value < 95) {
    return "ABSENT";
  }

  return "LATE";
}

function getRemarks(status: AttendanceStatus) {
  switch (status) {
    case "ABSENT":
      return "Sample attendance: Absent.";

    case "LATE":
      return "Sample attendance: Arrived late.";

    default:
      return "Sample attendance: Present.";
  }
}

async function seedAttendance() {
  try {
    const { connectDB } = await import("../lib/mongodb");

    const { default: Attendance } = await import(
      "../models/Attendance"
    );

    const { default: TeachingAssignment } = await import(
      "../models/TeachingAssignment"
    );

    const { default: Timetable } = await import(
      "../models/Timetable"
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

    const { default: User } = await import(
      "../models/User"
    );

    const { attendanceSchema } = await import(
      "../validations/attendance"
    );

    await connectDB();
    await Attendance.init();

    console.log("MongoDB connected successfully");

    let createdCount = 0;
    let skippedCount = 0;
    let sessionCount = 0;
    let skippedSessionCount = 0;
    let recordIndex = 0;
    let totalActiveStudents = 0;
    let plannedRecords = 0;

    const statusCounts = {
      PRESENT: 0,
      ABSENT: 0,
      LATE: 0,
    };

    const attendanceTargets = [];

    // =====================================
    // VERIFY ALL REQUIRED ACADEMIC RECORDS
    // =====================================

    for (const code of departmentCodes) {
      const department = await Department.findOne({
        code,
      });

      if (!department) {
        throw new Error(
          `Department ${code} not found.`
        );
      }

      const classes = await Class.find({
        department: department._id,
        academicYear,
        year: 1,
        section: { $in: ["A", "B"] },
      }).sort({ section: 1 });

      if (classes.length !== 2) {
        throw new Error(
          `Required classes not found for ${code}.`
        );
      }

      const subjectCodes = Array.from(
        { length: 5 },
        (_, i) => `${code}${101 + i}`
      );

      const subjects = await Subject.find({
        department: department._id,
        semester,
        code: { $in: subjectCodes },
      }).sort({ code: 1 });

      if (subjects.length !== 5) {
        throw new Error(
          `Required subjects not found for ${code}.`
        );
      }

      for (const classData of classes) {
        // Fetch all students in the class.

        const students = await Student.find({
          class: classData._id,
        }).sort({ rollNumber: 1 });

        const userIds = students.map(
          (student) => student.user
        );

        // Fetch active student accounts.

        const activeUsers = await User.find({
          _id: { $in: userIds },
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

        if (activeStudents.length === 0) {
          throw new Error(
            `No active students in ${classData.name}.`
          );
        }

        // Include all active testing students.
        // No admission number restriction.
        // No fixed student count restriction.

        totalActiveStudents += activeStudents.length;

        console.log(
          `${classData.name} (${code}-${classData.section}): ` +
          `${activeStudents.length} active students`
        );

        for (const subject of subjects) {
          const assignment =
            await TeachingAssignment.findOne({
              class: classData._id,
              subject: subject._id,
              semester,
              academicYear,
            });

          if (!assignment) {
            throw new Error(
              `Teaching assignment missing: ${classData.name} - ${subject.code}`
            );
          }

          const teacher = await Teacher.findById(
            assignment.teacher
          );

          if (!teacher) {
            throw new Error(
              `Assigned teacher not found for ${subject.code}.`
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

          const timetable = await Timetable.findOne({
            teachingAssignment: assignment._id,
          }).sort({
            day: 1,
            startTime: 1,
          });

          if (!timetable) {
            throw new Error(
              `Timetable missing: ${classData.name} - ${subject.code}`
            );
          }

          const dates = getAttendanceDates(
            timetable.day
          );

          const validDates: string[] = [];

          for (const date of dates) {
            const attendanceDate = new Date(
              `${date}T00:00:00.000Z`
            );

            const [startYear, endYear] =
              academicYear.split("-").map(Number);

            const yearStart = new Date(
              Date.UTC(startYear, 5, 1)
            );

            const yearEnd = new Date(
              Date.UTC(endYear, 5, 1)
            );

            if (
              attendanceDate < yearStart ||
              attendanceDate >= yearEnd
            ) {
              skippedSessionCount++;

              console.warn(
                `Skipped ${subject.code} on ${date}: ` +
                "Outside academic year."
              );

              continue;
            }

            // Do not generate attendance before
            // any active student's admission date.

            const hasRecentlyAdmittedStudent =
              activeStudents.some(
                (student) =>
                  student.admissionDate
                    .toISOString()
                    .slice(0, 10) > date
              );

            if (hasRecentlyAdmittedStudent) {
              skippedSessionCount++;

              console.warn(
                `Skipped ${classData.name} - ${subject.code} ` +
                `on ${date}: Date precedes a student's admission.`
              );

              continue;
            }

            validDates.push(date);
          }

          if (validDates.length === 0) {
            continue;
          }

          plannedRecords +=
            activeStudents.length * validDates.length;

          attendanceTargets.push({
            assignment,
            teacher,
            classData,
            subject,
            students: activeStudents,
            dates: validDates,
          });
        }
      }
    }

    console.log("\n=================================");
    console.log("ACADEMIC RECORDS VERIFIED");
    console.log("=================================");

    console.log(
      `Active Students: ${totalActiveStudents}`
    );

    console.log(
      `Eligible Teaching Assignments: ${attendanceTargets.length}`
    );

    console.log(
      `Planned Attendance Records: ${plannedRecords}`
    );

    // =====================================
    // GENERATE ATTENDANCE RECORDS
    // =====================================

    for (const target of attendanceTargets) {
      const {
        assignment,
        teacher,
        classData,
        subject,
        students,
        dates,
      } = target;

      for (const date of dates) {
        const attendanceDate = new Date(
          `${date}T00:00:00.000Z`
        );

        const records = students.map((student) => {
          const status = getAttendanceStatus(
            recordIndex++
          );

          return {
            student: student._id.toString(),
            status,
            remarks: getRemarks(status),
          };
        });

        // Use existing Zod validation.

        const result = attendanceSchema.safeParse({
          teachingAssignment:
            assignment._id.toString(),
          date,
          records,
        });

        if (!result.success) {
          throw new Error(
            result.error.issues[0].message
          );
        }

        // Preserve existing attendance records.

        const operations = result.data.records.map(
          (record) => ({
            updateOne: {
              filter: {
                teachingAssignment: assignment._id,
                student: new mongoose.Types.ObjectId(
                  record.student
                ),
                date: attendanceDate,
              },

              update: {
                $setOnInsert: {
                  status: record.status,
                  remarks: record.remarks,
                  markedBy: teacher._id,
                  createdAt: new Date(),
                  updatedAt: new Date(),
                },
              },

              upsert: true,
              timestamps: false as const,
            },
          })
        );

        // Save each class session in a transaction.

        const bulkResult =
          await mongoose.connection.transaction(
            async (session) => {
              return await Attendance.bulkWrite(
                operations,
                {
                  session,
                  ordered: true,
                }
              );
            }
          );

        createdCount += bulkResult.upsertedCount;
        skippedCount += bulkResult.matchedCount;
        sessionCount++;

        // Count only newly inserted records.

        for (const index of Object.keys(
          bulkResult.upsertedIds
        )) {
          const record =
            result.data.records[Number(index)];

          if (record) {
            statusCounts[record.status]++;
          }
        }

        console.log(
          `${classData.name} | ${subject.code} | ${date} | ` +
          `Created: ${bulkResult.upsertedCount} | ` +
          `Skipped: ${bulkResult.matchedCount}`
        );
      }
    }

    // =====================================
    // DISPLAY SUMMARY
    // =====================================

    console.log("\n=================================");
    console.log("ATTENDANCE SEED COMPLETED");
    console.log("=================================");

    console.log(
      `Total Active Students: ${totalActiveStudents}`
    );

    console.log(
      `Sessions Processed: ${sessionCount}`
    );

    console.log(
      `Sessions Skipped: ${skippedSessionCount}`
    );

    console.log(
      `Planned Records: ${plannedRecords}`
    );

    console.log(
      `New Records: ${createdCount}`
    );

    console.log(
      `Existing Records Skipped: ${skippedCount}`
    );

    console.log("\nNew Attendance Distribution:");

    console.log(
      `Present: ${statusCounts.PRESENT}`
    );

    console.log(
      `Absent: ${statusCounts.ABSENT}`
    );

    console.log(
      `Late: ${statusCounts.LATE}`
    );

    console.log(
      `\nTotal Attendance Records: ${
        await Attendance.countDocuments()
      }`
    );

    if (plannedRecords === 0) {
      console.warn(
        "No eligible attendance sessions were found."
      );

      process.exitCode = 1;
    }
  } catch (error) {
    console.error(
      "Attendance seeding failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
}

seedAttendance();
