import attendance from "../model/attendaceSchema.js";
import student from "../model/studentSchema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

//student register
export async function addStudent(req, res) {

     try {

        const existingStudent = await student.findOne({
            email: req.body.email
        });

        if (existingStudent) {
            res.send(" Student already exists");
            console.log("user allready exist")
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        const e = await student.create({
            name: req.body.name,
            contact: req.body.number,
            email: req.body.email,
            password: hashedPassword,
            cours: req.body.cours,
            batch: req.body.batch
        });

        const token = jwt.sign(
            { email: e.email },
            process.env.JWT_SECRET
        );

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax"
        });

        res.send(`${e.name} details saved`);

    } catch (error) {
        console.log(error);
        res.status(500).send("Cannot save the data");
    }
}

// Student dashboard
export async function dashboard(req, res) {
    
    if (!req.session.student) {
       res.send("Please login first")
    }

    res.send("welcome to Dashboard")
};

//student delete
export async function deleteStudent(req, res) {
    try {

        if (!req.session?.admin?.id) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }
        const adminId = req.session.admin.id;

        const ad = await admin.findById(adminId);

        if (!ad) {
            return res.send("Please login First");
        }
        
        let e = await student.findOneAndDelete({ name: req.body.name })

        console.log("user deleted")
        res.send("user deleted ")
    }
    catch (error) {
        console.log(error, ("please find the error"))
    }
};
//Student login 
export async function loginStudent(req, res) {
try {
        const e = await student.findOne({
            email: req.body.email
        });

        if (!e) {
            return res.send("Student not found");
        }

        const result = await bcrypt.compare(
            req.body.password,
            e.password
        );

        if (!result) {
            return res.send("Wrong password");
        }



        const token = jwt.sign(
            { email: e.email },
            process.env.JWT_SECRET
        );

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax"
        });

        req.session.student = {
            id: e._id,
            name: e.name,
            email: e.email,
            batch: e.batch,
            role : e.role
        };

        req.session.save((err) => {
            if (err) {
                return res.status(500).send("Session save failed");
            }

            return res.send("You are logged in now");
        });

      

    } catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong");
    }
}


export async function updateStudent(req, res) {

    let e = await student.find();
    res.send(e)
}

export async function showAll(req, res) {
 try {
        if (!req.session?.admin?.id) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }
        const adminId = req.session.admin.id;

        const ad = await admin.findById(adminId);

        if (!ad) {
            return res.send("Please login First");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);
        let e = await student.findOneAndUpdate({ name: req.body.up }, { name: req.body.name, contact: req.body.number, gender: req.body.gender, email: req.body.email, password: hashedPassword, gender: req.body.gender, cours: req.body.cours }, { returnDocument: 'after' })
        res.send("user updated")
        console.log("user update")

    }
    catch (error) {
        console.log(error, ("error find"))
    }
};
