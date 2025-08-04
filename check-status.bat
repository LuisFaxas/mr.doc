@echo off
echo ========================================
echo Mr.Doc Status Check
echo ========================================
echo.

echo [1] Checking Node processes:
tasklist | findstr "node.exe electron.exe" | find /c /v ""
echo.

echo [2] Checking port 3000:
netstat -an | findstr ":3000" | find /c /v ""
echo.

echo [3] Checking for .port file:
if exist ".port" (
    echo Port file exists: 
    type .port
) else (
    echo No .port file found
)
echo.

echo [4] Recent log files:
dir logs\*.log 2>nul || echo No log files found
echo.

echo [5] Electron process:
tasklist | findstr "electron.exe" || echo No Electron process found
echo.

pause