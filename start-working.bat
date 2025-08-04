@echo off
echo ============================================
echo Starting Mr.Doc - WORKING VERSION
echo ============================================
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

echo Step 1: Starting React UI on port 3000...
cd ui
start "React UI" cmd /k "npm start"

echo.
echo Step 2: Waiting 15 seconds for React to fully start...
timeout /t 15

echo.
echo Step 3: Starting Electron app...
cd ..
npx electron .

pause