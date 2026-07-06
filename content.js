// Dell SecureAI Guard - Content Script
// Real-time DOM monitoring for AI prompt governance

console.log('[SecureAI][Content] Content script loaded');

// System Information Detection
function getSystemInfo() {
  const systemInfo = {
    platform: navigator.platform,
    userAgent: navigator.userAgent,
    language: navigator.language,
    browser: getBrowserInfo(),
    os: getOSInfo(),
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timestamp: new Date().toISOString()
  };
  return systemInfo;
}

function getBrowserInfo() {
  const userAgent = navigator.userAgent;
  if (userAgent.includes('Chrome') && !userAgent.includes('Edge')) return 'Chrome';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  return 'Unknown';
}

function getOSInfo() {
  const platform = navigator.platform;
  if (platform.includes('Win')) return 'Windows';
  if (platform.includes('Mac')) return 'macOS';
  if (platform.includes('Linux')) return 'Linux';
  if (platform.includes('iPhone') || platform.includes('iPad')) return 'iOS';
  if (platform.includes('Android')) return 'Android';
  return 'Unknown';
}

// Initialize monitoring without platform detection
setTimeout(() => {
  initializeMonitoring();
}, 500);

function initializeMonitoring() {
  const systemInfo = getSystemInfo();
  console.log('[SecureAI][Content] Initializing monitoring');
  console.log('[SecureAI][System] System Info:', JSON.stringify(systemInfo, null, 2));
  
  // Generic input selectors
  const inputSelectors = ['textarea', 'div[contenteditable="true"]', 'div[role="textbox"]'];
  let platform = 'Unknown';
  
  // Detect platform from URL
  if (window.location.hostname.includes('chatgpt.com')) {
    platform = 'ChatGPT';
  } else if (window.location.hostname.includes('copilot.microsoft.com')) {
    platform = 'Copilot';
  } else if (window.location.hostname.includes('claude.ai')) {
    platform = 'Claude';
  } else if (window.location.hostname.includes('gemini.google.com')) {
    platform = 'Gemini';
  } else if (window.location.hostname.includes('perplexity.ai')) {
    platform = 'Perplexity';
  }
  
  console.log('[SecureAI][Content] Platform:', platform);
  
  // MutationObserver for real-time textbox monitoring
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          inputSelectors.forEach(selector => {
            const elements = node.querySelectorAll ? node.querySelectorAll(selector) : [];
            elements.forEach(element => {
              if (!element.dataset.secureaiMonitored) {
                element.dataset.secureaiMonitored = 'true';
                monitorTextarea(element, platform);
              }
            });
          });
        }
      });
    });
  });

  // Start observing the document
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // Also monitor existing elements
  inputSelectors.forEach(selector => {
    const existingElements = document.querySelectorAll(selector);
    existingElements.forEach(element => {
      if (!element.dataset.secureaiMonitored) {
        element.dataset.secureaiMonitored = 'true';
        monitorTextarea(element, platform);
      }
    });
  });
}

