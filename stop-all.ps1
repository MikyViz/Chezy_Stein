# WhatsApp Transcription Server + Ngrok Stopper
# Останавливает фоновые процессы, запущенные start-all.ps1

$LogDir = Join-Path $PSScriptRoot "tmp"
$ServerPidFile = Join-Path $LogDir "server.pid"
$NgrokPidFile = Join-Path $LogDir "ngrok.pid"

function Stop-ProcessFromFile {
    param([string]$PidFile, [string]$Name)

    if (-not (Test-Path $PidFile)) {
        Write-Host "⚠️  $Name уже не запущен (PID файл не найден)" -ForegroundColor Yellow
        return
    }

    $procId = Get-Content $PidFile
    try {
        Stop-Process -Id $procId -Force -ErrorAction Stop
        Write-Host "✅ $Name остановлен (PID $procId)" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  $Name (PID $procId) уже не запущен" -ForegroundColor Yellow
    }
    Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
}

Write-Host "🛑 Останавливаем сервер и ngrok..." -ForegroundColor Cyan
Write-Host ""

Stop-ProcessFromFile -PidFile $ServerPidFile -Name "Сервер"
Stop-ProcessFromFile -PidFile $NgrokPidFile -Name "Ngrok"

Write-Host ""
Write-Host "Готово." -ForegroundColor Cyan
