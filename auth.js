// middleware/auth.js
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Get token from header
    const token = req.header('Authorization');

    // Check if token exists
    if (!token || !token.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token, authorization denied.' });
    }

    try {
        // Extract the actual token string (removing "Bearer ")
        const tokenString = token.split(' ')[1]; 
        
        // Verify token
        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);
        
        // Attach user info (ID/username) from the token payload to the request
        req.user = decoded.user;
        next();

    } catch (e) {
        // Token is invalid, expired, or malformed
        res.status(401).json({ message: 'Token is not valid.' });
    }
};