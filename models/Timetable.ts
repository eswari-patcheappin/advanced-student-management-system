import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema(
  {
    teachingAssignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },

    day: {
      type: String,
      enum: [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
      ],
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
    },
  },
  {
    timestamps: true,
  }
);

timetableSchema.index(
  {
    teachingAssignment: 1,
    day: 1,
    startTime: 1,
  },
  {
    unique: true,
  }
);

timetableSchema.index({
  day: 1,
  startTime: 1,
  endTime: 1,
});

const Timetable =
  mongoose.models.Timetable ||
  mongoose.model("Timetable", timetableSchema);

export default Timetable;