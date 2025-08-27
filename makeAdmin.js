const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
require('dotenv').config();

const makeAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: 'admin@nalanda.com' });
        
        if (existingAdmin) {
            console.log('Admin user already exists');
            process.exit(0);
        }

        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        const adminUser = await User.create({
            name: 'Admin User',
            email: 'admin@nalanda.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin user created successfully:', adminUser);
        process.exit(0);

    } catch (error) {
        console.error('Error creating admin user:', error);
        process.exit(1);
    }
};

makeAdmin();
