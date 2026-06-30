// DEBUG: Very first line to test if file loads
console.log('[DEBUG] constants.js loading...');

/**
 * SecureAI Guard - System Constants
 * Version: 1.0.0
 * Purpose: Centralized constants for the entire system
 * 
 * NOTE: Using window.SecureAI global namespace for browser content scripts
 */

// Initialize global namespace
if (typeof window === 'undefined') {
    window = {};
}

if (!window.SecureAI) {
    window.SecureAI = {};
}

// System identification
window.SecureAI.SYSTEM_NAME = 'SecureAI Guard';
window.SecureAI.SYSTEM_VERSION = '1.0.0';

// Platform types
window.SecureAI.PLATFORM_TYPES = {
    CHATGPT: 'chatgpt',
    CLAUDE: 'claude',
    GEMINI: 'gemini',
    COPILOT: 'copilot',
    PERPLEXITY: 'perplexity',
    GENERIC: 'generic',
    UNKNOWN: 'unknown'
};

// Risk levels
window.SecureAI.RISK_LEVELS = {
    CRITICAL: 'CRITICAL',
    HIGH: 'HIGH',
    MEDIUM: 'MEDIUM',
    LOW: 'LOW',
    NONE: 'NONE'
};

// Detection categories
window.SecureAI.DETECTION_CATEGORIES = {
    API_KEY: 'api_key',
    PASSWORD: 'password',
    SECRET: 'secret',
    TOKEN: 'token',
    CREDENTIAL: 'credential',
    PRIVATE_KEY: 'private_key',
    PII: 'pii',
    CUSTOM: 'custom'
};

// User actions
window.SecureAI.USER_ACTIONS = {
    SEND_ANYWAY: 'send_anyway',
    REDACT: 'redact',
    BLOCK: 'block'
};

// Event types
window.SecureAI.EVENT_TYPES = {
    SUBMIT: 'submit',
    PASTE: 'paste',
    KEYDOWN: 'keydown',
    INPUT: 'input',
    FOCUS: 'focus',
    BLUR: 'blur'
};

// DOM element types
window.SecureAI.DOM_TYPES = {
    TEXTAREA: 'textarea',
    CONTENTEDITABLE: 'contenteditable',
    INPUT: 'input'
};

console.log('[SecureAI Constants] Loaded successfully');
