import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    answer: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: "",
    },

    // ATTACHMENT INFORMATION

    attachmentUrl: {
      type: String,
      default: "",
    },

    attachmentPublicId: {
      type: String,
      default: "",
    },

    attachmentFileName: {
      type: String,
      default: "",
    },

    attachmentResourceType: {
      type: String,
      enum: ["image", "raw", ""],
      default: "",
    },

    attachmentDeliveryType: {
      type: String,
      enum: ["authenticated", ""],
      default: "",
    },

    attachmentFileType: {
      type: String,
      enum: [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
        "",
      ],
      default: "",
    },

    attachmentFileSize: {
      type: Number,
      min: 0,
      max: 4 * 1024 * 1024,
      default: 0,
    },

    // SUBMISSION INFORMATION

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["SUBMITTED", "EVALUATED"],
      default: "SUBMITTED",
    },

    // EVALUATION INFORMATION

    marks: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    feedback: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      default: null,
    },

    evaluatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// PREVENT DUPLICATE SUBMISSIONS

submissionSchema.index(
  {
    assignment: 1,
    student: 1,
  },
  {
    unique: true,
  }
);

// STUDENT SUBMISSION INDEX

submissionSchema.index({
  student: 1,
  submittedAt: -1,
});

const Submission =
  mongoose.models.Submission ||
  mongoose.model("Submission", submissionSchema);

export default Submission;