/**
 * Browser Extension Integration for Security Sanitizer
 * This is a JavaScript version that can be used directly in browser extensions
 */

class SecuritySanitizer {
    constructor() {
        this.sensitiveKeywords = [
            // API Keys & Secrets
            'api_key', 'apikey', 'api-key', 'secret_key', 'secretkey', 'secret-key',
            'access_key', 'accesskey', 'access-key', 'private_key', 'privatekey', 'private-key',
            'client_secret', 'clientsecret', 'client-secret', 'client_id', 'clientid', 'client-id',
            
            // Tokens
            'token', 'bearer_token', 'bearertoken', 'bearer-token', 'auth_token', 'authtoken',
            'auth-token', 'access_token', 'accesstoken', 'access-token', 'jwt_token', 'jwt',
            'oauth_token', 'oauthtoken', 'oauth-token', 'session_token', 'sessiontoken',
            
            // Passwords
            'password', 'passwd', 'pass', 'credential', 'credentials', 'username',
            
            // Cloud
            'aws_access_key_id', 'aws_secret_access_key', 'azure_client_id',
            'google_api_key', 'gcp_project_id',
            
            // Database
            'database_url', 'mongodb://', 'postgresql://', 'mysql://', 'redis://',
            
            // PII
            'ssn', 'credit_card', 'email_address', 'phone_number',
        ];
        
        this.patterns = [
            // API key patterns
            /sk-[a-zA-Z0-9]{32,}/g,
            /AKIA[A-Z0-9]{16}/g,
            /xox[bap]-[a-zA-Z0-9-]{32,}/g,
            /ghp_[a-zA-Z0-9]{36}/g,
            /AIza[a-zA-Z0-9_-]{35}/g,

            // JWT tokens
            /eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g,

            // Database URLs
            /mongodb\+?:\/\/[^\s]+/g,
            /postgresql:\/\/[^\s]+/g,
            /mysql:\/\/[^\s]+/g,

            // SSH keys
            /-----BEGIN [A-Z ]+ PRIVATE KEY-----[\s\S]+?-----END [A-Z ]+ PRIVATE KEY-----/g,

            // SSN
            /\b\d{3}-\d{2}-\d{4}\b/g,

            // Credit cards
            /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,

            // Private IPs
            /\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g,
            /\b192\.168\.\d{1,3}\.\d{1,3}\b/g,
            /\b172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}\b/g,
        ];
    }
    
    calculateEntropy(text) {
        if (!text || text.length === 0) return 0;
        
        const charCounts = {};
        for (const char of text) {
            charCounts[char] = (charCounts[char] || 0) + 1;
        }
        
        let entropy = 0;
        const length = text.length;
        
        for (const count of Object.values(charCounts)) {
            const probability = count / length;
            entropy -= probability * Math.log2(probability);
        }
        
        return entropy;
    }
    
    isHighEntropy(text, threshold = 3.5) {
        if (!text || text.length < 16) return false;
        return this.calculateEntropy(text) > threshold;
    }
    
    detectSensitivePatterns(text) {
        const detected = [];
        
        // Check regex patterns
        for (const pattern of this.patterns) {
            const matches = text.match(pattern);
            if (matches) {
                for (const match of matches) {
                    let type = 'OTHER';
                    let replacement = '[REDACTED]';
                    
                    if (match.startsWith('sk-') || match.startsWith('AKIA')) {
                        type = 'API_KEY';
                        replacement = '<I want your api key>';
                    } else if (match.startsWith('eyJ')) {
                        type = 'TOKEN';
                        replacement = '<place your token>';
                    } else if (match.includes('mongodb') || match.includes('postgresql') || match.includes('mysql')) {
                        type = 'INTERNAL';
                        replacement = '<place your database url>';
                    } else if (match.includes('PRIVATE KEY')) {
                        type = 'PRIVATE_KEY';
                        replacement = '<place your private key>';
                    } else if (match.match(/^\d{3}-\d{2}-\d{4}$/)) {
                        type = 'SSN';
                        replacement = '<place your ssn>';
                    } else if (match.match(/^\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}$/)) {
                        type = 'CREDIT_CARD';
                        replacement = '<place your credit card>';
                    } else if (match.match(/^10\./) || match.match(/^192\.168\./) || match.match(/^172\.(1[6-9]|2[0-9]|3[01])\./)) {
                        type = 'INTERNAL_IP';
                        replacement = '<place your internal ip>';
                    }
                    
                    detected.push({ type, value: match, replacement });
                }
            }
        }
        
        // Check keyword patterns
        for (const keyword of this.sensitiveKeywords) {
            const regex = new RegExp(`${keyword}\\s*[:=]\\s*([^\\s,;'"']+)|"${keyword}"\\s*[:=]\\s*"([^"]+)"`, 'gi');
            const matches = text.match(regex);
            
            if (matches) {
                for (const match of matches) {
                    let type = 'OTHER';
                    let replacement = '[REDACTED]';
                    
                    if (keyword.includes('password') || keyword.includes('passwd')) {
                        type = 'PASSWORD';
                        replacement = '<place your password>';
                    } else if (keyword.includes('token') || keyword.includes('jwt') || keyword.includes('oauth')) {
                        type = 'TOKEN';
                        replacement = '<place your token>';
                    } else if (keyword.includes('api') || keyword.includes('key') || keyword.includes('secret')) {
                        type = 'API_KEY';
                        replacement = '<I want your api key>';
                    } else if (keyword.includes('ssn')) {
                        type = 'SSN';
                        replacement = '<place your ssn>';
                    } else if (keyword.includes('email')) {
                        type = 'EMAIL';
                        replacement = '<place your email address>';
                    } else if (keyword.includes('credit')) {
                        type = 'CREDIT_CARD';
                        replacement = '<place your credit card>';
                    }
                    
                    detected.push({ type, value: match, replacement });
                }
            }
        }
        
        return detected;
    }
    
    sanitize(text) {
        const detectedItems = this.detectSensitivePatterns(text);
        let sanitizedText = text;
        
        // Remove duplicates
        const seen = new Set();
        const uniqueItems = [];
        for (const item of detectedItems) {
            const key = `${item.value}-${item.type}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueItems.push(item);
            }
        }
        
        // Sort by length (longer first)
        uniqueItems.sort((a, b) => b.value.length - a.value.length);
        
        // Apply replacements
        for (const item of uniqueItems) {
            sanitizedText = sanitizedText.replace(new RegExp(this.escapeRegex(item.value), 'g'), item.replacement);
        }
        
        // Assess risk level
        const riskLevel = this.assessRiskLevel(uniqueItems);
        
        return {
            has_sensitive_data: uniqueItems.length > 0,
            risk_level: riskLevel,
            detected_items: uniqueItems,
            sanitized_text: sanitizedText,
            explanation: this.generateExplanation(uniqueItems)
        };
    }
    
    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    
    assessRiskLevel(items) {
        if (items.length === 0) return 'LOW';
        
        const highRiskTypes = ['API_KEY', 'TOKEN', 'PASSWORD', 'PII'];
        const highRiskCount = items.filter(item => highRiskTypes.includes(item.type)).length;
        
        if (highRiskCount >= 3) return 'HIGH';
        if (highRiskCount >= 1) return 'MEDIUM';
        return 'LOW';
    }
    
    generateExplanation(items) {
        if (items.length === 0) return 'No sensitive data detected';
        
        const typeCounts = {};
        for (const item of items) {
            typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
        }
        
        const explanations = [];
        for (const [type, count] of Object.entries(typeCounts)) {
            explanations.push(`${count} ${type.toLowerCase()}(s)`);
        }
        
        return `Detected: ${explanations.join(', ')}`;
    }
}

// Export for use in browser extension
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecuritySanitizer;
}

// Example usage
if (typeof window !== 'undefined') {
    window.SecuritySanitizer = SecuritySanitizer;
}
