/**
 * Simple helper function to calculate CGPA based on performance records.
 * * NOTE: CGPA calculation methods vary significantly by institution. 
 * This is a simplified mock assuming: A+=10, A=9, B+=8, B=7, C=6, D=5, F=0
 * and assumes all courses carry equal credit weight.
 * In a real-world scenario, you would need course credit information.
 * * @param {Array<Object>} performances - Array of performance objects from Sequelize (Performance model).
 * @returns {number} Calculated CGPA rounded to 2 decimal places.
 */
const calculateCGPA = (performances) => {
    if (!performances || performances.length === 0) {
        return 0.00;
    }

    const gradePointsMap = {
        'A+': 10, 'A': 9, 'B+': 8, 'B': 7, 'C': 6, 'D': 5, 'F': 0
        // Add more grades as needed
    };

    let totalPoints = 0;
    const totalCourses = performances.length;

    performances.forEach(p => {
        const grade = p.grade ? p.grade.toUpperCase() : 'F'; // Default to F if grade is null
        const points = gradePointsMap[grade] || 0;
        
        // Assuming equal credit (1 credit per course for simplicity)
        totalPoints += points;
    });

    const cgpa = totalPoints / totalCourses;
    
    // Return CGPA as a number rounded to 2 decimal places
    return parseFloat(cgpa.toFixed(2));
};

module.exports = {
    calculateCGPA
};