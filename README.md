# МастерТут

Многотенантный генератор сайтов для подрядчиков с высоким чеком: ремонт квартир под ключ, строительство домов, кровля и фасады, окна, натяжные потолки, кухни, сантехника и отопление, скважины и септики. Next.js 15 App Router, TypeScript strict, Tailwind, Prisma + SQLite. Один администратор создаёт сайт, наполняет портфолио объектов, публикует и получает заявки.

Ключевая идея: подрядчика выбирают по объектам, поэтому портфолио — главный блок сайта, а не украшение.

## Архитектура

```
app/
  admin/                     админка: логин, список сайтов, редактор, предпросмотр
  api/                       health, leads, upload (sharp), admin CRUD, telegram webhook
  (public)/s/[slug]/         публичный сайт и /projects/[id], sitemap, robots
components/
  admin/                     список сайтов, редактор и вкладки (editor/*)
  site/                      рендерер трёх раскладок, форма заявки, слайдер до/после
lib/
  verticals/                 данные вертикалей: один файл = одна вертикаль
  design/                    движок уникальности (FNV-1a), палитры, CSS-темы
  schema/site.ts             zod-контракт сайта (единственный источник типов)
  validate.ts                блокеры и предупреждения публикации
  seo.ts                     schema.org JSON-LD, og:image
prisma/
  schema.prisma              Site, Project, ProjectPhoto, Stage, TrustDoc, Review, Lead
  seed.ts                    три демо-сайта по 5 объектов с сгенерированными фото
tests/                       Vitest (unit, jsdom) и Playwright (smoke)
```

## Локальный запуск

Требования: Node.js 22+, pnpm 10+.

```bash
pnpm install
cp .env.example .env
# Замените ADMIN_PASSWORD и SESSION_SECRET в .env
pnpm db:deploy
pnpm seed
pnpm dev
```

- Админка: http://localhost:3000/admin
- Ремонт квартир (раскладка `portfolio`): http://localhost:3000/s/remont-kvartir
- Натяжные потолки (раскладка `price`): http://localhost:3000/s/natyazhnye-potolki
- Строительство домов (раскладка `trust`): http://localhost:3000/s/doma-pod-klyuch

`pnpm seed` идемпотентен: обновляет три демо-сайта и их контент, но не удаляет заявки. В пользовательских сайтах ничего не меняет. Демонстрационные изображения генерируются sharp в `public/uploads/{siteId}/` при каждом запуске — внешние файлы не нужны.

## Схема БД и миграции

Схема меняется **только через миграции**; `prisma db push` оставлен исключительно для быстрых локальных экспериментов и никогда не запускается в контейнере.

```bash
pnpm db:migrate --name add_something   # создать миграцию по правкам prisma/schema.prisma (dev)
pnpm db:deploy                         # применить готовые миграции (dev/CI/prod)
```

Структура: `prisma/migrations/20261025000000_init/migration.sql` — baseline всей схемы, `prisma/migrations/migration_lock.toml` — провайдер `sqlite`. Файлы миграций лежат в git и попадают в Docker-образ вместе с каталогом `prisma/`.

Как изменить схему:

1. Отредактировать `prisma/schema.prisma`.
2. `pnpm db:migrate --name краткое_имя` — Prisma создаст SQL и применит его к локальной базе.
3. Прочитать сгенерированный SQL: переименования и удаления полей на SQLite выполняются через пересоздание таблицы, поэтому проверьте, что данные не теряются (для сохранения данных используйте `ALTER TABLE ... RENAME COLUMN` вручную либо перенос через новую колонку).
4. Закоммитить `prisma/schema.prisma` и `prisma/migrations/**`.

Тесты и e2e работают на миграциях: Vitest создаёт `prisma/test.db` с нуля, Playwright удаляет `prisma/e2e.db` и применяет `migrate deploy`, поэтому ошибка в миграции падает в CI, а не на проде.

### База, созданная раньше через `db push`

