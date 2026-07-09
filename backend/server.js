const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Sequelize } = require('sequelize'); // Needed for temporary connection setup
const { sequelize } = require('./models'); // Main sequelize instance, pre-configured with DB name
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Routes
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// --- Database Creation and Synchronization Logic ---

// Configuration for connecting WITHOUT a specific database selected (to run CREATE DB command)
const DB_NAME = process.env.DB_NAME;
const tempSequelize = new Sequelize('', process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    port: process.env.DB_PORT,
    logging: false
});

const RAW_DB_CREATION_QUERY = `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`;

// Step 1: Ensure the Database Schema Exists using the temporary connection
tempSequelize.query(RAW_DB_CREATION_QUERY)
    .then(() => {
        console.log(`✅ Database '${DB_NAME}' ensured to exist.`);
        
        // Step 2: Use the main Sequelize instance (which targets DB_NAME) to sync tables
        return sequelize.sync({ force: false, alter: true });
    })
    .then(() => {
        console.log('✅ Tables created/synchronized successfully using Sequelize ORM!');
        tempSequelize.close(); // Close the temporary connection

        // Step 3: Start Express server after successful DB sync
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ FATAL ERROR: Unable to connect or synchronize database:', err);
        // Exit process if DB connection fails
        process.exit(1); 
    });