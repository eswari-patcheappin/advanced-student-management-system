
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

loadEnvConfig(process.cwd());

const academicYear = "2026-2027";

const departmentCodes = [
  "CSE",
  "IT",
  "ECE",
  "EEE",
  "MECH",
];

const teacherNames = [
  "Ramesh Kumar",
  "Priya Lakshmi",
  "Suresh Babu",
  "Kavitha Devi",
  "Arun Prakash",
  "Meena Kumari",
  "Rajesh Kumar",
  "Divya Shankar",
  "Senthil Kumar",
  "Revathi Anand",
  "Vijay Kumar",
  "Geetha Rani",
  "Prakash Raj",
  "Anitha Devi",
  "Karthik Raman",
];

const maleNames = [
  "Arun",
  "Karthik",
  "Vignesh",
  "Santhosh",
  "Praveen",
  "Ajay",
  "Rahul",
  "Sanjay",
  "Dinesh",
  "Naveen",
];

const femaleNames = [
  "Priya",
  "Divya",
  "Sneha",
  "Keerthana",
  "Harini",
  "Swetha",
  "Kavya",
  "Nandhini",
  "Anjali",
  "Janani",
];

const lastNames = [
  "Kumar",
  "Raman",
  "Krishnan",
  "Shankar",
  "Anand",
  "Murugan",
  "Sekar",
  "Rajan",
  "Prakash",
  "Selvan",
];

const cities = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Salem",
  "Trichy",
  "Erode",
  "Vellore",
  "Thanjavur",
  "Tirunelveli",
  "Karur",
];

const designations = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
];

const qualifications = [
  "Ph.D.",
  "M.E.",
  "M.Tech.",
];

