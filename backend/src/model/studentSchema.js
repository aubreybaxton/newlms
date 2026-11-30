import mongoose from "mongoose";
import User from "./userSchema.js";

const studentSchema = new mongoose.Schema({
    gender: String,
    cours: {
        type: [String],
        default: []
    },
    batch: String
});

const student = mongoose.models.student || User.discriminator("student", studentSchema);
export default student;