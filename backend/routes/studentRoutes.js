const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
    getStudentProfile,
    getStudentAttendance,
    getStudentMarks,
    uploadProject,
    searchRepository
} = require('../controllers/studentController');

const router = express.Router();

// All routes require student authentication
router.use(protect(['Student']));

router.get('/profile', getStudentProfile);
router.get('/attendance', getStudentAttendance);
router.get('/marks', getStudentMarks);
router.post('/project/upload', uploadProject);
router.get('/repository/search', searchRepository);

module.exports = router;