
import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({

    student: {
        type: String,
        required: true
    },

    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    batch: {
        type: String,
        required: true
    },

    batchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "batch",
        default: null
    },

    course: {
        type: String,
        default: null
    },

    status: {
        type: String,
        enum: ["Present", "Absent"],
        default: "Absent"
    },

    method: {
        type: String,
        enum: ["QR", "Manual"],
        required: true
    },

    markedAt: {
        type: Date,
        default: Date.now
    }

})

attendanceSchema.index({ studentId: 1, batchId: 1 }, { unique: true, sparse: true });


const attendance = mongoose.model("attendance", attendanceSchema);

export default attendance;
