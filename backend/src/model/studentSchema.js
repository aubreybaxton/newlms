import mongoose from "mongoose";


const studentSchema = new mongoose.Schema({

    name: String,
    contact: Number,

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

     password: {
        type: String,
        required: true,
        minlength: 8
    },
    cours: String,
    batch: String,
    

    role: {
    type: String,
    enum: ["student"],
    default: "student"
}
});

const student = mongoose.model("student", studentSchema);
export default student;