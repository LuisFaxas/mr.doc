@echo off
setlocal enabledelayedexpansion

echo ============================================
echo Starting Mr.Doc - Windows Version
echo ============================================
echo.

REM Set working directory
cd /d "%~dp0"

REM Set environment
set NODE_ENV=development
set PORT=3001

REM Save port for Electron
echo 3001 > .port

REM Build TypeScript first
echo Building TypeScript...
call npx tsc
if errorlevel 1 (
    echo TypeScript build failed!
    pause
    exit /b 1
)

echo.
echo Starting services...
echo.

REM Start React in new window
start "Mr.Doc UI" cmd /c "cd ui && set PORT=3001 && npm start"

REM Wait a bit for React
echo Waiting for React to start (20 seconds)...
timeout /t 20 /nobreak >nul

REM Start Electron directly
echo Starting Electron...
start npx electron .

echo.
echo ============================================
echo Mr.Doc is starting!
echo - UI on http://localhost:3001
echo - Check for Electron window
echo ============================================
echo.
echo Press any key to stop...
pause >nul

REM Cleanup
taskkill /F /IM electron.exe 2>nul
taskkill /F /IM node.exe 2>nul
del .port 2>nul

echo Stopped.