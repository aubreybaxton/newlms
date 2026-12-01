import mongoose from "mongoose";

const batchSchema = new mongoose.Schema({



    course: {
        type: String,
        required: true
    },

    batch: {
        type: String,
        required: true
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

    scheduledAt: {
        type: Date,
        default: Date.now

    },

    endsAt: {
        type: Date,
        default: null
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