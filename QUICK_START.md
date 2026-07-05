# 🚀 БЫСТРЫЙ СТАРТ

## ✅ Статус установки

- [x] Все файлы проекта созданы
- [x] npm зависимости установлены
- [x] Шрифты загружены (3/3)
- [ ] Настроить .env файл
- [ ] Настроить WhatsApp webhook

---

## 📝 ЧТО НУЖНО СДЕЛАТЬ ПРЯМО СЕЙЧАС

### 1. Настройте `.env` файл

Отредактируйте файл `.env` и заполните свои данные:

```env
# WhatsApp API (получить на developers.facebook.com)
WHATSAPP_TOKEN=EAAxxxxxxxxxxxxx
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_VERIFY_TOKEN=my_custom_verify_token_123

# OpenAI API (получить на platform.openai.com)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxx

# Принтер Windows
PRINTER_NAME=HP LaserJet Pro M404n

# Порт сервера
PORT=3000
```

**Как узнать имя принтера:**
```powershell
Get-Printer | Select-Object Name
```

### 2. Настройте WhatsApp Webhook

#### A. Запустите сервер локально:
```bash
npm start
```

#### B. Создайте публичный URL с ngrok:
```bash
# Скачайте ngrok: https://ngrok.com/download
ngrok http 3000
```

#### C. В WhatsApp Business API Dashboard:
1. Перейдите в Configuration → Webhooks
2. Callback URL: `https://your-ngrok-url.ngrok.io/webhook`
3. Verify Token: (то что вы указали в `WHATSAPP_VERIFY_TOKEN`)
4. Нажмите "Verify and Save"
5. Подпишитесь на событие: `messages`

### 3. Протестируйте систему

1. Отправьте голосовое сообщение на ваш WhatsApp Business номер
2. Смотрите логи в консоли сервера
3. PDF должен автоматически распечататься (2 копии)

---

## 🎯 КАК ЭТО РАБОТАЕТ

```
📱 WhatsApp Voice Message
        ↓
📥 Webhook получает событие (server.js)
        ↓
🔗 Скачивает аудио из WhatsApp API (whatsapp.js)
        ↓
🎤 Транскрибирует на иврит через Whisper (transcribe.js)
        ↓
🌍 Переводит на тайский + английский через GPT-4o-mini (translate.js)
        ↓
📄 Генерирует PDF с 3 языками (generatePdf.js)
        ↓
🖨️ Печатает 2 копии на принтер (print.js)
        ↓
🗑️ Удаляет временные файлы
```

---

## 🔍 ДИАГНОСТИКА

### Проверка 1: Сервер работает?
```bash
npm start
```
Должно показать: `🚀 WhatsApp Voice Transcription Server Started`

### Проверка 2: Webhook настроен?
Откройте в браузере: `http://localhost:3000/`
Должен вернуть JSON: `{"status":"running"}`

### Проверка 3: Шрифты на месте?
```powershell
Get-ChildItem .\fonts\*.ttf
```
Должно быть 3 файла .ttf

### Проверка 4: Принтер доступен?
```powershell
Get-Printer | Where-Object {$_.Name -eq "ваше_имя_принтера"}
```

---

## ⚠️ ЧАСТЫЕ ПРОБЛЕМЫ

### "Font not found" ошибка
→ Запустите `.\download-fonts.ps1` ещё раз

### "Printer not found"
→ Проверьте имя принтера: `Get-Printer | Select-Object Name`
→ Обновите `PRINTER_NAME` в `.env`

### Webhook не работает
→ Проверьте ngrok запущен
→ Проверьте URL в WhatsApp Dashboard
→ Проверьте `WHATSAPP_VERIFY_TOKEN` совпадает

### OpenAI ошибка
→ Проверьте баланс на platform.openai.com
→ Проверьте API ключ валидный

---

## 📊 КОМАНДЫ

```bash
npm start          # Запустить сервер
npm run dev        # Запустить с auto-reload

.\download-fonts.ps1   # Скачать шрифты заново
Get-Printer            # Список принтеров Windows
```

---

## 💰 СТОИМОСТЬ API

**Whisper API:**
- $0.006 за минуту аудио
- 30 секунд голосового сообщения = ~$0.003

**GPT-4o-mini:**
- ~$0.0001 за запрос перевода

**Итого:** ~$0.003-0.005 за одно голосовое сообщение

---

## 📞 ПОДДЕРЖКА

Если что-то не работает:
1. Проверьте логи в консоли сервера
2. Проверьте файлы в папке `tmp/`
3. Откройте README.md для подробностей
4. Проверьте настройки в `.env`

---

**Готово! 🎉 Теперь настройте .env и запустите сервер!**
