const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const checkAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const admins = await User.find({ role: 'admin' });
        if (admins.length > 0) {
            console.log('Admin users found:');
            admins.forEach(a => console.log(`Username: ${a.username}, Email: ${a.email}`));
        } else {
            console.log('No admin users found.');
        }
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkAdmin();
