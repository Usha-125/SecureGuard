// Dell SecureAI Guard - Background Service Worker
// Enterprise AI Prompt Governance System (Manifest V3)

let pendingRequest = null;
let regexes = [];
let detectionEngine = null;

// Fallback regex patterns if regexes.json fails to load
const fallbackRegexes = [
  { regex: /password\s*[=:]+\s*\S+/gi, title: 'Password', severity: 'HIGH' },
  { regex: /sk_[a-z]+_[a-zA-Z0-9]{16,}/gi, title: 'API Key', severity: 'CRITICAL' },
  { regex: /AKIA[0-9A-Z]{16}/gi, title: 'AWS Access Key', severity: 'CRITICAL' },
  { regex: /eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/gi, title: 'JWT Token', severity: 'CRITICAL' },
  { regex: /-----BEGIN [A-Z ]+ PRIVATE KEY-----/gi, title: 'SSH Private Key', severity: 'CRITICAL' },
  { regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, title: 'Email', severity: 'MEDIUM' },
  { regex: /\b\d{3}-\d{2}-\d{4}\b/g, title: 'SSN', severity: 'HIGH' },
  { regex: /https?:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}/gi, title: 'Internal IP', severity: 'CRITICAL' },
  { regex: /https?:\/\/192\.168\.\d{1,3}\.\d{1,3}/gi, title: 'Internal IP', severity: 'CRITICAL' },
  { regex: /https?:\/\/172\.(1[6-9]|2[0-9]|3[01])\.\d{1,3}\.\d{1,3}/gi, title: 'Internal IP', severity: 'CRITICAL' },
  { regex: /https?:\/\/[a-zA-Z0-9.-]*\.internal/gi, title: 'Internal URL', severity: 'HIGH' },
  { regex: /https?:\/\/[a-zA-Z0-9.-]*\.local/gi, title: 'Internal URL', severity: 'HIGH' },
  { regex: /https?:\/\/[a-zA-Z0-9.-]*\.corp/gi, title: 'Internal URL', severity: 'HIGH' }
];

// Load detection patterns
function loadRegexes() {
  console.log('[SecureAI][Init] Loading detection patterns');
  fetch(chrome.runtime.getURL('regexes.json'))
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to load regexes.json');
      }
      return response.json();
    })
    .then(data => {
      regexes = data.map(item => ({
        regex: new RegExp(item.Regex, 'i'),
        title: item.Title,
        severity: getSeverity(item.Title)
      }));
      detectionEngine = new DetectionEngine(regexes);
      console.log('[SecureAI][Init] Loaded', regexes.length, 'detection patterns');
    })
    .catch(err => {
      console.warn('[SecureAI][Warn] Error loading regexes.json, using fallback patterns:', err.message);
      regexes = fallbackRegexes;
      detectionEngine = new DetectionEngine(regexes);
      console.log('[SecureAI][Init] Loaded', regexes.length, 'fallback detection patterns');
    });
}

// Get severity based on pattern type
function getSeverity(title) {
  const critical = ['AWS', 'JWT', 'RSA', 'SSH', 'PGP', 'API Key', 'Token'];
  const high = ['Password', 'Secret', 'OAuth', 'Auth'];
  
  if (critical.some(c => title.includes(c))) return 'CRITICAL';
  if (high.some(h => title.includes(h))) return 'HIGH';
  return 'MEDIUM';
}

// Detection Engine with entropy analysis
class DetectionEngine {
  constructor(patterns) {
    this.patterns = patterns;
  }

  detect(text) {
    const detections = [];

    // Keyword-value detection first (e.g., "password is admin123", API keys, JWT)
    const keywordDetections = this.detectKeywordValues(text);
    detections.push(...keywordDetections);

    // Regex-based detection from regexes.json (for additional patterns)
    for (const pattern of this.patterns) {
      const matches = text.match(pattern.regex);
      if (matches) {
        detections.push({
          category: pattern.title,
          severity: pattern.severity,
          match: matches[0],
          capturedValue: matches[0],
          pattern: pattern.regex.source
        });
      }
    }

    // Entropy-based detection for unknown secrets
    const entropyDetections = this.detectHighEntropy(text);
    detections.push(...entropyDetections);

    return detections;
  }

