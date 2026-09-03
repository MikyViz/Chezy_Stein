# WhatsApp Transcription Server + Ngrok Launcher
# Автоматический запуск сервера и ngrok туннеля

# Если ngrok не в PATH, укажите сюда полный путь к ngrok.exe
$NgrokFallbackPath = "C:\ngrok-v3-stable-windows-amd64\ngrok.exe"

# Файлы логов и PID для фонового режима (без окон)
$LogDir = Join-Path $PSScriptRoot "tmp"
if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir | Out-Null
}
$ServerPidFile = Join-Path $LogDir "server.pid"
$NgrokPidFile = Join-Path $LogDir "ngrok.pid"
$ServerLog = Join-Path $LogDir "server.log"
$ServerErrLog = Join-Path $LogDir "server.err.log"
$NgrokLog = Join-Path $LogDir "ngrok.log"
$NgrokErrLog = Join-Path $LogDir "ngrok.err.log"

Write-Host "🚀 Starting WhatsApp Transcription Server..." -ForegroundColor Cyan
Write-Host ""

# Проверка, не запущено ли уже (по PID-файлам от предыдущего запуска)
function Test-RunningFromPidFile {
    param([string]$PidFile)
    if (-not (Test-Path $PidFile)) { return $false }
    $existingPid = Get-Content $PidFile -ErrorAction SilentlyContinue
    if (-not $existingPid) { return $false }
    return $null -ne (Get-Process -Id $existingPid -ErrorAction SilentlyContinue)
}

if (Test-RunningFromPidFile $ServerPidFile) {
    Write-Host "❌ Сервер уже запущен (см. tmp\server.pid)!" -ForegroundColor Red
    Write-Host "   Сначала остановите его через STOP.bat, затем запускайте заново" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

if (Test-NetConnection -ComputerName "localhost" -Port 3000 -InformationLevel Quiet -WarningAction SilentlyContinue) {
    Write-Host "❌ Порт 3000 уже занят другим процессом!" -ForegroundColor Red
    Write-Host "   Освободите порт (например, через STOP.bat) и попробуйте снова" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# Проверка .env файла
if (-not (Test-Path ".env")) {
    Write-Host "❌ Ошибка: .env файл не найден!" -ForegroundColor Red
    Write-Host "   Создайте .env файл с настройками" -ForegroundColor Yellow
    Write-Host "   См. README.md для инструкций" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# Проверка Node.js
try {
    $nodeVersion = node --version 2>$null
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Ошибка: Node.js не установлен!" -ForegroundColor Red
    Write-Host "   Установите Node.js с https://nodejs.org/" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# Проверка ngrok (в PATH либо по фолбэк-пути)
$NgrokExe = "ngrok"
if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
    if (Test-Path $NgrokFallbackPath) {
        $NgrokExe = $NgrokFallbackPath
    } else {
        Write-Host "❌ Ошибка: Ngrok не найден ни в PATH, ни по пути $NgrokFallbackPath!" -ForegroundColor Red
        Write-Host "   Установите: winget install ngrok.ngrok" -ForegroundColor Yellow
        Write-Host "   Либо укажите правильный путь в переменной `$NgrokFallbackPath в начале этого скрипта" -ForegroundColor Yellow
        Write-Host "   Затем настройте: ngrok config add-authtoken YOUR_TOKEN" -ForegroundColor Yellow
        Write-Host ""
        pause
        exit 1
    }
}
$ngrokVersion = & $NgrokExe version 2>$null
Write-Host "✅ Ngrok: $ngrokVersion ($NgrokExe)" -ForegroundColor Green

# Проверка зависимостей
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Устанавливаем зависимости..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Ошибка при установке зависимостей!" -ForegroundColor Red
        pause
        exit 1
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  Запуск сервера и ngrok туннеля в фоне..." -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Запускаем Node.js сервер скрыто, без окна — вывод пишется в лог-файл
Write-Host "🟢 Запускаем Node.js сервер на порту 3000..." -ForegroundColor Green
try {
    $serverProcess = Start-Process -FilePath "node" -ArgumentList "server.js" -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput $ServerLog -RedirectStandardError $ServerErrLog -ErrorAction Stop
} catch {
    Write-Host "❌ Не удалось запустить Node.js сервер: $_" -ForegroundColor Red
    pause
    exit 1
}
if (-not $serverProcess) {
    Write-Host "❌ Не удалось запустить Node.js сервер (процесс не создан)!" -ForegroundColor Red
    pause
    exit 1
}
$serverProcess.Id | Out-File -FilePath $ServerPidFile -Encoding ascii

# Ждем пока сервер запустится
Write-Host "⏳ Ждем запуска сервера (3 секунды)..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

if (-not (Get-Process -Id $serverProcess.Id -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Сервер завершился сразу после запуска, см. tmp\server.err.log" -ForegroundColor Red
    Remove-Item $ServerPidFile -Force -ErrorAction SilentlyContinue
    pause
    exit 1
}

# Запускаем ngrok скрыто, без окна — вывод пишется в лог-файл
Write-Host "🌐 Запускаем ngrok туннель..." -ForegroundColor Green
try {
    $ngrokProcess = Start-Process -FilePath $NgrokExe -ArgumentList "http 3000 --url=https://voicetoprint.ngrok.app" -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput $NgrokLog -RedirectStandardError $NgrokErrLog -ErrorAction Stop
} catch {
    Write-Host "❌ Не удалось запустить ngrok: $_" -ForegroundColor Red
    pause
    exit 1
}
if (-not $ngrokProcess) {
    Write-Host "❌ Не удалось запустить ngrok (процесс не создан)!" -ForegroundColor Red
    pause
    exit 1
}
$ngrokProcess.Id | Out-File -FilePath $NgrokPidFile -Encoding ascii

# Ждем пока ngrok запустится
Write-Host "⏳ Ждем запуска ngrok (5 секунд)..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  ✅ ВСЁ ЗАПУЩЕНО В ФОНОВОМ РЕЖИМЕ (без окон)!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""

Write-Host "📋 Что дальше:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Webhook URL зафиксирован:" -ForegroundColor White
Write-Host "   https://voicetoprint.ngrok.app/webhook" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Он больше не меняется при перезапуске — прописывать" -ForegroundColor White
Write-Host "   заново в 360Dialog нужно только один раз" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Перейдите в 360Dialog Hub:" -ForegroundColor White
Write-Host "   https://hub.360dialog.com/" -ForegroundColor Blue
Write-Host ""
Write-Host "4. Webhooks → Configure → вставьте URL" -ForegroundColor White
Write-Host ""
Write-Host "5. Нажмите 'Verify and Save' и активируйте webhook" -ForegroundColor White
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🔗 Полезные ссылки" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "Ngrok Web Interface:  " -NoNewline -ForegroundColor White
Write-Host "http://localhost:4040" -ForegroundColor Blue
Write-Host "360Dialog Hub:        " -NoNewline -ForegroundColor White
Write-Host "https://hub.360dialog.com/" -ForegroundColor Blue
Write-Host ""

Write-Host "📄 Логи сервера: tmp\server.log (ошибки: tmp\server.err.log)" -ForegroundColor Gray
Write-Host "📄 Логи ngrok:   tmp\ngrok.log (ошибки: tmp\ngrok.err.log)" -ForegroundColor Gray
Write-Host ""
Write-Host "🛑 Чтобы остановить всё, запустите STOP.bat" -ForegroundColor Gray
Write-Host ""