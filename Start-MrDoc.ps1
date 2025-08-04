# Mr.Doc PowerShell Startup Script

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Starting Mr.Doc Development Environment" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Set working directory
$projectPath = "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"
Set-Location $projectPath

# Find available port
$port = 3001
$portInUse = $true
while ($portInUse -and $port -le 3010) {
    $connection = Test-NetConnection -ComputerName localhost -Port $port -WarningAction SilentlyContinue
    if ($connection.TcpTestSucceeded) {
        Write-Host "Port $port is in use, trying next..." -ForegroundColor Yellow
        $port++
    } else {
        $portInUse = $false
        Write-Host "Using port: $port" -ForegroundColor Green
    }
}

# Save port to file
$port | Out-File -FilePath ".port" -NoNewline

# Set environment variable
$env:PORT = $port

Write-Host ""
Write-Host "Building TypeScript..." -ForegroundColor Cyan
& npx tsc

Write-Host ""
Write-Host "Starting React on port $port..." -ForegroundColor Cyan
$reactJob = Start-Job -ScriptBlock {
    param($path, $port)
    Set-Location "$path\ui"
    $env:PORT = $port
    $env:BROWSER = "none"
    & npm start
} -ArgumentList $projectPath, $port

Write-Host "Waiting for React to compile..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "Starting Electron..." -ForegroundColor Cyan
$electronJob = Start-Job -ScriptBlock {
    param($path)
    Set-Location $path
    & npx electron .
} -ArgumentList $projectPath

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Mr.Doc is running!" -ForegroundColor Green
Write-Host "- Port: $port" -ForegroundColor White
Write-Host "- React UI: http://localhost:$port" -ForegroundColor White
Write-Host "- Electron window should open automatically" -ForegroundColor White
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow

# Wait for jobs
while ($reactJob.State -eq 'Running' -or $electronJob.State -eq 'Running') {
    Start-Sleep -Seconds 1
}

# Cleanup
Remove-Item ".port" -ErrorAction SilentlyContinue
Write-Host "Mr.Doc stopped." -ForegroundColor Red