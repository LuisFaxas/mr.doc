@echo off
echo Testing Electron startup...
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

REM First ensure TypeScript is compiled
echo Compiling TypeScript...
call npx tsc

echo.
echo Starting Electron directly...
npx electron dist/main.js

pause