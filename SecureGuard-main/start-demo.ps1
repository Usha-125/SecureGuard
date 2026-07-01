# Dell SecureAI Guard - Demo Setup (PowerShell)
Write-Host "====================================" -ForegroundColor Cyan
Write-Host "Dell SecureAI Guard - Demo Setup" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/3] Starting FastAPI Backend..." -ForegroundColor Yellow
$backendProcess = Start-Process -FilePath "python" -ArgumentList "main.py" -WorkingDirectory "backend" -PassThru -WindowStyle Normal
Start-Sleep -Seconds 3

Write-Host "[2/3] Generating Demo Data..." -ForegroundColor Yellow
python backend/demo_data.py
Start-Sleep -Seconds 2

Write-Host "[3/3] Starting React Dashboard..." -ForegroundColor Yellow
try {
    $dashboardProcess = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -WorkingDirectory "dashboard" -PassThru -WindowStyle Normal
    Start-Sleep -Seconds 3
} catch {
    Write-Host "Error: npm not found. Please install Node.js first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "====================================" -ForegroundColor Green
Write-Host "Demo Setup Complete!" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend API: http://127.0.0.1:8000" -ForegroundColor White
Write-Host "Dashboard:   http://localhost:3000" -ForegroundColor White
Write-Host "API Docs:    http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to open the dashboard..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
Start-Process "http://localhost:3000"
