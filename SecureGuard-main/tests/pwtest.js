/**
 * SecureGuard Extension - Automated Puppeteer Test
 * 
 * This test verifies that the extension:
 * 1. Loads the test page
 * 2. Types sensitive text into the textarea
 * 3. Detects the governance popup
 * 4. Clicks Modify and verifies the text is replaced with friendly placeholders
 */

const puppeteer = require('puppeteer');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Configuration
const EXTENSION_PATH = path.resolve(__dirname, '..');
const TEST_PAGE_PATH = path.join(__dirname, '..', 'test_page.html');
const PORT = 8080;
const TEST_TEXT = 'Here is my password=admin123 and API key sk-abc123xyz';
const EXPECTED_PLACEHOLDERS = ['<place your password>', '<I want your api key>'];

let server;

// Simple HTTP server to serve the test page
function startServer() {
  return new Promise((resolve) => {
    server = http.createServer((req, res) => {
      if (req.url === '/' || req.url === '/test_page.html') {
        fs.readFile(TEST_PAGE_PATH, (err, data) => {
          if (err) {
            res.writeHead(500);
            res.end('Error loading test page');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(data);
        });
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });

    server.listen(PORT, () => {
      console.log(`[Test] HTTP server started on http://localhost:${PORT}`);
      resolve();
    });
  });
}

function stopServer() {
  if (server) {
    server.close();
    console.log('[Test] HTTP server stopped');
  }
}

async function runTest() {
  let browser;
  let passed = true;
  let errors = [];

  try {
    console.log('[Test] Starting SecureGuard extension test...\n');

    // Start HTTP server
    await startServer();

    // Launch Chrome with the extension
    console.log('[Test] Launching Chrome with extension...');
    browser = await puppeteer.launch({
      headless: false, // Run in visible mode to see the popup
      args: [
        `--load-extension=${EXTENSION_PATH}`,
        `--disable-extensions-except=${EXTENSION_PATH}`,
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });

    // Create a new page
    const page = await browser.newPage();

    // Navigate to test page
    console.log('[Test] Navigating to test page...');
    await page.goto(`http://localhost:${PORT}/test_page.html`, { waitUntil: 'networkidle0' });

    // Wait for the extension to load
    await page.waitForTimeout(2000);

    // Click the button to load example text
    console.log('[Test] Loading example sensitive text...');
    await page.click('button');
    await page.waitForTimeout(500);

    // Get the textarea value
    const textareaValue = await page.$eval('#test-textarea', el => el.value);
    console.log('[Test] Textarea value:', textareaValue);

    // Verify the text was loaded
    if (!textareaValue.includes('password=admin123') || !textareaValue.includes('sk-abc123xyz')) {
      throw new Error('Example text was not loaded correctly');
    }
    console.log('[Test] ✓ Example text loaded successfully');

    // Wait for the governance popup to appear (up to 3 seconds)
    console.log('[Test] Waiting for governance popup...');
    try {
      await page.waitForSelector('#secureai-governance-popup', { timeout: 3000 });
      console.log('[Test] ✓ Governance popup appeared');
    } catch (e) {
      throw new Error('Governance popup did not appear within 3 seconds');
    }

    // Verify popup content
    const popupText = await page.$eval('#secureai-governance-popup', el => el.textContent);
    console.log('[Test] Popup contains:', popupText.substring(0, 200) + '...');

    // Click the Modify button
    console.log('[Test] Clicking Modify button...');
    await page.click('#secureai-modify');
    await page.waitForTimeout(500);

    // Verify the popup is gone
    const popupExists = await page.$('#secureai-governance-popup');
    if (popupExists) {
      throw new Error('Popup should be closed after clicking Modify');
    }
    console.log('[Test] ✓ Popup closed after Modify');

    // Verify the textarea was updated with placeholders
    const updatedValue = await page.$eval('#test-textarea', el => el.value);
    console.log('[Test] Updated textarea value:', updatedValue);

    let allPlaceholdersFound = true;
    for (const placeholder of EXPECTED_PLACEHOLDERS) {
      if (!updatedValue.includes(placeholder)) {
        errors.push(`Expected placeholder "${placeholder}" not found in updated text`);
        allPlaceholdersFound = false;
      }
    }

    if (allPlaceholdersFound) {
      console.log('[Test] ✓ All expected placeholders found in updated text');
    } else {
      throw new Error('Not all expected placeholders were found');
    }

    // Verify no sensitive data remains
    if (updatedValue.includes('admin123') || updatedValue.includes('sk-abc123xyz')) {
      throw new Error('Sensitive data still present in updated text');
    }
    console.log('[Test] ✓ Sensitive data removed from updated text');

    console.log('\n[Test] ✓ ALL TESTS PASSED');
    passed = true;

  } catch (error) {
    console.error('\n[Test] ✗ TEST FAILED:', error.message);
    errors.push(error.message);
    passed = false;
  } finally {
    // Cleanup
    if (browser) {
      await browser.close();
    }
    stopServer();
  }

  // Print summary
  console.log('\n========================================');
  console.log('TEST SUMMARY');
  console.log('========================================');
  console.log(`Status: ${passed ? 'PASS ✓' : 'FAIL ✗'}`);
  if (errors.length > 0) {
    console.log('\nErrors:');
    errors.forEach((err, i) => console.log(`  ${i + 1}. ${err}`));
  }
  console.log('========================================\n');

  process.exit(passed ? 0 : 1);
}

// Run the test
runTest();
