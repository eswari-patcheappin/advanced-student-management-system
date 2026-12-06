import mongoose, { Schema } from "mongoose";

const announcementSchema = new Schema(
    {
        teacher: {
            type: Schema.Types.ObjectId,
            ref: "Teacher",
            required: true
        },

        class: {
            type: Schema.Types.ObjectId,
            ref: "Class",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 5,
            maxlength: 3000
        },

        status: {
            type: String,
            enum: ["DRAFT", "PUBLISHED"],
            default: "DRAFT",
            required: true
        },

        publishedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Teacher announcement history
announcementSchema.index({
    teacher: 1,
    createdAt: -1
});

// Student announcement retrieval
announcementSchema.index({
    class: 1,
    status: 1,
    publishedAt: -1
});

const Announcement =
    mongoose.models.Announcement ||
    mongoose.model("Announcement", announcementSchema);

export default Announcement;