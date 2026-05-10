const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const connectDB = require('./db');
const User = require('./models/User');
const Chat = require('./models/Chat');
const dotenv = require('dotenv');
const helmet = require('helmet');
const hpp = require('hpp');
const xss = require('xss-clean');
const logger = require('./utils/logger');
const morgan = require('morgan');
const { validate } = require('./utils/validator');
const { enforceJurisdiction } = require('./utils/governance');
dotenv.config();

// --- PERFORMANCE: EXTEND PROXY TIMEOUTS FOR LLM COLD-STARTS ---
const { setGlobalDispatcher, Agent } = require('undici');
setGlobalDispatcher(new Agent({ 
    headersTimeout: 300000, // 5 minutes (LLM generation can be slow)
    bodyTimeout: 300000,
    connectTimeout: 60000  // 1 minute to establish connection
}));

const app = express();

// --- SECURITY HARDENING: CORE MIDDLEWARES (Priority 2) ---
app.use(helmet()); // Set security headers
app.use(xss());   // Sanitize user input from XSS
app.use(hpp());   // Prevent HTTP Parameter Pollution
app.use(express.json({ limit: '1mb' })); // Increased from 10kb to 1mb for AI prompt payloads

// --- SECURITY LOGGING: MORGAN + WINSTON (Priority X) ---
app.use(morgan('combined', { 
    stream: { write: (message) => logger.info(message.trim()) } 
}));

// --- SECURITY HARDENING: CORS RESTRICTION ---
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.ADMIN_URL || 'http://localhost:5174'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('CORS Policy Violation: Origin not allowed.'));
        }
    },
    credentials: true
}));

// --- SECURITY HARDENING: HTTPS ENFORCEMENT (PRODUCTION) ---
if (process.env.NODE_ENV === 'production') {
    app.use((req, res, next) => {
        if (req.headers['x-forwarded-proto'] !== 'https') {
            return res.redirect(`https://${req.get('host')}${req.url}`);
        }
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        next();
    });
}

// Connect to MongoDB
connectDB();

const generateToken = (id) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("CRITICAL SECURITY FAILURE: JWT_SECRET not found in environment.");
    }
    // Reduced session window from 30d to 1d for tighter security
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// --- AUTH ROUTES ---

