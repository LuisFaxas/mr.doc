@echo off
echo ============================================
echo Starting Mr.Doc (Safe Mode - No Process Killing)
echo ============================================
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

REM Set environment
set NODE_ENV=development
set PORT=3001
echo 3001 > .port

echo [1] Building TypeScript...
call npx tsc
if errorlevel 1 (
    echo ERROR: TypeScript compilation failed
    echo Check for syntax errors in the src folder
    pause
    exit /b
)

echo.
echo [2] Starting React UI on port 3001...
start "Mr.Doc React" cmd /k "cd ui && set PORT=3001 && npm start"

echo.
echo [3] Waiting 15 seconds for React to compile...
timeout /t 15

echo.
echo [4] Starting Electron app...
npx electron .

echo.
echo ============================================
echo Mr.Doc has been closed.
echo React server may still be running in the other window.
echo Close it manually when done.
echo ============================================
pause