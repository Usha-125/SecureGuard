# Auto-Learning Feature - Custom Dictionary

## Overview
The Dell SecureAI Guard extension now includes an auto-learning feature that automatically builds a custom dictionary of sensitive keywords from detections. This allows the extension to learn and remember sensitive data patterns over time.

## How It Works

### 1. Custom Dictionary Storage
- Stored in `chrome.storage.local` as `customDictionary`
- Each entry contains:
  - `keyword`: The sensitive keyword learned
  - `category`: Detection category (e.g., "Password", "API Key")
  - `severity`: Risk severity (CRITICAL, HIGH, MEDIUM)
  - `addedAt`: Timestamp when keyword was added
  - `usageCount`: Number of times this keyword was detected

### 2. Automatic Learning Process
When the extension detects sensitive data:
1. **Detection**: Standard regex patterns and keyword detection identify sensitive data
2. **Extraction**: The `autoLearnKeywords()` function extracts sensitive values from detections:
   - Extracts from `capturedValue` if available
   - Extracts from `capturedKey` if it's a value (not a key name)
   - Extracts from `match` if it looks like a value
3. **Storage**: New keywords are automatically added to the custom dictionary
4. **Prevention**: Duplicate keywords are not added (case-insensitive check)

### 3. Custom Dictionary Detection
On subsequent scans:
1. The detection engine first checks the custom dictionary
2. Each keyword in the dictionary is searched for in the text (case-insensitive)
3. Matches are detected with appropriate severity and category
4. Usage counts are incremented for tracking

### 4. Sanitization
The existing sanitization process automatically handles custom dictionary matches:
- Custom dictionary detections include placeholder information
- Sensitive keywords are replaced with `<KEYWORD>` placeholders
- Context-aware placeholders are used when available

## Key Functions

### `loadCustomDictionary()`
Loads the custom dictionary from chrome.storage.local on startup.

### `saveCustomDictionary()`
Saves the custom dictionary to chrome.storage.local.

### `addToCustomDictionary(keyword, category, severity)`
Adds a new keyword to the custom dictionary if it doesn't already exist.

### `checkCustomDictionary(text)`
Checks text against all keywords in the custom dictionary and returns detections.

### `autoLearnKeywords(detections)`
Extracts sensitive keywords from detection results and adds them to the custom dictionary.

## Example Flow

### First Detection
```
User pastes: DATABASE_CONFIG = { "password": "mySecretPassword" }

1. Standard detection identifies "mySecretPassword" as a password
2. autoLearnKeywords extracts "mySecretPassword" 
3. Keyword added to custom dictionary:
   {
     keyword: "mySecretPassword",
     category: "Password",
     severity: "HIGH",
     addedAt: "2026-07-07T...",
     usageCount: 0
   }
```

### Subsequent Detection
```
User pastes: echo "mySecretPassword" | command

1. Custom dictionary check finds "mySecretPassword"
2. Detection returned immediately with custom dictionary pattern
3. Placeholder: <MYSECRETPASSWORD>
4. Usage count incremented to 1
```

## Benefits

1. **Adaptive Detection**: Learns organization-specific sensitive terms
2. **Faster Detection**: Custom dictionary checked before regex patterns
3. **Pattern Memory**: Remembers sensitive data across sessions
4. **Usage Tracking**: Tracks how often sensitive keywords appear
5. **Automatic**: No manual configuration required

## Storage Format

```javascript
customDictionary = [
  {
    keyword: "mySecretPassword",
    category: "Password",
    severity: "HIGH",
    addedAt: "2026-07-07T12:00:00.000Z",
    usageCount: 5
  },
  {
    keyword: "AKIAIOSFODNN7EXAMPLE",
    category: "AWS Access Key",
    severity: "CRITICAL",
    addedAt: "2026-07-07T12:05:00.000Z",
    usageCount: 2
  }
]
```

## Console Logging

All auto-learning operations are logged:
- `[SecureAI][Dictionary] Loaded custom dictionary with X entries`
- `[SecureAI][Dictionary] Added new keyword to dictionary: keyword`
- `[SecureAI][Dictionary] Custom dictionary match: keyword`
- `[SecureAI][Detection] Custom dictionary detections found: X`

## Testing

To test the auto-learning feature:

1. Reload the extension
2. Paste sensitive data (e.g., a password)
3. Check console for "Added new keyword to dictionary" message
4. Paste the same sensitive data again
5. Check console for "Custom dictionary match" message
6. Verify the data is replaced with placeholder

## Limitations

- Minimum keyword length: 3 characters
- Maximum keyword length for auto-learning: 100 characters
- Case-insensitive matching
- Keywords with special characters are properly escaped for regex
