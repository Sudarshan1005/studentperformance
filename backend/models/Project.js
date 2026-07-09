module.exports = (sequelize, DataTypes) => {
    const Project = sequelize.define("Project", {
        project_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        // student_id FK and faculty_id FK are defined via association in index.js
        domain: {
            type: DataTypes.STRING(100),
   }, title: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        abstract: {
            type: DataTypes.TEXT
        },
        file_path: {
            type: DataTypes.STRING(255)
        },
        upload_date: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }, status: {
            type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
            defaultValue: 'Pending'
        }},{
        tableName: 'projects',
        timestamps: false
    });

    return Project;
};