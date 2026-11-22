
// admin create
export async function adminCreat(req, res) {

     try {
        if (!req.session?.superadmin?.id) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }
        const superadminId = req.session.superadmin.id;

        const ad = await superadmin.findById(superadminId);

        if (!ad) {
            return res.send("Please login First");
        }

        const existingAdmin = await admin.findOne({
            email: req.body.email
        });

        if (existingAdmin) {
            res.send(" Admin already exists");
            console.log("user allready exist")
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        const e = await admin.create({
            name: req.body.name,
            contact: req.body.number,
            email: req.body.email,
            password: hashedPassword,
            course: req.body.course
        });

        const token = jwt.sign(
            { email: e.email },
            process.env.JWT_SECRET
        );

        res.cookie("token", token);

        res.send(`${e.name} details saved`);

    } catch (error) {
        console.log(error);
        res.status(500).send("Cannot save the data");
    }

}
//adminUpdate
export async function adminUpdate(req, res) {
try {

       
        if (!req.session?.superadmin?.id) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }
        const superadminId = req.session.superadmin.id;

        const ad = await superadmin.findById(superadminId);

        if (!ad) {
            return res.send("Please login First");
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);
        let e = await admin.findOneAndUpdate({ name: req.body.up }, { name: req.body.name, contact: req.body.number, email: req.body.email, password: hashedPassword, cours: req.body.cours }, { returnDocument: 'after' })
        res.send("admin updated")
        console.log("admin update")

    }
    catch (error) {
        console.log(error, ("error find"))
    }

}
export async function adminLogin(req, res) {
  try {
        if (!req.session.superadmin) {
            return res.status(401).send("Please login first");
        }

        const existingAdmin = await admin.findOne({
            email: req.body.email
        });

        if (existingAdmin) {
            res.send(" Admin already exists");
            console.log("user allready exist")
        }
        const e = await admin.findOne({
            email: req.body.email
        });

        if (!e) {
            return res.send("admin not found");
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

        res.cookie("token", token);

        res.send("Admin are logged in now");

        req.session.student = {

            id: e._id,
            name: e.name,
            email: e.email,
            role: e.role
        };

    } catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong");
    }
}

export async function adminDashbord(req, res) {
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
    res.send("welcome to Dashboard")

}