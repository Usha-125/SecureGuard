<h1 align="center">🛡️ Dell SecureAI Guard</h1>
<p align="center">
<b>Enterprise AI Prompt Governance Platform</b>
</p>
<p align="center">Monitor, detect, and govern AI prompts with real-time risk assessment and governance workflows</p>
<br>

## Overview

Dell SecureAI Guard is an enterprise-style AI prompt governance MVP that transforms how organizations interact with AI platforms. Built as a demonstration of modern AI governance principles, it provides real-time secret detection, risk scoring, and governance decision workflows for AI prompt submissions.

### Key Features

✅ **Real-time Prompt Monitoring** - Monitors text inputs across ChatGPT, Copilot, and Claude using MutationObserver

✅ **Advanced Detection Engine** - Regex-based detection for 40+ secret patterns plus Shannon entropy analysis for unknown tokens

✅ **Risk Scoring** - Weighted risk engine calculating scores (0-100) with LOW/MEDIUM/HIGH/CRITICAL classifications

✅ **Governance Workflow** - Professional popup UI with Modify, Submit Anyway, and Cancel options (not just blocking)

✅ **Safer Prompt Suggestions** - Automatic sanitization recommendations with [REDACTED] placeholders

✅ **Governance Logging** - Sanitized metadata-only logging (no raw secrets stored)

✅ **Analytics Dashboard** - Enterprise React dashboard with real-time analytics and visual charts

✅ **Multi-Platform Support** - Works on ChatGPT, Microsoft Copilot, and Claude AI

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Browser Extension                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ content.js   │  │background.js │  │ regexes.json │        │
│  │ DOM Monitor  │→ │Detection     │→ │40+ Patterns  │        │
│  │ Governance UI│  │Risk Scoring  │  │              │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    FastAPI Backend                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ POST /event  │  │ GET /events  │  │ GET /stats   │        │
│  │ Log Events   │  │ Fetch History│  │ Analytics    │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                       ↓                                          │
│              SQLite Database                                     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  React Dashboard                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ Risk Charts  │  │ User Stats   │  │ Event History│        │
│  │ Recharts     │  │ Tables       │  │ Live Updates │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────────┘
```

## Detection Capabilities

### Regex-Based Detection
- AWS Access Keys
- OpenAI API Keys
- JWT Tokens
- Bearer Tokens
- GitHub Personal Access Tokens
- Slack Tokens
- SSH Private Keys (RSA, DSA, EC)
- PGP Private Keys
- Google API Keys
- Database URLs (MongoDB, PostgreSQL)
- Passwords in URLs
- And 30+ more patterns

### Entropy-Based Detection
- Shannon entropy analysis for unknown high-entropy tokens
- Detects generated secrets and random strings
- Threshold: >4.5 entropy for tokens ≥20 characters

## Risk Scoring Engine

```
Base Score: 100
- CRITICAL detection: -30 points
- HIGH detection: -20 points
- MEDIUM detection: -10 points

Risk Levels:
- 0-40: CRITICAL (auto-block)
- 41-60: HIGH (governance popup)
- 61-80: MEDIUM (governance popup)
- 81-100: LOW (allow)
```

## Installation

### Quick Start (Windows PowerShell)

```powershell
cd leakyGPT
.\start-demo.ps1
```

### Quick Start (Windows CMD)

```cmd
cd leakyGPT
start-demo.bat
```

### Quick Start (Mac/Linux)

```bash
cd leakyGPT
chmod +x start-demo.sh
./start-demo.sh
```

### Manual Setup

**Step 1: Browser Extension**

1. Navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `leakyGPT` directory

**Step 2: Backend**

```bash
cd backend
pip install -r requirements.txt
python demo_data.py  # Generate sample data
python main.py       # Start API server
```

The API will be available at `http://127.0.0.1:8000`

**Step 3: Dashboard**

```bash
cd dashboard
npm install
npm run dev
```

The dashboard will be available at `http://localhost:3000`

## Usage

### Basic Flow

1. User types prompt into ChatGPT/Copilot/Claude
2. Extension monitors input in real-time
3. Detection engine scans for secrets using regex + entropy
4. Risk scoring calculates safety score
5. Governance popup appears if risk detected:
   - Shows risk score and level
   - Lists detected categories
   - Provides recommendations
   - Offers safer prompt suggestions
6. User chooses action:
   - **Modify Prompt** - Edit with suggestions
   - **Submit Anyway** - Proceed with original
   - **Cancel** - Abort submission
