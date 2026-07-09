const express = require('express');
const { studentRegister, loginUser } = require('../controllers/authController');

const router = express.Router();

router.post('/student/register', studentRegister);
router.post('/login', loginUser);

module.exports = router;