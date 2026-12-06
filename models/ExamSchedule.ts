import mongoose, { Schema } from "mongoose";

const examScheduleSchema = new Schema(
  {
    exam: {
      type: Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },

    teachingAssignment: {
      type: Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },

    examDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    room: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 30,
    },

    maxMarks: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },

    passingMarks: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },

    instructions: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

examScheduleSchema.index(
  {
    exam: 1,
    teachingAssignment: 1,
  },
  {
    unique: true,
  }
);

examScheduleSchema.index({
  examDate: 1,
  startTime: 1,
  endTime: 1,
});

examScheduleSchema.index({
  teachingAssignment: 1,
  examDate: 1,
});

export default mongoose.models.ExamSchedule ||
  mongoose.model(
    "ExamSchedule",
    examScheduleSchema
  );