const logger = require('./logger');

/**
 * Priority 1: Jurisdictional Governance Middleware
 * Enforces Consent Management and Privacy-by-Design.
 */
const enforceJurisdiction = (jurisdiction = 'Global') => {
    return (req, res, next) => {
        // Log the jurisdictional check (Encrypted log at rest)
        logger.info(`Jurisdictional compliance check: ${jurisdiction} for IP ${req.ip}`);

        if (jurisdiction === 'EU' || jurisdiction === 'Sri Lanka') {
            const consentGiven = req.headers['x-consent-accepted'] === 'true' || req.body.consentAccepted;
            
            if (!consentGiven) {
                logger.warn(`Compliance Failure: Missing consent for ${req.path} in ${jurisdiction}`);
                return res.status(451).json({
                    error: 'Jurisdictional Compliance Breach',
                    message: `Under ${jurisdiction === 'EU' ? 'GDPR' : 'PDPA'}, explicit consent is required for this action.`,
                    requiredHeader: 'x-consent-accepted'
                });
            }
        }
        
        // Data Residency Header (Priority 1 compliance)
        res.setHeader('X-Data-Residency', jurisdiction);
        next();
    };
};

/**
 * PDPA Section 12: Sensitive Data Redaction
 * Prevents PII like Phone/NIC from leaking into logs.
 */
const redactPII = (data) => {
    if (typeof data !== 'string') return data;
    // Redact Sri Lanka NIC (9 digits + V/X or 12 digits)
    const nicRegex = /\b\d{9}[vVxX]|\b\d{12}\b/g;
    // Redact Phone Numbers
    const phoneRegex = /\b(07[0-9]{8})\b/g;
    return data.replace(nicRegex, '[REDACTED_NIC]').replace(phoneRegex, '[REDACTED_PHONE]');
};

module.exports = { enforceJurisdiction, redactPII };
