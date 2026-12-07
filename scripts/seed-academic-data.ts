
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";

loadEnvConfig(process.cwd());

const academicYear = "2026-2027";

type SubjectData = {
  name: string;
  code: string;
  credits: number;
  type: "THEORY" | "PRACTICAL";
};

type DepartmentData = {
  name: string;
  code: string;
  description: string;
  subjects: SubjectData[];
};

const departments: DepartmentData[] = [
  {
    name: "Computer Science and Engineering",
    code: "CSE",
    description:
      "Computer programming, software development and computer systems.",
    subjects: [
      {
        name: "Programming Fundamentals",
        code: "CSE101",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Engineering Mathematics",
        code: "CSE102",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Computer Fundamentals",
        code: "CSE103",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Digital Logic Fundamentals",
        code: "CSE104",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Programming Laboratory",
        code: "CSE105",
        credits: 2,
        type: "PRACTICAL",
      },
    ],
  },
  {
    name: "Information Technology",
    code: "IT",
    description:
      "Information systems, web technologies and software applications.",
    subjects: [
      {
        name: "Introduction to Information Technology",
        code: "IT101",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Web Technology Fundamentals",
        code: "IT102",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Database Fundamentals",
        code: "IT103",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Computer Networks Fundamentals",
        code: "IT104",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Web Development Laboratory",
        code: "IT105",
        credits: 2,
        type: "PRACTICAL",
      },
    ],
  },
  {
    name: "Electronics and Communication Engineering",
    code: "ECE",
    description:
      "Electronic devices, communication systems and circuit design.",
    subjects: [
      {
        name: "Basic Electronics",
        code: "ECE101",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Circuit Theory",
        code: "ECE102",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Electronic Devices",
        code: "ECE103",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Communication Fundamentals",
        code: "ECE104",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Electronics Laboratory",
        code: "ECE105",
        credits: 2,
        type: "PRACTICAL",
      },
    ],
  },
  {
    name: "Electrical and Electronics Engineering",
    code: "EEE",
    description:
      "Electrical circuits, power systems and electrical machines.",
    subjects: [
      {
        name: "Basic Electrical Engineering",
        code: "EEE101",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Electrical Circuit Analysis",
        code: "EEE102",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Electrical Machines Fundamentals",
        code: "EEE103",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Power Systems Fundamentals",
        code: "EEE104",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Electrical Engineering Laboratory",
        code: "EEE105",
        credits: 2,
        type: "PRACTICAL",
      },
    ],
  },
  {
    name: "Mechanical Engineering",
    code: "MECH",
    description:
      "Mechanical systems, manufacturing and engineering design.",
    subjects: [
      {
        name: "Engineering Mechanics",
        code: "MECH101",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Engineering Graphics",
        code: "MECH102",
        credits: 4,
        type: "THEORY",
      },
      {
        name: "Manufacturing Fundamentals",
        code: "MECH103",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Engineering Materials",
        code: "MECH104",
        credits: 3,
        type: "THEORY",
      },
      {
        name: "Mechanical Workshop Laboratory",
        code: "MECH105",
        credits: 2,
        type: "PRACTICAL",
      },
    ],
  },
];

async function seedAcademicData() {
  try {
    const { connectDB } = await import("../lib/mongodb");
    const { default: Department } = await import(
      "../models/Department"
    );
    const { default: Class } = await import("../models/Class");
    const { default: Subject } = await import("../models/Subject");

    await connectDB();

    await Promise.all([
      Department.init(),
      Class.init(),
      Subject.init(),
    ]);

    console.log("MongoDB connected successfully");
    console.log("Starting academic data seeding...");

    let departmentCount = 0;
    let classCount = 0;
    let subjectCount = 0;

    for (const data of departments) {
      // Create department only if it does not exist.
      let department = await Department.findOne({
        code: data.code,
      });

      if (!department) {
        const existingName = await Department.findOne({
          name: data.name,
        });

        if (existingName) {
          console.log(
            `Skipped department ${data.code}: name already exists`
          );
          continue;
        }

        department = await Department.create({
          name: data.name,
          code: data.code,
          description: data.description,
        });

        departmentCount++;

        console.log(`Department created: ${data.code}`);
      } else {
        console.log(`Department exists: ${data.code}`);
      }

      // Create two classes for each department.
      for (const section of ["A", "B"]) {
        const existingClass = await Class.findOne({
          department: department._id,
          year: 1,
          section,
          academicYear,
        });

        if (!existingClass) {
          await Class.create({
            name: `${data.code} - Year 1 - ${section}`,
            department: department._id,
            year: 1,
            section,
            academicYear,
          });

          classCount++;

          console.log(
            `Class created: ${data.code} - ${section}`
          );
        } else {
          console.log(
            `Class exists: ${data.code} - ${section}`
          );
        }
      }

      // Create five subjects for each department.
      for (const subject of data.subjects) {
        const existingSubject = await Subject.findOne({
          code: subject.code,
        });

        if (!existingSubject) {
          await Subject.create({
            name: subject.name,
            code: subject.code,
            department: department._id,
            semester: 1,
            credits: subject.credits,
            type: subject.type,
          });

          subjectCount++;

          console.log(
            `Subject created: ${subject.code} - ${subject.name}`
          );
        } else {
          console.log(`Subject exists: ${subject.code}`);
        }
      }
    }

    console.log("\nAcademic data seeding completed!");
    console.log("--------------------------------");
    console.log(`New departments: ${departmentCount}`);
    console.log(`New classes: ${classCount}`);
    console.log(`New subjects: ${subjectCount}`);
    console.log(
      `Total new records: ${
        departmentCount + classCount + subjectCount
      }`
    );

    console.log("\nCurrent database totals:");
    console.log(
      `Departments: ${await Department.countDocuments()}`
    );
    console.log(`Classes: ${await Class.countDocuments()}`);
    console.log(`Subjects: ${await Subject.countDocuments()}`);
  } catch (error) {
    console.error("Academic data seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
}

seedAcademicData();
