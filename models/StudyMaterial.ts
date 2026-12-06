import mongoose, { Schema } from "mongoose";

const studyMaterialSchema = new Schema(
  {
    teachingAssignment: {
      type: Schema.Types.ObjectId,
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
      trim: true,
      maxlength: 2000,
      default: "",
    },

    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },

    resourceType: {
      type: String,
      enum: ["image", "raw"],
      required: true,
    },

    deliveryType: {
      type: String,
      enum: ["authenticated"],
      default: "authenticated",
      required: true,
    },

    fileType: {
      type: String,
      enum: [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
      ],
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },

    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },

    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED"],
      default: "DRAFT",
    },
  },
  {
    timestamps: true,
  }
);

studyMaterialSchema.index({
  teachingAssignment: 1,
  createdAt: -1,
});

studyMaterialSchema.index({
  uploadedBy: 1,
  createdAt: -1,
});

studyMaterialSchema.index({
  teachingAssignment: 1,
  status: 1,
});

studyMaterialSchema.index(
  {
    publicId: 1,
    resourceType: 1,
    deliveryType: 1,
  },
  {
    unique: true,
  }
);

export default mongoose.models.StudyMaterial ||
  mongoose.model(
    "StudyMaterial",
    studyMaterialSchema
  );