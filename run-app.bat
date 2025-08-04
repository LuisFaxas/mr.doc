@echo off
echo ============================================
echo Starting Mr.Doc
echo ============================================

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

REM Kill any existing processes
taskkill /F /IM electron.exe 2>nul
taskkill /F /IM node.exe 2>nul

REM Compile TypeScript
echo Compiling TypeScript...
call npx tsc

REM Start React in a new window
echo Starting React UI...
start "React UI" cmd /c "cd ui && set BROWSER=none && npm start"

REM Wait for React
echo Waiting for React to start (15 seconds)...
timeout /t 15 /nobreak

REM Start Electron
echo Starting Electron...
npx electron .

pause