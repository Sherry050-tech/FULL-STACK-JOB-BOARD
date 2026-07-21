const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes
const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        // Set token from Bearer token in header
        token = req.headers.authorization.split(' ')[1];
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({
            error: 'Not Authorized',
            message: 'Not authorized to access this route, token missing'
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from the token and attach to req
        req.user = await User.findById(decoded.id);

        if (!req.user) {
            return res.status(401).json({
                error: 'Not Authorized',
                message: 'User associated with this token no longer exists'
            });
        }

        next();
    } catch (err) {
        return res.status(401).json({
            error: 'Not Authorized',
            message: 'Not authorized to access this route, token invalid'
        });
    }
};

// Grant access to specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Not Authorized',
                message: 'Not authorized, no user attached to request'
            });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Forbidden',
                message: `User role '${req.user.role}' is not authorized to access this route`
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
