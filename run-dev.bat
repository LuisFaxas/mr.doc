@echo off
echo ============================================
echo   Mr.Doc Development Environment
echo ============================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [!] Dependencies not installed. Installing...
    call npm install
    cd ui
    call npm install
    cd ..
    echo.
)

echo [*] Checking port availability...
node scripts\check-ports.js
echo.

echo [*] Starting Mr.Doc...
echo     - Will automatically find an available port
echo     - Press Ctrl+C to stop
echo.

call npm run dev

pause