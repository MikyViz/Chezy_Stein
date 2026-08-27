# WhatsApp Voice Message Transcription & Translation System

Автоматическая система для приёма голосовых сообщений из WhatsApp через **360Dialog API**, транскрипции на иврит, перевода на тайский и английский языки, генерации PDF и автоматической печати.

## ✨ Особенности

- 📱 Интеграция с WhatsApp через 360Dialog (быстрая настройка за 10 минут)
- 🎤 Транскрипция голосовых сообщений через OpenAI Whisper
- 🌍 Автоматический перевод на тайский и английский через GPT-4o-mini
- 📄 Генерация красивого PDF с поддержкой иврита, тайского и латиницы
- 🖨️ Автоматическая печать в 2 копиях
- 🚀 Простой запуск одной командой
- 📋 Подробные логи каждого шага

## 📋 Требования

- Node.js 18+ 
- Windows OS (для функции печати)
- 360Dialog аккаунт (бесплатно до 1000 сообщений/мес)
- OpenAI API ключ
- Ngrok (для webhook туннеля)
- Подключенный принтер

## 🚀 Быстрый старт

### Вариант А: Автоматический запуск всего (рекомендуется)

```powershell
.\start-all.ps1
```

Этот скрипт автоматически:
- ✅ Проверит все зависимости
- ✅ Запустит Node.js сервер
- ✅ Запустит ngrok туннель
- ✅ Покажет ngrok URL для настройки webhook

### Вариант Б: Пошаговая установка

#### 1. Установите зависимости

```bash
npm install
```

#### 2. Установите ngrok

```powershell
winget install ngrok.ngrok
```

Затем зарегистрируйтесь и настройте authtoken:
```powershell
ngrok config add-authtoken YOUR_TOKEN
```

📚 **Подробная инструкция:** см. [NGROK_SETUP.md](NGROK_SETUP.md)

#### 3. Скачайте шрифты

Автоматический способ (PowerShell):
```powershell
.\download-fonts.ps1
```

Или вручную скачайте шрифты в папку `/fonts/`:
- `NotoSansHebrew-Regular.ttf`
- `NotoSansThai-Regular.ttf`
- `NotoSans-Regular.ttf`

См. [fonts/DOWNLOAD_FONTS.txt](fonts/DOWNLOAD_FONTS.txt) для ссылок

#### 4. Настройте переменные окружения

Отредактируйте файл `.env`:

```env
# 360Dialog API Configuration
D360_API_KEY=your_api_key_here
D360_WEBHOOK_SECRET=your_webhook_secret

# OpenAI API Configuration  
OPENAI_API_KEY=sk-your-key-here

# Printer Configuration
PRINTER_NAME=your_printer_name

# Server Configuration
PORT=3000
```

**Как узнать имя принтера в Windows:**

```powershell
Get-Printer | Select-Object Name
```

#### 5. Настройте 360Dialog + Webhook

📚 **Полная инструкция:** см. [360DIALOG_SETUP.md](360DIALOG_SETUP.md)

**Краткая версия:**
1. Зарегистрируйтесь на https://hub.360dialog.com/
2. Подключите WhatsApp номер
3. Получите API ключ
4. Запустите `.\start-all.ps1`
5. Скопируйте ngrok URL и настройте webhook в 360Dialog Hub

## 🎯 Использование

### Запуск системы

**Автоматический (рекомендуется):**
```powershell
.\start-all.ps1
```

**Ручной:**

Терминал 1 - Сервер:
```bash
npm start
```

Терминал 2 - Ngrok:
```powershell
.\start-ngrok.ps1
```

Для разработки с auto-reload:
```bash
npm run dev
```

### Как работает система

1. 📱 Пользователь отправляет голосовое сообщение в WhatsApp
2. 📥 Сервер получает webhook и скачивает аудио
3. 🎤 Whisper транскрибирует аудио на иврит
4. 🌍 GPT-4o-mini переводит на тайский и английский
5. 📄 Генерируется PDF с тремя языками
6. 🖨️ PDF автоматически отправляется на печать (2 копии)
7. 🗑️ Временные файлы удаляются

## 📁 Структура проекта

```
/
├── server.js          # Express сервер + webhook handler
├── whatsapp.js        # Загрузка аудио из WhatsApp API
├── transcribe.js      # Транскрипция через Whisper
├── translate.js       # Перевод через GPT-4o-mini
├── generatePdf.js     # Генерация PDF с pdfkit
├── print.js           # Отправка на принтер (Windows)
├── fonts/             # Шрифты для PDF
│   ├── NotoSansHebrew-Regular.ttf
│   ├── NotoSansThai-Regular.ttf
│   └── NotoSans-Regular.ttf
├── tmp/               # Временные файлы (создаётся автоматически)
├── .env               # Переменные окружения
├── package.json
└── README.md
```

## 🔧 Troubleshooting

### "Font not found" ошибка
- Убедитесь, что все шрифты скачаны в папку `/fonts/`
- Проверьте точные имена файлов (регистрозависимые)
- Запустите скрипт: `.\download-fonts.ps1`

### "Printer not found" ошибка
- Проверьте имя принтера: `Get-Printer | Select-Object Name`
- Убедитесь, что принтер подключен и готов
- Обновите `PRINTER_NAME` в `.env`

### Webhook не получает сообщения
- Проверьте что ngrok запущен и показывает "online"
- Проверьте ngrok URL в 360Dialog Hub (добавьте `/webhook` в конец)
- Убедитесь что webhook **активирован** в 360Dialog Hub
- Проверьте `D360_WEBHOOK_SECRET` в `.env` совпадает с Verify Token
- Посмотрите логи: 360Dialog Hub → Webhooks → Logs
- Ngrok меняет URL при каждом перезапуске - обновите webhook URL!

### OpenAI API ошибки
- Проверьте баланс на аккаунте OpenAI
- Убедитесь, что API ключ валидный
- Проверьте лимиты rate limit

### 360Dialog API ошибки
- **401 Unauthorized**: неверный API ключ в `.env`
- **404 Not Found**: media ID не существует или истёк
- Проверьте статус сервиса: https://status.360dialog.com/

### Ngrok ошибки
- **ERR_NGROK_108**: закройте другие ngrok процессы
- **ERR_NGROK_105**: добавьте authtoken (см. [NGROK_SETUP.md](NGROK_SETUP.md))
- **Tunnel not found**: убедитесь что сервер запущен на порту 3000

## 📚 Документация

- **[360DIALOG_SETUP.md](360DIALOG_SETUP.md)** - Полная инструкция по настройке 360Dialog
- **[NGROK_SETUP.md](NGROK_SETUP.md)** - Установка и настройка Ngrok
- **[QUICK_START.md](QUICK_START.md)** - Быстрый старт для опытных пользователей

## 📝 Логи

Сервер выводит подробные логи на каждом шаге:
- 📞 Webhook events
- 🎤 Voice message detection
- 📥 Audio download
- 🎯 Transcription
- 🌍 Translation
- 📄 PDF generation
- 🖨️ Printing
- 🗑️ Cleanup

## 🔐 Безопасность

- Никогда не коммитьте `.env` файл
- Храните API ключи в безопасности
- Используйте HTTPS для webhook (ngrok или production domain)
- Регулярно ротируйте токены WhatsApp и OpenAI

## 📄 Лицензия

ISC

## 🤝 Поддержка

При возникновении проблем проверьте:
1. Логи сервера в консоли
2. Временные файлы в `/tmp/`
3. Статус принтера в Windows
4. Настройки WhatsApp webhook

---

**Создано для автоматизации обработки голосовых сообщений WhatsApp** 🚀