Если база уже существует (локальный `prisma/mastertut.db` или volume на сервере) и в ней ещё нет таблицы `_prisma_migrations`, baseline нужно **пометить применённым, не выполняя его SQL**, иначе Prisma попытается создать существующие таблицы.

Важно: `migrate resolve` подтверждает «эта база уже соответствует baseline». Если база откатана на более старую схему (например, T-001 без `Site.contract`/`Site.stats`), сначала выровняйте её аддитивно через `db push`, иначе приложение упадёт с `P2022: column does not exist`:

```bash
# 1. остановить приложение — дальше идут операции со схемой
docker compose --env-file .env.production -f docker-compose.prod.yml stop app

# 2. выровнять схему до текущей (только добавления, данные сохраняются)
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm --entrypoint "" app \
  pnpm exec prisma db push --skip-generate

# 3. пометить baseline применённым (SQL миграции не выполняется)
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm --entrypoint "" app \
  pnpm exec prisma migrate resolve --applied 20261025000000_init

# 4. запустить приложение: entrypoint выполнит migrate deploy (пока «No pending migrations»)
docker compose --env-file .env.production -f docker-compose.prod.yml up -d
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T app pnpm exec prisma migrate status
```

Локально то же самое: `pnpm db:push`, затем `DATABASE_URL="file:./mastertut.db" pnpm exec prisma migrate resolve --applied 20261025000000_init`.

Проверка состояния: `pnpm exec prisma migrate status` → `Database schema is up to date!`

`prisma migrate reset` удаляет все данные и предназначен только для локальной dev-базы.

### Обновление с версии T-001 (одиночные мастера)

В базах до T-002 остались сайты со старыми вертикалями (`plumber`, `electrician`, `moving`) и раскладками (`classic`, `bold`, `minimal`). Новый код такие значения не парсит: страница отдала бы 500.

Порядок обновления: `stop app` → `db push` (шаг 2 выше) → `migrate resolve` → `up -d --build` → `legacy:migrate` → при необходимости `pnpm seed`.

```bash
# показать план, ничего не меняя
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T app pnpm legacy:migrate --dry-run

# применить: маппинг вертикалей, очистка design, снятие с публикации
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T app pnpm legacy:migrate
```

Что делает `scripts/migrate-legacy.ts`:

- вертикаль: `plumber`/`electrician` → `plumbing_system`, `moving` → `house`, неизвестная → `renovation` (в лог попадает каждая замена);
- `design`: оставляет только поля, известные новому движку, неизвестные раскладки/палитры/порядок секций отбрасываются — дальше стиль подбирается детерминированно по slug;
- `contract`/`stats`: невалидный JSON заменяется на `{}` (пустые блоки, без 500);
- переводит изменённые опубликованные сайты в `draft`: витрина отдаёт 404 вместо ошибки, админ открывает сайт и дозаполняет объекты, этапы и допуски, затем публикует заново.

Скрипт идемпотентен: повторный запуск выводит «Нечего мигрировать». Заявки, услуги, отзывы и фотографии не удаляются.

## Docker

```bash
cp .env.example .env
# Замените пароль и секрет в .env
docker compose up -d --build
curl -f http://localhost:3000/api/health
```

Health возвращает HTTP 200 и `{"status":"ok"}`. Compose создаёт volumes `sqlite-data` для БД и `uploads` для фотографий. При старте контейнер выполняет `prisma migrate deploy` и применяет неприменённые миграции. Демо-контент не добавляется автоматически:

```bash
docker compose exec app pnpm seed
```

## Публикация в облаке

Для этого проекта нужен **один VPS с постоянным диском**. SQLite и загруженные фотографии хранятся локально, поэтому Vercel, Netlify и другие serverless-платформы без переписывания хранилища не подходят. Нельзя запускать несколько реплик приложения на общей SQLite.

