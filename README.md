# МастерТут

Многотенантный генератор сайтов для местных мастеров. Next.js 15 App Router, TypeScript strict, Tailwind, Prisma + SQLite. Один администратор наполняет сайт, смотрит черновик, публикует и получает заявки.

## Локальный запуск

Требования: Node.js 22+, pnpm 10+.

```bash
pnpm install
cp .env.example .env
# Замените ADMIN_PASSWORD и SESSION_SECRET в .env
pnpm db:push
pnpm seed
pnpm dev
```

- Админка: http://localhost:3000/admin
- Сантехник: http://localhost:3000/s/santehnik-master
- Электрик: http://localhost:3000/s/elektrik
- Потолки: http://localhost:3000/s/natjazhnye-potolki

`pnpm seed` идемпотентен: обновляет три демонстрационных сайта и их контент, но не удаляет заявки. В пользовательских сайтах ничего не меняет.

## Docker

```bash
cp .env.example .env
# Замените пароль и секрет в .env
docker compose up -d --build
curl -f http://localhost:3000/api/health
```

Health возвращает HTTP 200 и `{"status":"ok"}`. Compose создаёт volumes `sqlite-data` для БД и `uploads` для фотографий. При старте `prisma db push` приводит схему к актуальному виду. Демо-контент не добавляется автоматически:

```bash
docker compose exec app pnpm seed
```

## Публикация в облаке

Для этого проекта нужен **один VPS с постоянным диском**. SQLite и загруженные фотографии хранятся локально, поэтому Vercel, Netlify и другие serverless-платформы без переписывания хранилища не подходят. Нельзя запускать несколько реплик приложения на общей SQLite.

Схема: VPS → Docker Compose → HTTPS reverse proxy → приложение. Сайты получают постоянные ссылки вида `https://mastera.example.ru/s/santehnik-master`.

Приложение слушает только `127.0.0.1:3100`, поэтому не конфликтует с другими проектами и не открыто в интернет напрямую.

### Что понадобится

- VPS с Ubuntu/Debian, 2 ГБ RAM и 20+ ГБ свободного SSD. Текущий образ приложения занимает около 1,7 ГБ, в простое — около 70 МБ RAM.
- Домен или поддомен, например `mastera.example.ru`.
- Установленные Docker Engine и Compose plugin.
- Свободные `80/443` либо уже работающий Nginx/Traefik для нового поддомена.

В DNS создайте A-запись домена на публичный IP сервера.

### Запуск: свободны порты 80/443

Caddy сам получит TLS-сертификат и будет проксировать запросы в приложение.

```bash
cp .env.production.example .env.production
# Укажите DOMAIN, сильные ADMIN_PASSWORD и SESSION_SECRET
# Секрет можно создать командой: openssl rand -base64 48

docker compose --env-file .env.production -f docker-compose.prod.yml -f docker-compose.caddy.yml up -d --build
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T app pnpm seed
```

### Запуск: на сервере уже есть Nginx/Traefik

Не запускайте Caddy и не занимайте занятые порты. Приложение уже доступно только на `127.0.0.1:3100`; добавьте новый поддомен в существующий reverse proxy.

```bash
cp .env.production.example .env.production
# Заполните DOMAIN и секреты
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T app pnpm seed
```

Пример для Nginx:

```nginx
server {
    listen 443 ssl http2;
    server_name mastera.example.ru;

    # ssl_certificate и ssl_certificate_key — существующие настройки сервера

    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:3100;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

`APP_URL` в `.env.production` должен совпадать с публичным HTTPS-адресом. Проверка:

```bash
curl -f https://mastera.example.ru/api/health
```

Ожидаемый ответ: `{"status":"ok"}`. Админка: `https://mastera.example.ru/admin`.

### Обновление версии

```bash
# вариант со встроенным Caddy
docker compose --env-file .env.production -f docker-compose.prod.yml -f docker-compose.caddy.yml up -d --build

# вариант с существующим reverse proxy
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

Команда пересобирает приложение и перезапускает контейнер. Перед обновлением сделайте резервную копию базы и загрузок. Docker-образы старых версий удаляйте выборочно (`docker image prune`), не затрагивая другие проекты.

### Резервное копирование

Данные находятся в Docker volumes `mastertut_sqlite-data` и `mastertut_uploads`. Для согласованной копии остановите приложение, скопируйте volumes и запустите снова:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml stop app
mkdir -p backups
docker run --rm -v mastertut_sqlite-data:/data:ro -v "$PWD/backups":/backup alpine \
  tar czf /backup/sqlite-$(date +%F-%H%M).tgz -C /data .
docker run --rm -v mastertut_uploads:/data:ro -v "$PWD/backups":/backup alpine \
  tar czf /backup/uploads-$(date +%F-%H%M).tgz -C /data .
docker compose --env-file .env.production -f docker-compose.prod.yml start app
```

Храните копии вне сервера. Для регулярного резервирования настройте cron или snapshot диска у провайдера.

### Ограничения текущей схемы

