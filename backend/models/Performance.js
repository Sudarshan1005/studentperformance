module.exports = (sequelize, DataTypes) => {
    const Performance = sequelize.define("Performance", {
        performance_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        // student_id FK and course_id FK are defined via association in index.js
        internal_marks: {
            type: DataTypes.INTEGER,       },
        external_marks: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },total_marks: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },grade: {
            type: DataTypes.STRING(5)
        }
    }, {
   tableName: 'performances',
        timestamps: false,
        uniqueKeys: {
            unique_performance: {
                fields: ['student_id', 'course_id']
            }
        } });

    return Performance;
};