Схема: VPS → Docker Compose → HTTPS reverse proxy → приложение. Сайты получают постоянные ссылки вида `https://mastera.example.ru/s/remont-kvartir`.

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
| `APP_URL` | Публичный origin без завершающего `/`; используется в canonical, sitemap, robots, JSON-LD и настройке Secure cookie |
| `COOKIE_SECURE` | Необязательно: `true`/`false` принудительно; по умолчанию определяется по HTTPS в `APP_URL` |
| `TELEGRAM_BOT_TOKEN` | Токен бота от `@BotFather`; без него уведомления не отправляются |
| `TELEGRAM_CHAT_ID` | Необязательно: общий chat ID, если у сайта не задан собственный |
| `TELEGRAM_WEBHOOK_SECRET` | Случайный секрет для проверки запросов Telegram webhook |

### Заявки в Telegram

1. Создайте бота у `@BotFather` командой `/newbot` и скопируйте токен.
2. Добавьте в `.env` или `.env.production`:

```env
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_WEBHOOK_SECRET=случайная-строка
```

`TELEGRAM_WEBHOOK_SECRET` можно создать командой `openssl rand -hex 32`.
3. Перезапустите приложение. При старте контейнер автоматически регистрирует webhook `https://<APP_URL>/api/telegram/webhook`. Ручной запуск: `pnpm telegram:setup`.
4. Откройте бота в Telegram и отправьте `/start`. Бот ответит инструкцией и покажет `Chat ID` этого чата.
5. Вставьте ID в админке: сайт → вкладка **«Бизнес»** → **«Telegram chat ID для заявок»**. Для всех сайтов без собственного ID можно задать общий `TELEGRAM_CHAT_ID` в `.env`.

Для группы добавьте бота в группу и отправьте `/start` там — бот вернёт отрицательный chat ID группы. Повторный `/start` сообщает, что чат уже подключён.

После отправки формы заявка сначала сохраняется в SQLite, затем уходит в Telegram выбранного сайта. Ошибка Telegram не отменяет заявку: она остаётся в админке, а в лог пишется номер с маской. Статус подключения виден на главной странице админки.

Без `ADMIN_PASSWORD` и `SESSION_SECRET` production не пропускает вход. Значения по умолчанию `admin` и development secret предназначены только для локальной разработки.

## Ключевые модули и функции

### Вертикали — данные, а не код

- `lib/verticals/types.ts` — тип `VerticalConfig`.
- `lib/verticals/{slug}.ts` — одна вертикаль: подпись, `schemaType`, `priceUnit`, услуги по умолчанию, hero-шаблоны, FAQ, блоки доверия, этапы.
- `lib/verticals/index.ts` — реестр `verticals` (мапа slug → конфиг), `getVertical(slug)`, `verticalLabels`, `verticalServices`.
- `lib/verticals/schema.ts` — zod-схема конфига, проверяет данные в `POST /api/admin/sites` и в тестах.

Как добавить вертикаль:

1. Создать `lib/verticals/my_trade.ts` с `export const myTrade: VerticalConfig = { slug: "my_trade", ... }` (минимум 3 услуги, 3 hero-шаблона с `{city}` и `{service}`, 3 этапа, 2 FAQ, 3 блока доверия).
2. Добавить одну строку в реестр `lib/verticals/index.ts`.

Больше ничего менять не нужно: zod-enum направлений (`verticalSlugs` в `lib/schema/site.ts`) выводится из реестра, подписи, услуги по умолчанию, этапы, FAQ и преимущества нового сайта берутся из конфига при создании.

Старые значения T-001 (`plumber`, `electrician`, `moving`) API принимает и приводит к актуальным (`normalizeVertical` в `lib/verticals/index.ts`): вкладка админки, открытая до деплоя, не ломает создание сайта. Селект направления дополнительно подставляет первый доступный вариант, если в состоянии осталось несуществующее значение, — иначе `<select>` показывал бы один пункт, а отправлял другой. Тест `tests/verticals.test.ts` проверяет, что файлов ровно столько же, сколько записей в реестре, и что каждая конфигурация валидна.

