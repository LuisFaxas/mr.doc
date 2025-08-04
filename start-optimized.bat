@echo off
echo ============================================
echo Starting Mr.Doc - OPTIMIZED VERSION
echo ============================================
echo.
echo CPU optimizations applied:
echo - Update interval: 10s (was 1s)
echo - Dashboard auto-refresh: DISABLED
echo - GPU monitoring: Every 3rd update
echo - Temperature monitoring: Every 2nd update
echo - Smart caching: ENABLED
echo - Performance mode: NORMAL
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

echo Starting React UI...
cd ui
start "React UI" cmd /k "npm start"

echo.
echo Waiting 15 seconds for React...
timeout /t 15

echo.
echo Starting Electron app...
cd ..
npx electron .

pause