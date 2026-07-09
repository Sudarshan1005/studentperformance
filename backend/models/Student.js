module.exports = (sequelize, DataTypes) => {
    const Student = sequelize.define("Student", {
        student_id: {
            type: DataTypes.STRING,
            primaryKey: true,
            allowNull: false
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        department: {
            type: DataTypes.STRING
        },
        semester: {
            type: DataTypes.INTEGER
        },
        year_of_study: {
            type: DataTypes.INTEGER
        },
        cgpa: {
            type: DataTypes.DECIMAL(3, 2),
            defaultValue: 0.00
        },
        contact_number: {
            type: DataTypes.STRING
        },
        registration_date: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'students',
        timestamps: false
    });

    return Student;
};