### Данные и контракт сайта

`lib/schema/site.ts` — единственный контракт входных данных:

- Поля сайта: `slug`, `vertical`, `business`, `seo`, `design`, `faq`, `contract`, `stats`, `services`, `advantages`, `reviews`, `photos`, `projects`, `stages`, `trustDocs`.
- `contract` — `{ guaranteeYears, guaranteeText, paymentTerms, workTerms }` (блок «Гарантии и договор»).
- `stats` — `{ objectsDone, yearsOnMarket, teamSize, districts[] }` (счётчики и `areaServed` в schema.org).
- `projects[]` — `{ title, district, areaM2, budgetFrom, budgetTo, durationDays, year, description, coverUrl, beforeUrl, afterUrl, photos[] }`; объект без `coverUrl` не пройдёт публикацию.
- `stages[]` — `{ title, description, duration }` — таймлайн этапов.
- `trustDocs[]` — `{ title, text, imageUrl }` — «Допуски и документы».

`lib/site.ts` — `siteInclude` (включает `projects.photos`, `stages`, `trustDocs`), `toSiteView(record)` и `templateText(text, site)` для подстановки `{city}` и `{service}`.

### Движок уникальности

`lib/design/seed.ts`:

- `hashInt` — FNV-1a; `pick`, `shuffleStable` — детерминированная выборка.
- `resolveDesign(slug, override)` возвращает `layout` (`portfolio | trust | price`), `palette`, `fontPair`, `accentHue`, `projectsLayout` (`grid | masonry | slider`), `heroStyle` (`photo | numbers | price`) и `sectionOrder`.
- Порядок фиксирован: `hero` первый, `projects` второй, `contacts` последний; между ними `shuffleStable` из `services, stages, prices, trust, reviews, faq, cta`.
- Раскладка `price` всегда использует слайдер объектов.
- `Math.random()` в рендере запрещён: один slug даёт байт-в-байт одинаковый HTML.

Любое измерение можно зафиксировать в админке на вкладке «Дизайн» (`design` в БД).

### Публичный рендер

`components/site/site-renderer.tsx` — три раскладки:

- **portfolio** — тёмная, крупный объект на первом экране, сетка объектов 2 колонки, счётчики.
- **trust** — светлая, документальная: гарантии, договор, допуски, этапы; объекты сеткой 3 колонки.
- **price** — светлая, вилка цен таблицей на первом экране, объекты слайдером, CTA «Рассчитать смету» трижды.

Устойчивость к неполным данным: 1 или 12 объектов, отсутствие `beforeUrl`/`afterUrl`, отсутствие бюджета, отсутствие фото (плейсхолдер с инициалами вместо битой картинки).

`components/site/before-after.tsx` — слайдер «до/после» на CSS `clip-path` + нативный `input[type=range]`; работает мышью и пальцем, без сторонних библиотек. С одним фото рендерится обычное изображение.

`app/(public)/s/[slug]/projects/[id]/page.tsx` — страница объекта: обложка, бюджет, площадь, срок, год, описание, «до/после», галерея, отзыв по объекту, форма заявки.

### Публикация

`lib/validate.ts` → `validatePublication(site)` возвращает `{ blockers, warnings }`.

Блокеры: нет города, нет корректного телефона, нет услуг, нет объекта с `coverUrl`, пустые `seo.title` или `seo.description`.

Предупреждения (не блокируют): меньше 3 объектов, меньше 3 отзывов, нет этапов, нет документов в «Допусках», ни у одного объекта нет пары «до/после», у главного экрана нет фото.

Блокеры возвращает `POST /api/admin/sites/{id}/publish` (HTTP 422 со списком), предупреждения — в успешном ответе `{ ok: true, status: "published", warnings: [...] }` и в панели готовности редактора.

### SEO

`lib/seo.ts` → `structuredData(site)` собирает JSON-LD:

