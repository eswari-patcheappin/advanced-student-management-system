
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

async function seedTeachingAssignments() {
  try {
    const { connectDB } = await import("../lib/mongodb");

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

    const { default: User } = await import(
      "../models/User"
    );

    const { default: TeachingAssignment } = await import(
      "../models/TeachingAssignment"
    );

    const { teachingAssignmentSchema } = await import(
      "../validations/teachingAssignment"
    );

    await connectDB();
    await TeachingAssignment.init();

    console.log("MongoDB connected successfully");

    let createdCount = 0;
    let skippedCount = 0;

    const academicStructure = [];

    // Verify all required records before inserting.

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
        year: Math.ceil(semester / 2),
        academicYear,
        section: { $in: ["A", "B"] },
      }).sort({ section: 1 });

      const subjectCodes = Array.from(
        { length: 5 },
        (_, i) => `${code}${101 + i}`
      );

      const subjects = await Subject.find({
        department: department._id,
        semester,
        code: { $in: subjectCodes },
      }).sort({ code: 1 });

      const employeeIds = Array.from(
        { length: 3 },
        (_, i) =>
          `DEMO-EMP-${code}-${String(i + 1).padStart(3, "0")}`
      );

      const teachers = await Teacher.find({
        department: department._id,
        employeeId: { $in: employeeIds },
      }).sort({ employeeId: 1 });

      const activeTeachers = [];

      for (const teacher of teachers) {
        const account = await User.exists({
          _id: teacher.user,
          role: "TEACHER",
          isActive: true,
        });

        if (account) {
          activeTeachers.push(teacher);
        }
      }

      if (classes.length !== 2) {
        throw new Error(
          `${code}: Two required classes not found.`
        );
      }

      if (subjects.length !== 5) {
        throw new Error(
          `${code}: Five required subjects not found.`
        );
      }

      if (activeTeachers.length !== 3) {
        throw new Error(
          `${code}: Three active demo teachers not found.`
        );
      }

      academicStructure.push({
        code,
        classes,
        subjects,
        teachers: activeTeachers,
      });
    }

    console.log("Academic structure verified");

    // Create teaching assignments.

    for (const structure of academicStructure) {
      const { code, classes, subjects, teachers } =
        structure;

      console.log(`\nProcessing ${code} department...`);

      for (const classData of classes) {
        for (let i = 0; i < subjects.length; i++) {
          const subject = subjects[i];

          // Distribute subjects among three teachers.

          const teacher = teachers[i % teachers.length];

          const result = teachingAssignmentSchema.safeParse({
            teacher: teacher._id.toString(),
            class: classData._id.toString(),
            subject: subject._id.toString(),
            semester,
            academicYear,
          });

          if (!result.success) {
            throw new Error(
              result.error.issues[0].message
            );
          }

          const data = result.data;

          // Prevent duplicate teaching assignments.

          const existingAssignment =
            await TeachingAssignment.exists({
              class: data.class,
              subject: data.subject,
              semester: data.semester,
              academicYear: data.academicYear,
            });

          if (existingAssignment) {
            skippedCount++;

            console.log(
              `Skipped: ${classData.name} - ${subject.code}`
            );

            continue;
          }

          // Recheck active teacher account.

          const activeAccount = await User.exists({
            _id: teacher.user,
            role: "TEACHER",
            isActive: true,
          });

          if (!activeAccount) {
            throw new Error(
              `Teacher ${teacher.employeeId} is inactive.`
            );
          }

          // Create the teaching assignment.

          await TeachingAssignment.create(data);

          createdCount++;

          console.log(
            `Created: ${classData.name} | ${subject.code} | ${teacher.employeeId}`
          );
        }
      }
    }

    console.log("\n=================================");
    console.log("TEACHING ASSIGNMENT SEED COMPLETED");
    console.log("=================================");

    console.log(`New Assignments: ${createdCount}`);
    console.log(`Skipped Assignments: ${skippedCount}`);

    console.log(
      `Total Teaching Assignments: ${
        await TeachingAssignment.countDocuments()
      }`
    );
  } catch (error) {
    console.error(
      "Teaching assignment seeding failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
}

seedTeachingAssignments();
