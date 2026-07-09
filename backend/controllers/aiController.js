// A simple mock for grade prediction and project recommendation
// In a real application, this would involve loading and running a trained ML model

const getGrade = (marks) => {
    if (marks >= 90) return 'A+';
    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B+';
    if (marks >= 60) return 'B';
    if (marks >= 50) return 'C';
    if (marks >= 40) return 'D';
    return 'F';
};

// @desc    Predict performance (grade prediction)
// @route   POST /api/ai/predict-grade
const predictGrade = async (req, res) => {
    const { student_id, course_id, predicted_internal_marks, predicted_external_marks } = req.body;

    if (!student_id || !course_id || predicted_internal_marks === undefined || predicted_external_marks === undefined) {
        return res.status(400).json({ message: 'Missing prediction inputs' });
    }

    // --- Simple ML Regression Mock ---
    const predicted_total_marks = predicted_internal_marks + predicted_external_marks;
    const predicted_grade = getGrade(predicted_total_marks);

    res.json({
        message: 'Mock grade prediction successful.',
        student_id,
        course_id,
        predicted_total_marks,
        predicted_grade,
        explanation: `Predicted grade based on total marks of ${predicted_total_marks}. (A real model would use historical data.)`
    });
};

const domainRecommendations = {
    9.0: ['Advanced AI/ML', 'Quantum Computing', 'Full-Stack Architecture'],
    8.0: ['Reinforcement Learning', 'Cloud Security', 'Distributed Systems'],
    7.0: ['Data Analysis', 'Web Development', 'Mobile App Development'],
    6.0: ['General Software Engineering', 'Networking Basics'],
    5.0: ['Database Management', 'Introductory Programming'],
    0.0: ['Academic Skill Building']
};

// @desc    Recommend project domains
// @route   GET /api/ai/recommend-project/:student_id
const recommendProject = async (req, res) => {
    const { student_id } = req.params;

    try {
        const student = await require('../models').Student.findByPk(student_id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const cgpa = student.cgpa || 0.00;
        let recommendationLevel;

        if (cgpa >= 9.0) recommendationLevel = 9.0;
        else if (cgpa >= 8.0) recommendationLevel = 8.0;
        else if (cgpa >= 7.0) recommendationLevel = 7.0;
        else if (cgpa >= 6.0) recommendationLevel = 6.0;
        else if (cgpa >= 5.0) recommendationLevel = 5.0;
        else recommendationLevel = 0.0;

        const recommendedDomains = domainRecommendations[recommendationLevel];

        res.json({
            message: `Domains recommended based on student's current CGPA of ${cgpa}.`,
            cgpa: parseFloat(cgpa).toFixed(2),
            recommendationLevel,
            recommendedDomains
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    predictGrade,
    recommendProject
};