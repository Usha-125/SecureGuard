/**
 * SecureAI Guard - Platform Configurations
 * Version: 1.0.0
 * Purpose: Configuration for each supported AI platform
 * 
 * NOTE: Using window.SecureAI global namespace for browser content scripts
 */

// Loading guard to prevent multiple execution
if (window.SecureAI && window.SecureAI.platformConfigsLoaded) {
    console.log('[DEBUG] platform-configs.js already loaded, skipping');
} else {
    console.log('[DEBUG] platform-configs.js loading...');

    // Initialize global namespace if not exists
    if (typeof window === 'undefined') {
        window = {};
    }

    if (!window.SecureAI) {
        window.SecureAI = {};
    }

// Get PLATFORM_TYPES from global namespace with fallback
if (!window._PLATFORM_TYPES) {
    window._PLATFORM_TYPES = window.SecureAI.PLATFORM_TYPES || {
        CHATGPT: 'chatgpt',
        CLAUDE: 'claude',
        GEMINI: 'gemini',
        COPILOT: 'copilot',
        PERPLEXITY: 'perplexity',
        GENERIC: 'generic',
        UNKNOWN: 'unknown'
    };
}
const _PLATFORM_TYPES = window._PLATFORM_TYPES;

console.log('[DEBUG] _PLATFORM_TYPES loaded:', Object.keys(_PLATFORM_TYPES));

/**
 * Platform Configuration Schema:
 * {
 *   type: _PLATFORM_TYPES,
 *   domains: string[],           // Domain patterns to match
 *   selectors: {
 *     input: string[],          // CSS selectors for input fields
 *     submit: string[]          // CSS selectors for submit buttons
 *   },
 *   events: {
 *     submit: string[],         // Event types that trigger submission
 *     intercept: string[]       // Event types to intercept
 *   },
 *   policies: {
 *     allowPaste: boolean,
 *     requireConfirmation: boolean,
 *     maxPromptLength: number,
 *     allowedDomains: string[]
 *   }
 * }
 */

const PLATFORM_CONFIGS = {
    [_PLATFORM_TYPES.CHATGPT]: {
        type: _PLATFORM_TYPES.CHATGPT,
        name: 'ChatGPT',
        domains: ['chatgpt.com', 'chat.openai.com'],
        selectors: {
            input: [
                'textarea[data-id]',                          // Main input textarea
                'div[contenteditable="true"]',                // Rich text editor
                '#prompt-textarea',                           // Alternative selector
                'div[role="textbox"]'                         // Role-based selector
            ],
            submit: [
                'button[aria-label*="send"]',                 // Send button with aria-label
                'button[type="submit"]',                      // Submit type button
                'button[data-testid="send-button"]'           // Test ID based
            ]
        },
        events: {
            submit: ['keydown', 'click'],                     // Enter key or button click
            intercept: ['keydown', 'submit', 'click']        // Events to intercept
        },
        policies: {
            allowPaste: true,
            requireConfirmation: true,
            maxPromptLength: 32000,
            allowedDomains: ['chatgpt.com', 'chat.openai.com']
        },
        detection: {
            // ChatGPT-specific detection patterns
            patterns: [
                { name: 'OPENAI_API_KEY', pattern: /sk-[a-zA-Z0-9_-]{20,}/g, severity: 'HIGH' },
                { name: 'JWT_TOKEN', pattern: /eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g, severity: 'HIGH' }
            ]
        }
    },

    [_PLATFORM_TYPES.CLAUDE]: {
        type: _PLATFORM_TYPES.CLAUDE,
        name: 'Claude',
        domains: ['claude.ai', 'anthropic.com'],
        selectors: {
            input: [
                'div[contenteditable="true"]',                // Claude uses contenteditable
                'div[role="textbox"]',
                'div[data-testid="prompt-input"]'
            ],
            submit: [
                'button[aria-label*="send"]',
                'button[type="submit"]',
                'button[data-testid="send-button"]'
            ]
        },
        events: {
            submit: ['keydown', 'click'],
            intercept: ['keydown', 'submit', 'click']
        },
        policies: {
            allowPaste: true,
            requireConfirmation: true,
            maxPromptLength: 100000,
            allowedDomains: ['claude.ai', 'anthropic.com']
        },
        detection: {
            patterns: [
                { name: 'ANTHROPIC_API_KEY', pattern: /sk-ant-[a-zA-Z0-9_-]{20,}/g, severity: 'HIGH' }
            ]
        }
    },

    [_PLATFORM_TYPES.GEMINI]: {
        type: _PLATFORM_TYPES.GEMINI,
        name: 'Gemini',
        domains: ['gemini.google.com', 'bard.google.com'],
        selectors: {
            input: [
                'textarea',
                'div[contenteditable="true"]',
                'div[role="textbox"]',
                'rich-textarea'
            ],
            submit: [
                'button[aria-label*="send"]',
                'button[type="submit"]',
                'button[data-testid="send-button"]'
            ]
        },
        events: {
            submit: ['keydown', 'click'],
            intercept: ['keydown', 'submit', 'click']
        },
        policies: {
            allowPaste: true,
            requireConfirmation: true,
            maxPromptLength: 28000,
            allowedDomains: ['gemini.google.com', 'bard.google.com']
        },
        detection: {
            patterns: [
                { name: 'GOOGLE_API_KEY', pattern: /AIza[a-zA-Z0-9_-]{35}/g, severity: 'HIGH' }
            ]
        }
    },

    [_PLATFORM_TYPES.COPILOT]: {
        type: _PLATFORM_TYPES.COPILOT,
        name: 'Microsoft Copilot',
        domains: ['copilot.microsoft.com', 'bing.com'],
        selectors: {
            input: [
                'textarea',
                'div[contenteditable="true"]',
                'div[role="textbox"]'
            ],
            submit: [
                'button[aria-label*="submit"]',
                'button[type="submit"]',
                'button[data-testid="submit-button"]'
            ]
        },
        events: {
            submit: ['keydown', 'click'],
            intercept: ['keydown', 'submit', 'click']
        },
        policies: {
            allowPaste: true,
            requireConfirmation: true,
            maxPromptLength: 4000,
            allowedDomains: ['copilot.microsoft.com', 'bing.com']
        },
        detection: {
            patterns: [
                { name: 'AZURE_KEY', pattern: /[a-zA-Z0-9_-]{32,}/g, severity: 'MEDIUM' }
            ]
        }
    },

    [_PLATFORM_TYPES.PERPLEXITY]: {
        type: _PLATFORM_TYPES.PERPLEXITY,
        name: 'Perplexity',
        domains: ['perplexity.ai'],
        selectors: {
            input: [
                'textarea',
                'div[contenteditable="true"]',
                'div[role="textbox"]'
            ],
            submit: [
                'button[aria-label*="send"]',
                'button[type="submit"]'
            ]
        },
        events: {
            submit: ['keydown', 'click'],
            intercept: ['keydown', 'submit', 'click']
        },
        policies: {
            allowPaste: true,
            requireConfirmation: true,
            maxPromptLength: 12000,
            allowedDomains: ['perplexity.ai']
        },
        detection: {
            patterns: []
        }
    },

    [_PLATFORM_TYPES.GENERIC]: {
        type: _PLATFORM_TYPES.GENERIC,
        name: 'Generic AI Platform',
        domains: [],  // Empty means catch-all
        selectors: {
            input: [
                'textarea',
                'div[contenteditable="true"]',
                'input[type="text"]',
                'div[role="textbox"]'
            ],
            submit: [
                'button[type="submit"]',
                'button[aria-label*="send"]',
                'button[aria-label*="submit"]'
            ]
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
            patterns: []  // Will use generic patterns
        }
    },

    [_PLATFORM_TYPES.UNKNOWN]: {
        type: _PLATFORM_TYPES.UNKNOWN,
        name: 'Unknown Platform',
        domains: [],
        selectors: {
            input: [
                'textarea',
                'div[contenteditable="true"]',
                'input[type="text"]'
            ],
            submit: [
                'button[type="submit"]'
            ]
        },
        events: {
            submit: ['keydown', 'click'],
            intercept: ['keydown', 'submit', 'click']
        },
        policies: {
            allowPaste: false,  // Conservative for unknown
            requireConfirmation: true,
            maxPromptLength: 5000,
            allowedDomains: []
        },
        detection: {
            patterns: []
        }
    }
};

// Export to global namespace for browser content scripts
window.SecureAI.PLATFORM_CONFIGS = PLATFORM_CONFIGS;

// Export for use in Node.js modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PLATFORM_CONFIGS,
        _PLATFORM_TYPES
    };
}

// Mark as loaded
window.SecureAI.platformConfigsLoaded = true;

console.log('[SecureAI Platform Configs] Loaded successfully');
}
