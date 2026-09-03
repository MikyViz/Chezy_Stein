# WhatsApp Transcription Server + Ngrok Stopper
# Stops background processes started by start-all.ps1

$LogDir = Join-Path $PSScriptRoot "tmp"
$ServerPidFile = Join-Path $LogDir "server.pid"
$NgrokPidFile = Join-Path $LogDir "ngrok.pid"

function Stop-ProcessTreeFromFile {
    param([string]$PidFile, [string]$Name)

    if (-not (Test-Path $PidFile)) {
        Write-Host "[!] $Name is not running (PID file not found)" -ForegroundColor Yellow
        return
    }

    $procId = Get-Content $PidFile

    # Kill the whole process tree (/T), not just the wrapper process --
    # otherwise node.exe / ngrok.exe started as children could stay
    # running in the background and keep the port occupied.
    $result = taskkill /PID $procId /T /F 2>&1

    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] $Name stopped (PID $procId, including child processes)" -ForegroundColor Green
    } else {
        Write-Host "[!] $Name (PID $procId) is already not running" -ForegroundColor Yellow
    }

    Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
}

Write-Host "Stopping server and ngrok..." -ForegroundColor Cyan
Write-Host ""

Stop-ProcessTreeFromFile -PidFile $ServerPidFile -Name "Server"
Stop-ProcessTreeFromFile -PidFile $NgrokPidFile -Name "Ngrok"

Write-Host ""
Write-Host "Done." -ForegroundColor Cyan