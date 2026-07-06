// Dell SecureAI Guard - Background Service Worker
// Enterprise AI Prompt Governance System (Manifest V3)

console.log('[SecureAI][Init] Background script LOADED - TOP LEVEL');

let pendingRequest = null;
let regexes = [];
let detectionEngine = null;

console.log('[SecureAI][Init] Variables initialized');

// Local IP detection
async function getLocalIP() {
  try {
    console.log('[SecureAI][System] Fetching IP from api.ipify.org');
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    console.log('[SecureAI][System] IP fetched:', data.ip);
    return data.ip;
  } catch (error) {
    console.log('[SecureAI][System] Could not detect public IP:', error);
    return 'Unknown';
  }
}

// Load detection patterns
function loadRegexes() {
  console.log('[SecureAI][Init] Loading detection patterns');
  fetch(chrome.runtime.getURL('regexes.json'))
    .then(response => {
      console.log('[SecureAI][Init] regexes.json fetched, status:', response.status);
      return response.json();
    })
    .then(data => {
      console.log('[SecureAI][Init] regexes.json parsed, items:', data.length);
      regexes = data.map(item => ({
        regex: new RegExp(item.Regex, 'i'),
        title: item.Title,
        severity: getSeverity(item.Title)
      }));
      detectionEngine = new DetectionEngine(regexes);
      console.log('[SecureAI][Init] Loaded', regexes.length, 'detection patterns');
    })
    .catch(err => {
      console.error('[SecureAI][Error] Error loading regexes:', err);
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
    console.log('[SecureAI][Detection] detect called, patterns loaded:', this.patterns.length);
    
    // Regex-based detection from regexes.json
    for (const pattern of this.patterns) {
      const matches = text.match(pattern.regex);
      if (matches) {
        console.log('[SecureAI][Detection] Pattern matched from regexes.json:', pattern.title);
        detections.push({
          category: pattern.title,
          severity: pattern.severity,
          match: matches[0],
          pattern: pattern.regex.source
        });
      }
    }

    // Keyword-based detection with key capture for context-aware placeholders
    const keywordDetections = this.detectKeywordValues(text);
    console.log('[SecureAI][Detection] Keyword detections found:', keywordDetections.length);
    detections.push(...keywordDetections);

    // Entropy-based detection for unknown secrets
    const entropyDetections = this.detectHighEntropy(text);
    console.log('[SecureAI][Detection] Entropy detections found:', entropyDetections.length);
    detections.push(...entropyDetections);

    console.log('[SecureAI][Detection] Total detections:', detections.length);
    return detections;
  }

  detectKeywordValues(text) {
    const detections = [];
    console.log('[SecureAI][Detection] detectKeywordValues called, text length:', text.length);
    
    // AWS Access Key ID (specific pattern)
    const awsKeyPattern = /AKIA[0-9A-Z]{16}/gi;
    const awsMatches = text.matchAll(awsKeyPattern);
    for (const match of awsMatches) {
      console.log('[SecureAI][Detection] AWS Key matched:', match[0]);
      detections.push({
        category: 'AWS Access Key',
        severity: 'CRITICAL',
        match: match[0],
        capturedValue: match[0],
        capturedKey: 'AWS_ACCESS_KEY_ID',
        pattern: awsKeyPattern.source,
        placeholder: '<AWS ACCESS KEY>'
      });
    }

    // AWS Secret Access Key (40 chars)
    const awsSecretPattern = /[a-zA-Z0-9/+]{40}/gi;
    const secretMatches = text.matchAll(awsSecretPattern);
    for (const match of secretMatches) {
      detections.push({
        category: 'AWS Secret Key',
        severity: 'CRITICAL',
        match: match[0],
        capturedValue: match[0],
        capturedKey: 'AWS_SECRET_ACCESS_KEY',
        pattern: awsSecretPattern.source,
        placeholder: '<AWS SECRET KEY>'
      });
    }

    // API Key patterns (sk_live_, sk_test_, etc.)
    const apiKeyPattern = /sk_[a-z]+_[a-zA-Z0-9]{16,}/gi;
    const apiMatches = text.matchAll(apiKeyPattern);
    for (const match of apiMatches) {
      console.log('[SecureAI][Detection] API Key matched:', match[0]);
      detections.push({
        category: 'API Key',
        severity: 'CRITICAL',
        match: match[0],
        capturedValue: match[0],
        capturedKey: 'API_KEY',
        pattern: apiKeyPattern.source,
        placeholder: '<API KEY>'
      });
    }

    // Password in key-value format (e.g., "PASSWORD": "value" or PASSWORD=value)
    const keyValuePasswordPattern = /(?:["']?)(PASSWORD|DB_PASSWORD|POSTGRES_PASSWORD|API_SECRET|SECRET_KEY|ROOT_PASSWORD)(?:["']?)\s*[:=]\s*(?:["']?)([^"'\s]+)(?:["']?)/gi;
    const keyValuePasswordMatches = text.matchAll(keyValuePasswordPattern);
    for (const match of keyValuePasswordMatches) {
      console.log('[SecureAI][Detection] Key-value password matched:', match[0]);
      detections.push({
        category: 'Password',
        severity: 'HIGH',
        match: match[0],
        capturedValue: match[2],
        capturedKey: match[1],
        pattern: keyValuePasswordPattern.source,
        placeholder: `<${match[1]}>`
      });
    }

    // URLs with credentials
    const urlCredsPattern = /https?:\/\/([^:]+):([^@]+)@([a-zA-Z0-9.-]+)/gi;
    const urlMatches = text.matchAll(urlCredsPattern);
    for (const match of urlMatches) {
      detections.push({
        category: 'URL with Credentials',
        severity: 'CRITICAL',
        match: match[0],
        capturedValue: match[2],
        capturedKey: 'password',
        pattern: urlCredsPattern.source,
        placeholder: '<URL_WITH_CREDENTIALS>'
      });
    }

    // Dell URLs (expanded to include delltechnologies, emc, vmware)
    const dellUrlPattern = /https?:\/\/[a-zA-Z0-9.-]*\.(dell|delltechnologies|emc|vmware)\.com[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi;
    const dellMatches = text.matchAll(dellUrlPattern);
    for (const match of dellMatches) {
      console.log('[SecureAI][Detection] Dell URL matched:', match[0]);
      detections.push({
        category: 'Dell URL',
        severity: 'HIGH',
        match: match[0],
        pattern: dellUrlPattern.source,
        placeholder: '<DELL URL>'
      });
    }

    // Internal IP addresses (expanded to include localhost)
    const internalIpPattern = /https?:\/\/(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2[0-9]|3[01])\.\d{1,3}\.\d{1,3}|127\.0\.0\.1|localhost)(?::\d+)?[\/\w\-._~:?#[\]@!$&'()*+,;=]*/gi;
    const ipMatches = text.matchAll(internalIpPattern);
    for (const match of ipMatches) {
      console.log('[SecureAI][Detection] Internal IP matched:', match[0]);
      detections.push({
        category: 'Internal IP Address',
        severity: 'CRITICAL',
        match: match[0],
        pattern: internalIpPattern.source,
        placeholder: '<INTERNAL IP>'
      });
    }

    // Programming language password assignments (PowerShell, Python, JavaScript, Java, C#, Go, Rust, C)
    const passwordPattern = /(?:\$|password|pwd|secret|token|api_key|apikey)\s*(?::\s*str\s*)?=\s*(["'])([^"']{3,})\1/gi;
    const passwordMatches = text.matchAll(passwordPattern);
    for (const match of passwordMatches) {
      console.log('[SecureAI][Detection] Password assignment matched:', match[0]);
      detections.push({
        category: 'Password',
        severity: 'HIGH',
        match: match[0],
        capturedValue: match[2],
        capturedKey: 'password',
        pattern: passwordPattern.source,
        placeholder: '<PASSWORD VALUE>'
      });
    }

    // Dictionary key-value pairs (Python/JSON style) - detect ALL keys, preserve key names
    const dictPattern = /:\s*(["']?)([^"'\s,}]{1,})(?:\1)/gi;
    const dictMatches = text.matchAll(dictPattern);
    for (const match of dictMatches) {
      const value = match[2];
      console.log('[SecureAI][Detection] Dictionary value matched:', match[0]);
      detections.push({
        category: 'Dictionary Configuration',
        severity: 'MEDIUM',
        match: match[0],
        capturedValue: value,
        capturedKey: 'value',
        pattern: dictPattern.source,
        placeholder: '<VALUE>'
      });
    }

    // Connection string format (Server=...;Database=...;Password=...)
    const connectionStringPattern = /(?:Server|Database|User Id|Password)\s*=\s*([^;]+)/gi;
    const connStringMatches = text.matchAll(connectionStringPattern);
    for (const match of connStringMatches) {
      if (match[0].toLowerCase().includes('password')) {
        console.log('[SecureAI][Detection] Connection string password matched:', match[0]);
        detections.push({
          category: 'Connection String Secret',
          severity: 'HIGH',
          match: match[0],
          capturedValue: match[1],
          capturedKey: 'password',
          pattern: connectionStringPattern.source,
          placeholder: '<PASSWORD VALUE>'
        });
      }
    }

    // Function parameter assignments (boto3, API clients, etc.)
    const paramPattern = /(?:aws_access_key_id|aws_secret_access_key|api_key|password|secret)\s*=\s*(["'])([^"']{3,})(?:\1)/gi;
    const paramMatches = text.matchAll(paramPattern);
    for (const match of paramMatches) {
      console.log('[SecureAI][Detection] Function parameter matched:', match[0]);
      detections.push({
        category: 'Function Parameter Secret',
        severity: 'HIGH',
        match: match[0],
        capturedValue: match[2],
        capturedKey: match[0].split('=')[0].trim(),
        pattern: paramPattern.source,
        placeholder: '<PASSWORD VALUE>'
      });
    }

    // Environment variable assignments
    const envVarPattern = /(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(["']?)([^"'\s]{3,})(?:\2)/g;
    const envMatches = text.matchAll(envVarPattern);
    for (const match of envMatches) {
      const key = match[1];
      const value = match[3];
      // Only flag sensitive keys
      if (key.includes('PASSWORD') || key.includes('SECRET') || key.includes('KEY') || key.includes('TOKEN') || key.includes('API')) {
        console.log('[SecureAI][Detection] Environment variable matched:', match[0]);
        detections.push({
          category: 'Environment Variable',
          severity: 'HIGH',
          match: match[0],
          capturedValue: value,
          capturedKey: key,
          pattern: envVarPattern.source,
          placeholder: `<${key}>`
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

    for (const detection of detections) {
      categories.add(detection.category);
      
      switch (detection.severity) {
        case 'CRITICAL':
          score -= 30;
          reasons.push(`${detection.category} detected (critical)`);
          break;
        case 'HIGH':
          score -= 20;
          reasons.push(`${detection.category} detected (high)`);
          break;
        case 'MEDIUM':
          score -= 10;
          reasons.push(`${detection.category} detected (medium)`);
          break;
        default:
          score -= 5;
      }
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

    for (const detection of detections) {
      if (detection.match && detection.match !== '...') {
        const placeholder = this.generateContextAwarePlaceholder(detection, sanitized);
        const regex = new RegExp(this.escapeRegex(detection.match), 'gi');
        sanitized = sanitized.replace(regex, placeholder);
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

// Initialize engines AFTER class definitions
console.log('[SecureAI][Init] Initializing engines...');
const riskEngine = new RiskScoringEngine();
const sanitizer = new PromptSanitizer();
console.log('[SecureAI][Init] Engines initialized successfully');

// Service worker event listeners
self.addEventListener('install', (event) => {
  console.log('[SecureAI][Init] Service worker INSTALL event fired');
  loadRegexes();
  self.skipWaiting();
  console.log('[SecureAI][Init] Service worker install complete');
});

self.addEventListener('activate', (event) => {
  console.log('[SecureAI][Init] Service worker ACTIVATE event fired');
  loadRegexes();
  event.waitUntil(self.clients.claim());
  console.log('[SecureAI][Init] Service worker activate complete');
});

// Listen for content script messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[SecureAI][Background] Message received:', request.type);
  
  if (request.type === 'SCAN_PROMPT') {
    console.log('[SecureAI][Background] SCAN_PROMPT received, text length:', request.text.length);
    console.log('[SecureAI][Background] detectionEngine status:', detectionEngine ? 'loaded' : 'not loaded yet');
    
    if (!detectionEngine) {
      console.log('[SecureAI][Background] Detection engine not ready, loading regexes now...');
      loadRegexes();
      // Wait a bit for regexes to load, then process
      setTimeout(() => {
        if (detectionEngine) {
          processScanPrompt(request, sender, sendResponse);
        } else {
          console.log('[SecureAI][Background] Detection engine still not ready, returning error');
          sendResponse({ success: false, error: 'Detection engine not ready' });
        }
      }, 500);
      return true;
    }
    
    processScanPrompt(request, sender, sendResponse);
    return true;

  } else if (request.type === 'GOVERNANCE_DECISION') {
    handleGovernanceDecision(request.decision, request.data);
  } else {
    sendResponse({ success: false, error: 'Unknown request type' });
  }

  return true;
});

// Process SCAN_PROMPT request
function processScanPrompt(request, sender, sendResponse) {
  console.log('[SecureAI][Background] Processing SCAN_PROMPT, detectionEngine:', detectionEngine ? 'ready' : 'null');
  
  const systemInfo = request.systemInfo || {};
  
  // Log system information if available
  if (systemInfo) {
    console.log('[SecureAI][System] System Info:', JSON.stringify(systemInfo, null, 2));
    console.log('[SecureAI][System] OS:', systemInfo.os);
    console.log('[SecureAI][System] Browser:', systemInfo.browser);
    console.log('[SecureAI][System] Screen Resolution:', systemInfo.screenResolution);
    console.log('[SecureAI][System] Timezone:', systemInfo.timezone);
    console.log('[SecureAI][System] Timestamp:', systemInfo.timestamp);
  }
  
  const detections = detectionEngine.detect(request.text);
  console.log('[SecureAI][Background] Detections found:', detections.length);
  
  // Get local IP in background (non-blocking)
  getLocalIP().then(localIP => {
    systemInfo.localIP = localIP;
    console.log('[SecureAI][System] Local IP:', localIP);
    
    // Save log to chrome.storage.local with IP
    const logEntry = {
      id: Date.now(),
      timestamp: systemInfo.timestamp || new Date().toISOString(),
      localIP: localIP,
      os: systemInfo.os,
      browser: systemInfo.browser,
      platform: request.platform,
      screenResolution: systemInfo.screenResolution,
      timezone: systemInfo.timezone,
      detections: detections.map(d => ({
        category: d.category,
        severity: d.severity,
        match: d.match
      }))
    };
    
    console.log('[SecureAI][Storage] Saving log to chrome.storage.local:', logEntry);
    chrome.storage.local.get(['detectionLogs'], (result) => {
      const logs = result.detectionLogs || [];
      logs.unshift(logEntry);
      if (logs.length > 100) logs.pop();
      chrome.storage.local.set({ detectionLogs: logs }, () => {
        console.log('[SecureAI][Storage] Log saved successfully. Total logs:', logs.length);
      });
    });
  }).catch(err => {
    console.log('[SecureAI][Error] Failed to get local IP:', err);
    
    // Save log without IP
    const logEntry = {
      id: Date.now(),
      timestamp: systemInfo.timestamp || new Date().toISOString(),
      localIP: 'Unknown',
      os: systemInfo.os,
      browser: systemInfo.browser,
      platform: request.platform,
      screenResolution: systemInfo.screenResolution,
      timezone: systemInfo.timezone,
      detections: detections.map(d => ({
        category: d.category,
        severity: d.severity,
        match: d.match
      }))
    };
    
    console.log('[SecureAI][Storage] Saving log to chrome.storage.local (without IP):', logEntry);
    chrome.storage.local.get(['detectionLogs'], (result) => {
      const logs = result.detectionLogs || [];
      logs.unshift(logEntry);
      if (logs.length > 100) logs.pop();
      chrome.storage.local.set({ detectionLogs: logs }, () => {
        console.log('[SecureAI][Storage] Log saved successfully. Total logs:', logs.length);
      });
    });
  });
  
  if (detections.length > 0) {
    console.log('[SecureAI][Background] Detections:', detections.map(d => d.category));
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
      systemInfo: systemInfo,
      timestamp: new Date().toISOString()
    };

    console.log('[SecureAI][Background] Sending SHOW_GOVERNANCE_POPUP to tab:', sender.tab.id);
    chrome.tabs.sendMessage(sender.tab.id, {
      type: 'SHOW_GOVERNANCE_POPUP',
      data: governanceData
    }).catch(err => console.log('[SecureAI][Error] Tab closed or unavailable:', err));

    sendResponse({ success: true, data: governanceData });
  } else {
    console.log('[SecureAI][Background] No detections found, popup will not show');
    sendResponse({ success: true, detections: [] });
  }
}

console.log('[SecureAI][Init] Background script SETUP COMPLETE - All event listeners registered');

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
