import mongoose from "mongoose";

const batchSchema = new mongoose.Schema({

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },

    batchname: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20
    },

    period: {
        type: String,
        enum: ["morning", "afternoon", "evening"],
        default: "morning"
    },

    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    batchStart: {
      type: Date,
      required: [true, "Scheduled date is required"],
    },

    batchEnd: {
      type: Date,
      validate: {
        validator: function (val) {
          return !val || !this.batchStart || val > this.batchStart;
        },
        message: "batchEnd must be after batchStart",
      },
    },


    qrToken: {
        type: String,
        required: true,
        unique: true
    },

    qrExpiresAt: {
        type: Date,
        required: true
    },

    classStartedAt: {
        type: Date,
        default: null
    },

    classEndedAt: {
        type: Date,
        default: null
    },

    attendanceEnabled: {
        type: Boolean,
        default: false
    },

    attendanceEnabledAt: {
        type: Date,
        default: null
    },

    attendanceDisabledAt: {
        type: Date,
        default: null
    },
    // ── Mode & Location ────────────────────────────────────
    mode: {
        type: String,
        enum: ["online", "offline", "hybrid"],
        default: "offline",
    },

    room: {
        type: String,
        trim: true,
        default: null,
    },

    meetingLink: {
        type: String,
        trim: true,
        default: null,
    },

    isActive: {
        type: Boolean,
        default: true
    },

    enrolledStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ]
})

const batch = mongoose.model("batch", batchSchema);

export default batch;