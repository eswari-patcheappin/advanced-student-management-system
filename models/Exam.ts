import mongoose, { Schema } from "mongoose";

const examSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    type: {
      type: String,
      enum: [
        "INTERNAL",
        "MIDTERM",
        "MODEL",
        "SEMESTER",
      ],
      required: true,
    },

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "DRAFT",
        "PUBLISHED",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "DRAFT",
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

examSchema.index(
  {
    name: 1,
    academicYear: 1,
    semester: 1,
  },
  {
    unique: true,
  }
);

examSchema.index({
  academicYear: 1,
  semester: 1,
  status: 1,
});

export default mongoose.models.Exam ||
  mongoose.model("Exam", examSchema);