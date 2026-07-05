# WhatsApp Voice Message Transcription & Translation System

Автоматическая система для приёма голосовых сообщений из WhatsApp, транскрипции на иврит, перевода на тайский и английский языки, генерации PDF и автоматической печати.

## 📋 Требования

- Node.js 18+ 
- Windows OS (для функции печати)
- WhatsApp Business API аккаунт
- OpenAI API ключ
- Подключенный принтер

## 🚀 Установка

### 1. Установите зависимости

```bash
npm install
```

### 2. Скачайте шрифты

Скачайте следующие шрифты и поместите их в папку `/fonts/`:

#### Noto Sans Hebrew
- Ссылка: https://fonts.google.com/noto/specimen/Noto+Sans+Hebrew
- Файл: `NotoSansHebrew-Regular.ttf`

#### Noto Sans Thai  
- Ссылка: https://fonts.google.com/noto/specimen/Noto+Sans+Thai
- Файл: `NotoSansThai-Regular.ttf`

#### Noto Sans (Latin)
- Ссылка: https://fonts.google.com/noto/specimen/Noto+Sans
- Файл: `NotoSans-Regular.ttf`

**Структура папки fonts:**
```
fonts/
├── NotoSansHebrew-Regular.ttf
├── NotoSansThai-Regular.ttf
└── NotoSans-Regular.ttf
```

### 3. Настройте переменные окружения

Отредактируйте файл `.env`:

```env
# WhatsApp API Configuration
WHATSAPP_TOKEN=your_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_id_here
WHATSAPP_VERIFY_TOKEN=your_custom_verify_token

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

Или через CMD:
```cmd
wmic printer get name
```

### 4. Настройте WhatsApp Webhook

1. Запустите сервер: `npm start`
2. Используйте ngrok или аналог для создания публичного URL:
   ```bash
   ngrok http 3000
   ```
3. В WhatsApp Business API Dashboard укажите:
   - Webhook URL: `https://your-domain.ngrok.io/webhook`
   - Verify Token: (значение из `WHATSAPP_VERIFY_TOKEN`)
4. Подпишитесь на событие `messages`

## 🎯 Использование

### Запуск сервера

```bash
npm start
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

### "Printer not found" ошибка
- Проверьте имя принтера: `Get-Printer | Select-Object Name`
- Убедитесь, что принтер подключен и готов
- Обновите `PRINTER_NAME` в `.env`

### Webhook не получает сообщения
- Проверьте ngrok URL в WhatsApp Dashboard
- Убедитесь, что подписаны на событие `messages`
- Проверьте `WHATSAPP_VERIFY_TOKEN` совпадает

### OpenAI API ошибки
- Проверьте баланс на аккаунте OpenAI
- Убедитесь, что API ключ валидный
- Проверьте лимиты rate limit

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
