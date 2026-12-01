const express = require("express");
const connectDB = require("./config/database");
const User = require("./models/User.Schema");
const { validateSignUpData } = require("./utils/validation")
const bcrypt = require("bcrypt");
const cookieParser = require('cookie-parser')
const jwt = require('jsonwebtoken');
const { userAuth } = require("./middlewares/auth");

const app = express();

app.use(express.json());
app.use(cookieParser())

// /signup - SignUp API    
app.post("/signup", async (req, res) => {
    try {
        const { firstName, lastName, emailID, password } = req.body;

        //  Validation of Data
        validateSignUpData(req);

        //  Encrypt the Password
        const passwordHash = await bcrypt.hash(password, 10);
        console.log(passwordHash)

        //  Create a new instance of the User Model
        const userData = new User({
            firstName,
            lastName,
            emailID,
            password: passwordHash
        })
        await userData.save();
        res.status(201).send("User Create Successfully");
    } catch (error) {
        console.log("Error : " + error);
        res.status(500).send("ERROR : " + error.message);
    }
});

// /login - Login API
app.post("/login", async (req, res) => {
    try {

        const { emailID, password } = req.body;

        // 1. Check if the user exists first
        const user = await User.findOne({ emailID: emailID });
        if (!user) {
            return res.status(400).send("Invalid Credentials !!!");
        }

        // 2. Verify the password before creating any tokens
        const isPasswordCorrect = await user.validatePassword(password);
        if (!isPasswordCorrect) {
            return res.status(400).send("Invalid Credentials !!!");
        }

        // 3. Create the JWT only after authentication succeeds
        const token = await user.getJWT();

        // 4. Set the cookie with a valid Date object (or use maxAge) and correct 7-day math
        const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
        res.cookie("Token", token, {
            expires: new Date(Date.now() + sevenDaysInMs),
            // httpOnly: true, // Prevents client-side JS from reading the token
            // sameSite: "lax"
        });

        res.status(200).send("Login Successfully");

    } catch (error) {
        console.log("Error : " + error);
        res.status(500).send("ERROR : " + error.message);
    }
});

app.get("/profile", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.status(200).send(user);
    } catch (error) {
        console.log("Error : " + error);
        res.status(500).send("ERROR : " + error.message);
    }
})

app.post("/sendConnectionRequest", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.status(200).send(user.firstName + " send a Connection request.")
    } catch (error) {
        console.log("Error : " + error);
        res.status(500).send("ERROR : " + error.message);
    }
})

connectDB()
    .then(() => {
        console.log("Database Connected Successfully");
        app.listen(3000, () => {
            console.log("Server is Running Successfully Listening on PORT : 3000")
        });
    })
    .catch((err) => {
        console.error("Database Connection Failed : ", err)
    });