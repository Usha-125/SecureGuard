// Dell SecureAI Guard - Background Service Worker
// Enterprise AI Prompt Governance System (Manifest V3)

let pendingRequest = null;
let regexes = [];
let detectionEngine = null;

// Load detection patterns
function loadRegexes() {
  console.log('[SecureAI][Init] Loading detection patterns');
  fetch(chrome.runtime.getURL('regexes.json'))
    .then(response => response.json())
    .then(data => {
      regexes = data.map(item => ({
        regex: new RegExp(item.Regex, 'i'),
        title: item.Title,
        severity: getSeverity(item.Title)
      }));
      detectionEngine = new DetectionEngine(regexes);
      console.log('[SecureAI][Init] Loaded', regexes.length, 'detection patterns');
    })
    .catch(err => console.error('[SecureAI][Error] Error loading regexes:', err));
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
    
    // Regex-based detection
    for (const pattern of this.patterns) {
      const matches = text.match(pattern.regex);
      if (matches) {
        detections.push({
          category: pattern.title,
          severity: pattern.severity,
          match: matches[0],
          pattern: pattern.regex.source
        });
      }
    }

    // Keyword-value detection (e.g., "password is admin123")
    const keywordDetections = this.detectKeywordValues(text);
    detections.push(...keywordDetections);

    // Entropy-based detection for unknown secrets
    const entropyDetections = this.detectHighEntropy(text);
    detections.push(...entropyDetections);

    return detections;
  }

  detectKeywordValues(text) {
    const detections = [];
    const keywordPatterns = [
      // AWS Access Key ID (specific pattern)
      {
        keyword: /AKIA[0-9A-Z]{16}/gi,
        category: 'AWS Access Key',
        severity: 'CRITICAL',
        placeholder: '<AWS ACCESS KEY>',
        captureIndex: 0
      },
      // AWS Secret Access Key (specific pattern - 40 chars)
      {
        keyword: /[a-zA-Z0-9/+]{40}/gi,
        category: 'AWS Secret Key',
        severity: 'CRITICAL',
        placeholder: '<AWS SECRET KEY>',
        captureIndex: 0
      },
      // Stripe API Key (specific pattern)
      {
        keyword: /sk_live_[a-zA-Z0-9]{16,}/gi,
        category: 'Stripe API Key',
        severity: 'CRITICAL',
        placeholder: '<STRIPE API KEY>',
        captureIndex: 0
      },
      // Generic API key pattern (sk_live_, sk_test_, etc.) - more specific
      {
        keyword: /sk_[a-z]+_[a-zA-Z0-9]{16,}/gi,
        category: 'API Key',
        severity: 'CRITICAL',
        placeholder: '<API KEY>',
        captureIndex: 0
      },
      // Sensitive URL patterns - Dell variants
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.dell\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Dell URL',
        severity: 'HIGH',
        placeholder: '<DELL URL>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.internal\.dell\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Dell Internal URL',
        severity: 'CRITICAL',
        placeholder: '<DELL INTERNAL URL>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.delltechnologies\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Dell Technologies URL',
        severity: 'HIGH',
        placeholder: '<DELL URL>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.emc\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'EMC URL',
        severity: 'HIGH',
        placeholder: '<EMC URL>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.vmware\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'VMware URL',
        severity: 'HIGH',
        placeholder: '<VMWARE URL>'
      },
      // Internal URL indicators
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.internal[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Internal Domain',
        severity: 'HIGH',
        placeholder: '<INTERNAL DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.local[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Local Domain',
        severity: 'MEDIUM',
        placeholder: '<LOCAL DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.corp[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Corporate Domain',
        severity: 'HIGH',
        placeholder: '<CORP DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.company[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Company Domain',
        severity: 'HIGH',
        placeholder: '<COMPANY DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.dev[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Development Domain',
        severity: 'MEDIUM',
        placeholder: '<DEV DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.staging[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Staging Domain',
        severity: 'HIGH',
        placeholder: '<STAGING DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.test[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Test Domain',
        severity: 'MEDIUM',
        placeholder: '<TEST DOMAIN>'
      },
      {
        keyword: /https?:\/\/[a-zA-Z0-9.-]*\.private[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Private Domain',
        severity: 'HIGH',
        placeholder: '<PRIVATE DOMAIN>'
      },
      // Internal IP addresses
      {
        keyword: /https?:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        placeholder: '<INTERNAL IP>'
      },
      {
        keyword: /https?:\/\/192\.168\.\d{1,3}\.\d{1,3}(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        placeholder: '<INTERNAL IP>'
      },
      {
        keyword: /https?:\/\/172\.(1[6-9]|2[0-9]|3[01])\.\d{1,3}\.\d{1,3}(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        placeholder: '<INTERNAL IP>'
      },
      {
        keyword: /https?:\/\/127\.0\.0\.1(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Localhost URL',
        severity: 'MEDIUM',
        placeholder: '<LOCALHOST>'
      },
      {
        keyword: /https?:\/\/localhost(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'Localhost URL',
        severity: 'MEDIUM',
        placeholder: '<LOCALHOST>'
      },
      // URLs with credentials
      {
        keyword: /https?:\/\/[a-zA-Z0-9._%+-]+:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi,
        category: 'URL with Credentials',
        severity: 'CRITICAL',
        placeholder: '<URL WITH CREDENTIALS>'
      }
    ];

    for (const pattern of keywordPatterns) {
      const matches = text.matchAll(pattern.keyword);
      for (const match of matches) {
        detections.push({
          category: pattern.category,
          severity: pattern.severity,
          match: match[0], // Full match for display
          capturedValue: match[pattern.captureIndex || 0], // Captured value for replacement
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
        // Generate context-aware placeholder
        const placeholder = this.generateContextAwarePlaceholder(detection, sanitized);
        
        // If we have a captured value, replace only that value
        if (detection.capturedValue) {
          const valueRegex = new RegExp(this.escapeRegex(detection.capturedValue), 'gi');
          sanitized = sanitized.replace(valueRegex, placeholder);
        } else {
          // Otherwise replace the full match (for patterns without capturing groups)
          const regex = new RegExp(this.escapeRegex(detection.match), 'gi');
          sanitized = sanitized.replace(regex, placeholder);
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

    // For URL patterns, use the category
    if (detection.category.includes('URL')) {
      return `<${detection.category.toUpperCase()}>`;
    }

    // Default fallback - use context-aware if possible
    if (detection.category) {
      return `<place your ${detection.category.toLowerCase().replace(/ /g, '_')}>`;
    }

    return '[REDACTED]';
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
  if (request.type === 'SCAN_PROMPT' && detectionEngine) {
    const detections = detectionEngine.detect(request.text);
    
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

      // Send to content script to show popup
      chrome.tabs.sendMessage(sender.tab.id, {
        type: 'SHOW_GOVERNANCE_POPUP',
        data: governanceData
      }).catch(err => console.log('[SecureAI][Error] Tab closed or unavailable:', err));

      // Store for governance decision
      pendingRequest = {
        governanceData: governanceData,
        tabId: sender.tab.id
      };
    }
    sendResponse({ success: true });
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
    const events = result.governanceEvents || [];
    events.push(event);
    chrome.storage.local.set({ governanceEvents: events });
  });
}
