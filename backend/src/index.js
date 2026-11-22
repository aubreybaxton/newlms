import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import batch from "./model/batchSchema.js";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import session from "express-session";


//route connection
import studentDashboard from "./routes/students/studentDashboard.js";
import studentRegister from "./routes/students/studentRegister.js";
import studentLogin from "./routes/students/studentLogin.js";
import studentDelete from "./routes/students/studentDelete.js";
import studentUpdate from "./routes/students/studentUpdate.js";
import studentRead from "./routes/students/studentRead.js";

import adminRegister from "./routes/admin/adminRegister.js";
import adminLogin from "./routes/admin/adminLogin.js";
import adminUpdate from "./routes/admin/adminUpate.js"
import adminDashbord from "./routes/admin/adminDashbord.js"

import superadminLogin from "./routes/suparadmin/superadminLogin.js";
import superadminCreat from "./routes/suparadmin/superadminCreat.js"

import qrgenrater from "./routes/qrGenrater/qrGenrater.js"

import attendance from "./routes/attendance/attendace.js";
import authApi from "./routes/api/auth.js";
import adminApi from "./routes/api/admin.js";
import studentApi from "./routes/api/student.js";
import superadminBatchesApi from "./routes/api/superadminBatches.js";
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

app.use("/api/auth", authApi);
app.use("/api/admin", adminApi);
app.use("/api/student", studentApi);
app.use("/api/superadmin/batches", superadminBatchesApi);

// student MongoDB connection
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

// Routes APIS
app.use("/student", studentRegister);
app.use("/student", studentLogin);
app.use("/update", studentUpdate);
app.use("/delete", studentDelete);
app.use("/read", studentRead);
app.use("/admin", adminLogin);
app.use("/admin", adminRegister);
app.use("/superadmin", superadminLogin)
app.use("/superadmin", superadminCreat)
app.use("/student", studentDashboard)
app.use("/admin", adminDashbord)
app.use("/admin", adminUpdate)
app.use("/qr", qrgenrater)
app.use("/attendace", attendance)

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});