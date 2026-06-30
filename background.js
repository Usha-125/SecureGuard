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

    // Entropy-based detection for unknown secrets
    const entropyDetections = this.detectHighEntropy(text);
    detections.push(...entropyDetections);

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
        const regex = new RegExp(this.escapeRegex(detection.match), 'gi');
        sanitized = sanitized.replace(regex, '[REDACTED]');
      }
    }

    return sanitized;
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
