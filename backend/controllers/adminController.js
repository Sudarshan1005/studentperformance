const bcrypt = require('bcryptjs');
const { Faculty, Course, Student, sequelize, Project } = require('../models');

// @desc    Add a new faculty member
// @route   POST /api/admin/faculty
const addFaculty = async (req, res) => {
    const { faculty_id, name, email, password, department, role, designation } = req.body;

    if (!faculty_id || !name || !email || !password || !role) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const facultyExists = await Faculty.findOne({ where: { email } });
        if (facultyExists) {
            return res.status(400).json({ message: 'Faculty email already exists' });
        }
        
        const studentExists = await Student.findOne({ where: { email } });
        if (studentExists) {
            return res.status(400).json({ message: 'Email already registered as Student' });
        }


        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const faculty = await Faculty.create({
            faculty_id,
            name,
            email,
            password: hashedPassword,
            department,
            role,
            designation,
        });

        res.status(201).json({
            message: 'Faculty member added successfully',
            faculty: { id: faculty.faculty_id, name: faculty.name, role: faculty.role }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add a new course
// @route   POST /api/admin/course
const addCourse = async (req, res) => {
    const { course_id, course_name, faculty_id } = req.body;

    if (!course_id || !course_name) {
        return res.status(400).json({ message: 'Course ID and name are required' });
    }

    try {
        // Optional: check if faculty_id exists if provided
        if (faculty_id) {
            const faculty = await Faculty.findByPk(faculty_id);
            if (!faculty) {
                return res.status(404).json({ message: 'Assigned Faculty not found' });
            }
        }

        const course = await Course.create({ course_id, course_name, faculty_id });

        res.status(201).json({
            message: 'Course added successfully',
            course
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    View high-level reports (e.g., student count, avg CGPA)
// @route   GET /api/admin/reports
const viewReports = async (req, res) => {
    try {
        const studentCount = await Student.count();
        const facultyCount = await Faculty.count();
        const courseCount = await Course.count();
        const totalProjects = await Project.count();
        const approvedProjects = await Project.count({ where: { status: 'Approved' } });

        const avgCGPAQuery = await Student.findAll({
            attributes: [
                [sequelize.fn('AVG', sequelize.col('cgpa')), 'average_cgpa']
            ]
        });
        const average_cgpa = avgCGPAQuery[0].dataValues.average_cgpa || 0.00;


        res.json({
            studentCount,
            facultyCount,
            courseCount,
            projectRepository: {
                totalProjects,
                approvedProjects,
                pendingProjects: totalProjects - approvedProjects
            },
            average_cgpa: parseFloat(average_cgpa).toFixed(2)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    addFaculty,
    addCourse,
    viewReports,
};