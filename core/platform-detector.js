/**
 * SecureAI Guard - Platform Detection Engine
 * Version: 1.0.0
 * Purpose: Detects the current AI platform based on URL/hostname
 * 
 * WHY this exists:
 * - Different AI platforms have different DOM structures
 * - Platform-specific selectors and event handling required
 * - Enables platform-specific security policies
 * - Future-proofing for new AI platforms
 * 
 * WHAT it solves:
 * - Identifies which AI platform the user is on
 * - Provides platform-specific configuration
 * - Enables different security policies per platform
 * - Provides fallback for unknown platforms
 * 
 * HOW it works:
 * 1. Analyzes current URL/hostname
 * 2. Matches against known platform patterns
 * 3. Returns platform configuration object
 * 4. Unknown platforms use generic fallback
 * 
 * NOTE: Using window.SecureAI global namespace for browser content scripts
 */

// Loading guard to prevent multiple execution
if (window.SecureAI && window.SecureAI.platformDetectorLoaded) {
    console.log('[DEBUG] platform-detector.js already loaded, skipping');
} else {
    console.log('[DEBUG] platform-detector.js loading...');

    // Initialize global namespace if not exists
    if (typeof window === 'undefined') {
        window = {};
    }

    if (!window.SecureAI) {
        window.SecureAI = {};
    }

// Get constants from global namespace with fallbacks
const _PLATFORM_TYPES = window._PLATFORM_TYPES || window.SecureAI.PLATFORM_TYPES || {
    CHATGPT: 'chatgpt',
    CLAUDE: 'claude',
    GEMINI: 'gemini',
    COPILOT: 'copilot',
    PERPLEXITY: 'perplexity',
    GENERIC: 'generic',
    UNKNOWN: 'unknown'
};

const _PLATFORM_CONFIGS = window.SecureAI.PLATFORM_CONFIGS;

console.log('[DEBUG] _PLATFORM_TYPES loaded:', Object.keys(_PLATFORM_TYPES));
console.log('[DEBUG] _PLATFORM_CONFIGS loaded:', _PLATFORM_CONFIGS ? 'YES' : 'NO');

class PlatformDetector {
    constructor() {
        this.currentPlatform = null;
        this.currentConfig = null;
        this.hostname = null;
        this.url = null;
    }

    /**
     * Initialize the detector with current page info
     */
    init() {
        if (typeof window === 'undefined') {
            console.warn('[PlatformDetector] Window not available, running in non-browser context');
            return;
        }

        this.hostname = window.location.hostname;
        this.url = window.location.href;
        
        console.log(`[PlatformDetector] Initializing for: ${this.hostname}`);
        this.detect();
    }

    /**
     * Detect the current platform
     * @returns {Object} Platform configuration
     */
    detect() {
        if (!this.hostname) {
            console.warn('[PlatformDetector] No hostname available');
            return this.getGenericConfig();
        }

        // Check if PLATFORM_CONFIGS is available
        if (!_PLATFORM_CONFIGS) {
            console.error('[PlatformDetector] PLATFORM_CONFIGS not available, using fallback');
            return this.getFallbackConfig();
        }

        // Check each platform's domain patterns
        for (const [platformType, config] of Object.entries(_PLATFORM_CONFIGS)) {
            if (config.domains && config.domains.length > 0) {
                for (const domain of config.domains) {
                    if (this.hostname === domain || this.hostname.endsWith('.' + domain)) {
                        this.currentPlatform = platformType;
                        this.currentConfig = config;
                        console.log(`[PlatformDetector] Detected platform: ${config.name} (${platformType})`);
                        return config;
                    }
                }
            }
        }

        // No match found, use generic
        console.warn(`[PlatformDetector] Unknown platform: ${this.hostname}, using generic config`);
        this.currentPlatform = _PLATFORM_TYPES.GENERIC;
        this.currentConfig = _PLATFORM_CONFIGS[_PLATFORM_TYPES.GENERIC];
        return this.currentConfig;
    }

    /**
     * Get the current platform type
     * @returns {string} Platform type
     */
    getPlatformType() {
        if (!this.currentPlatform) {
            this.detect();
        }
        return this.currentPlatform;
    }

    /**
     * Get the current platform configuration
     * @returns {Object} Platform configuration
     */
    getConfig() {
        if (!this.currentConfig) {
            this.detect();
        }
        return this.currentConfig;
    }

    /**
     * Get input selectors for the current platform
     * @returns {string[]} CSS selectors for input fields
     */
    getInputSelectors() {
        const config = this.getConfig();
        return config.selectors ? config.selectors.input : [];
    }

    /**
     * Get submit selectors for the current platform
     * @returns {string[]} CSS selectors for submit buttons
     */
    getSubmitSelectors() {
        const config = this.getConfig();
        return config.selectors ? config.selectors.submit : [];
    }

    /**
     * Get event types that trigger submission for current platform
     * @returns {string[]} Event types
     */
    getSubmitEventTypes() {
        const config = this.getConfig();
        return config.events ? config.events.submit : [];
    }

    /**
     * Get event types to intercept for current platform
     * @returns {string[]} Event types
     */
    getInterceptEventTypes() {
        const config = this.getConfig();
        return config.events ? config.events.intercept : [];
    }

    /**
     * Get platform policies
     * @returns {Object} Platform policies
     */
    getPolicies() {
        const config = this.getConfig();
        return config.policies || {};
    }

    /**
     * Check if paste is allowed on this platform
     * @returns {boolean}
     */
    isPasteAllowed() {
        const policies = this.getPolicies();
        return policies.allowPaste !== false;
    }

    /**
     * Check if confirmation is required on this platform
     * @returns {boolean}
     */
    isConfirmationRequired() {
        const policies = this.getPolicies();
        return policies.requireConfirmation !== false;
    }

    /**
     * Get maximum prompt length for this platform
     * @returns {number}
     */
    getMaxPromptLength() {
        const policies = this.getPolicies();
        return policies.maxPromptLength || 10000;
    }

    /**
     * Check if current domain is allowed for this platform
     * @returns {boolean}
     */
    isDomainAllowed() {
        const policies = this.getPolicies();
        if (!policies.allowedDomains || policies.allowedDomains.length === 0) {
            return true; // No restriction
        }
        
        return policies.allowedDomains.some(domain => 
            this.hostname === domain || this.hostname.endsWith('.' + domain)
        );
    }

    /**
     * Get platform-specific detection patterns
     * @returns {Array} Detection patterns
     */
    getDetectionPatterns() {
        const config = this.getConfig();
        return config.detection ? config.detection.patterns : [];
    }

    /**
     * Get generic configuration for unknown platforms
     * @returns {Object} Generic platform config
     */
    getGenericConfig() {
        if (_PLATFORM_CONFIGS) {
            return _PLATFORM_CONFIGS[_PLATFORM_TYPES.GENERIC];
        }
        return this.getFallbackConfig();
    }

    /**
     * Get fallback configuration when PLATFORM_CONFIGS is not available
     * @returns {Object} Fallback platform config
     */
    getFallbackConfig() {
        return {
            type: _PLATFORM_TYPES.GENERIC,
            name: 'Generic AI Platform',
            domains: [],
            selectors: {
                input: ['textarea', 'div[contenteditable="true"]'],
                submit: ['button[type="submit"]']
            },
            events: {
                submit: ['keydown', 'click'],
                intercept: ['keydown', 'submit', 'click']
            },
            policies: {
                allowPaste: true,
                requireConfirmation: true,
                maxPromptLength: 10000,
                allowedDomains: []
            },
            detection: {
                patterns: []
            }
        };
    }

    /**
     * Get unknown configuration for unhandled platforms
     * @returns {Object} Unknown platform config
     */
    getUnknownConfig() {
        if (_PLATFORM_CONFIGS) {
            return _PLATFORM_CONFIGS[_PLATFORM_TYPES.UNKNOWN];
        }
        return this.getFallbackConfig();
    }

    /**
     * Re-detect platform (useful for SPA navigation)
     */
    reDetect() {
        this.hostname = window.location.hostname;
        this.url = window.location.href;
        this.currentPlatform = null;
        this.currentConfig = null;
        return this.detect();
    }

    /**
     * Get platform info for debugging/logging
     * @returns {Object} Platform info
     */
    getPlatformInfo() {
        return {
            hostname: this.hostname,
            url: this.url,
            platformType: this.currentPlatform,
            platformName: this.currentConfig ? this.currentConfig.name : 'Unknown',
            inputSelectors: this.getInputSelectors(),
            submitSelectors: this.getSubmitSelectors(),
            policies: this.getPolicies()
        };
    }
}

// Create singleton instance
const platformDetector = new PlatformDetector();

// Export to global namespace for browser content scripts
window.SecureAI.platformDetector = platformDetector;
window.SecureAI.PlatformDetector = PlatformDetector;

// Auto-initialize in browser context
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            platformDetector.init();
        });
    } else {
        platformDetector.init();
    }
}

// Export for use in Node.js modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PlatformDetector, platformDetector };
}

// Mark as loaded
window.SecureAI.platformDetectorLoaded = true;

console.log('[SecureAI Platform Detector] Loaded successfully');
}
