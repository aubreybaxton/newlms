import mongoose from "mongoose";
import User from "./userSchema.js";

const teacherSchema = new mongoose.Schema({});

const teacher = mongoose.models.teacher || User.discriminator("teacher", teacherSchema);
export default teacher;
