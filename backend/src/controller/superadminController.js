import express from "express";
import superadmin from "../../model/superadminSchema.js";
import bcrypt from "bcrypt";


export async function superCreate(req, res) {
try {
        const existingAdmin = await superadmin.findOne({
            id: "super@1234",
        });

        if (existingAdmin) {
            res.send("Super Admin already exists");
            console.log("user allready exist")
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("Super@amin", salt);

        const e = await superadmin.create({

            id: "super@1234",
            password: hashedPassword,
        });

    
        res.send("Super details saved");

    } catch (error) {
        console.log(error);
        res.status(500).send("Cannot save the data");
    }
};


export async function superLogin(req, res) {
  try {
        const e = await superadmin.findOne({
            id: req.body.id
        });

        if (!e) {
            return res.send("SuperAdmin not found");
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
        req.session.superadmin = {

            id: e._id,
            role: e.role
        };

        res.cookie("token", token);


        res.send("SuperAdmin are logged in now");



    }

    catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong");
    }
}