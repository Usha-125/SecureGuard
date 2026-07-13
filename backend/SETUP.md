# Backend Setup Instructions

## Prerequisites

The backend requires Python 3.7+ and the following dependencies:

```bash
pip install fastapi uvicorn
```

## Database Initialization

The governance.db database will be automatically initialized when you run the backend server. The backend uses SQLite and will create the database file if it doesn't exist.

## Running the Backend

```bash
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

Once running, the backend will be available at `http://localhost:8000` with the following endpoints:

- `POST /event` - Log a governance event
- `GET /stats` - Get statistics
- `GET /users` - Get user statistics
- `GET /events` - Get governance events
- `GET /docs` - API documentation (Swagger UI)

## Note

The browser extension currently uses `chrome.storage.local` for logging and does not require the backend to function. The backend is optional and provides enterprise-grade centralized logging and analytics.
