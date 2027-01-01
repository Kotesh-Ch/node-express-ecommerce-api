const  User  = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { config } = require('../../config/index');

const signupController = async (req, res) => {
    try {
        const {username, password } = req.body;
        const hashPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ 
            username, 
            "password" : hashPassword 
        });

        if(!user) {
            return res.status(400).json({message : "Please provide complete details"});
        }

        res.status(201).json({
            message: "User created successfully", 
            userdetails : user
        })

    } catch(err) {
        res.status(500).json({message: err.message});
    }
}

const signinController = async (req, res) => {
    try {

        const {username, password} = req.body;
        const user = await User.findOne({username});
        if(!user) {
            return res.status(404).json({message: "User not found"});
        }
    
        // if(password !== user.password) {
        //     return res.status(401).json({message: "Password incorrect please try again"});
        // }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(401).json({message: "Password incorrect please try again"});
        }

        const token = jwt.sign(
            {_id: user._id, username: user.username, Role: "User"},
            config.jwt_secret_key,
            {expiresIn : "1d"}
        )
    
        res.status(200).json({
            message: "Login successfully",
            userdetails : user,
            token: token
        })

    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
};

const profileController = async (req, res) => {
    try {
        const user = {
            username : req.user.username,
            Role: "User"
        }

        res.status(200).json({
            user
        })

    } catch(err) {
        res.status(500).json({message: err.message});
    }
}

module.exports = {
    signupController,
    signinController,
    profileController
}
