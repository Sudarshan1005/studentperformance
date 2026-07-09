const express = require('express');
const { predictGrade, recommendProject } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// These endpoints can be accessed by authenticated users for now
router.post('/predict-grade', protect(['Faculty', 'Admin']), predictGrade);
router.get('/recommend-project/:student_id', protect(['Student', 'Faculty', 'Admin']), recommendProject);

module.exports = router;