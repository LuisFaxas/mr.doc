@echo off
echo ================================================
echo Starting Mr.Doc on port 3001
echo ================================================
echo.

REM Set port
set PORT=3001
echo 3001 > .port

REM Kill any existing processes on port 3001
echo Clearing port 3001...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001') do (
    taskkill /F /PID %%a 2>nul
)

echo.
echo Starting React UI on port 3001...
start /B cmd /c "cd ui && set PORT=3001 && npm start"

echo Waiting for React to start...
timeout /t 10 /nobreak >nul

echo.
echo Starting Electron app...
start /B cmd /c "npx tsc && npx electron ."

echo.
echo ================================================
echo Mr.Doc is starting!
echo - React UI: http://localhost:3001
echo - Electron window should open automatically
echo ================================================
echo.
echo Press Ctrl+C to stop all processes
pause