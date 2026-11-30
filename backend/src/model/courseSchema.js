import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    courseName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120,
        unique: true
    },
    duration: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    modules: {
        type: [{
            type: String,
            trim: true,
            maxlength: 100
        }],
        validate: {
            validator: (modules) => modules.length > 0,
            message: "Add at least one course module."
        }
    },
    startDate: {
        type: Date,
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    image: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2048
    }
}, {
    timestamps: true
});

const Course = mongoose.models.Course || mongoose.model("Course", courseSchema);

export default Course;
