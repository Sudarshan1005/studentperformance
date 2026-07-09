const jwt = require('jsonwebtoken');
const { Student, Faculty } = require('../models');

const protect = (roles = []) => async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Attach user to request object
            const userModel = decoded.role === 'Student' ? Student : Faculty;
            const userIdField = decoded.role === 'Student' ? 'student_id' : 'faculty_id';

            req.user = await userModel.findOne({ where: { [userIdField]: decoded.id }, attributes: { exclude: ['password'] } });
            req.role = decoded.role;

            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            // Check for required role
            if (roles.length > 0 && !roles.includes(req.role)) {
                return res.status(403).json({ message: 'Forbidden, insufficient permissions' });
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };