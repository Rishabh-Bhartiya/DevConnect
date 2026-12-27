const express = require('express');
const requestRouter = express.Router();
const { userAuth } = require("../middlewares/auth");

requestRouter.post("/sendConnectionRequest", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.status(200).send(user.firstName + " send a Connection request.")
    } catch (error) {
        console.log("Error : " + error);
        res.status(500).send("ERROR : " + error.message);
    }
})

module.exports = requestRouter;