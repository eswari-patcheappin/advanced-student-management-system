import mongoose, { Schema } from "mongoose";

const leaveRequestSchema = new Schema(
  {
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

    leaveType: {
      type: String,
      enum: ["SICK", "PERSONAL", "EMERGENCY", "OTHER"],
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "APPROVED",
        "REJECTED",
        "CANCELLED",
      ],
      default: "PENDING",
      required: true,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

leaveRequestSchema.index({
  student: 1,
  createdAt: -1,
});

leaveRequestSchema.index({
  class: 1,
  status: 1,
  createdAt: -1,
});

leaveRequestSchema.index({
  student: 1,
  status: 1,
  startDate: 1,
  endDate: 1,
});

export default mongoose.models.LeaveRequest ||
  mongoose.model("LeaveRequest", leaveRequestSchema);