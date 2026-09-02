@echo off
chcp 65001 >nul
title WhatsApp Transcription Server Stopper

echo.
echo ═══════════════════════════════════════════════════
echo   🛑 Остановка сервера и ngrok
echo ═══════════════════════════════════════════════════
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-all.ps1"

echo.
pause
exit /b 0
