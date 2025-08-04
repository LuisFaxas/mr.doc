@echo off
echo ============================================
echo Mr.Doc Debug Mode
echo ============================================
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

echo [1] Current directory:
cd
echo.

echo [2] TypeScript version:
call npx tsc --version
echo.

echo [3] Electron version:
call npx electron --version
echo.

echo [4] Checking for TypeScript errors:
call npx tsc --listFiles > ts-files.txt 2>&1
type ts-files.txt | find "error" | head -5
echo.

echo [5] Building TypeScript (ignoring errors):
call npx tsc || echo TypeScript had errors but continuing...
echo.

echo [6] Checking if main.js exists:
if exist "dist\main.js" (
    echo SUCCESS: dist\main.js found
) else (
    echo ERROR: dist\main.js not found
)
echo.

echo [7] Starting Electron with verbose output:
set ELECTRON_ENABLE_LOGGING=true
npx electron . --verbose

pause