module.exports = (sequelize, DataTypes) => {
    const Course = sequelize.define("Course", {
        course_id: {
            type: DataTypes.STRING,
            primaryKey: true,
            allowNull: false
        },
        course_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
           faculty_id: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: 'faculties', // refers to table name
                key: 'faculty_id'
            }}},
        {
        tableName: 'courses',
        timestamps: false
    });

    return Course;
};