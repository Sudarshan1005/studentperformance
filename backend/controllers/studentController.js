const { Student, Attendance, Performance, Project, Course, sequelize } = require('../models');
const upload = require('../middleware/uploadMiddleware');
const { calculateCGPA } = require('../utils/helpers'); // Now correctly referencing the new file

// @desc    Get student profile and CGPA
// @route   GET /api/student/profile
const getStudentProfile = async (req, res) => {
    try {
        const studentId = req.user.student_id;

        // Fetch student data and all their performances
        const student = await Student.findByPk(studentId, {
            attributes: { exclude: ['password'] },
            include: [{
                model: Performance,
                attributes: ['grade', 'total_marks'],
                include: [{ model: Course, attributes: ['course_name'] }]
            }]
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Calculate CGPA based on current performance data and update student record
        const currentCGPA = calculateCGPA(student.Performances);
        
        // Update the student's record with the calculated CGPA
        if (student.cgpa !== currentCGPA) {
            await student.update({ cgpa: currentCGPA });
            student.dataValues.cgpa = currentCGPA; // Update response object immediately
        }

        res.json(student);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get student attendance
// @route   GET /api/student/attendance
const getStudentAttendance = async (req, res) => {
    try {
        const studentId = req.user.student_id;
        const attendance = await Attendance.findAll({
            where: { student_id: studentId },
            include: [{
                model: Course,
                attributes: ['course_name']
            }]
        });

        res.json(attendance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get student marks/performance
// @route   GET /api/student/marks
const getStudentMarks = async (req, res) => {
    try {
        const studentId = req.user.student_id;
        const performance = await Performance.findAll({
            where: { student_id: studentId },
            include: [{
                model: Course,
                attributes: ['course_name']
            }]
        });

        res.json(performance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


// @desc    Upload new project/research paper
// @route   POST /api/student/project/upload
const uploadProject = (req, res) => {
    // Multer upload middleware is run here
    upload(req, res, async (err) => {
        if (err) {
            return res.status(400).json({ message: err });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'No file selected for upload' });
        }

        const { title, abstract, domain } = req.body;
        const studentId = req.user.student_id;

        if (!title || !abstract || !domain) {
            // Clean up the uploaded file if other fields are missing
            require('fs').unlinkSync(req.file.path);
            return res.status(400).json({ message: 'Please provide title, abstract, and domain' });
        }

        try {
            const project = await Project.create({
                student_id: studentId,
                domain,
                title,
                abstract,
                file_path: req.file.path, // Multer saves the relative path
                status: 'Pending',
            });

            res.status(201).json({
                message: 'Project uploaded successfully and is pending review.',
                project
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error during project creation' });
        }
    });
};

// @desc    Search the research repository
// @route   GET /api/student/repository/search
const searchRepository = async (req, res) => {
    const { term } = req.query;

    if (!term) {
        // If no term, return a list of recently approved projects
        try {
            const projects = await Project.findAll({
                where: { status: 'Approved' },
                include: [{
                    model: Student,
                    attributes: ['name', 'department', 'year_of_study']
                }],
                attributes: ['project_id', 'title', 'abstract', 'domain', 'upload_date'],
                order: [['upload_date', 'DESC']],
                limit: 20
            });
            return res.json(projects);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: 'Server error retrieving repository list' });
        }
    }

    try {
        const projects = await Project.findAll({
            where: {
                status: 'Approved', // Only show approved projects
                [sequelize.Op.or]: [
                    { title: { [sequelize.Op.like]: `%${term}%` } },
                    { abstract: { [sequelize.Op.like]: `%${term}%` } },
                    { domain: { [sequelize.Op.like]: `%${term}%` } },
                ]
            },
            include: [{
                model: Student,
                attributes: ['name', 'department', 'year_of_study']
            }],
            attributes: ['project_id', 'title', 'abstract', 'domain', 'upload_date']
        });

        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during repository search' });
    }
};


module.exports = {
    getStudentProfile,
    getStudentAttendance,
    getStudentMarks,
    uploadProject,
    searchRepository,
};