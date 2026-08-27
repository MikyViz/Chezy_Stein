# 🚀 БЫСТРЫЙ СТАРТ

## ✅ Статус установки

- [x] Все файлы проекта созданы
- [x] npm зависимости установлены
- [x] Шрифты загружены (3/3)
- [x] Ngrok установлен
- [ ] Настроить ngrok authtoken
- [ ] Настроить .env файл
- [ ] Настроить 360Dialog webhook

---

## 🔥 САМЫЙ БЫСТРЫЙ СПОСОБ

```powershell
.\start-all.ps1
```

Этот скрипт автоматически:
- ✅ Проверит все зависимости
- ✅ Запустит сервер
- ✅ Запустит ngrok
- ✅ Покажет URL для webhook

Затем просто:
1. Скопируйте ngrok URL из терминала
2. Добавьте `/webhook` в конец
3. Вставьте в 360Dialog Hub
4. Готово! 🎉

---

## 📝 ПОШАГОВАЯ НАСТРОЙКА

### 0. Установите и настройте Ngrok (один раз)

```powershell
# Ngrok уже установлен! Теперь настройте authtoken:

# 1. Зарегистрируйтесь на https://dashboard.ngrok.com/signup
# 2. Получите токен: https://dashboard.ngrok.com/get-started/your-authtoken
# 3. Добавьте токен:
ngrok config add-authtoken YOUR_TOKEN_HERE
```

📚 **Подробная инструкция:** [NGROK_SETUP.md](NGROK_SETUP.md)

### 1. Настройте `.env` файл

Отредактируйте файл `.env` и заполните свои данные:

```env
# 360Dialog API (получить на hub.360dialog.com)
D360_API_KEY=your_360dialog_api_key_here
D360_WEBHOOK_SECRET=my_custom_secret_123

# OpenAI API (получить на platform.openai.com)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxx

# Принтер Windows
PRINTER_NAME=HP LaserJet Pro M404n

# Порт сервера
PORT=3000
```

**Как получить 360Dialog API ключ:**

1. Регистрация: https://hub.360dialog.com/
2. Подключите WhatsApp номер (быстрее чем Meta!)
3. API Keys → Create New Key
4. Скопируйте ключ в `D360_API_KEY`
5. `D360_WEBHOOK_SECRET` — любая секретная строка

**Как узнать имя принтера:**
```powershell
Get-Printer | Select-Object Name
```

**AI Provider (выберите один):**

**Вариант A: Groq — БЕСПЛАТНО! (рекомендуем для начала)**
1. Регистрация: https://console.groq.com/ (без кредитной карты!)
2. API Keys → Create API Key
3. Скопируйте в `GROQ_API_KEY`
4. В `server.js` используйте:
   ```javascript
   const { transcribeAudio } = require('./transcribe-groq');
   const { translateText } = require('./translate-groq');
   ```

**Вариант B: OpenAI — платный (нужна карта)**
1. Регистрация: https://platform.openai.com/
2. Добавьте кредитную карту
3. API Keys → Create Key
4. Скопируйте в `OPENAI_API_KEY`
5. В `server.js` используйте:
   ```javascript
   const { transcribeAudio } = require('./transcribe');
   const { translateText } = require('./translate');
   ```

**💡 Рекомендация:** Начните с **Groq (бесплатно)**, потом перейдёте на OpenAI если нужно.

**Как узнать имя принтера:**
```powershell
Get-Printer | Select-Object Name
```

### 2. Запустите систему

**Автоматический запуск (рекомендуется):**
```powershell
.\start-all.ps1
```

**Или вручную в двух терминалах:**

Терминал 1 - Сервер:
```bash
npm start
```

Терминал 2 - Ngrok:
```powershell
.\start-ngrok.ps1
```

### 3. Настройте Webhook в 360Dialog

1. Посмотрите окно ngrok и найдите HTTPS URL
   - Пример: `https://abc123def456.ngrok-free.app`

2. Скопируйте URL и добавьте `/webhook` в конец
   - Результат: `https://abc123def456.ngrok-free.app/webhook`

3. Перейдите в 360Dialog Hub: https://hub.360dialog.com/

4. **Webhooks** → **Configure**
   - **Webhook URL**: вставьте URL с `/webhook`
   - **Verify Token**: значение из `.env` (`D360_WEBHOOK_SECRET`)

5. Нажмите **"Verify and Save"**

6. **Активируйте** webhook переключателем

⚠️ **ВАЖНО:** При каждом перезапуске ngrok меняет URL!  
Не забудьте обновить Webhook URL в 360Dialog Hub.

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
→ Проверьте URL в 360Dialog Hub
→ Проверьте `D360_WEBHOOK_SECRET` совпадает
→ Смотрите логи: 360Dialog Hub → Webhooks → Logs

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
