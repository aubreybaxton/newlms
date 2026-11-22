import express from "express";
import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });
import mongoose from "mongoose";
import path from "path";
import cookieParser from "cookie-parser";
import session from "express-session";


//route connection
import student from "./routes/students/student.js";
import superadmin from "./routes/suparadmin/superadmin.js";
import qrgenrater from "./routes/qrGenrater/qrGenrater.js"
import attendance from "./routes/attendance/attendace.js";
import admin from "./routes/admin/adminRegister.js";
const PORT = 3000;



const app = express();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000
    }
}));



// student MongoDB connection
mongoose.connect(process.env.Dbcont)
    .then(() => console.log("MongoDB Connected")
    )
    .catch(error => console.log(error));

// Routes APIS

app.use("/student", student);
app.use("/superadmin", superadmin)
app.use("/admin", admin);
app.use("/qr", qrgenrater)
app.use("/attendace", attendance)

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});