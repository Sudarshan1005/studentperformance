const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Student, Faculty } = require('../models');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

// @desc    Register a new student
// @route   POST /api/auth/student/register
const studentRegister = async (req, res) => {
    const { student_id, name, email, password, department, semester, year_of_study } = req.body;

    if (!student_id || !name || !email || !password) {
        return res.status(400).json({ message: 'Please enter all required fields' });
    }

    const studentExists = await Student.findOne({ where: { email } });
    if (studentExists) {
        return res.status(400).json({ message: 'Student email already exists' });
    }

    const facultyExists = await Faculty.findOne({ where: { email } });
    if (facultyExists) {
        return res.status(400).json({ message: 'Email already registered as Faculty/Admin' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
        const student = await Student.create({
            student_id,
            name,
            email,
            password: hashedPassword,
            department,
            semester,
            year_of_study,
        });

        if (student) {
            // Note: We return success but DO NOT log in immediately upon registration
            res.status(201).json({
                message: 'Registration successful. Please proceed to login.',
                student_id: student.student_id,
            });
        } else {
            res.status(400).json({ message: 'Invalid student data' });
        }
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// @desc    Authenticate and log in a user (Student/Faculty/Admin)
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    let user = null;
    let role = null;
    let userIdField = null;

    // 1. Check for student
    let studentUser = await Student.findOne({ where: { email } });
    if (studentUser) {
        user = studentUser;
        role = 'Student';
        userIdField = 'student_id';
    }

    // 2. Check for faculty/admin if not a student
    if (!user) {
        let facultyUser = await Faculty.findOne({ where: { email } });
        if (facultyUser) {
            user = facultyUser;
            role = facultyUser.role; // 'Faculty' or 'Admin'
            userIdField = 'faculty_id';
        }
    }

    // 3. If user exists, compare password
    if (user && (await bcrypt.compare(password, user.password))) {
        const userId = user[userIdField];

        res.json({
            id: userId,
            name: user.name,
            email: user.email,
            role: role,
            token: generateToken(userId, role),
        });
    } else {
        // This is the universal failure point for credential mismatch or user not found
        res.status(401).json({ message: 'Authentication failed. Please check credentials.' });
    }
};

module.exports = {
    studentRegister,
    loginUser,
};