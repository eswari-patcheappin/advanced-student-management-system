
import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";
import {
  PDFDocument,
  StandardFonts,
  rgb,
} from "pdf-lib";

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

// TYPESCRIPT TYPES

type ObjectId = mongoose.Types.ObjectId;

type MaterialStatus =
  | "DRAFT"
  | "PUBLISHED";

type SeedDepartment = {
  _id: ObjectId;
  name: string;
  code: string;
};

type SeedClass = {
  _id: ObjectId;
};

type SeedSubject = {
  _id: ObjectId;
  name: string;
  code: string;
};

type SeedTeacher = {
  _id: ObjectId;
  user: ObjectId;
};

type SeedTeachingAssignment = {
  _id: ObjectId;
  teacher: ObjectId;
};

type MaterialPlan = {
  subjectNumber: number;
  section: string;
  status: MaterialStatus;
  topic: string;
  introduction: string;
  keyPoints: string[];
  questions: string[];
};

type MaterialTarget = {
  department: SeedDepartment;
  classData: SeedClass;
  subject: SeedSubject;
  teacher: SeedTeacher;
  assignment: SeedTeachingAssignment;
  plan: MaterialPlan;
};

// EDUCATIONAL CONTENT

const MATERIAL_PLANS:
  Record<string, MaterialPlan[]> = {
  CSE: [
    {
      subjectNumber: 101,
      section: "A",
      status: "PUBLISHED",
      topic: "Introduction to Programming",
      introduction:
        "Programming is the process of designing instructions that enable computers to solve problems.",
      keyPoints: [
        "Variables store values used by a program.",
        "Data types define the kind of values stored.",
        "Conditional statements control decision making.",
        "Loops repeat instructions.",
        "Functions organize reusable blocks of code.",
      ],
      questions: [
        "What is a variable?",
        "Explain the difference between a loop and a condition.",
        "What are the advantages of using functions?",
      ],
    },
    {
      subjectNumber: 102,
      section: "B",
      status: "PUBLISHED",
      topic: "Matrices and Linear Algebra",
      introduction:
        "Matrices represent numerical information in rows and columns and are useful in engineering calculations.",
      keyPoints: [
        "A matrix contains rows and columns.",
        "Matrix addition requires equal dimensions.",
        "Matrix multiplication follows dimension rules.",
        "The determinant is defined for square matrices.",
        "An invertible matrix has a nonzero determinant.",
      ],
      questions: [
        "Define a square matrix.",
        "Explain matrix multiplication.",
        "When does a matrix have an inverse?",
      ],
    },
    {
      subjectNumber: 103,
      section: "A",
      status: "DRAFT",
      topic: "Computer Architecture Basics",
      introduction:
        "Computer architecture explains the organization and interaction of computer hardware components.",
      keyPoints: [
        "The CPU executes program instructions.",
        "RAM provides temporary working memory.",
        "Storage retains information.",
        "Input devices provide data to the computer.",
        "Output devices present processed information.",
      ],
      questions: [
        "What is the role of the CPU?",
        "Differentiate RAM and secondary storage.",
        "Give examples of input and output devices.",
      ],
    },
  ],

  IT: [
    {
      subjectNumber: 101,
      section: "A",
      status: "PUBLISHED",
      topic: "Information Technology Fundamentals",
      introduction:
        "Information technology involves using computer systems to store, process and communicate information.",
      keyPoints: [
        "Hardware refers to physical components.",
        "Software provides instructions to hardware.",
        "Networks connect computing devices.",
        "Databases organize structured information.",
        "Security protects information and systems.",
      ],
      questions: [
        "Define information technology.",
        "Differentiate hardware and software.",
        "Why is information security important?",
      ],
    },
    {
      subjectNumber: 102,
      section: "B",
      status: "PUBLISHED",
      topic: "HTML CSS and JavaScript",
      introduction:
        "Web technologies provide the structure, appearance and interactive behavior of websites.",
      keyPoints: [
        "HTML defines the structure of a web page.",
        "CSS controls visual presentation.",
        "JavaScript adds interactive behavior.",
        "HTTP supports web communication.",
        "Responsive design adapts layouts to screen sizes.",
      ],
      questions: [
        "What is the purpose of HTML?",
        "Explain the role of CSS.",
        "How does JavaScript improve interactivity?",
      ],
    },
    {
      subjectNumber: 103,
      section: "A",
      status: "DRAFT",
      topic: "Database Management Fundamentals",
      introduction:
        "A database management system provides tools to store, retrieve and manage information.",
      keyPoints: [
        "Databases organize persistent information.",
        "Relational databases use tables.",
        "Primary keys uniquely identify records.",
        "Queries retrieve and manipulate information.",
        "Indexes can improve query performance.",
      ],
      questions: [
        "What is a DBMS?",
        "Explain the purpose of a primary key.",
        "What is a database index?",
      ],
    },
  ],

  ECE: [
    {
      subjectNumber: 101,
      section: "A",
      status: "PUBLISHED",
      topic: "Basic Electronic Components",
      introduction:
        "Electronic circuits use components to control electrical signals and perform useful operations.",
      keyPoints: [
        "Resistors oppose electric current.",
        "Capacitors store electrical energy.",
        "Diodes primarily conduct in one direction.",
        "Transistors support switching and amplification.",
        "Integrated circuits combine electronic components.",
      ],
      questions: [
        "What is the purpose of a resistor?",
        "Explain the operation of a diode.",
        "List two applications of transistors.",
      ],
    },
    {
      subjectNumber: 102,
      section: "B",
      status: "PUBLISHED",
      topic: "Electrical Circuit Theory",
      introduction:
        "Circuit theory provides methods for analyzing voltage, current and electrical resistance.",
      keyPoints: [
        "Voltage represents electrical potential difference.",
        "Current is the rate of electric charge flow.",
        "Ohm's law relates voltage, current and resistance.",
        "Series circuits share the same current.",
        "Parallel branches share the same voltage.",
      ],
      questions: [
        "State Ohm's law.",
        "Compare series and parallel circuits.",
        "Define electrical resistance.",
      ],
    },
    {
      subjectNumber: 103,
      section: "A",
      status: "DRAFT",
      topic: "Semiconductor Devices",
      introduction:
        "Semiconductors have electrical properties that can be controlled for electronic applications.",
      keyPoints: [
        "Silicon is a common semiconductor material.",
        "Doping changes semiconductor conductivity.",
        "PN junctions form the basis of many diodes.",
        "Transistors can amplify electrical signals.",
        "Semiconductor devices are used in digital circuits.",
      ],
      questions: [
        "What is a semiconductor?",
        "Explain semiconductor doping.",
        "What is a PN junction?",
      ],
    },
  ],

  EEE: [
    {
      subjectNumber: 101,
      section: "A",
      status: "PUBLISHED",
      topic: "Electrical Engineering Fundamentals",
      introduction:
        "Electrical engineering studies the generation, transmission and application of electrical energy.",
      keyPoints: [
        "Voltage is measured in volts.",
        "Current is measured in amperes.",
        "Resistance is measured in ohms.",
        "Electrical power is measured in watts.",
        "Electrical safety is essential in practical work.",
      ],
      questions: [
        "Define electrical power.",
        "What is the unit of resistance?",
        "Why is electrical safety important?",
      ],
    },
    {
      subjectNumber: 102,
      section: "B",
      status: "PUBLISHED",
      topic: "Circuit Analysis Methods",
      introduction:
        "Circuit analysis determines unknown electrical quantities using established physical laws.",
      keyPoints: [
        "Kirchhoff's current law describes charge conservation.",
        "Kirchhoff's voltage law applies to closed loops.",
        "Nodal analysis calculates node voltages.",
        "Mesh analysis calculates mesh currents.",
        "Equivalent resistance simplifies circuits.",
      ],
      questions: [
        "State Kirchhoff's current law.",
        "Explain nodal analysis.",
        "What is equivalent resistance?",
      ],
    },
    {
      subjectNumber: 103,
      section: "A",
      status: "DRAFT",
      topic: "Introduction to Electrical Machines",
      introduction:
        "Electrical machines convert energy between electrical and mechanical forms or transfer electrical energy.",
      keyPoints: [
        "Motors convert electrical energy to mechanical energy.",
        "Generators convert mechanical energy to electrical energy.",
        "Transformers transfer AC electrical energy.",
        "Magnetic fields are fundamental to machine operation.",
        "Efficiency compares useful output with input energy.",
      ],
      questions: [
        "Explain the purpose of an electric motor.",
        "Differentiate motors and generators.",
        "What is the function of a transformer?",
      ],
    },
  ],

  MECH: [
    {
      subjectNumber: 101,
      section: "A",
      status: "PUBLISHED",
      topic: "Engineering Mechanics Fundamentals",
      introduction:
        "Engineering mechanics studies forces and their effects on physical bodies.",
      keyPoints: [
        "Force can change the motion of a body.",
        "Mass measures the amount of matter.",
        "Statics studies bodies in equilibrium.",
        "Dynamics studies motion and its causes.",
        "Moments describe the turning effect of forces.",
      ],
      questions: [
        "Define force.",
        "Differentiate statics and dynamics.",
        "What is the moment of a force?",
      ],
    },
    {
      subjectNumber: 102,
      section: "B",
      status: "PUBLISHED",
      topic: "Engineering Drawing Basics",
      introduction:
        "Engineering drawing communicates the dimensions, geometry and specifications of physical objects.",
      keyPoints: [
        "Orthographic projection represents multiple views.",
        "Isometric drawings represent three dimensions.",
        "Dimensions specify object measurements.",
        "Scales represent objects at suitable sizes.",
        "Standard symbols improve drawing consistency.",
      ],
      questions: [
        "What is orthographic projection?",
        "Explain isometric drawing.",
        "Why are dimensions important?",
      ],
    },
    {
      subjectNumber: 103,
      section: "A",
      status: "DRAFT",
      topic: "Manufacturing Processes",
      introduction:
        "Manufacturing processes transform raw materials into useful components and products.",
      keyPoints: [
        "Casting uses molds to form components.",
        "Machining removes material from a workpiece.",
        "Welding joins materials.",
        "Forming changes the shape of materials.",
        "Quality inspection verifies product requirements.",
      ],
      questions: [
        "Define casting.",
        "Differentiate machining and forming.",
        "Why is quality inspection necessary?",
      ],
    },
  ],
};

