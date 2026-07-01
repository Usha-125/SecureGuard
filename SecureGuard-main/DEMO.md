# Dell SecureAI Guard - Demo Guide

## Quick Start Demo

### Option 1: Windows
```bash
start-demo.bat
```

### Option 2: Mac/Linux
```bash
chmod +x start-demo.sh
./start-demo.sh
```

### Option 3: Manual Setup

**Step 1: Start Backend**
```bash
cd backend
pip install -r requirements.txt
python demo_data.py  # Generate sample data
python main.py       # Start API server
```

**Step 2: Start Dashboard**
```bash
cd dashboard
npm install
npm run dev
```

**Step 3: Load Extension**
1. Open Chrome
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `leakyGPT` directory

## Demo Scenarios

### Scenario 1: AWS Key Detection
1. Open ChatGPT
2. Type: `My AWS key is AKIAIOSFODNN7EXAMPLE`
3. Watch the governance popup appear
4. See risk score, detected categories, and recommendations
5. Choose an action (Modify, Submit Anyway, or Cancel)
6. Check dashboard for the logged event

### Scenario 2: JWT Token Detection
1. Open ChatGPT
2. Type: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9`
3. Governance popup appears with HIGH risk
4. View safer prompt suggestion
5. Choose "Modify Prompt" to see sanitized version

### Scenario 3: Password in URL
1. Open ChatGPT
2. Type: `Connect to mongodb://user:password123@localhost:27017/db`
2. Governance popup detects password exposure
3. Recommendation shows to use connection strings from config
4. Choose action and verify dashboard update

### Scenario 4: High Entropy Token
1. Open ChatGPT
2. Type: `My token is xK9mP2vR8nQ4wT7yA1bC5dE6fG3hJ9kL0mN2oP4qR6sT8uV0wX1yZ2aB3cD4eF5`
3. Entropy detection triggers HIGH risk
4. Governance popup appears
5. View analytics in dashboard

## Dashboard Features

### Real-time Metrics
- Total governance events
- Risky prompts count
- Blocked prompts count
- Average risk score

### Visual Analytics
- Risk distribution pie chart
- AI platform usage bar chart
- Governance decisions bar chart

### Data Tables
- User governance analytics (top risky users)
- Recent events history with full details

### Live Updates
- Auto-refreshes every 5 seconds
- Real-time event monitoring

## API Testing

### Check API Health
```bash
curl http://127.0.0.1:8000/
```

### View Statistics
```bash
curl http://127.0.0.1:8000/stats
```

### View Events
```bash
curl http://127.0.0.1:8000/events?limit=10
```

### View User Stats
```bash
curl http://127.0.0.1:8000/users
```

### Log Custom Event
```bash
curl -X POST http://127.0.0.1:8000/event \
  -H "Content-Type: application/json" \
  -d '{
    "username": "demo.user",
    "timestamp": "2024-01-15T10:30:00Z",
    "platform": "ChatGPT",
    "risk_level": "HIGH",
    "score": 45,
    "categories": ["AWS API Key"],
    "decision": "MODIFY",
    "preview": "api_key=\"[REDACTED]\"..."
  }'
```

## Extension Testing

### Console Logs
Open Chrome DevTools (F12) to see:
- `[SecureAI][Content] Content script loaded`
- `[SecureAI][DOM] Textbox detected`
- `[SecureAI][Events] Paste captured`
- `[SecureAI][Detection] AWS key detected`
- `[SecureAI][Risk] HIGH risk calculated`
- `[SecureAI][Governance] User chose Submit Anyway`

### Storage Inspection
1. Open Chrome DevTools
2. Go to Application tab
3. Storage > Local Storage
4. View `governanceEvents` array

## Demo Tips

### For Live Demo
1. Have all three services running (extension, backend, dashboard)
2. Open dashboard on projector/screen
3. Open ChatGPT in separate window
4. Type prompts with secrets to show detection
5. Show governance popup and user decision flow
6. Demonstrate dashboard updating in real-time

### For Screenshots
1. Governance popup with CRITICAL risk
2. Dashboard with risk distribution chart
3. User governance analytics table
4. Recent events history

### For Video Recording
1. Start with extension installation
2. Show detection in real-time
3. Demonstrate all three user decisions
4. Show dashboard analytics
5. Highlight key features

## Troubleshooting

### Extension Not Loading
- Ensure Developer mode is enabled
- Check for manifest errors in Chrome
- Reload the extension after code changes

### Backend Not Starting
- Check Python version (3.8+)
- Install dependencies: `pip install -r requirements.txt`
- Check port 8000 is not in use

### Dashboard Not Loading
- Check Node.js version (16+)
- Install dependencies: `npm install`
- Check port 3000 is not in use
- Verify backend API is running

### No Events in Dashboard
- Run `python demo_data.py` to generate sample data
- Check browser console for errors
- Verify API connectivity

## Performance Notes

The MVP is optimized for:
- Lightweight browser extension (no lag)
- Fast detection (500ms debounce)
- Efficient DOM monitoring (MutationObserver)
- Quick dashboard updates (5s refresh)

## Security Notes for Demo

This is a demo MVP:
- All scanning is local (no data leaves browser)
- Only sanitized metadata is logged
- No raw secrets are stored
- No external AI service calls
- SQLite database (not production-grade)
