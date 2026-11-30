import mongoose from "mongoose";

export const USER_ROLES = ["student", "teacher", "admin", "superadmin"];

const userSchema = new mongoose.Schema({
    name: String,
    contact: Number,
    email: {
        type: String,
        lowercase: true,
        trim: true,
        unique: true,
        sparse: true
    },
    password: {
        type: String,
        required: true,
        minlength: 8
    },
    role: {
        type: String,
        required: true,
        enum: USER_ROLES,
        default:"student"
    }
}, {
    collection: "users",
    discriminatorKey: "role"
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
