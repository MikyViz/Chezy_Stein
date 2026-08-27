# WhatsApp Transcription Server + Ngrok Launcher
# Автоматический запуск сервера и ngrok туннеля

# Если ngrok не в PATH, укажите сюда полный путь к ngrok.exe
$NgrokFallbackPath = "C:\ngrok-v3-stable-windows-amd64\ngrok.exe"

Write-Host "🚀 Starting WhatsApp Transcription Server..." -ForegroundColor Cyan
Write-Host ""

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
Write-Host "  Запуск сервера и ngrok туннеля..." -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Запускаем Node.js сервер в фоне
Write-Host "🟢 Запускаем Node.js сервер на порту 3000..." -ForegroundColor Green
$serverJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start" -PassThru -WindowStyle Normal

# Ждем пока сервер запустится
Write-Host "⏳ Ждем запуска сервера (3 секунды)..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Запускаем ngrok в новом окне
Write-Host "🌐 Запускаем ngrok туннель..." -ForegroundColor Green
$ngrokJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$NgrokExe' http 3000" -PassThru -WindowStyle Normal

# Ждем пока ngrok запустится
Write-Host "⏳ Ждем запуска ngrok (5 секунд)..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  ✅ ВСЁ ЗАПУЩЕНО!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""

Write-Host "📋 Что дальше:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Посмотрите окно NGROK и найдите HTTPS URL" -ForegroundColor White
Write-Host "   Пример: https://abc123def456.ngrok-free.app" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Скопируйте этот URL и добавьте /webhook в конце" -ForegroundColor White
Write-Host "   Пример: https://abc123def456.ngrok-free.app/webhook" -ForegroundColor Gray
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

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "  ⚠️  ВАЖНО" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host ""
Write-Host "При каждом перезапуске ngrok МЕНЯЕТ URL!" -ForegroundColor Red
Write-Host "Не забудьте обновить Webhook URL в 360Dialog Hub" -ForegroundColor Yellow
Write-Host ""

Write-Host "Чтобы остановить всё, закройте оба окна PowerShell" -ForegroundColor Gray
Write-Host ""
Write-Host "Нажмите любую клавишу для выхода из этого окна..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