- `@type` берётся из `VerticalConfig.schemaType` (`GeneralContractor`, `RoofingContractor`, `HomeAndConstructionBusiness`, `Plumber`).
- Каждая услуга — отдельный `Service` с `areaServed` по городу и районам из `stats.districts`.
- Отзывы — `Review` внутри бизнес-узла. `AggregateRating` не добавляется: самооценка через разметку нарушает правила Google.
- `FAQPage`, если FAQ не пустой.
- `og:image` и `image` — `seo.ogImage`, иначе обложка первого объекта (абсолютный URL).

## API / интерфейсы

| Метод и путь | Назначение |
|---|---|
| `GET /api/health` | `200 {"status":"ok"}` |
| `POST /api/leads` | заявка с публичного сайта; ратлимит 5/IP/минуту, запись в `Lead`, уведомление в Telegram |
| `POST /api/upload` | загрузка фото (JPG/PNG/WebP ≤ 5 МБ) → WebP 1600 px в `public/uploads/{siteId}/` |
| `POST /api/admin/sites` | создать сайт: slug, название, вертикаль; контент по умолчанию из `VerticalConfig` |
| `PUT /api/admin/sites/{id}` | сохранить весь сайт: бизнес, SEO, дизайн, contract/stats, услуги, проекты, этапы, документы, отзывы, фото |
| `POST /api/admin/sites/{id}/publish` | публикация с проверкой блокеров; в ответе `warnings` |
| `POST /api/admin/sites/{id}/unpublish` | снять с публикации |
| `POST /api/admin/sites/{id}/clone` | копия сайта со всеми объектами, этапами и документами (без заявок) |
| `POST /api/telegram/webhook` | приём `/start` и привязка chat ID |

Телефон хранится и передаётся по API в формате E.164 (`+` и 8–15 цифр) и принимается в любой стране:

| Ввод | Хранится | В UI |
|---|---|---|
| `8 900 000-00-00`, `+7 (900) 000 00 00`, `9000000000` | `+79000000000` | `+7 900 000-00-00` |
| `+44 20 7946 0958` | `+442079460958` | `+442079460958` |
| `+995 555 123 456` | `+995555123456` | `+995555123456` |
| `+86 138 0013 8000` | `+8613800138000` | `+8613800138000` |

Правила (`lib/phone.ts`): 10 цифр без кода страны и 11 цифр с `7`/`8` считаются российскими; всё остальное — по коду страны, если цифр от 8 до 15 и номер не начинается с `0`. Латиница, кириллица, добавочные (`доб.`, `ext.`) и несколько `+` отклоняются. Российские номера в UI группируются, остальные показываются каноническим E.164. В логах — только маска (`maskPhone`).

## Как добавить объект

1. Админка → сайт → вкладка **«Объекты»** → **«+ Добавить объект»**.
2. Заполнить название, район, площадь, бюджет «от»/«до», срок в днях, год, описание.
3. Загрузить обложку (обязательна для публикации), при наличии — фото «до» и «после» и галерею.
4. «Сохранить изменения» → «Опубликовать».

Объект появится в блоке «Объекты» и на отдельной странице `/s/{slug}/projects/{id}` (ссылка «Смотреть объект»), а его обложка станет `og:image`, если `seo.ogImage` не задан.

## Как опубликовать сайт

1. Войти в `/admin` паролем из `ADMIN_PASSWORD`.
2. «Новый сайт»: название, slug, вертикаль. Услуги, этапы, FAQ и преимущества подставятся из вертикали.
3. Заполнить город и телефон (вкладка «Бизнес»), добавить хотя бы один объект с обложкой, заполнить SEO title и description.
4. Панель готовности над вкладками показывает блокеры (публикация невозможна) и предупреждения (публиковать можно).
5. «Сохранить изменения» → «Опубликовать» → «Скопировать ссылку» и отправить клиенту `/s/{slug}`.

