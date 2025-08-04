@echo off
echo ============================================
echo Starting Mr.Doc Step by Step
echo ============================================
echo.

cd /d "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

REM Step 1: Compile TypeScript
echo [Step 1] Compiling TypeScript...
call npx tsc
if errorlevel 1 (
    echo Warning: TypeScript compilation had errors
)

REM Step 2: Set port
echo.
echo [Step 2] Setting port to 3001...
set PORT=3001
echo 3001 > .port

REM Step 3: Start React UI in new window
echo.
echo [Step 3] Starting React UI...
echo A new window will open for React. Please wait for it to say "Compiled successfully!"
start "Mr.Doc UI" cmd /c "cd ui && set PORT=3001 && npm start"

REM Step 4: Wait for user
echo.
echo ============================================
echo IMPORTANT: Wait for React to compile!
echo Look for "Compiled successfully!" in the React window
echo Then press any key to start Electron...
echo ============================================
pause

REM Step 5: Start Electron
echo.
echo [Step 5] Starting Electron app...
npx electron .

REM Cleanup
echo.
echo Mr.Doc closed. Cleaning up...
del .port 2>nul

echo Done!
pause