  detectKeywordValues(text) {
    const detections = [];
    const keywordPatterns = [
      // Password pattern with value capture - capture only the value after = or :
      {
        keyword: /password\s*[=:]+\s*(\S+)/gi,
        category: 'Password',
        severity: 'HIGH',
        placeholder: '<place your password>',
        captureIndex: 1
      },
      // JWT token pattern - capture full token (3 segments with dots)
      {
        keyword: /(eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+)/gi,
        category: 'JWT Token',
        severity: 'CRITICAL',
        placeholder: '<place your token>',
        captureIndex: 1
      },
      // Vault credential pattern (HashiCorp Vault)
      {
        keyword: /(hvs\.[a-zA-Z0-9_-]+)/gi,
        category: 'Vault Credential',
        severity: 'CRITICAL',
        placeholder: '<place your vault credential>',
        captureIndex: 1
      },
      // API key pattern - capture full key (sk_, test_, etc.)
      {
        keyword: /([a-z]+_[a-zA-Z0-9]{20,})/gi,
        category: 'API Key',
        severity: 'CRITICAL',
        placeholder: '<I want your api key>',
        captureIndex: 1
      },
      // Generic API key pattern with underscore separator
      {
        keyword: /([a-zA-Z0-9_-]{32,})/gi,
        category: 'API Key',
        severity: 'CRITICAL',
        placeholder: '<I want your api key>',
        captureIndex: 1
      },
      // AWS Access Key ID (specific pattern)
      {
        keyword: /(AKIA[0-9A-Z]{16})/gi,
        category: 'AWS Access Key',
        severity: 'CRITICAL',
        placeholder: '<I want your api key>',
        captureIndex: 1
      },
      // AWS Secret Access Key (specific pattern - 40 chars)
      {
        keyword: /([a-zA-Z0-9/+]{40})/gi,
        category: 'AWS Secret Key',
        severity: 'CRITICAL',
        placeholder: '<I want your api key>',
        captureIndex: 1
      },
      // Stripe API Key (specific pattern)
      {
        keyword: /(sk_live_[a-zA-Z0-9]{16,})/gi,
        category: 'Stripe API Key',
        severity: 'CRITICAL',
        placeholder: '<I want your api key>',
        captureIndex: 1
      },
      // Sensitive URL patterns - Dell variants
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.dell\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Dell URL',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.internal\.dell\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Dell Internal URL',
        severity: 'CRITICAL',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.delltechnologies\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Dell Technologies URL',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.emc\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'EMC URL',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.vmware\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'VMware URL',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      // Internal URL indicators
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.internal[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Internal Domain',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.local[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Local Domain',
        severity: 'MEDIUM',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.corp[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Corporate Domain',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.company[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Company Domain',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.dev[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Development Domain',
        severity: 'MEDIUM',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.staging[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Staging Domain',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.test[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Test Domain',
        severity: 'MEDIUM',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/[a-zA-Z0-9.-]*\.private[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Private Domain',
        severity: 'HIGH',
        placeholder: '<place your internal url>',
        captureIndex: 1
      },
      // Internal IP addresses
      {
        keyword: /(https?:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        placeholder: '<place your internal ip>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/192\.168\.\d{1,3}\.\d{1,3}(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        placeholder: '<place your internal ip>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/172\.(1[6-9]|2[0-9]|3[01])\.\d{1,3}\.\d{1,3}(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        placeholder: '<place your internal ip>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/127\.0\.0\.1(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Localhost URL',
        severity: 'MEDIUM',
        placeholder: '<place your internal ip>',
        captureIndex: 1
      },
      {
        keyword: /(https?:\/\/localhost(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'Localhost URL',
        severity: 'MEDIUM',
        placeholder: '<place your internal ip>',
        captureIndex: 1
      },
      // URLs with credentials
      {
        keyword: /(https?:\/\/[a-zA-Z0-9._%+-]+:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi,
        category: 'URL with Credentials',
        severity: 'CRITICAL',
        placeholder: '<place your internal url>',
        captureIndex: 1
      }
    ];

    for (const pattern of keywordPatterns) {
      const matches = text.matchAll(pattern.keyword);
      for (const match of matches) {
        detections.push({
          category: pattern.category,
          severity: pattern.severity,
          match: match[0], // Full match for display
          capturedValue: match[pattern.captureIndex || 0] || match[0], // Captured value for replacement
          capturedKey: match[pattern.keyCaptureIndex || 1], // Captured key for context-aware placeholder
          pattern: pattern.keyword.source,
          placeholder: pattern.placeholder || '[REDACTED]'
        });
      }
    }

    return detections;
  }

  detectHighEntropy(text) {
    const detections = [];
    const tokens = text.split(/\s+/);
    
    for (const token of tokens) {
      if (token.length >= 20 && this.calculateEntropy(token) > 4.5) {
        detections.push({
          category: 'High Entropy Token',
          severity: 'HIGH',
          match: token.substring(0, 8) + '...',
          pattern: 'entropy_analysis'
        });
      }
    }

    return detections;
  }

  calculateEntropy(str) {
    const len = str.length;
    const freq = {};
    
    for (const char of str) {
      freq[char] = (freq[char] || 0) + 1;
    }

    let entropy = 0;
    for (const char in freq) {
      const p = freq[char] / len;
      entropy -= p * Math.log2(p);
    }

    return entropy;
  }
}

// Risk Scoring Engine
class RiskScoringEngine {
  calculateRisk(detections) {
    let score = 100;
    const reasons = [];
    const categories = new Set();

    // Category-specific risk weights
    const categoryWeights = {
      'API Key': 25,
      'Auth Token': 25,
      'Password': 20,
      'AWS Credential': 25,
      'Azure Credential': 25,
      'GCP Credential': 25,
      'Database Connection': 25,
      'SSH/Crypto Key': 30,
      'Internal Infrastructure': 15,
      'DevOps Secret': 25,
      'OAuth Secret': 25,
      'Kubernetes Secret': 25,
      'Financial Data': 30,
      'PII Data': 30,
      'Confidential': 15,
      'Environment File': 10,
      'Sensitive File': 15,
      'Security Header': 10,
      'Enterprise Risk': 15,
      'Service Account/Vault': 25,
      'Dell Internal URL': 20,
      'Internal IP Address': 20,
      'Dell URL': 15,
      'Internal Domain': 15,
      'Private Domain': 15,
      'Corporate Domain': 15,
      'Company Domain': 15,
      'Staging Domain': 10,
      'URL with Credentials': 20,
      'Python Dictionary Key-Value': 5,
      'Environment Variable Key-Value': 5,
      'Connection String Key-Value': 8,
      '.NET Config Key-Value': 5,
      'EMC URL': 15,
      'VMware URL': 15,
      'Dell Technologies URL': 15,
      'Python Password Assignment': 20,
      'PowerShell Password Assignment': 20,
      'JavaScript Password Assignment': 20,
      'Java Password Assignment': 20,
      'C# Password Assignment': 20,
      'Go Password Assignment': 20,
      'Rust Password Assignment': 20,
      'C Password Assignment': 20,
      'High Entropy Token': 15
    };

    for (const detection of detections) {
      categories.add(detection.category);
      
      // Use category-specific weight if available, otherwise use severity-based weight
      const weight = categoryWeights[detection.category] || 
        (detection.severity === 'CRITICAL' ? 25 : 
         detection.severity === 'HIGH' ? 15 : 
         detection.severity === 'MEDIUM' ? 8 : 5);
      
      score -= weight;
      reasons.push(`${detection.category} detected`);
    }

    // Additional risk factors
    if (categories.has('Financial Data') || categories.has('PII Data')) {
      score -= 8; // Additional penalty for sensitive personal/financial data
      reasons.push('Sensitive personal/financial data detected');
    }
    
    if (categories.has('Dell Internal URL') || categories.has('Internal IP Address')) {
      score -= 5; // Additional penalty for internal infrastructure
      reasons.push('Internal infrastructure detected');
    }
    
    if (categories.size > 5) {
      score -= 3; // Additional penalty for multiple categories
      reasons.push('Multiple sensitive categories detected');
    }

    // Ensure score is within bounds (minimum 10 to avoid 0)
    score = Math.max(10, Math.min(100, score));

    // Determine risk level
    let riskLevel = 'LOW';
    if (score <= 40) riskLevel = 'CRITICAL';
    else if (score <= 60) riskLevel = 'HIGH';
    else if (score <= 80) riskLevel = 'MEDIUM';

    return {
      score,
      risk: riskLevel,
      reasons,
      categories: Array.from(categories)
    };
  }
}

// Prompt Sanitization
class PromptSanitizer {
  sanitize(text, detections) {
    let sanitized = text;

    // Sort detections by match length (longer matches first) to avoid partial replacements
    const sortedDetections = [...detections].sort((a, b) => {
      const aLen = a.match ? a.match.length : 0;
      const bLen = b.match ? b.match.length : 0;
      return bLen - aLen;
    });

    for (const detection of sortedDetections) {
      if (detection.match && detection.match !== '...') {
        // Use the placeholder from detection if available, otherwise generate one
        const placeholder = detection.placeholder || this.generateContextAwarePlaceholder(detection, sanitized);

        // If we have a captured value that's different from full match, replace only the captured value
        if (detection.capturedValue && detection.capturedValue !== detection.match) {
          const valueRegex = new RegExp(this.escapeRegex(detection.capturedValue), 'gi');
          sanitized = sanitized.replace(valueRegex, placeholder);
          console.log('[SecureAI][Sanitize] Replaced captured value:', detection.capturedValue, 'with:', placeholder);
        } else {
          // Otherwise replace the full match
          const regex = new RegExp(this.escapeRegex(detection.match), 'gi');
          sanitized = sanitized.replace(regex, placeholder);
          console.log('[SecureAI][Sanitize] Replaced full match:', detection.match, 'with:', placeholder);
        }
      }
    }

    return sanitized;
  }

  generateContextAwarePlaceholder(detection, text) {
    // If we have a captured key, use it for context-aware placeholder
    if (detection.capturedKey) {
      return `<place your ${detection.capturedKey}>`;
    }

    // If detection has a custom placeholder, use it
    if (detection.placeholder) {
      return detection.placeholder;
    }

    // Try to extract context from the match
    const match = detection.match;
    const cat = (detection.category || '').toLowerCase();

    // User-preferred friendly placeholders (exact match to requirements)
    if (cat.includes('password')) return '<place your password>';
    if (cat.includes('api') || cat.includes('api key') || cat.includes('stripe')) return '<I want your api key>';
    if (cat.includes('token') || cat.includes('jwt') || cat.includes('auth')) return '<place your token>';
    if (cat.includes('ssh') || cat.includes('private key') || cat.includes('rsa') || cat.includes('pem')) return '<place your private key>';
    if (cat.includes('email')) return '<place your email address>';
    if (cat.includes('ssn')) return '<place your ssn>';
    if (cat.includes('internal ip')) return '<place your internal ip>';
    if (cat.includes('internal url') || cat.includes('internal domain')) return '<place your internal url>';
    
    // For connection strings, extract the key
    if (detection.category.includes('Connection String')) {
      const connMatch = match.match(/([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
      if (connMatch) {
        const key = connMatch[1];
        return `<place your ${key}>`;
      }
    }

    // For key-value patterns like "KEY": "value" or KEY=value
    const keyValueMatch = match.match(/["']?([A-Z_][A-Z0-9_]*)["']?\s*[:=]/i);
    if (keyValueMatch) {
      const key = keyValueMatch[1];
      return `<place your ${key}>`;
    }

    // For variable assignments like password = "value"
    const varMatch = match.match(/([a-zA-Z_][a-zA-Z0-9_]*)\s*[=:=]/);
    if (varMatch) {
      const varName = varMatch[1];
      return `<place your ${varName}>`;
    }

    // For config.Add patterns like config.Add("key", "value")
    const configMatch = match.match(/config\.Add\(["']([^"']+)["']/i);
    if (configMatch) {
      const key = configMatch[1];
      return `<place your ${key}>`;
    }

    // For URL patterns, use friendly placeholder
    if (detection.category.includes('URL')) {
      if (cat.includes('internal')) return '<place your internal url>';
      return `<place your ${cat.replace(/ /g, '_')}>`;
    }

    // Default fallback - use context-aware if possible
    if (detection.category) {
      return `<place your ${detection.category.toLowerCase().replace(/ /g, '_')}>`;
    }

    return '<place your sensitive data>';
  }

  escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  generateRecommendation(detections) {
    const categories = detections.map(d => d.category);
    
    if (categories.some(c => c.includes('AWS') || c.includes('API Key'))) {
      return 'Replace API keys with environment variables or secret management references.';
    }
    if (categories.some(c => c.includes('JWT') || c.includes('Token'))) {
      return 'Replace authentication tokens with placeholder descriptions of their purpose.';
    }
    if (categories.some(c => c.includes('Password'))) {
      return 'Replace passwords with [REDACTED] or use placeholder values.';
    }
    if (categories.some(c => c.includes('URL') && c.includes('Password'))) {
      return 'Remove credentials from URLs. Use connection strings from secure config.';
    }
    
    return 'Replace sensitive data with placeholders or environment variable references.';
  }
}

// Initialize engines
const riskEngine = new RiskScoringEngine();
const sanitizer = new PromptSanitizer();

// Service worker event listeners
self.addEventListener('install', (event) => {
  console.log('[SecureAI][Init] Service worker installing');
  loadRegexes();
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[SecureAI][Init] Service worker activating');
  loadRegexes();
  event.waitUntil(self.clients.claim());
});

// Listen for content script messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[SecureAI][Background] Received message:', request.type);

  if (request.type === 'SCAN_PROMPT') {
    if (!detectionEngine) {
      console.log('[SecureAI][Warn] Detection engine not ready, using fallback');
      // Use fallback detection if regexes not loaded yet
      const detections = [];
      const text = request.text;

      // Simple fallback detection with actual value capture
      const passwordMatch = text.match(/password\s*[=:]+\s*(\S+)/gi);
      if (passwordMatch) {
        passwordMatch.forEach(match => {
          const valueMatch = match.match(/password\s*[=:]+\s*(\S+)/i);
          if (valueMatch) {
            detections.push({
              category: 'Password',
              severity: 'HIGH',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<place your password>'
            });
          }
        });
      }

      // API key pattern - matches sk_, test_, etc.
      const apiKeyMatch = text.match(/([a-z]+_[a-zA-Z0-9]{20,})/gi);
      if (apiKeyMatch) {
        apiKeyMatch.forEach(match => {
          const valueMatch = match.match(/([a-z]+_[a-zA-Z0-9]{20,})/i);
          if (valueMatch) {
            detections.push({
              category: 'API Key',
              severity: 'CRITICAL',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<I want your api key>'
            });
          }
        });
      }

      // Generic long alphanumeric pattern (catches API keys, tokens)
      const longAlnumMatch = text.match(/([a-zA-Z0-9_-]{32,})/gi);
      if (longAlnumMatch) {
        longAlnumMatch.forEach(match => {
          const valueMatch = match.match(/([a-zA-Z0-9_-]{32,})/i);
          if (valueMatch && !valueMatch[1].startsWith('http')) {
            detections.push({
              category: 'API Key',
              severity: 'CRITICAL',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<I want your api key>'
            });
          }
        });
      }

      const awsMatch = text.match(/(AKIA[0-9A-Z]{16})/gi);
      if (awsMatch) {
        awsMatch.forEach(match => {
          const valueMatch = match.match(/(AKIA[0-9A-Z]{16})/i);
          if (valueMatch) {
            detections.push({
              category: 'AWS Access Key',
              severity: 'CRITICAL',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<I want your api key>'
            });
          }
        });
      }

      const jwtMatch = text.match(/(eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+)/gi);
      if (jwtMatch) {
        jwtMatch.forEach(match => {
          const valueMatch = match.match(/(eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+)/i);
          if (valueMatch) {
            detections.push({
              category: 'JWT Token',
              severity: 'CRITICAL',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<place your token>'
            });
          }
        });
      }

      const vaultMatch = text.match(/(hvs\.[a-zA-Z0-9_-]+)/gi);
      if (vaultMatch) {
        vaultMatch.forEach(match => {
          const valueMatch = match.match(/(hvs\.[a-zA-Z0-9_-]+)/i);
          if (valueMatch) {
            detections.push({
              category: 'Vault Credential',
              severity: 'CRITICAL',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<place your vault credential>'
            });
          }
        });
      }

      // Dell internal URL
      const dellUrlMatch = text.match(/(https?:\/\/[a-zA-Z0-9.-]*\.dell\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/gi);
      if (dellUrlMatch) {
        dellUrlMatch.forEach(match => {
          const valueMatch = match.match(/(https?:\/\/[a-zA-Z0-9.-]*\.dell\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*)/i);
          if (valueMatch) {
            detections.push({
              category: 'Dell Internal URL',
              severity: 'CRITICAL',
              match: match,
              capturedValue: valueMatch[1],
              placeholder: '<place your internal url>'
            });
          }
        });
      }

      if (detections.length > 0) {
        const riskData = riskEngine.calculateRisk(detections);
        const sanitizedPrompt = sanitizer.sanitize(request.text, detections);
        const recommendation = sanitizer.generateRecommendation(detections);

        const governanceData = {
          score: riskData.score,
          risk: riskData.risk,
          detections: detections,
          reasons: riskData.reasons,
          categories: riskData.categories,
          recommendation: recommendation,
          sanitizedPrompt: sanitizedPrompt,
          originalText: request.text,
          platform: request.platform,
          timestamp: new Date().toISOString()
        };

        console.log('[SecureAI][Governance] Sending popup with fallback detection');
        try {
          chrome.tabs.sendMessage(sender.tab.id, {
            type: 'SHOW_GOVERNANCE_POPUP',
            data: governanceData
          }, () => {
            if (chrome.runtime.lastError) {
              console.log('[SecureAI][Error] Tab closed or unavailable:', chrome.runtime.lastError.message);
            }
          });
        } catch (err) {
          console.log('[SecureAI][Error] Error sending message to tab:', err);
        }
      }
      sendResponse({ success: true, fallback: true });
      return true;
    }

    const detections = detectionEngine.detect(request.text);
    console.log('[SecureAI][Detection] Found', detections.length, 'detections');

    if (detections.length > 0) {
      const riskData = riskEngine.calculateRisk(detections);
      const sanitizedPrompt = sanitizer.sanitize(request.text, detections);
      const recommendation = sanitizer.generateRecommendation(detections);

      const governanceData = {
        score: riskData.score,
        risk: riskData.risk,
        detections: detections,
        reasons: riskData.reasons,
        categories: riskData.categories,
        recommendation: recommendation,
        sanitizedPrompt: sanitizedPrompt,
        originalText: request.text,
        platform: request.platform,
        timestamp: new Date().toISOString()
      };

      console.log('[SecureAI][Governance] Sending popup, risk:', riskData.risk, 'score:', riskData.score);

      // Send to content script to show popup (use callback to detect errors)
      try {
        chrome.tabs.sendMessage(sender.tab.id, {
          type: 'SHOW_GOVERNANCE_POPUP',
          data: governanceData
        }, () => {
          if (chrome.runtime.lastError) {
            console.log('[SecureAI][Error] Tab closed or unavailable:', chrome.runtime.lastError.message);
          } else {
            console.log('[SecureAI][Governance] Popup message sent successfully');
          }
        });
      } catch (err) {
        console.log('[SecureAI][Error] Error sending message to tab:', err);
      }

      // Store for governance decision
      pendingRequest = {
        governanceData: governanceData,
        tabId: sender.tab.id
      };
    } else {
      console.log('[SecureAI][Detection] No sensitive data found');
    }
    sendResponse({ success: true, detections: detections.length });
  }

  if (request.type === 'GOVERNANCE_DECISION') {
    handleGovernanceDecision(request.decision, request.data);
    sendResponse({ success: true });
  }

  return true;
});

// Handle governance decision
function handleGovernanceDecision(decision, data) {
  console.log('[SecureAI][Governance] User chose:', decision);

  // Log governance event (sanitized only)
  const governanceEvent = {
    username: 'user', // Would be from auth in production
    timestamp: data.timestamp,
    platform: data.platform,
    riskLevel: data.risk,
    score: data.score,
    categories: data.categories,
    decision: decision,
    preview: data.sanitizedPrompt.substring(0, 200) + '...'
  };

  // Send to backend for logging
  sendGovernanceEvent(governanceEvent);

  // In production, this would integrate with the actual submission
  // For MVP, we log the decision
  console.log('[SecureAI][Governance] Event logged:', governanceEvent);
}

// Send governance event to backend
function sendGovernanceEvent(event) {
  // For MVP, store locally. In production, send to FastAPI backend
  chrome.storage.local.get(['governanceEvents'], (result) => {
    if (chrome.runtime.lastError) {
      console.error('[SecureAI][Error] Error reading storage:', chrome.runtime.lastError.message);
      return;
    }
    const events = result.governanceEvents || [];
    events.push(event);
    chrome.storage.local.set({ governanceEvents: events }, () => {
      if (chrome.runtime.lastError) {
        console.error('[SecureAI][Error] Error writing to storage:', chrome.runtime.lastError.message);
      }
    });
  });
}
