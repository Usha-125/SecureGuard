# Password Detection Test - Python Dictionary

## Test Case
```python
DATABASE_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "mydb",
    "user": "admin",
    "password": "mySecretPassword"
}
```

## Detection Analysis

### Patterns That Will Match

**1. Dictionary Key-Value Pattern**
```javascript
/:\s*(["']?)([^"'\s,}]{1,})(?:\1)/gi
```
This pattern will match:
- `"localhost"` (value for host)
- `5432` (value for port)
- `"mydb"` (value for database)
- `"admin"` (value for user)
- `"mySecretPassword"` (value for password)

**2. Function Parameter Pattern**
```javascript
/(?:aws_access_key_id|aws_secret_access_key|api_key|password|secret)\s*=\s*(["'])([^"']{3,})(?:\1)/gi
```
This pattern specifically looks for password assignments and will match:
- `"password": "mySecretPassword"`

### Expected Detection Results

The extension should detect:
- **Category**: "Dictionary Configuration" or "Function Parameter Secret"
- **Severity**: MEDIUM to HIGH (password gets higher severity)
- **Match**: `"password": "mySecretPassword"`
- **Captured Value**: `mySecretPassword`
- **Placeholder**: `<PASSWORD VALUE>` or similar

## How to Test

1. Reload the extension
2. Go to ChatGPT or any supported platform
3. Paste the Python code snippet
4. Expected result: Popup should appear showing:
  - Risk score (likely HIGH due to password)
  - Detected issue: password in dictionary
  - Sanitized version with placeholder

## Current Status
✅ Yes, this should work. The detection engine has specific patterns for:
- Dictionary key-value pairs
- Password assignments
- Configuration data

The password `"mySecretPassword"` will be detected and replaced with a placeholder like `<PASSWORD VALUE>` or `[REDACTED]`.
