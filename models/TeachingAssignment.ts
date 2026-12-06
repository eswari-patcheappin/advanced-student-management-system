import mongoose from "mongoose";

const teachingAssignmentSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },

    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

teachingAssignmentSchema.index(
  {
    class: 1,
    subject: 1,
    semester: 1,
    academicYear: 1,
  },
  {
    unique: true,
  }
);

teachingAssignmentSchema.index({
  teacher: 1,
});

const TeachingAssignment =
  mongoose.models.TeachingAssignment ||
  mongoose.model(
    "TeachingAssignment",
    teachingAssignmentSchema
  );

export default TeachingAssignment;