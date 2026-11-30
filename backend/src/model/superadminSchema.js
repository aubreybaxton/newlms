import mongoose from "mongoose";
import User from "./userSchema.js";

const superadminSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    }
});

const superadmin = mongoose.models.superadmin || User.discriminator("superadmin", superadminSchema);
export default superadmin;