// Monitor textarea for input changes
function monitorTextarea(textarea, platform) {
  console.log('[SecureAI][DOM] Textbox detected on platform:', platform);
  
  const inputHandler = debounce(() => {
    const text = textarea.value || textarea.innerText;
    console.log('[SecureAI][Events] Input handler triggered, text length:', text.length);
    if (text && text.length > 10) {
      const systemInfo = getSystemInfo();
      console.log('[SecureAI][Events] Sending SCAN_PROMPT message to background');
      chrome.runtime.sendMessage({
        type: 'SCAN_PROMPT',
        text: text,
        platform: platform || detectPlatformFallback(),
        systemInfo: systemInfo
      }, (response) => {
        console.log('[SecureAI][Events] Background response:', response);
        if (chrome.runtime.lastError) {
          console.log('[SecureAI][Error] Background error:', chrome.runtime.lastError);
        }
      });
    }
  }, 500);

  textarea.addEventListener('input', inputHandler);
  textarea.addEventListener('paste', () => {
    console.log('[SecureAI][Events] Paste captured');
    // Small delay to allow DOM to update with pasted content
    setTimeout(() => {
      const text = textarea.value || textarea.innerText;
      console.log('[SecureAI][Events] Text after paste, length:', text.length);
      if (text && text.length > 10) {
        const systemInfo = getSystemInfo();
        console.log('[SecureAI][Events] Sending SCAN_PROMPT immediately on paste');
        chrome.runtime.sendMessage({
          type: 'SCAN_PROMPT',
          text: text,
          platform: platform || detectPlatformFallback(),
          systemInfo: systemInfo
        }, (response) => {
          console.log('[SecureAI][Events] Background response:', response);
          if (chrome.runtime.lastError) {
            console.log('[SecureAI][Error] Background error:', chrome.runtime.lastError);
          }
        });
      }
    }, 100);
  });
}

// Fallback platform detection
function detectPlatformFallback() {
  const hostname = window.location.hostname;
  if (hostname.includes('chatgpt.com')) return 'ChatGPT';
  if (hostname.includes('copilot.microsoft.com')) return 'Copilot';
  if (hostname.includes('claude.ai')) return 'Claude';
  if (hostname.includes('gemini.google.com')) return 'Gemini';
  if (hostname.includes('perplexity.ai')) return 'Perplexity';
  return 'Unknown';
}

// Debounce utility
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Listen for governance popup requests
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'SHOW_GOVERNANCE_POPUP') {
    showGovernancePopup(request.data);
  }
  return true;
});

// Store current textarea reference for modification
let currentTextarea = null;

