const jwt = require("jsonwebtoken");
const User = require("../models/User.Schema");

const userAuth = async (req, res, next) => {

    try {
        //  Read the token from  the req cookies
        const { Token } = req.cookies;
        if(!Token) {
            throw new Error("Token Not Found !!!")
        }
    
        //  Validate the token
        const decodedToken = jwt.verify(Token, "supseckey@#$666524");
    
        //  Find the User
        const user = await User.findById(decodedToken._id);
        if(!user) {
            throw new Error("User Not Found !!!")
        }
        req.user = user;
        
        next()
    } catch (error) {
        res.status(400).send("ERROR : " + error.message)
    }
}

module.exports = {
    userAuth,
}