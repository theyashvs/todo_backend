const jwt = require('jsonwebtoken');

const SECRET_KEY = "helloabchello"; // Matches your auth.controller.js

const authVerify = (req, res, next) => {
    // Expects format: Authorization: <token>
    const authHeader = req.headers['authorization'];
    
    // Check if header is missing or improperly formatted
    if (!authHeader) {
        return res.status(401).send("Access denied. No token provided.");
    }
    
    // In many setups, the header is "Bearer <token>"; here we just use the token itself
    const token = authHeader.split(' ')[0] === 'Bearer' ? authHeader.split(' ')[1] : authHeader;

    try {
        // Verify the token using the secret key
        const decoded = jwt.verify(token, SECRET_KEY);
        
        // Attach user ID and email from the token payload to the request object
        req.userId = decoded.userId; 
        req.email = decoded.email;
        
        next(); // Proceed to the next middleware or controller
    } catch (err) {
        // Token is invalid, expired, or corrupted
        res.status(401).send("Invalid or expired token.");
    }  
}

module.exports = { authVerify };
