import mongoose, { Schema } from "mongoose";

const marksSchema = new Schema(
  {
    examSchedule: {
      type: Schema.Types.ObjectId,
      ref: "ExamSchedule",
      required: true,
    },

    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    marksObtained: {
      type: Number,
      min: 0,
      max: 100,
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

    remarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    enteredBy: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },

    status: {
      type: String,
      enum: ["DRAFT", "SUBMITTED"],
      default: "DRAFT",
    },

    submittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// PREVENT DUPLICATE STUDENT MARKS

marksSchema.index(
  {
    examSchedule: 1,
    student: 1,
  },
  {
    unique: true,
  }
);

// QUERY INDEXES

marksSchema.index({
  student: 1,
  createdAt: -1,
});

marksSchema.index({
  enteredBy: 1,
});

marksSchema.index({
  examSchedule: 1,
  status: 1,
});

export default mongoose.models.Marks ||
  mongoose.model("Marks", marksSchema);