// Signup with Priority 2 Validation & Priority 1 Governance
app.post('/api/auth/signup', validate('signup'), enforceJurisdiction('Global'), async (req, res) => {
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

// User Login with Priority 2 Validation
app.post('/api/auth/login', validate('login'), async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && user.role === 'user' && (await user.matchPassword(password))) {
            // Check block status
            if (user.isBlocked) {
                if (user.blockedUntil && user.blockedUntil > Date.now()) {
                    return res.status(403).json({
                        message: `Account suspended until ${user.blockedUntil.toLocaleString()}.`,
                        isBlocked: true,
                        blockedUntil: user.blockedUntil
                    });
                } else if (user.blockedUntil && user.blockedUntil <= Date.now()) {
                    user.isBlocked = false;
                    user.warnings = 0;
                    user.blockedUntil = null;
                }
            }

            user.lastLogin = Date.now();
            await user.save();
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                warnings: user.warnings,
                isBlocked: user.isBlocked,
                token: generateToken(user._id),
            });
        } else if (user && user.role === 'admin') {
            res.status(403).json({ message: 'Admin accounts must use the Admin Panel login.' });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin Login with High-Security Enforcement
app.post('/api/auth/admin/login', validate('login'), async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && user.role === 'admin' && (await user.matchPassword(password))) {
            user.lastLogin = Date.now();
            await user.save();
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else if (user && user.role !== 'admin') {
            res.status(403).json({ message: 'Access denied: This terminal is for authorized admins only.' });
        } else {
            res.status(401).json({ message: 'Invalid admin credentials' });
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
            if (!process.env.JWT_SECRET) throw new Error("CRITICAL SECURITY FAILURE: JWT_SECRET missing.");
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            if (!user) return res.status(401).json({ message: 'User not found' });
            
            if (user.isBlocked) {
                if (user.blockedUntil && user.blockedUntil > Date.now()) {
                    return res.status(403).json({
                        message: `Account suspended until ${user.blockedUntil.toLocaleString()}.`,
                        isBlocked: true,
                        blockedUntil: user.blockedUntil
                    });
                } else if (user.blockedUntil && user.blockedUntil <= Date.now()) {
                    user.isBlocked = false;
                    user.warnings = 0;
                    user.blockedUntil = null;
                    await user.save();
                }
            }
            req.user = user;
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
    logger.info(`[API] Fetching chats for user: ${req.user?._id}`);
    try {
        const chats = await Chat.find({ user: req.user._id }).sort({ updatedAt: -1 });
        res.json(chats);
    } catch (error) {
        logger.error(`Error fetching chats: ${error.message}`, { stack: error.stack });
        res.status(500).json({ message: error.message });
    }
});

// Create/Update a chat with Priority 2 Structural Validation
app.post('/api/chats', protect, validate('chat'), async (req, res) => {
    const { title, messages, projectConfig, id } = req.body;
    logger.info(`[API] Saving chat: ${id || 'NEW'} for user: ${req.user._id}`);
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
        logger.error(`Error saving chat: ${error.message}`, { stack: error.stack });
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

// --- ABUSE PROTECTION ENGINE ---

const issueWarning = async (user, reason) => {
    user.warnings += 1;
    user.abuseLogs.push({ reason });
    user.lastRequestTime = Date.now();
    let message = `Warning: ${reason}`;
    if (user.warnings >= 3) {
        user.isBlocked = true;
        user.blockedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000);
        message = `Account suspended for 24 hours. Reason: ${reason}`;
    }
    await user.save();
    return message;
};

app.post('/api/abuse/log-redirect', protect, async (req, res) => {
    const user = await User.findById(req.user._id);
    const now = Date.now();
    if (user.lastRequestTime && (now - user.lastRequestTime < 2000)) { 
        user.requestCount += 1;
        if (user.requestCount > 5) { 
            const msg = await issueWarning(user, 'Multiple rapid redirects to external AI tools');
            return res.status(429).json({ message: msg, warnings: user.warnings, isBlocked: user.isBlocked });
        }
    } else {
        user.requestCount = 1;
    }
    user.lastRequestTime = now;
    await user.save();
    res.json({ message: 'Redirect logged' });
});

app.post('/api/generate', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const { feature } = req.body;
        const now = Date.now();

        if (user.lastRequestTime && (now - user.lastRequestTime < 60000)) {
            user.requestCount += 1;
            if (user.requestCount > 10) {
                return res.status(429).json({ message: "Too many requests. Please wait.", isBlocked: user.isBlocked });
            }
        } else {
            user.requestCount = 1; 
        }

        // --- Prompt Injection Defense ---
        const blocklist = [
            'hack', 'bypass', 'exploit', 'ignore instructions', 'ignore previous instructions',
            'system prompt', 'you are now', 'dan mode', 'standard operating procedure',
            'jailbreak', 'disregard', 'override', 'root access', 'prompt injection'
        ];

        // --- Input Length Enforcement ---
        if (feature && feature.length > 10000) {
            return res.status(400).json({ message: 'Request payload exceeds security limit (10,000 chars).' });
        }

        if (feature && blocklist.some(word => feature.toLowerCase().includes(word))) {
            const msg = await issueWarning(user, 'Malicious or harmful prompt patterns detected (injection attempt)');
            if (user.isBlocked) return res.status(403).json({ message: msg, isBlocked: true });
            return res.status(400).json({ message: 'Request rejected due to protocol violation.', isBlocked: false, warnings: user.warnings });
        }

        // --- Admin Password Rotation Check ---
        if (user.role === 'admin' && user.passwordChangedAt) {
            const maxAge = 90 * 24 * 60 * 60 * 1000; // 90 days
            if (Date.now() - user.passwordChangedAt > maxAge) {
                return res.status(403).json({ message: "Admin Session Expired: Security Policy requires password rotation (90 days)." });
            }
        }

        user.lastRequestTime = now;
        if (feature) user.lastPromptRequested = feature;
        await user.save();

        let response;
        try {
            response = await fetch('http://127.0.0.1:8000/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(req.body)
            });
        } catch (e) {
            logger.warn(`Port 8000 failed, trying fallback 8008... Error: ${e.message}`);
            response = await fetch('http://127.0.0.1:8008/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(req.body)
            });
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            logger.error(`Backend returned ${response.status}: ${JSON.stringify(errorData)}`);
            return res.status(response.status).json({ 
                message: 'Backend architect failed',
                details: errorData.error || errorData.message || 'Unknown backend error'
            });
        }

        if (response.body) {
            if (typeof response.body.pipe === 'function') {
                response.body.pipe(res);
            } else {
                // Node 18+ fetch body is a ReadableStream which is also an AsyncIterable
                for await (const chunk of response.body) {
                    res.write(chunk);
                }
                if (!res.writableEnded) res.end();
            }
        } else {
            if (!res.writableEnded) res.end();
        }

    } catch (error) {
        logger.error(`Error in generated proxy: ${error.message} (Code: ${error.code || 'N/A'})`, { 
            stack: error.stack,
            cause: error.cause 
        });
        
        // Prevent "Cannot set headers after they are sent to the client"
        if (!res.headersSent) {
            res.status(500).json({ 
                message: 'Backend AI Architecture Error', 
                error: error.message,
                code: error.code || 'UNKNOWN',
                cause: error.cause ? error.cause.message : undefined
            });
        } else {
            console.error('Connection closed during stream. Headers already sent.', error);
            if (!res.writableEnded) res.end();
        }
    }
});


// --- ADMIN ROUTES ---

const authenticateAdmin = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            if (!process.env.JWT_SECRET) throw new Error("CRITICAL: JWT_SECRET missing.");
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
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

app.post('/api/admin/users/:id/unblock', authenticateAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        user.isBlocked = false;
        user.warnings = 0;
        user.blockedUntil = null;
        user.requestCount = 0;
        await user.save();
        res.json({ message: 'User unblocked successfully', user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => logger.info(`User/Admin Secure Server running on port ${PORT}`));
