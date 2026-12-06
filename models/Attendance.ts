import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    teachingAssignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["PRESENT", "ABSENT", "LATE"],
      required: true,
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 250,
      default: "",
    },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate attendance

attendanceSchema.index(
  {
    teachingAssignment: 1,
    student: 1,
    date: 1,
  },
  {
    unique: true,
  }
);

// Improve student attendance history queries

attendanceSchema.index({
  student: 1,
  date: -1,
});

// Improve teacher attendance queries

attendanceSchema.index({
  markedBy: 1,
  date: -1,
});

const Attendance =
  mongoose.models.Attendance ||
  mongoose.model("Attendance", attendanceSchema);

export default Attendance;