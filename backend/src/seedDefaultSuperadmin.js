import bcrypt from "bcrypt";
import superadmin from "./model/superadminSchema.js";

export async function seedDefaultSuperadmin() {
    const id = process.env.SUPERADMIN_ID?.trim();
    const password = process.env.SUPERADMIN_PASSWORD;

    if (!id || !password) {
        return "not-configured";
    }

    if (password.length < 12) {
        throw new Error("SUPERADMIN_PASSWORD must be at least 12 characters.");
    }

    const existing = await superadmin.findOne({ id });
    if (existing) {
        return "already-exists";
    }

    try {
        await superadmin.create({
            id,
            password: await bcrypt.hash(password, 12)
        });
        return "created";
    } catch (error) {
        if (error.code === 11000) {
            return "already-exists";
        }
        throw error;
    }
}