7. Governance event logged (sanitized only)
8. Dashboard updates with analytics

### Governance Popup Example

```
┌─────────────────────────────────────────┐
│ 🛡️ Dell SecureAI Guard        CRITICAL  │
├─────────────────────────────────────────┤
│                                         │
│       34/100                            │
│    Safety Score                         │
│                                         │
│ Detected Issues:                        │
│ • AWS API Key (critical)                │
│ • JWT Token (critical)                  │
│                                         │
│ Recommendation:                         │
│ Replace API keys with environment       │
│ variables or secret management.         │
│                                         │
│ Safer Prompt:                           │
│ api_key="[REDACTED]"                    │
│ token="[REDACTED]"                      │
│                                         │
│ [Modify Prompt] [Submit Anyway] [Cancel]│
└─────────────────────────────────────────┘
```

## API Endpoints

### POST /event
Log a governance event (sanitized metadata only)

```json
{
  "username": "john.doe",
  "timestamp": "2024-01-15T10:30:00Z",
  "platform": "ChatGPT",
  "risk_level": "HIGH",
  "score": 45,
  "categories": ["AWS API Key", "JWT Token"],
  "decision": "MODIFY",
  "preview": "api_key=\"[REDACTED]\"..."
}
```

### GET /events
Fetch governance events history

Query params:
- `limit`: Number of events (default: 100)
- `platform`: Filter by platform

### GET /stats
Get analytics statistics

Returns:
- Total events
- Risky prompts count
- Blocked prompts count
- Average risk score
- Risk distribution
- Platform usage
- Governance decisions

### GET /users
Get user analytics

Returns per-user statistics:
- Total actions
- Risky actions count
- Average risk score
- Decision breakdown

## Security Features

✅ **Local-First Scanning** - All detection happens locally in the browser

✅ **No External AI Calls** - No data sent to external AI services

✅ **No Raw Secret Storage** - Only sanitized metadata is logged

✅ **Metadata-Only Telemetry** - Governance events store only:
  - Username
  - Timestamp
  - Platform
  - Risk level
  - Score
  - Categories
  - Decision
  - Sanitized preview (first 200 chars with [REDACTED])

## Dashboard Analytics

The React dashboard provides:

### Key Metrics
- Total governance events
- Risky prompts count
- Blocked prompts count
- Average risk score

### Visual Charts
- Risk distribution (pie chart)
- AI platform usage (bar chart)
- Governance decisions (bar chart)

### Tables
- User governance analytics
- Recent events history

### Live Updates
- Auto-refreshes every 5 seconds
- Real-time event monitoring

## Customization

### Adding Detection Patterns

Edit `regexes.json` to add custom patterns:

```json
{
  "Title": "Custom Secret",
  "Regex": "(?:['\"`])?(your-custom-regex-here)(?:['\"`])?"
}
```

Reload the extension after changes.

### Adjusting Risk Scoring

Modify the `RiskScoringEngine` class in `background.js` to adjust:
- Severity classifications
- Point deductions per detection
- Risk level thresholds

## Tech Stack

- **Extension**: Chrome Extension (Manifest V2)
- **Language**: JavaScript
- **DOM Monitoring**: MutationObserver
- **Detection**: Regex + Shannon Entropy
- **Backend**: FastAPI
- **Database**: SQLite
- **Dashboard**: React + Vite
- **Charts**: Recharts
- **Styling**: TailwindCSS

## Performance

- Lightweight browser extension
- No browser lag
- No polling (uses MutationObserver)
- Debounced scanning (500ms)
- Smooth operation on ChatGPT

## Limitations

This is an MVP/demo prototype:

- Uses Manifest V2 (deprecated but functional)
- Local storage only (no centralized enterprise logging)
- No authentication/authorization
- No RBAC or admin controls
- SQLite backend (not production-grade)
- Basic analytics (not enterprise SIEM integration)

## Future Enhancements

For production deployment:

- Upgrade to Manifest V3
- Add enterprise authentication (SAML/OIDC)
- Implement RBAC and admin controls
- Centralized logging with SIEM integration
- PostgreSQL or enterprise database
- Advanced ML-based detection
- Policy engine with custom rules
- Audit trails and compliance reporting

## License

See LICENSE file for details.

## Acknowledgments

Based on [leakyGPT](https://github.com/umair9747/leakyGPT) - Enhanced and transformed into Dell SecureAI Guard as an enterprise AI governance demonstration.
