# Dashboard

This directory contains two dashboard implementations:

## 1. Simple HTML/JS Dashboard (logs.html, logs.js)

This is the **active dashboard** used by the browser extension. It:
- Uses vanilla JavaScript and HTML
- Works directly in the browser without a build process
- Connects to chrome.storage.local for extension data
- Displays detection logs, statistics, and provides CSV export
- Is set as the extension's options_page in manifest.json

**Status**: ✅ Active and functional

## 2. React Dashboard (src/, index.html, package.json, vite.config.js)

This is a **legacy/optional dashboard** that requires:
- Node.js and npm/yarn
- Build process with Vite
- Backend API server (FastAPI) running
- Dependencies: React, Recharts, Axios

**Status**: ⚠️ Not integrated with the extension

### To use the React dashboard (optional):

1. Install dependencies:
```bash
cd dashboard
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Start the backend API:
```bash
cd backend
python main.py
```

4. Access at: http://localhost:5173

### To build for production:
```bash
npm run build
```

The built files will be in the `dist/` directory.

## Note

The browser extension currently uses the simple HTML/JS dashboard (logs.html). The React dashboard is provided as an optional alternative for users who want a more feature-rich analytics dashboard with backend integration.
