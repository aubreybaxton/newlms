import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import session from "express-session";

import batch from "./model/batchSchema.js";
import authApi from "./routes/api/auth.js";
import adminApi from "./routes/api/admin.js";
import studentApi from "./routes/api/student.js";
import superadminBatchesApi from "./routes/api/superadminBatches.js";
import teacherApi from "./routes/api/teacher.js";
import { seedDefaultSuperadmin } from "./seedDefaultSuperadmin.js";

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env") });

const PORT = process.env.PORT || 3000;

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map(origin => origin.trim());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        sameSite: process.env.SESSION_COOKIE_SAMESITE || "lax",
        maxAge: 60 * 60 * 1000
    }
}));

// API Routes
app.use("/api/auth", authApi);
app.use("/api/admin", adminApi);
app.use("/api/student", studentApi);
app.use("/api/teacher", teacherApi);
app.use("/api/superadmin/batches", superadminBatchesApi);

// MongoDB connection
mongoose.connect(process.env.Dbcont)
    .then(async () => {
        console.log("MongoDB Connected");
        try {
            await batch.init();
            const indexes = await batch.collection.indexes();
            const scheduledAtIndex = indexes.find(index =>
                index.unique
                && Object.keys(index.key).length === 1
                && index.key.scheduledAt === 1
            );
            if (scheduledAtIndex) {
                await batch.collection.dropIndex(scheduledAtIndex.name);
            }
        } catch (error) {
            console.error("Could not update batch schedule indexes:", error);
        }

        try {
            const result = await seedDefaultSuperadmin();
            if (result === "created") {
                console.log("Default superadmin account created.");
            } else if (result === "not-configured") {
                console.warn("Default superadmin not created; configure SUPERADMIN_ID and SUPERADMIN_PASSWORD.");
            }
        } catch (error) {
            console.error("Default superadmin bootstrap failed:", error);
        }
    })
    .catch(error => console.log(error));

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
