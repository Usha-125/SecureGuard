# SecureGuard Extension - Quick Start Guide

This workspace contains a standalone Chrome/Edge Manifest V3 browser extension for AI prompt governance. The extension operates entirely locally with no backend or dashboard required.

## Features

- **Real-time detection**: Monitors textareas and contenteditable boxes for sensitive data (passwords, API keys, tokens, SSH keys, emails, SSNs, internal URLs/IPs)
- **Friendly placeholders**: Replaces sensitive data with user-friendly placeholders like `<place your password>`, `<I want your api key>`, etc.
- **Governance popup**: Shows a modal with risk score, detected issues, and action buttons (Modify / Submit Anyway / Cancel)
- **Local storage**: Persists governance decisions in `chrome.storage.local` with sanitized preview only
- **No network calls**: All processing happens locally in the browser

## Installation

### Chrome/Edge

1. Open Chrome or Edge and navigate to `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the extension folder:
   - Select the folder containing `manifest.json`, `background.js`, `content.js`, `regexes.json`
   - This is typically: `SecureGuard-main/SecureGuard-main/`
4. The extension should now appear in your extensions list with the name "Dell SecureAI Guard"

### Viewing Service Worker Logs

1. Go to `chrome://extensions` (or `edge://extensions`).
2. Find "Dell SecureAI Guard" in the list.
3. Click **Inspect views** → **service worker** to open the DevTools console.
4. Logs will appear with the `[SecureAI]` prefix for easy filtering.

## Testing

### Manual Testing with Test Page

1. Open the included `test_page.html` file in your browser:
   - Double-click `test_page.html` or drag it into Chrome/Edge
   - Or serve it via a local HTTP server: `python -m http.server 8000` then navigate to `http://localhost:8000/test_page.html`

2. Click the **"Load Example Sensitive Text"** button to populate the textarea with:
   ```
   Here is my password=admin123 and API key sk-abc123xyz. Also, my email is john.doe@example.com and SSN is 123-45-6789. Internal URL: https://internal.company.com/dashboard
   ```

3. Within ~1 second, the governance popup should appear showing:
   - Risk score (e.g., 45/100)
   - Detected categories (Password, API Key, Email, SSN, Internal URL)
   - Recommendation text
   - Sanitized prompt with friendly placeholders

4. Click **"Modify Prompt"** to replace sensitive data:
   - Textarea should now contain: `Here is my password=<place your password> and API key <I want your api key>. Also, my email is <place your email address> and SSN is <place your ssn>. Internal URL: <place your internal url>`

5. Verify governance event was stored:
   - Open DevTools Console (F12)
   - Run: `chrome.storage.local.get(['governanceEvents'], (result) => console.log(result))`
   - You should see an event with fields: `username`, `timestamp`, `platform`, `risk`, `score`, `categories`, `decision`, `preview`

### Testing on AI Platforms

The extension works on popular AI platforms (ChatGPT, Claude, Copilot, etc.):

1. Navigate to any supported AI platform (e.g., `https://chatgpt.com`).
2. Type or paste sensitive text in the chat input.
3. The governance popup should appear before you can submit.
4. Choose to modify, submit anyway, or cancel.

## Troubleshooting

### Popup doesn't appear

1. Check the service worker console for errors:
   - Look for `[SecureAI][Error]` messages
   - Verify regexes loaded successfully: `[SecureAI][Init] Loaded X detection patterns`

2. Verify the extension has permissions for the current page:
   - Go to `chrome://extensions`
   - Click on "Dell SecureAI Guard"
   - Check "Site access" - it should say "On all sites" or have the current site listed

3. Reload the page after loading the extension:
   - Content scripts only inject on page load/navigation

### Extension not loading

1. Verify you selected the correct folder (the one containing `manifest.json`).
2. Check for manifest syntax errors in the service worker console.
3. Ensure you're using Chrome 88+ or Edge 88+ (Manifest V3 support).

### Changes not taking effect

1. After modifying extension files, click the **reload** button on the extension card at `chrome://extensions`.
2. Or unregister the service worker from DevTools and reload the page.

### Regex patterns not loading

The extension includes fallback patterns if `regexes.json` fails to load. Check the service worker console for:
- `[SecureAI][Init] Loaded X detection patterns` (success)
- `[SecureAI][Warn] Error loading regexes.json, using fallback patterns` (fallback activated)

### Storage errors

If governance events aren't being stored:
- Check the service worker console for storage errors
- Verify the extension has `storage` permission in manifest.json
- Try clearing extension data: `chrome://extensions` → Details → Clear data

## Automated Testing (Optional)

An automated Puppeteer test is available in `tests/pwtest.js` to verify extension behavior programmatically.

### Running the automated test

1. Navigate to the `tests/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the test:
   ```bash
   npm test
   ```
4. The test will:
   - Start a local HTTP server
   - Load the unpacked extension
   - Open `test_page.html`
   - Type the example sensitive string
   - Wait for the governance popup
   - Click Modify and verify the textarea value changed
   - Print PASS/FAIL to stdout

## Security Notes

- **No sensitive data is persisted**: Only sanitized previews (first 200 chars) are stored in `chrome.storage.local`
- **No external network calls**: All detection and processing happens locally
- **No sensitive data in logs**: Console logs never include raw sensitive values
- **Minimal permissions**: Extension only requests `storage` permission and host permissions for specific sites

## File Structure

```
SecureGuard-main/
├── manifest.json           # Extension manifest (Manifest V3)
├── background.js           # Service worker with detection engines
├── content.js              # Content script for DOM monitoring
├── browser_integration.js  # Shared sanitizer logic
├── regexes.json            # Detection pattern definitions
├── test_page.html          # Manual testing page
├── README_EXTENSION.md     # This file
└── tests/                  # Optional automated tests
    ├── pwtest.js          # Puppeteer test script
    └── package.json       # Test dependencies
```

## Placeholder Reference

The extension uses these friendly placeholders:

| Detected Type | Placeholder |
|---------------|-------------|
| Password | `<place your password>` |
| API Key | `<I want your api key>` |
| Token/JWT | `<place your token>` |
| SSH/Private Key | `<place your private key>` |
| Email | `<place your email address>` |
| SSN | `<place your ssn>` |
| Internal IP | `<place your internal ip>` |
| Internal URL | `<place your internal url>` |
| Other | `<place your [category]>` |

## Support

For issues or questions:
1. Check the service worker console for error messages
2. Review this troubleshooting section
3. Verify your browser version supports Manifest V3 (Chrome 88+, Edge 88+)