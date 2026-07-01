// Dell SecureAI Guard - Content Script
// Real-time DOM monitoring for AI prompt governance

console.log('[SecureAI][Content] Content script loaded');

// Simple selectors for all text inputs
const inputSelectors = ['textarea', 'div[contenteditable="true"]', 'div[role="textbox"]'];

// Initialize monitoring immediately
setTimeout(() => {
  initializeMonitoring();
}, 500);

function initializeMonitoring() {
  console.log('[SecureAI][Content] Initializing monitoring');
  
  const platform = detectPlatformFallback();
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
          
          // Check if the added node itself is a textarea
          if (node.matches && inputSelectors.some(selector => node.matches(selector))) {
            if (!node.dataset.secureaiMonitored) {
              node.dataset.secureaiMonitored = 'true';
              monitorTextarea(node, platform);
            }
          }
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
    // Skip scanning if we're currently modifying the text (prevents popup after Modify)
    if (isModifying) {
      console.log('[SecureAI][Scan] Skipping scan during modification');
      isModifying = false;
      return;
    }

    const text = textarea.value || textarea.innerText;
    if (text && text.length > 10) {
      console.log('[SecureAI][Scan] Scanning text, length:', text.length);
      chrome.runtime.sendMessage({
        type: 'SCAN_PROMPT',
        text: text,
        platform: platform || detectPlatformFallback()
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.log('[SecureAI][Error] Extension context invalidated:', chrome.runtime.lastError.message);
          // Extension was reloaded - page needs to be refreshed
          if (chrome.runtime.lastError.message.includes('Extension context invalidated')) {
            console.log('[SecureAI][Info] Please refresh the page to reconnect to the extension');
          }
        } else {
          console.log('[SecureAI][Scan] Scan response:', response);
        }
      });
    }
  }, 300);

  textarea.addEventListener('input', inputHandler);
  textarea.addEventListener('paste', () => {
    console.log('[SecureAI][Events] Paste captured');
    inputHandler();
  });

  // Block Enter key when popup is open - default to Submit Anyway
  textarea.addEventListener('keydown', (e) => {
    if (isPopupOpen && e.key === 'Enter' && !e.shiftKey) {
      console.log('[SecureAI][Governance] Enter key pressed - defaulting to Submit Anyway');
      e.preventDefault();
      e.stopPropagation();
      
      // Trigger Submit Anyway button click
      const submitButton = document.getElementById('secureai-submit');
      if (submitButton) {
        submitButton.click();
      }
      return false;
    }
  }, true); // Use capture phase to intercept before the page
}

// Simple platform detection fallback
function detectPlatformFallback() {
  const hostname = window.location.hostname;
  const url = window.location.href;
  
  // ChatGPT / OpenAI
  if (hostname.includes('chatgpt.com') || hostname.includes('openai.com')) return 'ChatGPT';
  
  // Claude / Anthropic
  if (hostname.includes('claude.ai') || hostname.includes('anthropic.com')) return 'Claude';
  
  // Copilot / Microsoft
  if (hostname.includes('copilot.microsoft.com') || hostname.includes('bing.com')) return 'Copilot';
  
  // Gemini / Google
  if (hostname.includes('gemini.google.com') || hostname.includes('bard.google.com')) return 'Gemini';
  
  // Perplexity
  if (hostname.includes('perplexity.ai')) return 'Perplexity';
  
  // HuggingChat
  if (hostname.includes('huggingface.co')) return 'HuggingChat';
  
  // Poe
  if (hostname.includes('poe.com')) return 'Poe';
  
  // Character.AI
  if (hostname.includes('character.ai')) return 'CharacterAI';
  
  // You.com
  if (hostname.includes('you.com')) return 'You';
  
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
let isPopupOpen = false;
let isModifying = false; // Flag to prevent re-scanning after modification

// Show governance popup overlay
function showGovernancePopup(data) {
  console.log('[SecureAI][Governance] Showing popup with risk score:', data.score);
  isPopupOpen = true;
  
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
    isPopupOpen = false;
    isModifying = true; // Set flag to prevent re-scanning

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
    isPopupOpen = false;
    chrome.runtime.sendMessage({
      type: 'GOVERNANCE_DECISION',
      decision: 'SUBMIT_ANYWAY',
      data: data
    });
    popup.remove();
  });

  document.getElementById('secureai-cancel').addEventListener('click', () => {
    console.log('[SecureAI][Governance] User chose Cancel');
    isPopupOpen = false;
    chrome.runtime.sendMessage({
      type: 'GOVERNANCE_DECISION',
      decision: 'CANCEL',
      data: data
    });
    popup.remove();
  });
}
