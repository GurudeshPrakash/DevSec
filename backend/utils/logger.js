const winston = require('winston');
const crypto = require('crypto');
const path = require('path');
require('dotenv').config();

const ENCRYPTION_KEY = Buffer.from(crypto.createHash('sha256').update(String(process.env.LOG_ENCRYPTION_KEY)).digest('base64').substr(0, 32));
const ALGORITHM = 'aes-256-gcm';

/**
 * Encrypts a string using AES-256-GCM.
 * @param {string} text - The text to encrypt.
 * @returns {string} - The encrypted text in format: iv:authTag:content
 */
function encrypt(text) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

// Custom transport for encrypted logging
class EncryptedFileTransport extends winston.Transport {
    constructor(opts) {
        super(opts);
        this.filename = opts.filename;
        this.fs = require('fs');
    }

    log(info, callback) {
        setImmediate(() => this.emit('logged', info));
        
        const logEntry = JSON.stringify(info);
        const encryptedEntry = encrypt(logEntry);
        
        this.fs.appendFileSync(this.filename, encryptedEntry + '\n');
        
        if (callback) {
            callback();
        }
    }
}

const logger = winston.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        // Standard console log for dev
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),
        // Encrypted log file for Priority X compliance
        new EncryptedFileTransport({
            filename: path.join(__dirname, '../logs/secure_audit.log'),
            level: 'info'
        })
    ]
});

// Ensure logs directory exists
const fs = require('fs');
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

module.exports = logger;