async function seedUsersData() {
  try {
    const { connectDB } = await import("../lib/mongodb");

    const { hashPassword } = await import(
      "../lib/password"
    );

    const { default: User } = await import(
      "../models/User"
    );

    const { default: Teacher } = await import(
      "../models/Teacher"
    );

    const { default: Student } = await import(
      "../models/Student"
    );

    const { default: Department } = await import(
      "../models/Department"
    );

    const { default: Class } = await import(
      "../models/Class"
    );

    await connectDB();

    await Promise.all([
      User.init(),
      Teacher.init(),
      Student.init(),
    ]);

    console.log("MongoDB connected successfully");

    // Verify academic structure before creating users.

    const academicStructure = [];

    for (const code of departmentCodes) {
      const department = await Department.findOne({
        code,
      });

      if (!department) {
        throw new Error(
          `Department ${code} not found. Run academic seed first.`
        );
      }

      const classes = await Class.find({
        department: department._id,
        year: 1,
        academicYear,
        section: { $in: ["A", "B"] },
      }).sort({ section: 1 });

      if (classes.length !== 2) {
        throw new Error(
          `Required classes not found for ${code}`
        );
      }

      academicStructure.push({
        code,
        department,
        classes,
      });
    }

    console.log("Academic structure verified");

    let teacherCount = 0;
    let studentCount = 0;
    let skippedCount = 0;

    for (
      let departmentIndex = 0;
      departmentIndex < academicStructure.length;
      departmentIndex++
    ) {
      const { code, department, classes } =
        academicStructure[departmentIndex];

      console.log(`\nProcessing ${code} department...`);

      // =====================================
      // CREATE THREE TEACHERS PER DEPARTMENT
      // =====================================

      for (let i = 0; i < 3; i++) {
        const index = departmentIndex * 3 + i;

        const employeeId =
          `DEMO-EMP-${code}-${String(i + 1).padStart(3, "0")}`;

        const email =
          `demo.teacher.${code.toLowerCase()}.${i + 1}@example.com`;

        const existingTeacher = await Teacher.exists({
          employeeId,
        });

        const existingUser = await User.exists({
          email,
        });

        if (existingTeacher || existingUser) {
          skippedCount++;

          console.log(`Skipped teacher: ${employeeId}`);

          continue;
        }

        // Generate a unique random password.
        const password = randomBytes(24).toString("hex");

        const passwordHash = await hashPassword(password);

        const session = await mongoose.startSession();

        try {
          await session.withTransaction(async () => {
            const [user] = await User.create(
              [
                {
                  name: teacherNames[index],
                  email,
                  passwordHash,
                  role: "TEACHER",
                  isActive: true,
                  sessionVersion: 0,
                },
              ],
              { session }
            );

            await Teacher.create(
              [
                {
                  user: user._id,
                  employeeId,
                  department: department._id,
                  phone:
                    `00001${String(index + 1).padStart(5, "0")}`,
                  designation: designations[i],
                  qualification: qualifications[i],
                  joiningDate: new Date(
                    Date.UTC(2020 + i, 5, 15)
                  ),
                },
              ],
              { session }
            );
          });

          teacherCount++;

          console.log(
            `Teacher created: ${teacherNames[index]} - ${employeeId}`
          );
        } finally {
          await session.endSession();
        }
      }

      // =====================================
      // CREATE TEN STUDENTS PER CLASS
      // =====================================

      for (const classData of classes) {
        for (let i = 0; i < 10; i++) {
          const section = classData.section;

          const sectionIndex = section === "A" ? 0 : 1;

          const studentIndex =
            departmentIndex * 20 +
            sectionIndex * 10 +
            i;

          const serial = String(i + 1).padStart(3, "0");

          const admissionNumber =
            `DEMO-ADM-2026-${code}-${section}-${serial}`;

          const rollNumber =
            `DEMO-${code}-${section}-${serial}`;

          const email =
            `demo.student.${code.toLowerCase()}.${section.toLowerCase()}.${i + 1}@example.com`;

          const existingStudent = await Student.exists({
            $or: [
              { admissionNumber },
              {
                class: classData._id,
                rollNumber,
              },
            ],
          });

          const existingUser = await User.exists({
            email,
          });

          if (existingStudent || existingUser) {
            skippedCount++;

            console.log(
              `Skipped student: ${admissionNumber}`
            );

            continue;
          }

          const gender =
            studentIndex % 2 === 0 ? "MALE" : "FEMALE";

          const firstNameIndex =
            (Math.floor(studentIndex / 2) +
              departmentIndex) % 10;

          const firstName =
            gender === "MALE"
              ? maleNames[firstNameIndex]
              : femaleNames[firstNameIndex];

          const lastName =
            lastNames[
              (i + departmentIndex + sectionIndex) % 10
            ];

          const name = `${firstName} ${lastName}`;

          const city =
            cities[(i + departmentIndex) % cities.length];

          const password =
            randomBytes(24).toString("hex");

          const passwordHash =
            await hashPassword(password);

          const session = await mongoose.startSession();

          try {
            await session.withTransaction(async () => {
              const [user] = await User.create(
                [
                  {
                    name,
                    email,
                    passwordHash,
                    role: "STUDENT",
                    isActive: true,
                    sessionVersion: 0,
                  },
                ],
                { session }
              );

              await Student.create(
                [
                  {
                    user: user._id,
                    admissionNumber,
                    rollNumber,
                    department: department._id,
                    class: classData._id,

                    dateOfBirth: new Date(
                      Date.UTC(
                        2008,
                        studentIndex % 12,
                        (studentIndex % 28) + 1
                      )
                    ),

                    gender,

                    phone:
                      `00002${String(studentIndex + 1).padStart(5, "0")}`,

                    address:
                      `Demo Residence ${studentIndex + 1}, ${city}, Tamil Nadu`,

                    guardianName: `Guardian of ${name}`,

                    guardianPhone:
                      `00003${String(studentIndex + 1).padStart(5, "0")}`,

                    admissionDate: new Date(
                      Date.UTC(2026, 5, 15)
                    ),

                    profileImage: "",
                  },
                ],
                { session }
              );
            });

            studentCount++;

            console.log(
              `Student created: ${name} - ${rollNumber}`
            );
          } finally {
            await session.endSession();
          }
        }
      }
    }

    console.log("\n=================================");
    console.log("USER DATA SEEDING COMPLETED");
    console.log("=================================");

    console.log(`New Teachers: ${teacherCount}`);
    console.log(`New Students: ${studentCount}`);

    console.log(
      `New User Accounts: ${teacherCount + studentCount}`
    );

    console.log(`Skipped Records: ${skippedCount}`);

    console.log(
      `Total New Documents: ${(teacherCount + studentCount) * 2}`
    );

    console.log("\nCurrent Database Totals:");

    console.log(
      `Users: ${await User.countDocuments()}`
    );

    console.log(
      `Teachers: ${await Teacher.countDocuments()}`
    );

    console.log(
      `Students: ${await Student.countDocuments()}`
    );

    console.log(
      "\nNo welcome emails were sent."
    );
  } catch (error) {
    console.error("User data seeding failed:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
}

seedUsersData();
