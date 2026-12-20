# MusksApps — сайт digital-студии

Одностраничный сайт-портфолио студии **MusksApps**: сайты под ключ, лендинги, Telegram-боты и Mini Apps, веб-приложения и автоматизация.

Сделан на **React 19 + Vite 7 + TypeScript + Tailwind CSS 3.4**. Без бэкенда, тяжёлых 3D- и анимационных библиотек: только CSS-анимации, немного `IntersectionObserver` и собственные inline SVG-иконки.

## Запуск

```bash
npm install
npm run dev      # локальная разработка — http://localhost:5173
npm run build    # проверка типов + production-сборка в dist/
npm run preview  # предпросмотр production-сборки
```

Требуется Node.js 20.19+ (проверено на Node 22).

## Что где лежит

```text
index.html                  SEO-мета, Open Graph, Twitter Card, JSON-LD, Google Fonts
public/
  favicon.svg               SVG-favicon в фирменном стиле
  favicon-32.png            PNG-favicon 32×32
  apple-touch-icon.png      Иконка для iOS 180×180
  og-cover.png              Обложка Open Graph 1200×630
  cases/
    horiz4nsmp.webp         Реальный скриншот кейса Horiz4nSMP
    fitness-flow-placeholder.webp  Скриншот-заглушка для Fitness Flow
  site.webmanifest          Манифест сайта
  robots.txt
src/
  content.ts                ★ ВСЕ тексты, цены, ссылки, контакты и названия кейсов
  App.tsx                   Сборка страницы из секций
  styles.css                CSS-переменные палитры, компоненты, анимации, reduced-motion
  components/
    Header.tsx              Sticky-шапка + полноэкранное мобильное меню (Esc, focus trap)
    Hero.tsx                Первый экран с CSS/HTML-мокапом браузера и плавающими карточками
    Marquee.tsx             Бегущая строка направлений
    Services.tsx            6 услуг
    Cases.tsx               3 кейса: скриншот Horiz4nSMP, CSS-мокап Coffee Lab, заглушка Fitness Flow
    CaseMocks.tsx           CSS-мокапы интерфейсов (дашборд, лендинг кофейни, Telegram Mini App)
    Process.tsx             Таймлайн из 4 шагов
    Advantages.tsx          4 преимущества
    Pricing.tsx             3 тарифа
    Faq.tsx                 Аккордеон из 6 вопросов
    FinalCta.tsx            Финальный CTA-блок
    Footer.tsx              Футер
    Icons.tsx               Собственные inline SVG-иконки
    Logo.tsx                SVG-знак и горизонтальный логотип
    Reveal.tsx              Появление секций при скролле (IntersectionObserver)
    SectionHeader.tsx       Единый заголовок секции
tailwind.config.ts          Цвета из CSS-переменных, шрифты, тени, keyframes
```

## Что заменить перед публикацией

Практически весь контент собран в **`src/content.ts`**:

- `site.ctaUrl` — главная конверсия, сейчас `https://all.layero.app` (используется во всех основных CTA).
- `site.telegramHandle` / `site.telegramUrl` — заглушка `@musksapps` / `https://t.me/musksapps`.
- `site.siteUrl` — заглушка домена `https://musksapps.ru` (также замените `canonical`, `og:url`, `og:image`, `twitter:image` и JSON-LD в `index.html`).
- `site.year` — год в копирайте.
- **Цены** — все `priceFrom` у услуг и `pricingPlans` помечены комментариями `// заглушка`; текущие значения: лендинг от 1 500 ₽, сайт под ключ от 3 000 ₽, бот/приложение от 5 000 ₽. Цены также продублированы в FAQ и JSON-LD в `index.html`.
- **Хостинг и домен** — покупаются клиентом самостоятельно; это указано в FAQ, подписи под тарифами и в списке услуг.
- **Кейсы:**
  - `Horiz4nSMP` — реальный скриншот `public/cases/horiz4nsmp.webp` выводится крупным блоком во всю ширину карточки (`image.showcase: true`).
  - `Coffee Lab` — оставлен как CSS-мокап без растрового изображения.
  - `Fitness Flow` — заглушка: название и скриншот-заглушка `public/cases/fitness-flow-placeholder.webp` с плашкой «Заглушка · Скриншот проекта появится здесь». Чтобы заменить, положите реальный скриншот в `public/cases/`, обновите `image` (файл, `alt`, размеры) и уберите `placeholder: true`.
- Тексты секций, FAQ, преимуществ и финального CTA — рядом, в тех же экспортах.
- Порядок секций: Hero → бегущая строка → Услуги → Кейсы → **Цены** → Процесс → Почему MusksApps → FAQ → CTA → Футер.

## Дизайн и доступность

- Палитра и линии заданы CSS-переменными в `src/styles.css` (`--ink`, `--milk`, `--sky`, `--musk` и т. д.) и подключены к Tailwind.
- Шрифты: Unbounded (заголовки), Manrope (текст), JetBrains Mono (подписи) с системными fallback.
- Тёмные и молочные секции чередуются; визуал полностью построен на типографике, карточках и CSS-мокапах — без стоковых фото.
- Все CTA ведут на `https://all.layero.app` с `target="_blank"` и `rel="noreferrer"`.
- Анимации отключаются при `prefers-reduced-motion: reduce`; бегущая строка превращается в статичную строку с переносом.
- Мобильное меню закрывается по `Esc`, удерживает фокус внутри, возвращает фокус на кнопку и блокирует прокрутку фона (`inert`).
- Есть skip-link, видимый `:focus-visible`, семантические ориентиры, `aria-expanded` / `aria-controls` у аккордеонов и кнопок.
- Адаптив проверен на ширинах 360, 390, 768, 1024, 1296 и 1440 px: горизонтальной прокрутки нет.

## Деплой

`npm run build` создаёт статическую сборку в `dist/` — её можно разместить на Vercel, Netlify, Cloudflare Pages, GitHub Pages или любом статическом хостинге. Для SPA-роутинга настройки не нужны: сайт одностраничный, без клиентских маршрутов.
