@echo off
echo ============================================
echo Mr.Doc Running Status Check
echo ============================================
echo.

echo [1] Checking Electron processes:
tasklist | findstr "electron.exe" || echo No Electron process found

echo.
echo [2] Checking Node processes:
tasklist | findstr "node.exe" | find /c /v "" >temp.txt
set /p count=<temp.txt
del temp.txt
echo Found %count% Node.js processes

echo.
echo [3] Checking port 3001:
netstat -an | findstr ":3001" | findstr "LISTENING" && echo Port 3001 is active! || echo Port 3001 not active

echo.
echo [4] Checking .port file:
if exist .port (
    echo Port file contents: 
    type .port
    echo.
) else (
    echo No .port file
)

echo.
echo [5] Testing React server:
echo Testing http://localhost:3001...
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:3001 2>nul || echo React server not responding

echo.
echo ============================================
echo If Mr.Doc is running, you should see:
echo - Electron.exe process
echo - Multiple node.exe processes
echo - Port 3001 LISTENING
echo - HTTP Status: 200
echo ============================================
pause