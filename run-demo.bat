@echo off
echo ============================================
echo Mr.Doc - System Diagnostics Demo
echo ============================================
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

echo [1] Checking environment...
where node >nul 2>&1 || (echo ERROR: Node.js not found! && pause && exit /b 1)
where npm >nul 2>&1 || (echo ERROR: npm not found! && pause && exit /b 1)

echo [2] Setting up port 3001...
set PORT=3001
echo 3001 > .port

echo [3] Building TypeScript...
call npx tsc
if errorlevel 1 (
    echo ERROR: TypeScript compilation failed!
    pause
    exit /b 1
)

echo [4] Starting UI and Electron...
echo.
echo ============================================
echo IMPORTANT: Two windows will open:
echo 1. Command window (React server logs)
echo 2. Electron app window (the actual app)
echo ============================================
echo.

REM Start React in new window
start "Mr.Doc React Server" cmd /k "cd ui && set PORT=3001 && echo Starting React on port 3001... && npm start"

REM Wait for React to start
echo Waiting for React to compile (15 seconds)...
timeout /t 15 /nobreak

REM Start Electron
echo Starting Electron app...
npx electron .

REM When Electron closes, cleanup
del .port 2>nul
echo.
echo Mr.Doc closed.
pause