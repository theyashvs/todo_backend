const User = require('./user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SECRET_KEY = "helloabchello"; // Matches your auth.middleware.js

const registerUser = async (req, res) => {
    const { email, password } = req.body;
    console.log(req.body);
    try {
        const userExist = await User.findOne({email});
        if (userExist) {
            return res.status(400).send("User already exists");
        }
        
        // Hash the password before saving
        const hash = bcrypt.hashSync(password, 10);
        const newUser = new User({ email, password: hash, tasks: [] });
        await newUser.save();
        
        res.status(201).send("User registered successfully");
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).send("Server error during registration.");
    }
}

const loginUser = async (req, res) => { 
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).send("Invalid credentials");
        }
        
        // Compare password with hash
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).send("Invalid credentials");
        }
        
        // Generate JWT token
        var token = jwt.sign({ userId: user._id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
        
        res.status(200).json({ message: "Login successful", token: token });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).send("Server error during login.");
    }
}

module.exports = { registerUser, loginUser };