// Show governance popup overlay
function showGovernancePopup(data) {
  console.log('[SecureAI][Governance] Showing popup with risk score:', data.score);
  
  // Find the currently active textarea
  const textareas = document.querySelectorAll('textarea, div[contenteditable="true"]');
  textareas.forEach(textarea => {
    if (document.activeElement === textarea || textarea.contains(document.activeElement)) {
      currentTextarea = textarea;
    }
  });
  
  // Remove existing popup if any
  const existingPopup = document.getElementById('secureai-governance-popup');
  if (existingPopup) existingPopup.remove();

  // Create popup
  const popup = document.createElement('div');
  popup.id = 'secureai-governance-popup';
  popup.innerHTML = `
    <div class="secureai-overlay">
      <div class="secureai-popup">
        <div class="secureai-header">
          <div class="secureai-logo">🛡️ Dell SecureAI Guard</div>
          <div class="secureai-risk-badge risk-${data.risk.toLowerCase()}">${data.risk}</div>
        </div>
        <div class="secureai-body">
          <div class="secureai-score">
            <div class="secureai-score-value">${data.score}/100</div>
            <div class="secureai-score-label">Safety Score</div>
          </div>
          <div class="secureai-detections">
            <h3>Detected Issues:</h3>
            <ul>
              ${data.detections.map(d => `<li>${d.category}</li>`).join('')}
            </ul>
          </div>
          <div class="secureai-recommendation">
            <h3>Recommendation:</h3>
            <p>${data.recommendation}</p>
          </div>
          <div class="secureai-suggestions">
            <h3>Safer Prompt:</h3>
            <pre>${data.sanitizedPrompt}</pre>
          </div>
        </div>
        <div class="secureai-actions">
          <button class="secureai-btn secureai-btn-modify" id="secureai-modify">Modify Prompt</button>
          <button class="secureai-btn secureai-btn-submit" id="secureai-submit">Submit Anyway</button>
          <button class="secureai-btn secureai-btn-cancel" id="secureai-cancel">Cancel</button>
        </div>
      </div>
    </div>
  `;

  // Inject styles
  const style = document.createElement('style');
  style.textContent = `
    .secureai-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .secureai-popup {
      background: white;
      border-radius: 12px;
      width: 500px;
      max-width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    .secureai-header {
      background: linear-gradient(135deg, #0076ce 0%, #004c8c 100%);
      color: white;
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 12px 12px 0 0;
    }
    .secureai-logo {
      font-size: 18px;
      font-weight: 600;
    }
    .secureai-risk-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .risk-critical { background: #dc2626; }
    .risk-high { background: #ea580c; }
    .risk-medium { background: #ca8a04; }
    .risk-low { background: #16a34a; }
    .secureai-body {
      padding: 24px;
    }
    .secureai-score {
      text-align: center;
      margin-bottom: 24px;
    }
    .secureai-score-value {
      font-size: 48px;
      font-weight: 700;
      color: #0076ce;
    }
    .secureai-score-label {
      font-size: 14px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .secureai-detections, .secureai-recommendation, .secureai-suggestions {
      margin-bottom: 20px;
    }
    .secureai-detections h3, .secureai-recommendation h3, .secureai-suggestions h3 {
      font-size: 14px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }
    .secureai-detections ul {
      list-style: none;
      padding: 0;
    }
    .secureai-detections li {
      padding: 8px 12px;
      background: #fee2e2;
      color: #991b1b;
      border-radius: 6px;
      margin-bottom: 6px;
      font-size: 14px;
    }
    .secureai-recommendation p {
      color: #666;
      font-size: 14px;
      line-height: 1.5;
    }
    .secureai-suggestions pre {
      background: #f3f4f6;
      padding: 12px;
      border-radius: 6px;
      font-size: 13px;
      overflow-x: auto;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
    .secureai-actions {
      padding: 20px;
      background: #f9fafb;
      display: flex;
      gap: 12px;
      border-radius: 0 0 12px 12px;
    }
    .secureai-btn {
      flex: 1;
      padding: 12px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .secureai-btn-modify {
      background: #0076ce;
      color: white;
    }
    .secureai-btn-modify:hover { background: #005a9e; }
    .secureai-btn-submit {
      background: white;
      color: #666;
      border: 1px solid #d1d5db;
    }
    .secureai-btn-submit:hover { background: #f3f4f6; }
    .secureai-btn-cancel {
      background: #dc2626;
      color: white;
    }
    .secureai-btn-cancel:hover { background: #b91c1c; }
  `;

  document.head.appendChild(style);
  document.body.appendChild(popup);

  // Button handlers
  document.getElementById('secureai-modify').addEventListener('click', () => {
    console.log('[SecureAI][Governance] User chose Modify Prompt');
    
    // Replace text in textarea with sanitized prompt
    if (currentTextarea) {
      if (currentTextarea.tagName === 'TEXTAREA' || currentTextarea.tagName === 'INPUT') {
        currentTextarea.value = data.sanitizedPrompt;
        // Trigger input event to notify the application
        currentTextarea.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (currentTextarea.contentEditable === 'true') {
        currentTextarea.innerText = data.sanitizedPrompt;
        // Trigger input event
        currentTextarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
      console.log('[SecureAI][Governance] Text replaced with sanitized prompt');
    }
    
    chrome.runtime.sendMessage({
      type: 'GOVERNANCE_DECISION',
      decision: 'MODIFY',
      data: data
    });
    popup.remove();
  });

  document.getElementById('secureai-submit').addEventListener('click', () => {
    console.log('[SecureAI][Governance] User chose Submit Anyway');
    chrome.runtime.sendMessage({
      type: 'GOVERNANCE_DECISION',
      decision: 'SUBMIT_ANYWAY',
      data: data
    });
    popup.remove();
  });

  document.getElementById('secureai-cancel').addEventListener('click', () => {
    console.log('[SecureAI][Governance] User chose Cancel');
    chrome.runtime.sendMessage({
      type: 'GOVERNANCE_DECISION',
      decision: 'CANCEL',
      data: data
    });
    popup.remove();
  });
}
