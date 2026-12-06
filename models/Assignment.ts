import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    teachingAssignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    maxMarks: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },

    attachmentUrl: {
      type: String,
      default: "",
    },

    attachmentPublicId: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "CLOSED"],
      default: "DRAFT",
    },
  },
  {
    timestamps: true,
  }
);

assignmentSchema.index({
  teachingAssignment: 1,
  dueDate: 1,
});

assignmentSchema.index({
  status: 1,
  dueDate: 1,
});

const Assignment =
  mongoose.models.Assignment ||
  mongoose.model("Assignment", assignmentSchema);

export default Assignment;