// Dell SecureAI Guard Popup Script

document.addEventListener('DOMContentLoaded', () => {
  loadStats();
  
  document.getElementById('openDashboard').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/logs.html') });
  });
  
  document.getElementById('clearDictionary').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all learned sensitive keywords?')) {
      chrome.storage.local.set({ customDictionary: [] }, () => {
        alert('Custom dictionary cleared successfully');
        loadStats();
      });
    }
  });
});

function loadStats() {
  // Load detection logs
  chrome.storage.local.get(['detectionLogs', 'customDictionary'], (result) => {
    const logs = result.detectionLogs || [];
    const customDict = result.customDictionary || [];
    
    document.getElementById('totalDetections').textContent = logs.length;
    document.getElementById('dictionarySize').textContent = customDict.length;
  });
}
