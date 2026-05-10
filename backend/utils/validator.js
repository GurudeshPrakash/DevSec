const Joi = require('joi');

const schemas = {
    // Signup Validation
    signup: Joi.object({
        username: Joi.string().alphanum().min(3).max(30).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(12).pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).required()
            .messages({
                'string.min': 'Password must be at least 12 characters long for high security.',
                'string.pattern.base': 'Password must contain alphanumeric characters only.'
            })
    }),

    // Login Validation
    login: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required()
    }),

    // Chat Message Validation
    chat: Joi.object({
        id: Joi.string().optional(),
        title: Joi.string().max(100).allow(''),
        messages: Joi.array().items(Joi.object({
            role: Joi.string().valid('user', 'assistant').required(),
            content: Joi.string().max(5000).required()
        })).required(),
        projectConfig: Joi.object().optional()
    })
};

const validate = (schemaName) => {
    return (req, res, next) => {
        const { error } = schemas[schemaName].validate(req.body);
        if (error) {
            return res.status(400).json({ 
                status: 'Security Validation Error',
                message: error.details[0].message 
            });
        }
        next();
    };
};

module.exports = { validate };
