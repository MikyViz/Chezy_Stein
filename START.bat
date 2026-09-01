@echo off
chcp 65001 >nul
title WhatsApp Transcription Server Launcher

echo.
echo ═══════════════════════════════════════════════════
echo   🚀 WhatsApp Transcription Server Launcher
echo ═══════════════════════════════════════════════════
echo.

REM Проверка PowerShell
where powershell >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PowerShell не найден!
    pause
    exit /b 1
)

REM Переходим в папку проекта — важно для .env и node_modules
cd /d "C:\VoiceToPrint\Chezy_Stein"

echo 🟢 Запускаем систему через PowerShell...
echo.

REM Запуск PowerShell скрипта
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\VoiceToPrint\Chezy_Stein\start-all.ps1"

if %errorlevel% neq 0 (
    echo.
    echo ❌ Ошибка при запуске!
    echo.
    pause
    exit /b 1
)

exit /b 0