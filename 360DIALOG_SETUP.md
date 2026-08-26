# 🚀 360Dialog Setup Guide

## Почему 360Dialog вместо Meta Graph API?

### ✅ Преимущества 360Dialog:

| Параметр | Meta Graph API | 360Dialog |
|----------|----------------|-----------|
| **Время настройки** | 1-3 недели | 10-15 минут |
| **Верификация** | Facebook Business Manager, долго | Простая верификация номера |
| **Документация** | Сложная, разбросанная | Отличная, с примерами |
| **Sandbox** | Ограниченный | Полноценный для тестов |
| **Поддержка** | Медленная | Быстрая |
| **Webhooks** | Нестабильные | Стабильные + логи |
| **API** | Прямой Meta API | Обёртка над Meta + улучшения |
| **Стоимость** | Бесплатно* | Бесплатно до 1000 сообщений/мес** |

\* Требуется верифицированный бизнес-аккаунт  
\*\* Далее платные тарифы, но цены адекватные

---

## 📝 Пошаговая настройка 360Dialog

### Шаг 1: Регистрация

1. Перейдите на https://hub.360dialog.com/
2. Нажмите "Sign Up" → "Partner Access"
3. Заполните форму регистрации
4. Подтвердите email

### Шаг 2: Подключение WhatsApp номера

1. После входа нажмите "+ Connect WhatsApp Number"
2. Выберите способ:
   - **Existing Number** — если у вас уже есть бизнес-номер
   - **New Number** — получить новый тестовый номер (рекомендую для начала)
3. Следуйте инструкциям на экране
4. Подтвердите номер через SMS или звонок

**⚠️ Важно:** Номер должен:
- Не быть привязан к обычному WhatsApp
- Не использоваться в другом WhatsApp Business API провайдере
- Быть доступен для получения SMS/звонков

### Шаг 3: Получение API ключа

1. В левом меню нажмите **"API Keys"**
2. Нажмите **"Create New Key"**
3. Название: `Transcription Server` (или любое другое)
4. Скопируйте сгенерированный ключ
5. **ВАЖНО:** Сохраните ключ сразу! Его нельзя будет увидеть повторно

### Шаг 4: Настройка Webhook

1. В левом меню: **"Webhooks"** → **"Configure"**
2. Сначала запустите ваш сервер:
   ```bash
   npm start
   ```
3. В другом терминале запустите ngrok:
   ```bash
   ngrok http 3000
   ```
4. Скопируйте HTTPS URL из ngrok (например: `https://abc123.ngrok.io`)
5. Вернитесь в 360Dialog Hub:
   - **Webhook URL**: `https://abc123.ngrok.io/webhook`
   - **Verify Token**: придумайте секретную строку (например: `my_secret_webhook_123`)
6. Нажмите **"Verify and Save"**
7. Если всё настроено правильно, появится ✅ "Webhook verified"
8. **Активируйте** webhook переключателем

### Шаг 5: Настройка .env файла

Отредактируйте файл `.env` в корне проекта:

```env
# 360Dialog API Configuration
D360_API_KEY=your_api_key_from_step_3
D360_WEBHOOK_SECRET=your_verify_token_from_step_4

# OpenAI API Configuration
OPENAI_API_KEY=sk-your-openai-key

# Printer Configuration
PRINTER_NAME=your_windows_printer_name

# Server Configuration
PORT=3000
```

### Шаг 6: Перезапуск сервера

```bash
# Остановите старый сервер (Ctrl+C)
npm start
```

---

## 🧪 Тестирование

### 1. Получите тестовый номер WhatsApp

В 360Dialog Hub:
1. **"Settings"** → **"Client Info"**
2. Найдите **"Phone Number ID"** и **"Display Phone Number"**
3. Это номер вашего WhatsApp Business

### 2. Отправьте голосовое сообщение

1. Откройте WhatsApp на телефоне
2. Добавьте номер из шага 1 в контакты
3. Отправьте любое текстовое сообщение сначала (чтобы открыть чат)
4. Запишите и отправьте **голосовое сообщение на иврите**

### 3. Проверьте логи

В консоли сервера вы должны увидеть:

