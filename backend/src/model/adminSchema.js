import mongoose from "mongoose";
import User from "./userSchema.js";

const adminSchema = new mongoose.Schema({
    course: String
});

const admin = mongoose.models.admin || User.discriminator("admin", adminSchema);
export default admin;
