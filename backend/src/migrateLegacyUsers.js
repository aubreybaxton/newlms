import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import admin from "./model/adminSchema.js";
import student from "./model/studentSchema.js";
import superadmin from "./model/superadminSchema.js";
import User from "./model/userSchema.js";

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env") });

const legacyCollections = [
    { name: "students", role: "student" },
    { name: "admins", role: "admin" },
    { name: "superadmins", role: "superadmin" }
];

function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : undefined;
}

async function migrateLegacyUsers() {
    if (!process.env.Dbcont) {
        throw new Error("Set Dbcont in the backend environment before migrating users.");
    }

    await mongoose.connect(process.env.Dbcont);
    try {
        await Promise.all([User.init(), student.init(), admin.init(), superadmin.init()]);

        const [existingUsers, ...legacyDocuments] = await Promise.all([
            User.collection.find({}, { projection: { _id: 1, email: 1 } }).toArray(),
            ...legacyCollections.map(({ name }) => mongoose.connection.collection(name).find().toArray())
        ]);
        const existingIds = new Set(existingUsers.map(({ _id }) => String(_id)));
        const emailOwners = new Map();

        for (const user of existingUsers) {
            const email = normalizeEmail(user.email);
            if (email) emailOwners.set(email, String(user._id));
        }

        const pending = [];
        for (const [index, documents] of legacyDocuments.entries()) {
            const { role } = legacyCollections[index];
            for (const document of documents) {
                if (existingIds.has(String(document._id))) continue;

                const email = normalizeEmail(document.email);
                const previousOwner = email && emailOwners.get(email);
                if (previousOwner && previousOwner !== String(document._id)) {
                    throw new Error(`Cannot migrate ${role} ${document._id}: email ${email} is already in use.`);
                }

                if (email) emailOwners.set(email, String(document._id));
                pending.push({
                    ...document,
                    ...(email ? { email } : {}),
                    role
                });
            }
        }

        if (pending.length > 0) {
            await User.collection.insertMany(pending);
        }

        console.log(`Migrated ${pending.length} users into the users collection. Legacy collections were left unchanged.`);
    } finally {
        await mongoose.disconnect();
    }
}

migrateLegacyUsers().catch((error) => {
    console.error("Could not migrate legacy users:", error);
    process.exitCode = 1;
});
