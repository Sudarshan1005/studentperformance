const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
    addFaculty,
    addCourse,
    viewReports
} = require('../controllers/adminController');

const router = express.Router();

// All routes require Admin authentication
router.use(protect(['Admin']));

router.post('/faculty', addFaculty);
router.post('/course', addCourse);
router.get('/reports', viewReports);

module.exports = router;