# 🚀 Настройка Ngrok

## ✅ Шаг 1: Регистрация на Ngrok

1. Перейдите на https://dashboard.ngrok.com/signup
2. Зарегистрируйтесь (можно через GitHub/Google)
3. После входа перейдите на https://dashboard.ngrok.com/get-started/your-authtoken
4. Скопируйте ваш **Authtoken**

## 🔑 Шаг 2: Установка Authtoken

Откройте PowerShell и выполните:

```powershell
ngrok config add-authtoken YOUR_AUTHTOKEN_HERE
```

Замените `YOUR_AUTHTOKEN_HERE` на токен из шага 1.

**Пример:**
```powershell
ngrok config add-authtoken 2abc123def456ghi789jkl
```

Токен сохранится в конфиг файл: `%USERPROFILE%\.ngrok2\ngrok.yml`

## 🚀 Шаг 3: Запуск

### Вариант А: Автоматический запуск (рекомендуется)

Запустите скрипт:
```powershell
.\start-all.ps1
```

Этот скрипт:
- Запускает сервер Node.js
- Запускает ngrok туннель
- Показывает ngrok URL

### Вариант Б: Ручной запуск

**Терминал 1 - Сервер:**
```powershell
npm start
```

**Терминал 2 - Ngrok:**
```powershell
ngrok http 3000
```

## 📋 Получение Ngrok URL

После запуска ngrok, вы увидите:

```
ngrok                                                           

Session Status                online
Account                       Your Name (Plan: Free)
Version                       3.3.1
Region                        United States (us)
Latency                       45ms
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123def456.ngrok-free.app -> http://localhost:3000

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

**Ваш публичный URL:** `https://abc123def456.ngrok-free.app`

**⚠️ ВАЖНО:** При каждом перезапуске ngrok меняет URL!  
Вам нужно будет обновлять его в 360Dialog Hub.

## 🌐 Шаг 4: Настройка Webhook в 360Dialog

1. Скопируйте HTTPS URL из ngrok (например: `https://abc123def456.ngrok-free.app`)
2. Перейдите в 360Dialog Hub: https://hub.360dialog.com/
3. **"Webhooks"** → **"Configure"**
4. Вставьте:
   - **Webhook URL**: `https://abc123def456.ngrok-free.app/webhook`
   - **Verify Token**: значение из `.env` файла (`D360_WEBHOOK_SECRET`)
5. Нажмите **"Verify and Save"**
6. Активируйте webhook

## 🔄 При каждом перезапуске

Если вы перезапускаете ngrok:

1. Смотрите новый URL в консоли ngrok
2. Обновляйте Webhook URL в 360Dialog Hub
3. Нажимайте "Verify and Save" заново

## 💡 Бесплатная версия: ограничения

- ✅ Безлимитные туннели
- ✅ HTTPS включен
- ❌ URL меняется при каждом перезапуске
- ❌ Один активный туннель одновременно
- ❌ Нет резервации доменов

### Чтобы URL не менялся:

**Вариант 1:** Купить ngrok Pro ($8/мес)
- Постоянный домен
- До 3 туннелей одновременно

**Вариант 2:** Использовать VPS с постоянным IP
- Развернуть на DigitalOcean/AWS
- Постоянный URL навсегда
- ~$5-10/мес

## 🌐 Web Interface

Ngrok предоставляет веб-интерфейс для мониторинга:

**URL:** http://localhost:4040

Здесь вы можете:
- Смотреть все входящие запросы
- Инспектировать headers и body
- Повторять запросы
- Отлаживать webhook события

## 🛠️ Полезные команды

```powershell
# Проверить версию
ngrok version

# Проверить конфиг
ngrok config check

# Показать путь к конфигу
ngrok config edit

# Запустить на другом порту
ngrok http 8080

# Запустить с кастомным доменом (требует Pro)
ngrok http 3000 --domain=myapp.ngrok.app
```

## 🆘 Troubleshooting

### "ERR_NGROK_108: Session limit"
→ Закройте другие запущенные ngrok процессы  
→ Бесплатная версия = 1 активный туннель

### "ERR_NGROK_105: ngrok is not authenticated"
→ Добавьте authtoken: `ngrok config add-authtoken YOUR_TOKEN`

### "Tunnel not found"
→ Проверьте что сервер запущен на порту 3000  
→ Убедитесь что используете правильную команду: `ngrok http 3000`

### 360Dialog не может verify webhook
→ Убедитесь что сервер запущен (`npm start`)  
→ Убедитесь что ngrok запущен и показывает "online"  
→ Проверьте что `D360_WEBHOOK_SECRET` в `.env` совпадает с Verify Token  
→ Посмотрите логи в терминале сервера

### Медленная работа
→ Бесплатная версия может иметь задержки  
→ Рассмотрите ngrok Pro или VPS для production

---

**Готово! Теперь ngrok настроен! 🎉**
