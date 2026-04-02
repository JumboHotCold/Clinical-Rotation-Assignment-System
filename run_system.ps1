# Clinical Rotation Assignment System - Startup Script
# This script starts both the Backend (Port 8001) and the Frontend.

Write-Host "--- Starting Clinical Rotation Assignment System ---" -ForegroundColor Cyan

# 1. Start Backend in a new window
Write-Host "[1/2] Launching Backend Server on Port 8001..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $PSScriptRoot; .\venv\Scripts\python -m uvicorn backend.main:app --reload --port 8001"

# 2. Start Frontend in a new window
Write-Host "[2/2] Launching Frontend Development Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $PSScriptRoot\frontend; npm run dev"

Write-Host ""
Write-Host "SUCCESS: Both services are launching in separate windows." -ForegroundColor Green
Write-Host "- Backend: http://localhost:8001"
Write-Host "- Frontend: Check the new terminal window for the Vite URL."
Write-Host ""
Write-Host "Important: Keep the terminal windows open while using the app." -ForegroundColor White
pause
