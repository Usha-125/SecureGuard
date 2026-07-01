#!/bin/bash

echo "===================================="
echo "Dell SecureAI Guard - Demo Setup"
echo "===================================="
echo ""

echo "[1/3] Starting FastAPI Backend..."
cd backend
python main.py &
BACKEND_PID=$!
cd ..
sleep 3

echo "[2/3] Generating Demo Data..."
cd backend
python demo_data.py
cd ..
sleep 2

echo "[3/3] Starting React Dashboard..."
cd dashboard
npm run dev &
DASHBOARD_PID=$!
cd ..
sleep 3

echo ""
echo "===================================="
echo "Demo Setup Complete!"
echo "===================================="
echo ""
echo "Backend API: http://127.0.0.1:8000"
echo "Dashboard:   http://localhost:3000"
echo "API Docs:    http://127.0.0.1:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Open dashboard in browser (macOS)
if [[ "$OSTYPE" == "darwin"* ]]; then
    open http://localhost:3000
# Open dashboard in browser (Linux)
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open http://localhost:3000
fi

# Wait for user to stop
wait
