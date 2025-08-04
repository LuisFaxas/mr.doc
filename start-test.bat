@echo off
echo Starting Mr.Doc Test Run...
echo.
echo This will run Mr.Doc for 20 seconds to test startup
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

echo Checking ports...
call node scripts\check-ports.js
echo.

echo Starting Mr.Doc (will auto-close after 20 seconds)...
start /B cmd /c "timeout /t 20 >nul & taskkill /IM electron.exe /F >nul 2>&1 & taskkill /IM node.exe /F >nul 2>&1"

npm run dev

echo.
echo Test completed!
pause