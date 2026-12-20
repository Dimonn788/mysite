# MusksApps — лендинг, чат и админ-панель Layero

В этом репозитории — сервис `musksapps/` для Layero:

| Папка | Домен | Что делает |
| --- | --- | --- |
| `musksapps/` | https://musksapps.layero.app | Лендинг студии, SPA-чат `/chat` (с тёмной темой и переключателем), админ-панель `/admin`, backend API `/api/*`, раздача собранного фронтенда |

Трекер переходов (`trakermusks.layero.app`) вынесен в отдельный репозиторий: **[Dimonn788/musksapps-tracker](https://github.com/Dimonn788/musksapps-tracker)**. `musksapps` обращается к нему по `TRACKER_URL` через прокси `/api/admin/tracker/*`, поэтому оба сервиса деплоятся на Layero независимо.

Стек: **React 19 + Vite 7 + TypeScript + Tailwind CSS 3.4** на фронтенде, **Node.js 22 + TypeScript + Express + PostgreSQL (`pg`)** на бэкенде. Без Supabase/Firebase и других BaaS, без WebSocket и long polling.

---

## Структура репозитория

```text
.
├── musksapps/                     # приложение musksapps.layero.app
│   ├── Dockerfile                 # multi-stage: frontend build → dist, backend → dist-server
│   ├── layero.json                # { "runtime": "docker" }
│   ├── .env.example
│   ├── index.html                 # SEO, canonical/OG на https://musksapps.layero.app
│   ├── public/                    # favicon, OG-обложка, скриншоты кейсов
│   ├── src/                       # SPA: лендинг, /chat, /admin/*
│   │   ├── content.ts             # тексты, цены, source-хелперы
│   │   ├── theme.tsx              # ThemeProvider, useTheme, localStorage «musk-theme»
│   │   ├── components/            # лендинг, ThemeToggle, ChatLink, иконки
│   │   ├── admin/                 # AdminAuth, AdminLayout
│   │   ├── pages/                 # LandingPage, ChatPage, AdminLoginPage, AdminRequestsPage, AdminLinksPage
│   │   └── lib/                   # api.ts, config.ts
│   └── server/                    # Express API
│       ├── index.ts               # запуск, миграции, статика
│       ├── app.ts                 # сборка Express-приложения
│       ├── config.ts              # переменные окружения
│       ├── db.ts                  # pg Pool + автоматические миграции
│       ├── auth.ts                # подписанная админ-сессия, CSRF, хэши
│       ├── telegram.ts            # исходящий sendMessage + экранирование HTML
│       ├── routes/chat.ts         # /api/chat/*
│       ├── routes/admin.ts        # /api/admin/*, прокси трекера
│       ├── scripts/hash-password.ts
│       └── tests/api.test.ts
```

Трекер живёт в отдельном репозитории [Dimonn788/musksapps-tracker](https://github.com/Dimonn788/musksapps-tracker) (свой `Dockerfile`, `layero.json`, `.env.example`, `src/` и `test/`).

---

## Быстрый старт локально

Нужны Node.js 22 (минимум 20.19) и PostgreSQL 14+ (подойдёт внешний Neon/Supabase или локальный Postgres).

### 1. musksapps

```bash
cd musksapps
npm install
cp .env.example .env        # заполнить значения (см. ниже)
npm run dev                 # Vite на :5173 + Express API на :8080 (Vite проксирует /api)
```

Для локального http в `.env` обязательно задайте `COOKIE_SECURE=false` и `PORT=8080` (Vite проксирует `/api` на `127.0.0.1:8080`).

Production-подобный запуск:

```bash
npm run build               # dist/ (SPA) + dist-server/ (API)
npm start                   # node dist-server/index.js, слушает 0.0.0.0:${PORT:-8080}
```

### 2. tracker (отдельный репозиторий)

```bash
git clone https://github.com/Dimonn788/musksapps-tracker.git tracker
cd tracker
npm install
cp .env.example .env        # заполнить значения
npm run dev                 # локально удобно указать PORT=8081
```

Если локально tracker работает на `:8081`, то в `musksapps/.env` укажите:

```env
TRACKER_URL=http://127.0.0.1:8081
TRACKER_ADMIN_TOKEN=<тот же токен, что в tracker/.env>
```

и в `tracker/.env`:

```env
PORT=8081
PUBLIC_TRACKER_URL=http://127.0.0.1:8081
MAIN_SITE_URL=http://127.0.0.1:8080
```

На Layero у каждого сервиса свой домен и свой `PORT`, поэтому `PUBLIC_TRACKER_URL` можно не задавать — по умолчанию используется `https://trakermusks.layero.app`.

---

## Переменные окружения

### `musksapps/.env`

| Переменная | Обязательна | Описание |
| --- | --- | --- |
| `PORT` | нет | Порт HTTP-сервера, по умолчанию `8080`. Сервер слушает `0.0.0.0`. |
| `DATABASE_URL` | да | Строка подключения PostgreSQL. При `sslmode=require` SSL включается автоматически; можно форсировать `DATABASE_SSL=true`. |
| `SESSION_SECRET` | да | Секрет подписи админ-cookie и CSRF-токенов, минимум 32 символа. |
| `ADMIN_LOGIN` | да | Логин единственного администратора. |
| `ADMIN_PASSWORD_HASH` | да | bcrypt-хэш пароля. Получить: `npm run hash-password -- "пароль"`. |
| `TELEGRAM_BOT_TOKEN` | нет* | Токен отдельного бота-отправителя из `@BotFather`. |
| `TELEGRAM_ADMIN_CHAT_ID` | нет* | ID чата владельца; можно несколько через запятую: `123,456`. |
| `PUBLIC_SITE_URL` | нет | По умолчанию `https://musksapps.layero.app`. Используется в кнопке «Открыть заявку». |
| `TRACKER_URL` | нет | По умолчанию `https://trakermusks.layero.app`. Адрес tracker для прокси. |
| `TRACKER_ADMIN_TOKEN` | нет** | Общий Bearer-секрет с tracker. |
| `COOKIE_SECURE` | нет | `true` в production (HTTPS). По умолчанию `true` при `NODE_ENV=production`, иначе `false`. |

\* Если Telegram не настроен, заявки и чат работают, но в `notification_log` и админке будет ошибка «Telegram: ошибка отправки» с кнопкой повторной отправки.  
\** Если токен не задан, раздел «Переходы» в админке вернёт понятную ошибку «Сервис переходов не настроен».

### tracker (`musksapps-tracker/.env`)

| Переменная | Обязательна | Описание |
| --- | --- | --- |
| `PORT` | нет | Порт, по умолчанию `8080`. |
| `DATABASE_URL` | да | PostgreSQL для таблиц трекера (можно отдельная база или отдельная схема). |
| `TRACKER_ADMIN_TOKEN` | да | Bearer-токен для `/api/admin/*`, минимум 16 символов. Тот же, что в `musksapps`. |
| `MAIN_SITE_URL` | нет | Куда редиректит `/`, по умолчанию `https://musksapps.layero.app`. |
| `IP_HASH_SALT` | да | Соль для SHA-256-хэширования IP. Сырой IP не хранится и не логируется. |
| `PUBLIC_TRACKER_URL` | нет | Для поля `short_url` в админ-API, по умолчанию `https://trakermusks.layero.app`. |

---

## Миграции

Отдельная команда не нужна: оба сервиса применяют идемпотентные миграции (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`) **автоматически при старте** — и в `npm run dev`, и в `npm start`/Docker.

**musksapps:** `chat_sessions`, `requests`, `messages`, `notification_log`, `login_attempts` (+ индексы).  
**tracker:** `links`, `clicks`, `service_settings` (+ индексы).

---

## Администратор

- Публичной регистрации нет. Один администратор: `ADMIN_LOGIN` + `ADMIN_PASSWORD_HASH`.
- Сгенерировать хэш (bcrypt, 12 раундов):

```bash
cd musksapps
npm run hash-password -- "надёжный-пароль-от-12-символов"
```

Скрипт выведет строку `ADMIN_PASSWORD_HASH=...` — скопируйте её в `.env` или в переменные Layero. Сам пароль нигде не сохраняется.

- Вход: `/admin/login`. Сессия — подписанная HMAC-SHA256 HttpOnly Secure SameSite=Lax cookie `musk_admin` на 7 дней.
- Для всех изменяющих запросов `/api/admin/*` (кроме `login`) обязателен заголовок `X-CSRF-Token`; токен возвращается в `POST /api/admin/login` и `GET /api/admin/me`, хранится только в памяти вкладки.
- Rate limit логина: 5 попыток в минуту на IP (попытки хранятся в БД как SHA-256-хэш IP).

---

## Telegram-бот

Бот используется **только как отправщик** через Bot API `sendMessage`: long polling и webhook не нужны, конфликта с другими ботами проекта нет.

1. В Telegram откройте **@BotFather** → `/newbot` → создайте **отдельного** бота (не `@Horiz4nSMPbot`) → скопируйте токен в `TELEGRAM_BOT_TOKEN`.
2. Напишите этому боту `/start` (или добавьте его в нужный чат/группу администратором).
3. Узнайте `chat_id` владельца: откройте `https://api.telegram.org/bot<ТОКЕН>/getUpdates` и возьмите `message.chat.id` (либо используйте @userinfobot). Для нескольких получателей перечислите ID через запятую в `TELEGRAM_ADMIN_CHAT_ID`.
4. При создании новой заявки backend отправляет:

```text
🔔 Пришёл заказ: Услуга «Лендинги»
Клиент: Анна · @anna_dev
Сообщение: «Нужен лендинг для запуска курса…»
Заявка #1 — ответь!!
```

с inline-кнопкой **«Открыть заявку»** → `https://musksapps.layero.app/admin/requests/1`.

- Пользовательский текст экранируется для `parse_mode: HTML`; сообщение обрезается до 300 символов.
- Таймаут запроса к Telegram — 8 секунд на чат.
- Если отправка не удалась, заявка всё равно сохраняется, ошибка пишется в `notification_log`, в карточке заявки появляется блок **«Telegram: ошибка отправки»** с кнопкой **«Отправить ещё раз»** (`POST /api/admin/requests/:id/notify`).

---

## Сценарий работы

1. Клиент нажимает CTA на лендинге: «Обсудить» на карточке услуги, «Обсудить проект» на кейсе/тарифе или общую кнопку. `ChatLink` вызывает `POST /api/chat/start` с `source: { type, id, title }`, путём страницы, referrer и UTM из URL, затем переходит на `/chat`. В URL source не передаётся; выбранная услуга показывается в чате, и её можно сменить.
2. Сервер создаёт/продолжает анонимную сессию: случайный токен в HttpOnly Secure SameSite=Lax cookie `musk_chat` (в БД хранится только SHA-256-хэш), `pending_source` и контекст страницы.
3. Прямое открытие `/chat` без cookie создаёт сессию с `source = { type: "direct", id: "direct", title: "Прямой переход" }`.
4. Первое сообщение (имя 1–80, контакт 2–120, текст 1–4000) создаёт заявку `new`, сохраняет source, page_url, referrer, UTM, и запускает Telegram-уведомление.
5. Следующие сообщения клиента добавляются в ту же открытую заявку. Если админ её закрыл, новое сообщение создаёт новую заявку в этом же чате с текущим source (имя/контакт переиспользуются) и новое уведомление.
6. Клиент может сменить услугу или выбрать «Своё» (`type: "custom"`): `PATCH /api/chat/source` обновляет `pending_source` сессии и source открытой заявки; закрытые заявки не меняются, следующая заявка создастся с новым выбором.
7. Клиент опрашивает `GET /api/chat/session` раз в **3.5 секунды**, только пока вкладка активна (`document.visibilityState`), с таймаутом запроса 20 секунд. Ответы админа и смены статуса появляются при следующем опросе.
8. Админка опрашивает список и открытую заявку раз в **5 секунд**, пока вкладка активна.
9. Rate limit сообщений клиента: не более 10 в минуту на сессию (считается по БД, не в памяти).

---

## API (кратко)

### musksapps

| Метод | Путь | Доступ | Назначение |
| --- | --- | --- | --- |
| `GET` | `/healthz` | публичный | `200 { status: "ok" }` |
| `POST` | `/api/chat/start` | публичный | старт/продолжение сессии, сохранить source и контекст |
| `GET` | `/api/chat/session` | cookie чата | состояние переписки и выбранный source, без id заявки |
| `PATCH` | `/api/chat/source` | cookie чата | сменить выбранную услугу или «Своё» |
| `POST` | `/api/chat/messages` | cookie чата | сообщение клиента; первое создаёт заявку |
| `POST` | `/api/admin/login` | публичный + rate limit | вход, выдаёт cookie и `csrfToken` |
| `POST` | `/api/admin/logout` | админ + CSRF | выход |
| `GET` | `/api/admin/me` | админ | текущий админ и `csrfToken` |
| `GET` | `/api/admin/requests` | админ | список, фильтры `status`, `q`; counts и unread |
| `GET` | `/api/admin/requests/:id` | админ | карточка заявки, помечает сообщения клиента прочитанными |
| `POST` | `/api/admin/requests/:id/messages` | админ + CSRF | ответ клиенту, статус → `answered` |
| `PATCH` | `/api/admin/requests/:id/status` | админ + CSRF | `new` / `in_progress` / `answered` / `closed` |
| `POST` | `/api/admin/requests/:id/notify` | админ + CSRF | повторная отправка в Telegram |
| `GET` | `/api/admin/overview` | админ | сводка по заявкам |
| `*` | `/api/admin/tracker/*` | админ (+ CSRF для изменений) | прокси к tracker с `Authorization: Bearer TRACKER_ADMIN_TOKEN` |

Ошибки API всегда в формате `{ "error": { "code": "...", "message": "..." } }`. Stack trace и внутренние детали наружу не отдаются.

### tracker

| Метод | Путь | Доступ | Назначение |
| --- | --- | --- | --- |
| `GET` | `/healthz` | публичный | `200 { status: "ok" }` |
| `GET` | `/` | публичный | 302 → `MAIN_SITE_URL`, клик с `code = "root"` |
| `GET` | `/r/:code` | публичный | 302 → `target_url` активной ссылки + клик; иначе HTML 404 в стиле MusksApps |
| `GET` | `/api/admin/links` | Bearer | список ссылок с `clicks_total`, `clicks_today`, `last_click_at` |
| `POST` | `/api/admin/links` | Bearer | создать ссылку: `title`, `code`, `target_url` |
| `PATCH` | `/api/admin/links/:id` | Bearer | изменить `title` / `target_url` / `is_active` / `code` |
| `DELETE` | `/api/admin/links/:id` | Bearer | удалить ссылку (клики остаются в статистике) |
| `GET` | `/api/admin/overview?days=14` | Bearer | всего / сегодня / 7 дней, график по дням, топ ссылок и referrer-доменов |

Ограничения трекера: `target_url` — только `http://` или `https://` ( `javascript:`, `data:`, `file:` и т. п. отклоняются); код — `[a-z0-9-_]{2,32}`, уникальный; зарезервированы `root`, `healthz`, `api`, `r`, `admin`. Хранятся referrer, user-agent, UTM и SHA-256-хэш IP с солью; сырой IP не хранится.

---

## Безопасность и качество

- Валидация на сервере: имя 1–80, контакт 2–120, сообщение/ответ 1–4000, `source.title` 1–160, source type из `service | case | plan | direct | custom`, размер JSON-тела — до 32 КБ.
- Только параметризованные SQL-запросы; динамические части (`IN (...)`, `SET`) собираются из проверенных полей и чисел.
- Сессии и CSRF: HttpOnly-cookie, `Secure` в production, `SameSite=Lax`, HMAC-подпись, `timingSafeEqual`.
- Rate limit: 10 сообщений/мин на чат-сессию, 5 попыток логина/мин на IP; счётчики в PostgreSQL.
- Клиент получает выбранный source (`type`, `id`, `title`) и сообщения переписки, но не id заявки, админские поля и внутренние заметки.
- Токены, пароли, cookie и тексты сообщений не логируются; в логах только метод, путь и имя ошибки.
- CSP-заголовки не задаются; включены `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`.
- Все анимации уважают `prefers-reduced-motion`; интерфейсы адаптивны на 360–1440 px.

---

## Тесты и сборка

```bash
cd musksapps
npm run typecheck
npm test                    # 18 тестов API: чат, смена source, заявка, Telegram, админка, CSRF, лимиты, прокси трекера
npm run build

cd ../musksapps-tracker
npm run typecheck
npm test                    # 10 тестов: редиректы, клики, админ-API, запрет javascript:-URL, 404
npm run build
```

Тесты используют `pg-mem` (PostgreSQL-совместимый движок в памяти) и не требуют поднятой базы или доступа в интернет: Telegram и tracker в тестах подменяются. Production-код работает с реальным PostgreSQL через `pg`.

---

## Деплой на Layero

Сервисы деплоятся из двух репозиториев как независимые сервисы с `runtime: docker` (`layero.json` лежит в корне каждого проекта):

| Сервис | Репозиторий | Root directory | Домен | Health |
| --- | --- | --- | --- | --- |
| musksapps | `Dimonn788/mysite` | `musksapps` | https://musksapps.layero.app | `GET /healthz` |
| tracker | `Dimonn788/musksapps-tracker` | `.` | https://trakermusks.layero.app | `GET /healthz` |

> Важно: для сервиса tracker подключайте именно репозиторий `musksapps-tracker` — в нём корне `Dockerfile` и `layero.json` трекера. Для musksapps — репозиторий `mysite` с root directory `musksapps`.

1. Создайте PostgreSQL (Layero или внешний Neon/Supabase), возьмите `DATABASE_URL`. Для tracker можно использовать отдельную базу или отдельную схему.
2. Задайте переменные окружения из `.env.example` в панели Layero. Секреты (`TELEGRAM_BOT_TOKEN`, `TRACKER_ADMIN_TOKEN`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `IP_HASH_SALT`) храните только в env, не в `layero.json` и не во фронтенде.
3. Один и тот же `TRACKER_ADMIN_TOKEN` укажите в обоих сервисах. `TRACKER_URL=https://trakermusks.layero.app`, `PUBLIC_SITE_URL=https://musksapps.layero.app`, `COOKIE_SECURE=true`.
4. Задеплойте `musksapps` и `tracker`. При старте контейнеры сами применят миграции и начнут слушать `0.0.0.0:${PORT:-8080}`.
5. Проверьте `https://musksapps.layero.app/healthz` и `https://trakermusks.layero.app/healthz` → оба должны вернуть `200`.

Dockerfile для `musksapps`: multi-stage `frontend build → dist`, `backend build → dist-server`, в runtime копируются `dist`, `dist-server`, `node_modules` (prod) и `package.json`; `CMD ["node", "dist-server/index.js"]`.  
Dockerfile для `tracker`: multi-stage TypeScript build → `dist`, runtime `CMD ["node", "dist/index.js"]`.

Layero Free может «засыпать»: WebSocket и длинные соединения не используются. Чат опрашивает сервер раз в 3.5 с, админка — раз в 5 с, только при активной вкладке; все `fetch` имеют таймаут 20–25 секунд и понятные состояния загрузки/ошибки с кнопкой повтора. После пробуждения сервиса сессии и заявки сохраняются в PostgreSQL.

---

## Как проверить основной сценарий

1. Откройте `https://musksapps.layero.app`, нажмите «Обсудить →» на карточке услуги (например, «Лендинги») или «Обсудить проект» на тарифе. Откроется `/chat`; в адресной строке нет `source`, в тексте страницы — тоже.
2. Заполните «Как к вам обращаться», «Контакт для связи», сообщение и отправьте. Появится сообщение клиента и плашка «Заявка принята. Отвечу здесь же в чате». В Telegram владельцу придёт уведомление «Пришёл заказ: Услуга «Лендинги»…» с кнопкой «Открыть заявку».
3. Откройте `/admin/login`, войдите. В разделе «Заявки» появится обращение с бейджем непрочитанных; откройте его — видны источник «Услуга «Лендинги»», контакт, страница входа и переписка. Напишите ответ и нажмите Enter.
4. Вернитесь в чат клиента: в течение ~3.5 секунды ответ появится слева в молочном пузыре. Статус заявки в админке станет «Отвечена».
5. Откройте `/admin/links`, создайте ссылку (например, код `tg-test`, цель `https://example.com`). Перейдите по `https://trakermusks.layero.app/r/tg-test` — произойдёт редирект и счётчик увеличится на 1. Откройте `https://trakermusks.layero.app/` — редирект на musksapps и клик `root` тоже учитывается в статистике.
6. Нажмите «Обновить» в разделе «Переходы»: общий счётчик, «Сегодня», график за 14 дней, топ ссылок и referrer-домены обновятся.
7. Нажмите переключатель темы (солнце/луна) в шапке лендинга, чата или админки — весь интерфейс переключится на тёмную тему без перезагрузки; после reload выбранная тема сохранится. Кнопка «Изменить» в чате отсутствует, а список услуг открывается нажатием на «Вы выбрали: … ⌄».

---

## Тёмная тема и интерфейс чата

- Тема переключается кнопкой с солнцем/луной: в шапке лендинга (десктоп и мобильное меню), в верхней тёмной шапке чата, в сайдбаре/мобильной шапке админки, на странице входа в админку и на 404.
- Выбор хранится в `localStorage` под ключом `musk-theme` (`light` / `dark`); при первом визите тема берётся из `prefers-color-scheme`, переключение мгновенное (без перезагрузки) и сохраняется после reload. Ранний inline-скрипт в `musksapps/index.html` выставляет класс `dark` на `<html>` до первой отрисовки, поэтому нет вспышки светлой темы.
- В Tailwind включён `darkMode: 'class'`. Светлые поверхности и текст управляются семантическими токенами в `src/styles.css` (`--milk`, `--paper`, `--ink`, `--text-dark`, `--text-muted`, `--line-light`, статусы `--ok-*`, `--warn-*`, `--req-*`, градиенты карточек и теней); в `html.dark` они получают тёмные значения. Тёмные секции лендинга, шапки, сайдбар админки и тёмные акцентные карточки обёрнуты в `.palette-ink`, чтобы сохранять исходную фирменную палитру (`ink #0F1115`, `milk #F7F1E6`, `sky #9BD8FF`, `musk #FFB35C`) в обеих темах.
- В чате нет внутренней шапки с названием и подзаголовком: выбранная услуга показывается строкой «Вы выбрали: …» с шевронами сразу после названия — вся строка является кнопкой-переключателем списка услуг и пункта «Своё». Статус заявки («Заявка принята», «В работе», «Вам ответили», «Закрыта») или «Новый диалог» перенесён в верхнюю тёмную шапку чата (на мобильных — второй строкой внутри неё).
- При смене темы обновляется `color-scheme` (нативные скроллбары и контролы) и `meta[name="theme-color"]` (`#0F1115`).

---

## Контент и кастомизация

- Тексты, цены, названия кейсов, ссылки Telegram и source-хелперы — в `musksapps/src/content.ts`.
- Домены и SEO-мета (canonical, Open Graph, Twitter, JSON-LD) — в `musksapps/index.html` и `musksapps/.env`.
- Публичный адрес трекера для отображения коротких ссылок во фронтенде можно переопределить на этапе сборки: `VITE_TRACKER_URL=https://trakermusks.layero.app` (по умолчанию уже он).
- Кнопка «Открыть сайт» у кейса Horiz4nSMP ведёт на `https://horiz4nsmp.layero.app/?utm_source=musksapps` (поле `externalUrl` в `content.ts`).
- Ссылка-плашка «Хочешь сделать сайт? Обращайся — trakermusks.layero.app» в футере ведёт на трекер `https://trakermusks.layero.app`.