```
📨 Incoming webhook event
🎤 Voice message detected, starting processing...

📥 Step 1: Downloading audio from WhatsApp...
  🔗 Fetching media URL for ID: xxx
  ✅ Media URL retrieved
  📥 Downloading audio file...
  💾 Audio saved to: xxx
✅ Audio downloaded

🎯 Step 2: Transcribing audio to Hebrew...
  🎤 Sending audio to Whisper API...
  ✅ Transcription received
✅ Transcription complete

... и так далее
```

### 4. Проверьте принтер

Через несколько секунд PDF должен автоматически распечататься (2 копии).

---

## 🔍 Мониторинг и отладка

### Webhook Logs в 360Dialog

1. Перейдите в **"Webhooks"** → **"Logs"**
2. Здесь вы увидите все входящие события
3. Можно посмотреть:
   - Timestamp
   - Event type (message, status, etc.)
   - HTTP status code
   - Response time
   - Full payload

### Проверка статуса сообщений

```bash
# В 360Dialog Hub → Messages
# Можно посмотреть историю всех сообщений:
# - Входящие
# - Исходящие
# - Статусы доставки
```

### Message Templates (опционально)

Если хотите отправлять ответы обратно в WhatsApp:

1. **"Message Templates"** → **"Create New Template"**
2. Создайте шаблон, например:
   ```
   Название: transcription_complete
   Текст: "✅ Ваше голосовое сообщение обработано и отправлено на печать!"
   ```
3. Дождитесь одобрения WhatsApp (~15 минут)
4. Используйте в коде (опционально)

---

## 💰 Тарифы и лимиты

### Free Tier (Бесплатно):
- ✅ До 1000 **входящих** сообщений в месяц
- ✅ До 1000 **исходящих** user-initiated сообщений
- ✅ Все функции API
- ✅ Webhook и мониторинг
- ✅ Техническая поддержка

### Платные планы:
- **Starter**: €49/месяц — до 10,000 сообщений
- **Business**: €149/месяц — до 50,000 сообщений
- **Enterprise**: Custom — unlimited

**Для вашего проекта:**
- Голосовые сообщения = **входящие** (бесплатно)
- Система только получает, не отправляет
- **Free tier вполне достаточно!**

---

## 🆘 Troubleshooting

### "D360_API_KEY not configured"
→ Проверьте `.env` файл  
→ Перезапустите сервер после изменений

### "360Dialog API error: 401"
→ Неверный API ключ  
→ Создайте новый ключ в 360Dialog Hub

### "360Dialog API error: 404"
→ Media ID не найден  
→ Возможно, файл истёк (WhatsApp хранит медиа 30 дней)

### "Webhook verification failed"
→ `D360_WEBHOOK_SECRET` в .env должен совпадать с Verify Token в Hub  
→ Убедитесь что сервер запущен и доступен через ngrok

### "No response from 360Dialog API"
→ Проверьте интернет-соединение  
→ Проверьте статус 360Dialog: https://status.360dialog.com/

### Webhook не получает события
→ Проверьте что webhook **активирован** в Hub  
→ Проверьте ngrok URL актуальный (ngrok меняет URL при перезапуске)  
→ Посмотрите логи в Hub → Webhooks → Logs

---

## 📚 Полезные ссылки

- **360Dialog Hub**: https://hub.360dialog.com/
- **API Документация**: https://docs.360dialog.com/
- **Status Page**: https://status.360dialog.com/
- **Support**: support@360dialog.com
- **Pricing**: https://www.360dialog.com/pricing

---

## 🎓 Best Practices

1. **Production Deployment:**
   - Не используйте ngrok для production
   - Разверните на VPS с постоянным доменом
   - Используйте HTTPS (обязательно!)
   - Настройте мониторинг webhook logs

2. **Безопасность:**
   - Никогда не коммитьте `.env` в Git
   - Храните API ключи в секретах
   - Регулярно ротируйте API ключи
   - Используйте сложный `D360_WEBHOOK_SECRET`

3. **Оптимизация:**
   - 360Dialog кэширует медиа файлы
   - Webhook events приходят быстрее чем у Meta
   - Используйте webhook logs для мониторинга

---

**Готово! Теперь у вас настроен 360Dialog! 🎉**

Следующий шаг: отправьте тестовое голосовое сообщение!
