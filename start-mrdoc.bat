@echo off
echo ============================================
echo Starting Mr.Doc Diagnostic Software
echo ============================================
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

REM Kill any existing processes on port 3000
echo Checking port 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do (
    echo Killing process on port 3000...
    taskkill /F /PID %%a >nul 2>&1
)

REM Compile TypeScript
echo Compiling TypeScript...
call npx tsc
if errorlevel 1 (
    echo Warning: TypeScript compilation had errors
)

REM Start React in background
echo Starting React UI server...
start /B cmd /c "cd ui && set BROWSER=none && npm start"

REM Wait for React to be ready
echo Waiting for React to start (this takes about 10-15 seconds)...
:wait_react
timeout /t 2 /nobreak >nul
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo Still waiting for React...
    goto wait_react
)

echo React is ready!

REM Start Electron
echo Starting Electron app...
set NODE_ENV=development
npx electron .

echo.
echo Mr.Doc closed.
pause