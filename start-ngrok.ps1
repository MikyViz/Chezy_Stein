# Quick Ngrok Launcher
# Быстрый запуск ngrok туннеля на порт 3000

# Если ngrok не в PATH, укажите сюда полный путь к ngrok.exe
$NgrokFallbackPath = "C:\ngrok-v3-stable-windows-amd64\ngrok.exe"

Write-Host "🌐 Запуск Ngrok туннеля на порт 3000..." -ForegroundColor Cyan
Write-Host ""

# Проверка ngrok (в PATH либо по фолбэк-пути)
$NgrokExe = "ngrok"
if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
    if (Test-Path $NgrokFallbackPath) {
        $NgrokExe = $NgrokFallbackPath
    } else {
        Write-Host "❌ Ошибка: Ngrok не найден ни в PATH, ни по пути $NgrokFallbackPath!" -ForegroundColor Red
        Write-Host "   Установите: winget install ngrok.ngrok" -ForegroundColor Yellow
        Write-Host "   Либо укажите правильный путь в переменной `$NgrokFallbackPath в начале этого скрипта" -ForegroundColor Yellow
        Write-Host "   См. NGROK_SETUP.md для инструкций" -ForegroundColor Yellow
        pause
        exit 1
    }
}
$ngrokVersion = & $NgrokExe version 2>$null
Write-Host "✅ Ngrok: $ngrokVersion ($NgrokExe)" -ForegroundColor Green

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  🚀 Запускаем ngrok..." -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""
Write-Host "💡 После запуска найдите HTTPS URL и скопируйте его" -ForegroundColor Yellow
Write-Host "   Пример: https://abc123.ngrok-free.app" -ForegroundColor Gray
Write-Host ""
Write-Host "📋 Добавьте /webhook в конец и используйте в 360Dialog" -ForegroundColor Yellow
Write-Host "   Пример: https://abc123.ngrok-free.app/webhook" -ForegroundColor Gray
Write-Host ""
Write-Host "Для остановки нажмите Ctrl+C" -ForegroundColor Gray
Write-Host ""

# Запускаем ngrok
& $NgrokExe http 3000
