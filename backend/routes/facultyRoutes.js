const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
    addAttendance,
    addMarks,
    manageProjectStatus,
    getFacultyCourses
} = require('../controllers/facultyController');

const router = express.Router();

// All routes require faculty/admin authentication
router.use(protect(['Faculty', 'Admin']));

router.post('/attendance', addAttendance);
router.post('/marks', addMarks);
router.get('/courses', getFacultyCourses);
router.put('/project/:id/status', manageProjectStatus);

module.exports = router;