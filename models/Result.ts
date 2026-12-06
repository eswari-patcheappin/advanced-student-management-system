import mongoose, { Schema } from "mongoose";

const subjectResultSchema = new Schema(
  {
    examSchedule: {
      type: Schema.Types.ObjectId,
      ref: "ExamSchedule",
      required: true,
    },

    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },

    subjectName: {
      type: String,
      required: true,
    },

    subjectCode: {
      type: String,
      required: true,
    },

    maxMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    passingMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    marksObtained: {
      type: Number,
      min: 0,
      default: null,
    },

    attendanceStatus: {
      type: String,
      enum: ["PRESENT", "ABSENT"],
      required: true,
    },

    resultStatus: {
      type: String,
      enum: ["PASS", "FAIL", "ABSENT"],
      required: true,
    },
  },
  {
    _id: false,
  }
);

const resultSchema = new Schema(
  {
    exam: {
      type: Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },

    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    class: {
      type: Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },

    academicYear: {
      type: String,
      required: true,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },

    subjects: {
      type: [subjectResultSchema],
      required: true,
      validate: {
        validator: (subjects: unknown[]) =>
          subjects.length > 0,
        message: "At least one subject is required.",
      },
    },

    totalSubjects: {
      type: Number,
      required: true,
      min: 1,
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 0,
    },

    totalMaxMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    passedSubjects: {
      type: Number,
      required: true,
      min: 0,
    },

    failedSubjects: {
      type: Number,
      required: true,
      min: 0,
    },

    absentSubjects: {
      type: Number,
      required: true,
      min: 0,
    },

    overallResult: {
      type: String,
      enum: ["PASS", "FAIL"],
      required: true,
    },

    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED"],
      default: "DRAFT",
    },

    publishedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ONE RESULT PER STUDENT PER EXAM

resultSchema.index(
  {
    exam: 1,
    student: 1,
  },
  {
    unique: true,
  }
);

// QUERY INDEXES

resultSchema.index({
  student: 1,
  status: 1,
});

resultSchema.index({
  exam: 1,
  class: 1,
  status: 1,
});

export default mongoose.models.Result ||
  mongoose.model("Result", resultSchema);