- Одна SQLite-база и один экземпляр приложения; горизонтальное масштабирование не поддерживается.
- Сайты доступны по общему домену с путём `/s/{slug}`. Индивидуальные домены клиентов пока не выдаются.
- Перезапуск контейнера не удаляет данные благодаря volumes.
- Прямой доступ к порту `3000` из интернета должен быть закрыт.

## Переменные окружения

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | Prisma SQLite URL, локально `file:./mastertut.db` |
| `ADMIN_PASSWORD` | Единственный пароль администратора |
| `SESSION_SECRET` | Секрет HMAC-сессии; случайная строка не менее 32 символов |
| `APP_URL` | Публичный origin без завершающего `/`; используется в canonical, sitemap, robots и настройке Secure cookie |
| `COOKIE_SECURE` | Необязательно: `true`/`false` принудительно; по умолчанию определяется по HTTPS в `APP_URL` |
| `TELEGRAM_BOT_TOKEN` | Токен бота от `@BotFather`; без него уведомления не отправляются |
| `TELEGRAM_CHAT_ID` | Необязательно: общий chat ID, если у сайта не задан собственный |

### Заявки в Telegram

1. Создайте бота у `@BotFather` командой `/newbot` и скопируйте токен.
2. Добавьте в `.env`: `TELEGRAM_BOT_TOKEN=123456:ABC...`.
3. Получатель должен открыть бота и нажать **Start**. Его числовой chat ID можно узнать через `@userinfobot`.
4. Укажите chat ID в админке: сайт → вкладка **«Бизнес»** → **«Telegram chat ID для заявок»**. Для всех сайтов без собственного ID можно задать общий `TELEGRAM_CHAT_ID` в `.env`.
5. Перезапустите приложение: `docker compose up -d --force-recreate`.

После отправки формы заявка сначала сохраняется в SQLite, затем уходит в Telegram выбранного сайта. Ошибка Telegram не отменяет заявку: она остаётся в админке, а в лог пишется номер с маской. Статус подключения виден на главной странице админки.

Без `ADMIN_PASSWORD` и `SESSION_SECRET` production не пропускает вход. Значения по умолчанию `admin` и development secret предназначены только для локальной разработки.

## Как добавить клиента

1. Войти в `/admin` паролем из `ADMIN_PASSWORD`.
2. В «Новый сайт» указать название, уникальный slug и вертикаль.
3. В редакторе заполнить бизнес и город, услуги, преимущества, отзывы, фото, SEO, FAQ и дизайн.
4. Нажать «Сохранить изменения», затем открыть «Предпросмотр».
5. Нажать «Опубликовать». Публикация не сработает без корректного телефона, города, хотя бы одной услуги, SEO title/description или при занятом slug.
6. Нажать «Скопировать ссылку» в списке сайтов или в редакторе и отправить клиенту готовый адрес `/s/{slug}`. Клиенту доступ в админку не нужен.
7. Для изменения уже выданного сайта открыть его в админке, изменить данные или заменить фотографию и нажать «Сохранить изменения». Повторная публикация не требуется: URL остаётся прежним. Если изменить slug, клиенту нужно отправить новую ссылку.

Кнопка «Клонировать» создаёт черновик с новым slug; заявки не копируются. Админка единая: все сайты и входящие заявки доступны только владельцу пароля.

Телефон хранится и передаётся по API только как `+7XXXXXXXXXX`. В UI он отображается как `+7 900 000-00-00`, в логах — только с маской. Заявки находятся внизу главной админки и на странице соответствующего сайта.

Дизайн по умолчанию детерминирован slug: отдельные FNV-1a seeds выбирают layout, палитру, шрифты, accent hue и порядок секций. Любое измерение можно переопределить на вкладке «Дизайн». `hero` всегда первый, контакты — последние.

Фото: JPG/PNG/WebP до 5 МБ. Sharp поворачивает изображение по EXIF, уменьшает до 1600 px и сохраняет WebP в `public/uploads/{siteId}/`.

## Проверки

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Vitest использует отдельную SQLite `test.db`. Playwright поднимает dev server и использует `e2e.db`; повторный запуск не трогает основную БД.

## Ограничения MVP

- In-memory rate limit: 5 заявок/IP/минуту, сбрасывается при перезапуске и не синхронизируется между репликами.
- Один процесс и SQLite рассчитаны на один небольшой экземпляр, не на горизонтальное масштабирование.
- Публичные URL фото разрешены для контента; Next Image не применяется к произвольным внешним origin.
- Доменные имена, биллинг, роли, CRM и другие вне-scope интеграции не реализованы.

## Зависимости

`sharp` обязателен для ресайза/конвертации фото. `zod` — общий контракт внешних и JSON-данных. Prisma/Next/React/Tailwind заданы стеком. Dev-зависимости обслуживают обязательные проверки: Vitest + jsdom + Testing Library, Playwright, TypeScript, ESLint, tsx для seed; `@vitejs/plugin-react` обеспечивает JSX в Vitest, `@eslint/eslintrc` подключает Next-конфиг к ESLint 9 flat config.

## Лицензия

MIT. См. [LICENSE](LICENSE).
