module.exports = (sequelize, DataTypes) => {
    const Attendance = sequelize.define("Attendance", {
        attendance_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        // student_id FK and course_id FK are defined via association in index.js
      total_classes: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },attended_classes: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        attendance_percentage: {
            type: DataTypes.DECIMAL(5, 2),
            defaultValue: 0.00
        }}, {
        tableName: 'attendances',
        timestamps: false,
        uniqueKeys: {
            unique_attendance: {
                fields: ['student_id', 'course_id']
            }
        }
    });

    return Attendance;
}