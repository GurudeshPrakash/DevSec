const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const connectDB = require('./db');
const User = require('./models/User');
const Chat = require('./models/Chat');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
connectDB();

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'devsec_secret', { expiresIn: '30d' });
};

// --- AUTH ROUTES ---

// Signup
app.post('/api/auth/signup', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({ username, email, password });
        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            user.lastLogin = Date.now();
            await user.save();
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- AUTH MIDDLEWARE ---

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsec_secret');
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// --- USER CHAT ROUTES ---

// Get all chats for logged-in user
app.get('/api/chats', protect, async (req, res) => {
    console.log(`[API] Fetching chats for user: ${req.user?._id}`);
    try {
        const chats = await Chat.find({ user: req.user._id }).sort({ updatedAt: -1 });
        res.json(chats);
    } catch (error) {
        console.error('Error fetching chats:', error);
        res.status(500).json({ message: error.message });
    }
});

// Create/Update a chat
app.post('/api/chats', protect, async (req, res) => {
    const { title, messages, projectConfig, id } = req.body;
    console.log(`[API] Saving chat: ${id || 'NEW'} for user: ${req.user._id}`);
    try {
        let chat = null;
        if (id && id.length === 24) {
            chat = await Chat.findOne({ _id: id, user: req.user._id });
        }
        
        if (chat) {
            chat.title = title || chat.title;
            chat.messages = messages || chat.messages;
            chat.projectConfig = projectConfig || chat.projectConfig;
            await chat.save();
            res.json(chat);
        } else {
            const newChat = await Chat.create({
                user: req.user._id,
                title: title || 'New Secure Project',
                messages: messages || [],
                projectConfig: projectConfig || {}
            });
            res.json(newChat);
        }
    } catch (error) {
        console.error('Error saving chat:', error);
        res.status(500).json({ message: error.message });
    }
});

// Delete a chat
app.delete('/api/chats/:id', protect, async (req, res) => {
    try {
        const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
        if (chat) {
            await chat.deleteOne();
            res.json({ message: 'Chat removed' });
        } else {
            res.status(404).json({ message: 'Chat not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- ADMIN ROUTES ---

const authenticateAdmin = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsec_secret');
            const user = await User.findById(decoded.id);
            if (user && user.role === 'admin') {
                next();
            } else {
                res.status(401).json({ message: 'Not authorized as admin' });
            }
        } catch (error) {
            res.status(401).json({ message: 'Token failed' });
        }
    } else {
        res.status(401).json({ message: 'No token provided' });
    }
};

app.get('/api/admin/users', authenticateAdmin, async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/admin/activity', authenticateAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({});
        const totalChats = await Chat.countDocuments({});
        const recentChats = await Chat.find().limit(10).populate('user', 'username').sort({ createdAt: -1 });
        res.json({ totalUsers, totalChats, recentChats });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`User/Admin Server running on port ${PORT}`));
