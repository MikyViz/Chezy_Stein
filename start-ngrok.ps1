# Quick Ngrok Launcher
# Быстрый запуск ngrok туннеля на порт 3000

Write-Host "🌐 Запуск Ngrok туннеля на порт 3000..." -ForegroundColor Cyan
Write-Host ""

# Проверка ngrok
try {
    $ngrokVersion = ngrok version 2>$null
    Write-Host "✅ Ngrok: $ngrokVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Ошибка: Ngrok не установлен!" -ForegroundColor Red
    Write-Host "   Установите: winget install ngrok.ngrok" -ForegroundColor Yellow
    Write-Host "   См. NGROK_SETUP.md для инструкций" -ForegroundColor Yellow
    pause
    exit 1
}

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
ngrok http 3000
