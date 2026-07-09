const { Course, Attendance, Performance, Project, Faculty, Student, sequelize } = require('../models');

// @desc    Add or Update Attendance record for a student in a course
// @route   POST /api/faculty/attendance
const addAttendance = async (req, res) => {
    const { student_id, course_id, total_classes, attended_classes } = req.body;
    const facultyId = req.user.faculty_id;

    if (!student_id || !course_id || total_classes === undefined || attended_classes === undefined) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        // 1. Check if course is taught by this faculty
        const course = await Course.findByPk(course_id);
        if (!course || course.faculty_id !== facultyId) {
            return res.status(403).json({ message: 'Forbidden: You do not manage this course.' });
        }
        // 2. Calculate percentage
        const attendance_percentage = total_classes > 0 ? (attended_classes / total_classes) * 100 : 0.00;

        // 3. Find or Create/Update Attendance record
        const [attendance, created] = await Attendance.upsert({
            student_id,
            course_id,
            total_classes: total_classes,
            attended_classes: attended_classes,
            attendance_percentage: parseFloat(attendance_percentage.toFixed(2))
        }, {
            where: { student_id, course_id },
            returning: true 
        });

        res.status(200).json({
            message: created ? 'Attendance added successfully' : 'Attendance updated successfully',
            attendance
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add or Update Performance/Marks record
// @route   POST /api/faculty/marks
const addMarks = async (req, res) => {
    const { student_id, course_id, internal_marks, external_marks, grade } = req.body;
    const facultyId = req.user.faculty_id;

    if (!student_id || !course_id || internal_marks === undefined || external_marks === undefined || !grade) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        // 1. Check course ownership
        const course = await Course.findByPk(course_id);
        if (!course || course.faculty_id !== facultyId) {
            return res.status(403).json({ message: 'Forbidden: You do not manage this course.' });
        }

        const total_marks = internal_marks + external_marks;

        // 2. Find or Create/Update Performance record
        const [performance, created] = await Performance.upsert({
            student_id,
            course_id,
            internal_marks,
            external_marks,
            total_marks,
            grade
        }, {
            where: { student_id, course_id },
            returning: true
        });

        res.status(200).json({
            message: created ? 'Marks added successfully' : 'Marks updated successfully',
            performance
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


// @desc    Approve or Reject a submitted project
// @route   PUT /api/faculty/project/:id/status
const manageProjectStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // status: 'Approved' or 'Rejected'
    const facultyId = req.user.faculty_id;

    if (!status || !['Approved', 'Rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status provided.' });
    }

    try {
        const project = await Project.findByPk(id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await project.update({
            status: status,
            faculty_id: facultyId // Assign the reviewer
        });

        res.json({ message: `Project status updated to ${status}.`, project });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get list of courses managed by the faculty
// @route   GET /api/faculty/courses
const getFacultyCourses = async (req, res) => {
    try {
        const courses = await Course.findAll({
            where: { faculty_id: req.user.faculty_id }
        });
        res.json(courses);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    addAttendance,
    addMarks,
    manageProjectStatus,
    getFacultyCourses,
};