const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const resetAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        let admin = await User.findOne({ email: 'admin@devsec.ai' });
        
        if (!admin) {
            console.log('Admin not found, creating new...');
            admin = new User({
                username: 'admin',
                email: 'admin@devsec.ai',
                password: 'admin123',
                role: 'admin',
                passwordChangedAt: Date.now()
            });
        } else {
            console.log('Admin found, resetting password...');
            admin.password = 'admin123';
            admin.passwordChangedAt = Date.now();
        }
        
        await admin.save();
        console.log('Admin credentials synchronized:');
        console.log('Email: admin@devsec.ai');
        console.log('Password: admin123');
        
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

resetAdmin();