Кнопка «Клонировать» создаёт черновик с новым slug; заявки не копируются. Админка единая: все сайты и входящие заявки доступны только владельцу пароля.

## Проверки

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium   # один раз
pnpm test:e2e
```

Vitest использует отдельную SQLite `test.db`. Playwright поднимает dev server на порту 3100 и использует `e2e.db`; повторный запуск не трогает основную БД. Если Chromium уже установлен отдельно, путь можно указать через `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

Что покрыто: `phone.test.ts` (контракт телефона), `leads.test.ts` (приём заявок), `verticals.test.ts` (8 валидных вертикалей, только один файл на вертикаль), `publish.test.ts` (каждый блокер и два предупреждения), `render.test.tsx` (3 раскладки × 1 и 12 объектов, плейсхолдер без обложки), `beforeafter.test.tsx` (слайдер только при двух фото), `seed.test.ts` (детерминизм, ≥3 раскладки/палитры, фиксированный порядок секций), `seo.test.ts` (schemaType, Service, отсутствие AggregateRating, og:image), `smoke.spec.ts` (логин → создание сайта → объект с загрузкой фото → публикация → заявка → лид в админке).

## Ограничения MVP

- In-memory rate limit: 5 заявок/IP/минуту, сбрасывается при перезапуске и не синхронизируется между репликами.
- Один процесс и SQLite рассчитаны на один небольшой экземпляр, не на горизонтальное масштабирование.
- Каталога товаров с остатками, калькулятора по параметрам, кабинета клиента, биллинга, автоматических доменов/SSL, LLM-генерации и CRM-интеграций нет и не планируется в этой итерации.
- Публичные URL фото разрешены для контента; Next Image не применяется к произвольным внешним origin.

## Зависимости

`sharp` обязателен для ресайза/конвертации фото и генерации демо-изображений в seed. `zod` — общий контракт внешних и JSON-данных, включая конфиги вертикалей. Prisma/Next/React/Tailwind заданы стеком. Dev-зависимости обслуживают обязательные проверки: Vitest + jsdom + Testing Library, Playwright, TypeScript, ESLint, tsx для seed; `@vitejs/plugin-react` обеспечивает JSX в Vitest, `@eslint/eslintrc` подключает Next-конфиг к ESLint 9 flat config.

## Changelog

- 2026-10-25 — [Changed]: схема БД переведена на `prisma migrate`. Baseline `20261025000000_init` снят с текущей схемы (`prisma migrate diff --from-empty`), существующие базы помечаются `migrate resolve --applied`. `docker-entrypoint.sh`, Vitest и Playwright применяют `prisma migrate deploy` вместо `prisma db push`; добавлены скрипты `db:deploy`, `db:migrate` и `legacy:migrate`; `POST/PUT /api/admin/sites` нормализует вертикали T-001, enum отвечает русским сообщением; телефон принимается в E.164 любой страны (`+44…`, `+995…`, `+86…`), российская запись по-прежнему понимается без кода страны (перевод сайтов эпохи T-001 в черновики с маппингом вертикалей и очисткой `design`).

- 2026-10-25 — [Changed]: генератор переведён на подрядную вертикаль (T-002). Восемь вертикалей как данные (`lib/verticals`), модели `Project`/`ProjectPhoto`/`Stage`/`TrustDoc`, поля `Site.contract`/`Site.stats`, `Review.projectId`. Новые раскладки `portfolio | trust | price` вместо `classic | bold | minimal`, новые измерения движка `projectsLayout` и `heroStyle`. Блоки объектов, этапов, гарантий, допусков, вилки цен, счётчиков и слайдер «до/после». Публикация блокируется без объекта с обложкой и показывает предупреждения. JSON-LD по типу подрядчика, `Service.areaServed`, без `AggregateRating`. `pnpm seed` создаёт три демо-сайта по 5 объектов с изображениями, сгенерированными sharp.

## Лицензия

MIT. См. [LICENSE](LICENSE).
