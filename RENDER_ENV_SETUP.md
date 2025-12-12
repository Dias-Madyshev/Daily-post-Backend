# Environment Variables для продакшена на Render

## Обязательные переменные для сервера на Render:

DATABASE_URL=postgresql://neondb_owner:npg_9EPJ3YlWhLpM@ep-mute-cake-a4drscky-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

PORT=3000
NODE_ENV=production

JWT_ACCESS_TOKEN=jwt_access_token_secret_key_here
JWT_REFRESH_TOKEN=jwt_refresh_token_secret_key_here

API_URL=https://daily-post-backend.onrender.com
CLIENT_URL=https://daily-post-frontend.vercel.app

# Опционально для email уведомлений

GMAIL_USERNAME=madyshev_d2@mail.ru
GMAIL_PASSWORD=rMjndysRFR4og0w0jRvP

## Инструкция:

1. Зайдите в настройки вашего проекта на Render
2. Перейдите в раздел Environment Variables
3. Добавьте все переменные выше
4. Пересоберите и передеплойте сервис

## Важно:

- DATABASE_URL должен быть именно строкой подключения от Neon
- NODE_ENV=production обязательно для правильной работы SSL
- API_URL должен совпадать с URL вашего Render сервиса
- CLIENT_URL должен совпадать с URL вашего Vercel приложения
