module.exports = (sequelize, DataTypes) => {
    const Faculty = sequelize.define("Faculty", {
        faculty_id: {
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
        role: {
            type: DataTypes.ENUM('Faculty', 'Admin'),
            allowNull: false,
            defaultValue: 'Faculty'
        },
        designation: {
            type: DataTypes.STRING
        }, }, {
        tableName: 'faculties',
        timestamps: false
    });

    return Faculty;
};