// PDF GENERATION

async function generateMaterialPdf(
  target: MaterialTarget
): Promise<File> {
  const {
    department,
    subject,
    plan,
  } = target;

  const pdf = await PDFDocument.create();

  const page = pdf.addPage([
    595.28,
    841.89,
  ]);

  const regularFont = await pdf.embedFont(
    StandardFonts.Helvetica
  );

  const boldFont = await pdf.embedFont(
    StandardFonts.HelveticaBold
  );

  const { width, height } =
    page.getSize();

  const margin = 45;
  const contentWidth =
    width - margin * 2;

  const navy = rgb(
    0.06,
    0.15,
    0.28
  );

  const blue = rgb(
    0.10,
    0.32,
    0.65
  );

  const dark = rgb(
    0.15,
    0.18,
    0.22
  );

  const gray = rgb(
    0.40,
    0.44,
    0.50
  );

  // PDF METADATA

  pdf.setTitle(plan.topic);

  pdf.setAuthor(
    "EduManage Demo"
  );

  pdf.setSubject(subject.name);

  // HEADER BACKGROUND

  page.drawRectangle({
    x: 0,
    y: height - 100,
    width,
    height: 100,
    color: navy,
  });

  page.drawText("EDUMANAGE", {
    x: margin,
    y: height - 42,
    size: 22,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  page.drawText(
    "STUDENT MANAGEMENT SYSTEM",
    {
      x: margin,
      y: height - 65,
      size: 10,
      font: regularFont,
      color: rgb(
        0.82,
        0.88,
        0.96
      ),
    }
  );

  let y = height - 130;

  // WRAPPED TEXT HELPER

  function drawWrappedText(
    text: string,
    size = 11,
    bold = false
  ): void {
    const font = bold
      ? boldFont
      : regularFont;

    const words = text.split(" ");

    let line = "";

    for (const word of words) {
      const candidate = line
        ? `${line} ${word}`
        : word;

      const lineWidth =
        font.widthOfTextAtSize(
          candidate,
          size
        );

      if (
        lineWidth > contentWidth &&
        line
      ) {
        if (y < 65) {
          throw new Error(
            "PDF content exceeds page capacity."
          );
        }

        page.drawText(line, {
          x: margin,
          y,
          size,
          font,
          color: dark,
        });

        y -= size + 6;

        line = word;
      } else {
        line = candidate;
      }
    }

    if (line) {
      if (y < 65) {
        throw new Error(
          "PDF content exceeds page capacity."
        );
      }

      page.drawText(line, {
        x: margin,
        y,
        size,
        font,
        color: dark,
      });

      y -= size + 6;
    }
  }

  function drawHeading(
    text: string
  ): void {
    y -= 10;

    if (y < 65) {
      throw new Error(
        "PDF content exceeds page capacity."
      );
    }

    page.drawText(text, {
      x: margin,
      y,
      size: 14,
      font: boldFont,
      color: blue,
    });

    y -= 25;
  }

  // DOCUMENT TITLE

  drawWrappedText(
    plan.topic,
    20,
    true
  );

  y -= 8;

  drawWrappedText(
    `Department: ${department.name}`
  );

  drawWrappedText(
    `Subject: ${subject.name} (${subject.code})`
  );

  drawWrappedText(
    `Year: 1 | Section: ${plan.section} | Semester: ${SEMESTER}`
  );

  drawWrappedText(
    `Academic Year: ${ACADEMIC_YEAR}`
  );

  y -= 8;

  page.drawLine({
    start: {
      x: margin,
      y,
    },

    end: {
      x: width - margin,
      y,
    },

    thickness: 1,

    color: rgb(
      0.80,
      0.84,
      0.89
    ),
  });

  y -= 15;

  // INTRODUCTION

  drawHeading("1. Introduction");

  drawWrappedText(
    plan.introduction
  );

  // KEY CONCEPTS

  drawHeading("2. Key Concepts");

  for (
    let index = 0;
    index < plan.keyPoints.length;
    index++
  ) {
    drawWrappedText(
      `${index + 1}. ${plan.keyPoints[index]}`
    );

    y -= 4;
  }

  // REVIEW QUESTIONS

  drawHeading("3. Review Questions");

  for (
    let index = 0;
    index < plan.questions.length;
    index++
  ) {
    drawWrappedText(
      `${index + 1}. ${plan.questions[index]}`
    );

    y -= 4;
  }

  // FOOTER

  page.drawLine({
    start: {
      x: margin,
      y: 50,
    },

    end: {
      x: width - margin,
      y: 50,
    },

    thickness: 1,

    color: rgb(
      0.80,
      0.84,
      0.89
    ),
  });

  page.drawText(
    "EduManage | Sample Educational Study Material",
    {
      x: margin,
      y: 32,
      size: 9,
      font: regularFont,
      color: gray,
    }
  );

  page.drawText("Page 1", {
    x: width - 80,
    y: 32,
    size: 9,
    font: regularFont,
    color: gray,
  });

  const pdfBytes = await pdf.save();

  const fileName =
    `${department.code}-${plan.section}-${subject.code}-study-notes.pdf`;

  return new File(
    [new Uint8Array(pdfBytes)],
    fileName,
    {
      type: "application/pdf",
    }
  );
}

// MAIN SEED FUNCTION

async function seedStudyMaterials() {
  const { connectDB } = await import(
    "../lib/mongodb"
  );

  const { default: User } = await import(
    "../models/User"
  );

  const { default: Department } =
    await import("../models/Department");

  const { default: Class } = await import(
    "../models/Class"
  );

  const { default: Subject } = await import(
    "../models/Subject"
  );

  const { default: Teacher } = await import(
    "../models/Teacher"
  );

  const { default: TeachingAssignment } =
    await import(
      "../models/TeachingAssignment"
    );

  const { default: StudyMaterial } =
    await import("../models/StudyMaterial");

  const {
    createStudyMaterialSchema,
  } = await import(
    "../validations/studyMaterial"
  );

  const {
    uploadStudyMaterial,
    deleteStudyMaterialFile,
  } = await import(
    "../lib/cloudinaryUpload"
  );

  // VERIFY CLOUDINARY CONFIGURATION

  const requiredEnv = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ];

  for (const key of requiredEnv) {
    if (!process.env[key]) {
      throw new Error(
        `Missing environment variable: ${key}`
      );
    }
  }

  await connectDB();

  console.log(
    "MongoDB connected successfully"
  );

  await StudyMaterial.init();

  // VERIFY ACADEMIC RECORDS

  const targets: MaterialTarget[] = [];

  for (const code of DEPARTMENTS) {
    const department:
      SeedDepartment | null =
      await Department.findOne({
        code,
      });

    if (!department) {
      throw new Error(
        `Department ${code} not found.`
      );
    }

    const plans =
      MATERIAL_PLANS[code];

    for (const plan of plans) {
      const classData:
        SeedClass | null =
        await Class.findOne({
          department: department._id,
          year: 1,
          section: plan.section,
          academicYear: ACADEMIC_YEAR,
        });

      if (!classData) {
        throw new Error(
          `Class ${code}-${plan.section} not found.`
        );
      }

      const subject:
        SeedSubject | null =
        await Subject.findOne({
          department: department._id,

          code:
            `${code}${plan.subjectNumber}`,

          semester: SEMESTER,
        });

      if (!subject) {
        throw new Error(
          `Subject ${code}${plan.subjectNumber} not found.`
        );
      }

      const assignment:
        SeedTeachingAssignment | null =
        await TeachingAssignment.findOne({
          class: classData._id,
          subject: subject._id,
          academicYear: ACADEMIC_YEAR,
          semester: SEMESTER,
        });

      if (!assignment) {
        throw new Error(
          `Teaching assignment missing for ${code}-${plan.section} ${subject.code}`
        );
      }

      const teacher:
        SeedTeacher | null =
        await Teacher.findById(
          assignment.teacher
        );

      if (!teacher) {
        throw new Error(
          "Assigned teacher not found."
        );
      }

      const activeTeacher =
        await User.exists({
          _id: teacher.user,
          role: "TEACHER",
          isActive: true,
        });

      if (!activeTeacher) {
        throw new Error(
          `Inactive teacher for ${subject.code}.`
        );
      }

      targets.push({
        department,
        classData,
        subject,
        teacher,
        assignment,
        plan,
      });

      console.log(
        `Verified: ${code}-${plan.section} | ${subject.code}`
      );
    }
  }

  console.log(
    "\n================================="
  );

  console.log(
    "ACADEMIC RECORDS VERIFIED"
  );

  console.log(
    "================================="
  );

  console.log(
    `Study Material Targets: ${targets.length}`
  );

  // STATISTICS

  let newMaterials = 0;
  let skippedMaterials = 0;

  let publishedMaterials = 0;
  let draftMaterials = 0;

  let totalUploadedBytes = 0;

  // GENERATE AND UPLOAD MATERIALS

  for (const target of targets) {
    const {
      department,
      classData,
      subject,
      teacher,
      assignment,
      plan,
    } = target;

    const title =
      `[DEMO-2026] ${subject.name} - Study Notes`;

    const description =
      `Sample study material covering ${plan.topic}. ` +
      "Includes an introduction, key concepts and review questions.";

    console.log(
      `\nProcessing: ${department.code}-${plan.section} | ${subject.code}`
    );

    // PREVENT DUPLICATE MATERIALS

    const existingMaterial =
      await StudyMaterial.exists({
        teachingAssignment:
          assignment._id,

        title,
      });

    if (existingMaterial) {
      skippedMaterials++;

      console.log(
        `Skipped existing material: ${title}`
      );

      continue;
    }

    // GENERATE ACTUAL PDF

    const file =
      await generateMaterialPdf(
        target
      );

    console.log(
      `PDF generated: ${file.name}`
    );

    console.log(
      `File size: ${file.size} bytes`
    );

    // VALIDATE USING EXISTING ZOD SCHEMA

    const validatedMaterial =
      createStudyMaterialSchema.parse({
        teachingAssignment:
          assignment._id.toString(),

        title,

        description,

        status: plan.status,

        file,
      });

    // VERIFY CURRENT TEACHING ASSIGNMENT

    const validAssignment =
      await TeachingAssignment.exists({
        _id: assignment._id,
        teacher: teacher._id,
        class: classData._id,
        subject: subject._id,
        academicYear: ACADEMIC_YEAR,
        semester: SEMESTER,
      });

    const teacherExists =
      await Teacher.exists({
        _id: teacher._id,
        user: teacher.user,
      });

    const teacherActive =
      await User.exists({
        _id: teacher.user,
        role: "TEACHER",
        isActive: true,
      });

    if (
      !validAssignment ||
      !teacherExists ||
      !teacherActive
    ) {
      throw new Error(
        "Teacher or teaching assignment has changed."
      );
    }

    // UPLOAD TO CLOUDINARY

    let uploadedFile:
      | Awaited<
          ReturnType<
            typeof uploadStudyMaterial
          >
        >
      | null = null;

    try {
      uploadedFile =
        await uploadStudyMaterial(
          validatedMaterial.file
        );

      console.log(
        "Cloudinary upload successful"
      );

      // RECHECK ASSIGNMENT AFTER UPLOAD

      const currentAssignment =
        await TeachingAssignment.exists({
          _id: assignment._id,
          teacher: teacher._id,
          class: classData._id,
          subject: subject._id,
          academicYear: ACADEMIC_YEAR,
          semester: SEMESTER,
        });

      const currentTeacher =
        await Teacher.exists({
          _id: teacher._id,
          user: teacher.user,
        });

      const currentTeacherActive =
        await User.exists({
          _id: teacher.user,
          role: "TEACHER",
          isActive: true,
        });

      if (
        !currentAssignment ||
        !currentTeacher ||
        !currentTeacherActive
      ) {
        throw new Error(
          "Teacher authorization changed during upload."
        );
      }

      // RECHECK DUPLICATE

      const duplicate =
        await StudyMaterial.exists({
          teachingAssignment:
            assignment._id,

          title:
            validatedMaterial.title,
        });

      if (duplicate) {
        await deleteStudyMaterialFile(
          uploadedFile.publicId,
          uploadedFile.resourceType
        );

        uploadedFile = null;

        skippedMaterials++;

        console.log(
          "Duplicate detected. Uploaded file removed."
        );

        continue;
      }

      // SAVE METADATA IN MONGODB

      await StudyMaterial.create({
        teachingAssignment:
          validatedMaterial.teachingAssignment,

        title:
          validatedMaterial.title,

        description:
          validatedMaterial.description,

        status:
          validatedMaterial.status,

        uploadedBy:
          teacher._id,

        ...uploadedFile,
      });

      // DATABASE SAVE COMPLETED

      totalUploadedBytes +=
        uploadedFile.fileSize;

      uploadedFile = null;

      newMaterials++;

      if (
        plan.status === "PUBLISHED"
      ) {
        publishedMaterials++;
      } else {
        draftMaterials++;
      }

      console.log(
        `Material saved successfully | ${plan.status}`
      );
    } catch (error) {
      // CLEANUP CLOUDINARY FILE
      // IF DATABASE SAVE FAILS

      if (uploadedFile) {
        try {
          const savedMaterial =
            await StudyMaterial.exists({
              publicId:
                uploadedFile.publicId,

              resourceType:
                uploadedFile.resourceType,

              deliveryType:
                uploadedFile.deliveryType,
            });

          if (!savedMaterial) {
            await deleteStudyMaterialFile(
              uploadedFile.publicId,
              uploadedFile.resourceType
            );

            console.log(
              "Unused Cloudinary file removed."
            );
          }
        } catch (cleanupError) {
          console.error(
            "Cloudinary cleanup failed or database state could not be verified:",
            uploadedFile.publicId,
            cleanupError
          );
        }
      }

      throw error;
    }
  }

  // FINAL STATISTICS

  console.log(
    "\n================================="
  );

  console.log(
    "STUDY MATERIAL SEED COMPLETED"
  );

  console.log(
    "================================="
  );

  console.log(
    `Material Targets: ${targets.length}`
  );

  console.log(
    `New Study Materials: ${newMaterials}`
  );

  console.log(
    `Skipped Materials: ${skippedMaterials}`
  );

  console.log(
    `Published Materials: ${publishedMaterials}`
  );

  console.log(
    `Draft Materials: ${draftMaterials}`
  );

  console.log(
    `Total Uploaded Size: ${
      (totalUploadedBytes / 1024)
        .toFixed(2)
    } KB`
  );

  console.log(
    "\nDatabase Totals:"
  );

  console.log(
    `Total Study Materials: ${
      await StudyMaterial.countDocuments()
    }`
  );

  console.log(
    `Total Published Materials: ${
      await StudyMaterial.countDocuments({
        status: "PUBLISHED",
      })
    }`
  );

  console.log(
    `Total Draft Materials: ${
      await StudyMaterial.countDocuments({
        status: "DRAFT",
      })
    }`
  );

  console.log(
    `Total PDF Materials: ${
      await StudyMaterial.countDocuments({
        fileType: "application/pdf",
      })
    }`
  );
}

// EXECUTE SCRIPT

seedStudyMaterials()
  .catch((error) => {
    console.error(
      "\nStudy material seeding failed:",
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
