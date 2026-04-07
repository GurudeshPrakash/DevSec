const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        const existingAdmin = await User.findOne({ email: 'admin@devsec.ai' });
        if (existingAdmin) {
            console.log('Admin user already exists.');
            process.exit();
        }

        const admin = await User.create({
            username: 'admin',
            email: 'admin@devsec.ai',
            password: 'admin123',
            role: 'admin'
        });

        console.log('Admin user created successfully:');
        console.log(`Email: ${admin.email}`);
        console.log(`Password: admin123`);
        
        process.exit();
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
};

createAdmin();
