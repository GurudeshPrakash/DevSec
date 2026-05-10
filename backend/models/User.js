const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    },
    lastLogin: {
        type: Date,
        default: Date.now,
    },
    warnings: {
        type: Number,
        default: 0,
    },
    isBlocked: {
        type: Boolean,
        default: false,
    },
    blockedUntil: {
        type: Date,
        default: null,
    },
    requestCount: {
        type: Number,
        default: 0,
    },
    lastRequestTime: {
        type: Date,
        default: null,
    },
    abuseLogs: [{
        reason: String,
        timestamp: { type: Date, default: Date.now }
    }],
    lastPromptRequested: {
        type: String,
        default: ''
    },
    passwordChangedAt: {
        type: Date,
        default: Date.now
    },
    refreshToken: {
        type: String,
        default: ''
    }
}, {
    timestamps: true,
});

// Middleware to hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
