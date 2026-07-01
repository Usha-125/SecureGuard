@echo off
echo ====================================
echo Dell SecureAI Guard - Demo Setup
echo ====================================
echo.

echo [1/3] Starting FastAPI Backend...
cd backend
start cmd /k "python main.py"
cd ..
timeout /t 3 /nobreak

echo [2/3] Generating Demo Data...
cd backend
python demo_data.py
cd ..
timeout /t 2 /nobreak

echo [3/3] Starting React Dashboard...
cd dashboard
start cmd /k "npm run dev"
cd ..
timeout /t 3 /nobreak

echo.
echo ====================================
echo Demo Setup Complete!
echo ====================================
echo.
echo Backend API: http://127.0.0.1:8000
echo Dashboard:   http://localhost:3000
echo API Docs:    http://127.0.0.1:8000/docs
echo.
echo Press any key to open the dashboard...
pause >nul
start http://localhost:3000
