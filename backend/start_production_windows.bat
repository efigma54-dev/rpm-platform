@echo off
echo 🚀 Starting RPM Platform Production Server (Windows)
echo 📍 Bind: 0.0.0.0:8000
echo 🪟 Windows Compatible

cd /d "%~dp0"

REM Check if port 8000 is in use
netstat -ano | findstr :8000 >nul
if %errorlevel% equ 0 (
    echo ⚠️ Port 8000 is already in use
    echo 💡 Server is likely already running
    echo 🌐 Health check: curl http://localhost:8000/health
    pause
    exit /b
)

REM Start uvicorn production server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1 --log-level info

pause
