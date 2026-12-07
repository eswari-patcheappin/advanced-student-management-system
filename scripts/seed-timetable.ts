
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

const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
] as const;

const timeSlots = [
  { startTime: "09:00", endTime: "10:00" },
  { startTime: "10:00", endTime: "11:00" },
  { startTime: "11:15", endTime: "12:15" },
  { startTime: "13:00", endTime: "14:00" },
  { startTime: "14:00", endTime: "15:00" },
  { startTime: "15:00", endTime: "16:00" },
];

async function seedTimetable() {
  try {
    const { connectDB } = await import("../lib/mongodb");

    const { default: Timetable } = await import(
      "../models/Timetable"
    );

    const { default: TeachingAssignment } = await import(
      "../models/TeachingAssignment"
    );

    const { default: Department } = await import(
      "../models/Department"
    );

    const { default: Teacher } = await import(
      "../models/Teacher"
    );

    const { default: Class } = await import(
      "../models/Class"
    );

    const { default: Subject } = await import(
      "../models/Subject"
    );

    const { default: User } = await import(
      "../models/User"
    );

    const { timetableSchema } = await import(
      "../validations/timetable"
    );

    await connectDB();
    await Timetable.init();

    console.log("MongoDB connected successfully");

    let createdCount = 0;
    let skippedCount = 0;
    let conflictCount = 0;

    const scheduleTargets = [];

    // Verify academic records before inserting.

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
        for (let i = 0; i < subjects.length; i++) {
          const subject = subjects[i];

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
              `Inactive teacher found for ${subject.code}.`
            );
          }

          const dayIndex =
            classData.section === "A"
              ? i
              : (i + 4) % days.length;

          scheduleTargets.push({
            assignment,
            classData,
            subject,
            day: days[dayIndex],
            room: `DEMO-${code}-${classData.section}`,
          });
        }
      }
    }

    console.log(
      `Verified ${scheduleTargets.length} teaching assignments`
    );

    // Generate timetable periods.

    for (const target of scheduleTargets) {
      const {
        assignment,
        classData,
        subject,
        day,
        room,
      } = target;

      // Preserve existing periods.

      const existingPeriod = await Timetable.exists({
        teachingAssignment: assignment._id,
      });

      if (existingPeriod) {
        skippedCount++;

        console.log(
          `Skipped existing period: ${classData.name} - ${subject.code}`
        );

        continue;
      }

      let scheduled = false;

      // Prefer different starting slots for A and B.

      const preferredSlots =
        classData.section === "A"
          ? timeSlots
          : [
              ...timeSlots.slice(1),
              timeSlots[0],
            ];

      for (const slot of preferredSlots) {
        const result = timetableSchema.safeParse({
          teachingAssignment:
            assignment._id.toString(),
          day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          room,
        });

        if (!result.success) {
          throw new Error(
            result.error.issues[0].message
          );
        }

        const data = result.data;

        // Recheck teacher account.

        const teacher = await Teacher.findById(
          assignment.teacher
        );

        if (
          !teacher ||
          !(await User.exists({
            _id: teacher.user,
            role: "TEACHER",
            isActive: true,
          }))
        ) {
          throw new Error(
            `Teacher unavailable for ${subject.code}.`
          );
        }

        // Find overlapping periods.

        const overlappingPeriods =
          await Timetable.find({
            day: data.day,

            startTime: {
              $lt: data.endTime,
            },

            endTime: {
              $gt: data.startTime,
            },
          }).populate({
            path: "teachingAssignment",
            model: TeachingAssignment,
            select:
              "teacher class subject academicYear semester",
          });

        let hasConflict = false;

        for (const period of overlappingPeriods) {
          const existingAssignment =
            period.teachingAssignment;

          if (!existingAssignment) {
            continue;
          }

          // Ignore different academic years.

          if (
            existingAssignment.academicYear !==
            assignment.academicYear
          ) {
            continue;
          }

          const teacherConflict =
            existingAssignment.teacher.toString() ===
            assignment.teacher.toString();

          const classConflict =
            existingAssignment.class.toString() ===
            assignment.class.toString();

          const roomConflict =
            period.room.trim().toUpperCase() ===
            data.room;

          if (
            teacherConflict ||
            classConflict ||
            roomConflict
          ) {
            hasConflict = true;
            break;
          }
        }

        if (hasConflict) {
          continue;
        }

        // Create a conflict-free period.

        await Timetable.create(data);

        createdCount++;
        scheduled = true;

        console.log(
          `Created: ${classData.name} | ${subject.code} | ${day} | ${data.startTime}-${data.endTime} | ${room}`
        );

        break;
      }

      if (!scheduled) {
        conflictCount++;

        console.warn(
          `No available time slot: ${classData.name} - ${subject.code}`
        );
      }
    }

    console.log("\n=================================");
    console.log("TIMETABLE SEED COMPLETED");
    console.log("=================================");

    console.log(`New Periods: ${createdCount}`);
    console.log(`Skipped Periods: ${skippedCount}`);
    console.log(`Unscheduled Periods: ${conflictCount}`);

    console.log(
      `Total Timetable Records: ${
        await Timetable.countDocuments()
      }`
    );

    if (conflictCount > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Timetable seeding failed:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
}

seedTimetable();
