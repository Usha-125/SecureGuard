// Check if running in extension context
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
  loadLogs();
  
  // Attach event listeners
  document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refreshBtn');
    const clearBtn = document.getElementById('clearBtn');
    const exportBtn = document.getElementById('exportBtn');
    
    if (refreshBtn) {
      refreshBtn.addEventListener('click', loadLogs);
    }
    
    if (clearBtn) {
      clearBtn.addEventListener('click', clearLogs);
    }
    
    if (exportBtn) {
      exportBtn.addEventListener('click', exportToCSV);
    }
  });
} else {
  document.getElementById('logsBody').innerHTML = `
    <tr>
      <td colspan="6" class="no-logs">
        This dashboard must be opened from the extension context.<br>
        Please open it as an extension page or use the extension popup.
      </td>
    </tr>
  `;
}

function loadLogs() {
  if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
    return;
  }

  chrome.storage.local.get(['detectionLogs'], (result) => {
    const logs = result.detectionLogs || [];
    displayLogs(logs);
    updateStats(logs);
  });
}

function displayLogs(logs) {
  const tbody = document.getElementById('logsBody');
  
  if (logs.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="no-logs">No detection logs found. Start using the extension to see logs here.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = logs.map(log => `
    <tr>
      <td>
        <div>${new Date(log.timestamp).toLocaleString()}</div>
        <div class="system-info-item"><span>Screen:</span> ${log.screenResolution || 'N/A'}</div>
        <div class="system-info-item"><span>Timezone:</span> ${log.timezone || 'N/A'}</div>
      </td>
      <td><span style="font-weight: 600; color: #667eea;">${log.localIP || 'Unknown'}</span></td>
      <td>${log.platform || 'Unknown'}</td>
      <td>
        <div class="system-info-item"><span>OS:</span> ${log.os || 'Unknown'}</div>
        <div class="system-info-item"><span>Browser:</span> ${log.browser || 'Unknown'}</div>
      </td>
      <td>
        ${log.detections.map(d => `
          <span class="detection-tag">${d.category}</span>
        `).join('')}
        ${log.detections.length === 0 ? '<span style="color: #9ca3af;">None</span>' : ''}
      </td>
      <td>
        ${getHighestSeverity(log.detections)}
      </td>
    </tr>
  `).join('');
}

function getHighestSeverity(detections) {
  if (!detections || detections.length === 0) {
    return '<span style="color: #9ca3af;">N/A</span>';
  }

  const severityOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  const highest = detections.reduce((max, d) => {
    const maxIndex = severityOrder.indexOf(max.severity);
    const dIndex = severityOrder.indexOf(d.severity);
    return dIndex > maxIndex ? d : max;
  }, detections[0]);

  return `<span class="severity-${highest.severity.toLowerCase()}">${highest.severity}</span>`;
}

function updateStats(logs) {
  document.getElementById('logCount').textContent = logs.length;

  const totalDetections = logs.reduce((sum, log) => sum + (log.detections?.length || 0), 0);
  document.getElementById('totalDetections').textContent = totalDetections;

  const uniqueIPs = new Set(logs.map(log => log.localIP).filter(ip => ip && ip !== 'Unknown'));
  document.getElementById('uniqueIPs').textContent = uniqueIPs.size;

  const platforms = new Set(logs.map(log => log.platform).filter(p => p && p !== 'Unknown'));
  document.getElementById('platformCount').textContent = platforms.size;
}

function clearLogs() {
  if (confirm('Are you sure you want to clear all detection logs?')) {
    chrome.storage.local.set({ detectionLogs: [] }, () => {
      loadLogs();
    });
  }
}

function exportToCSV() {
  chrome.storage.local.get(['detectionLogs'], (result) => {
    const logs = result.detectionLogs || [];
    
    if (logs.length === 0) {
      alert('No logs to export');
      return;
    }
    
    // CSV Headers
    const headers = [
      'Timestamp',
      'Local IP',
      'Platform',
      'OS',
      'Browser',
      'Screen Resolution',
      'Timezone',
      'Detection Categories',
      'Highest Severity',
      'Detection Count'
    ];
    
    // Convert logs to CSV rows
    const csvRows = [headers.join(',')];
    
    logs.forEach(log => {
      const detections = log.detections || [];
      const detectionCategories = detections.map(d => d.category).join('; ');
      const severities = detections.map(d => d.severity);
      const highestSeverity = getHighestSeverityFromList(severities);
      
      const row = [
        `"${log.timestamp || ''}"`,
        `"${log.localIP || 'Unknown'}"`,
        `"${log.platform || 'Unknown'}"`,
        `"${log.os || 'Unknown'}"`,
        `"${log.browser || 'Unknown'}"`,
        `"${log.screenResolution || 'N/A'}"`,
        `"${log.timezone || 'N/A'}"`,
        `"${detectionCategories}"`,
        `"${highestSeverity}"`,
        detections.length
      ];
      
      csvRows.push(row.join(','));
    });
    
    // Create CSV content
    const csvContent = csvRows.join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `detection_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
}

function getHighestSeverityFromList(severities) {
  if (!severities || severities.length === 0) {
    return 'N/A';
  }
  
  const severityOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  const highest = severities.reduce((max, s) => {
    const maxIndex = severityOrder.indexOf(max);
    const sIndex = severityOrder.indexOf(s);
    return sIndex > maxIndex ? s : max;
  }, severities[0]);
  
  return highest;
}

// Auto-refresh every 5 seconds
setInterval(loadLogs, 5000);
