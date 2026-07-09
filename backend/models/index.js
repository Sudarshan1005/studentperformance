const { Sequelize, DataTypes } = require('sequelize');
const dbConfig = require('../config/database');

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
    host: dbConfig.HOST,
    dialect: dbConfig.DIALECT,
    port: dbConfig.PORT,
    pool: dbConfig.pool,
    logging: false
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import Models
// NOTE: These lines require the model files to export a function (module.exports = (sequelize, DataTypes) => { ... })
db.Student = require('./Student')(sequelize, DataTypes);
db.Faculty = require('./Faculty')(sequelize, DataTypes);
db.Course = require('./Course')(sequelize, DataTypes);
db.Attendance = require('./Attendance')(sequelize, DataTypes);
db.Performance = require('./Performance')(sequelize, DataTypes);
db.Project = require('./Project')(sequelize, DataTypes);

// Define Associations (Relations)
// Student Relations
db.Student.hasMany(db.Attendance, { foreignKey: 'student_id', onDelete: 'CASCADE' });
db.Student.hasMany(db.Performance, { foreignKey: 'student_id', onDelete: 'CASCADE' });
db.Student.hasMany(db.Project, { foreignKey: 'student_id', onDelete: 'CASCADE' });

// Faculty Relations
db.Faculty.hasMany(db.Course, { foreignKey: 'faculty_id', onDelete: 'SET NULL' });
db.Faculty.hasMany(db.Project, { foreignKey: 'faculty_id', as: 'Reviewer', onDelete: 'SET NULL' });

// Course Relations
db.Course.belongsTo(db.Faculty, { foreignKey: 'faculty_id' });
db.Course.hasMany(db.Attendance, { foreignKey: 'course_id', onDelete: 'CASCADE' });
db.Course.hasMany(db.Performance, { foreignKey: 'course_id', onDelete: 'CASCADE' });

// Attendance Relations
db.Attendance.belongsTo(db.Student, { foreignKey: 'student_id' });
db.Attendance.belongsTo(db.Course, { foreignKey: 'course_id' });

// Performance Relations
db.Performance.belongsTo(db.Student, { foreignKey: 'student_id' });
db.Performance.belongsTo(db.Course, { foreignKey: 'course_id' });

// Project Relations
db.Project.belongsTo(db.Student, { foreignKey: 'student_id' });
db.Project.belongsTo(db.Faculty, { foreignKey: 'faculty_id', as: 'Reviewer' });

module.exports = db;