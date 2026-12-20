/**
 * ─────────────────────────────────────────────────────────────
 *  MUSKAPPS · ЕДИНЫЙ ФАЙЛ КОНТЕНТА
 * ─────────────────────────────────────────────────────────────
 *  Здесь собраны все тексты, цены, ссылки и контакты.
 *  Цены, Telegram-ник и названия кейсов «Coffee Lab» / «Fitness Flow»
 *  — заглушки: замените их на свои значения перед публикацией.
 *  Домен сайта (siteUrl) также указан как заглушка.
 */

export type ServiceIcon =
  | 'landing'
  | 'pages'
  | 'bot'
  | 'app'
  | 'design'
  | 'support';

export type ProcessIcon = 'brief' | 'prototype' | 'code' | 'launch';

export type AdvantageIcon = 'wallet' | 'stack' | 'bolt' | 'chat';

export type CaseMock = 'dashboard' | 'coffee' | 'fitness';

export interface NavItem {
  label: string;
  href: string;
}

export interface Service {
  id: string;
  icon: ServiceIcon;
  title: string;
  description: string;
  priceFrom: string;
  ctaLabel: string;
}

export interface CaseDetail {
  task: string;
  solution: string;
  stack: string;
}

export interface CaseImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Показать скриншот крупным блоком во всю ширину карточки */
  showcase?: boolean;
  /** Пометить изображение как заглушку до появления реального скриншота */
  placeholder?: boolean;
}

export interface CaseItem {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  tags: string[];
  result: string;
  mock: CaseMock;
  mockAlt: string;
  /** Реальный скриншот проекта. Если не задан — рисуется CSS-мокап */
  image?: CaseImage;
  /** Публичная ссылка на работающий проект (необязательно) */
  externalUrl?: string;
  externalLabel?: string;
  /** Заглушка для кейсов 2 и 3 — замените на реальные данные */
  isPlaceholder?: boolean;
  details: CaseDetail;
}

export interface ProcessStep {
  number: string;
  icon: ProcessIcon;
  title: string;
  text: string;
}

export interface Advantage {
  icon: AdvantageIcon;
  index: string;
  title: string;
  text: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  priceFrom: string;
  priceSuffix?: string;
  features: string[];
  featured?: boolean;
  badge?: string;
  ctaLabel: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/* ── Основные настройки ─────────────────────────────────────── */

export const site = {
  name: 'MusksApps',
  /** Основной домен приложения: лендинг, чат и админ-панель */
  siteUrl: 'https://musksapps.layero.app',
  /** Трекер переходов: редиректит на основной домен и считает клики */
  trackerUrl: 'https://trakermusks.layero.app',
  /** Заглушка Telegram-ника */
  telegramHandle: '@musksapps',
  telegramUrl: 'https://t.me/musksapps',
  year: 2026,
  tagline: 'Digital-студия для тех, кто хочет расти',
} as const;

/** Источник обращения для чата. Клиент видит выбранный вариант и может его изменить. */
export interface ChatSource {
  type: 'service' | 'case' | 'plan' | 'direct' | 'custom';
  id: string;
  title: string;
}

export function serviceSource(service: Service): ChatSource {
  return { type: 'service', id: service.id, title: `Услуга «${service.title}»` };
}

export function caseSource(item: CaseItem): ChatSource {
  return { type: 'case', id: item.id, title: `Кейс «${item.title}»` };
}

export function planSource(plan: PricingPlan): ChatSource {
  return { type: 'plan', id: plan.id, title: `Тариф «${plan.name}»` };
}

export const customSource: ChatSource = { type: 'custom', id: 'custom', title: 'Своё' };

/** Общие кнопки на лендинге, не привязанные к конкретной карточке. */
export const generalSources: Record<'header' | 'hero' | 'finalCta' | 'footer' | 'cases', ChatSource> = {
  header: { type: 'direct', id: 'header', title: 'Кнопка «Обсудить проект» в шапке' },
  hero: { type: 'direct', id: 'hero', title: 'Кнопка «Хочу сайт» на первом экране' },
  finalCta: { type: 'direct', id: 'final-cta', title: 'Кнопка «Обсудить проект» в финальном блоке' },
  footer: { type: 'direct', id: 'footer', title: 'Кнопка «Обсудить проект» в футере' },
  cases: { type: 'direct', id: 'cases-bottom', title: 'Кнопка «Обсудим ваш проект» под кейсами' },
};

export const navItems: NavItem[] = [
  { label: 'Услуги', href: '#services' },
  { label: 'Кейсы', href: '#cases' },
  { label: 'Цены', href: '#pricing' },
  { label: 'Процесс', href: '#process' },
  { label: 'FAQ', href: '#faq' },
];

/* ── Hero ───────────────────────────────────────────────────── */

export const hero = {
  badge: 'Digital-студия · Сайты · Telegram-боты · Веб-приложения',
  title: {
    line1: 'Делаем сайты,',
    line2Before: 'которые',
    line2Accent: 'работают',
    line3: 'на тебя.',
  },
  subtitle:
    'MusksApps — студия, которая превращает идею в быстрый современный сайт: дизайн, вёрстка, запуск и поддержка. Без лишней бюрократии и с понятной ценой.',
  primaryCta: 'Хочу сайт',
  secondaryCta: 'Смотреть кейсы',
  secondaryHref: '#cases',
  facts: ['Запуск от 3 дней', 'Фиксированная смета', 'Поддержка после запуска'],
  mock: {
    ariaLabel:
      'Мокап сайта MusksApps: окно браузера с мини-лендингом, карточка Telegram-бота с доставленной заявкой и оценка скорости загрузки 98 из 100.',
    browserUrl: 'musksapps.layero.app',
    browserEyebrow: 'Digital-студия',
    browserTitle: ['Сайт, который', 'приводит клиентов'],
    browserText: 'Дизайн, вёрстка и запуск под ключ — от идеи до первых заявок.',
    browserPrimary: 'Хочу такой сайт',
    browserSecondary: 'Смотреть работы',
    browserCards: [
      { label: 'Лендинг', value: 'от 3 дней' },
      { label: 'Telegram-бот', value: '24/7' },
      { label: 'Заявки', value: '+38%' },
    ],
    telegramLabel: 'Telegram-бот',
    telegramTitle: 'Заявка доставлена',
    telegramMeta: 'Анна · сайт под ключ',
    telegramTime: 'сейчас',
    speedLabel: 'Скорость загрузки',
    speedValue: '98',
    speedMax: '/100',
  },
} as const;

/* ── Бегущая строка ─────────────────────────────────────────── */

export const marqueeItems = [
  'Лендинги',
  'Telegram-боты',
  'Интернет-магазины',
  'Веб-приложения',
  'Автоматизация',
  'Дизайн',
  'Поддержка',
];

/* ── Услуги ─────────────────────────────────────────────────── */

export const servicesSection = {
  kicker: '// ЧТО МЫ ДЕЛАЕМ',
  title: 'Услуги, которые приносят результат',
  description:
    'От первого экрана до работающей интеграции: выбирайте задачу — остальное берём на себя. Все этапы, сроки и стоимость фиксируем до старта.',
} as const;

export const services: Service[] = [
  {
    id: 'landing',
    icon: 'landing',
    title: 'Лендинги',
    description: 'Продающая страница под запуск продукта, услуги или мероприятия.',
    priceFrom: 'от 1 500 ₽', // заглушка
    ctaLabel: 'Обсудить',
  },
  {
    id: 'pages',
    icon: 'pages',
    title: 'Многостраничные сайты',
    description: 'Сайт компании или эксперта с понятной структурой и SEO-базой.',
    priceFrom: 'от 3 000 ₽', // заглушка
    ctaLabel: 'Обсудить',
  },
  {
    id: 'bots',
    icon: 'bot',
    title: 'Telegram-боты и Mini Apps',
    description: 'Заявки, запись, оплата, уведомления и личный кабинет прямо в Telegram.',
    priceFrom: 'от 3 000 ₽', // заглушка
    ctaLabel: 'Обсудить',
  },
  {
    id: 'webapps',
    icon: 'app',
    title: 'Веб-приложения',
    description: 'Личные кабинеты, дашборды, CRM и внутренние сервисы под ваши задачи.',
    priceFrom: 'от 5 000 ₽', // заглушка
    ctaLabel: 'Обсудить',
  },
  {
    id: 'design',
    icon: 'design',
    title: 'Дизайн и редизайн',
    description: 'Современный UI/UX, который хочется открыть ещё раз.',
    priceFrom: 'от 2 000 ₽', // заглушка
    ctaLabel: 'Обсудить',
  },
  {
    id: 'support',
    icon: 'support',
    title: 'Поддержка и развитие',
    description: 'Обновления, правки, помощь с хостингом и мониторинг после запуска.',
    priceFrom: 'от 500 ₽/мес', // заглушка
    ctaLabel: 'Обсудить',
  },
];

/* ── Кейсы ──────────────────────────────────────────────────── */

export const casesSection = {
  kicker: '// ИЗБРАННЫЕ РАБОТЫ',
  title: 'Проекты, которыми гордимся',
  description:
    'Не просто красивые картинки, а интерфейсы, которые решают конкретные задачи: принимают заявки, записывают клиентов и показывают цифры в реальном времени.',
} as const;

export const cases: CaseItem[] = [
  {
    id: 'horiz4nsmp',
    number: '01',
    title: 'Horiz4nSMP',
    category: 'Minecraft-сервер · веб + Telegram',
    summary: 'Live-дашборд Minecraft-сервера и Telegram-бот для заявок.',
    description:
      'Онлайн-статус сервера, ключевые метрики и лента заявок в одном тёмном интерфейсе. Telegram-бот принимает анкеты и мгновенно присылает уведомления администрации.',
    tags: ['React', 'Telegram Bot', 'RCON', 'PostgreSQL'],
    result: 'Онлайн-статус и заявки — в одном окне, без ручных опросов и таблиц.',
    mock: 'dashboard',
    mockAlt:
      'Тёмный дашборд Horiz4nSMP с красными акцентами: график TPS, онлайн игроков, пинг и список последних заявок.',
    image: {
      src: '/cases/horiz4nsmp.webp',
      alt: 'Скриншот сайта Horiz4nSMP: тёмная страница мониторинга «Сервер под контролем» с онлайном, IP сервера и статусом сервера.',
      width: 1600,
      height: 702,
      showcase: true,
    },
    externalUrl: 'https://horiz4nsmp.layero.app/?utm_source=musksapps',
    externalLabel: 'Открыть сайт',
    details: {
      task: 'Собрать статус Minecraft-сервера и поток заявок в один живой интерфейс, чтобы администрация не собирала данные вручную.',
      solution:
        'Спроектировали дашборд с онлайн-метриками, графиком TPS и лентой заявок. Telegram-бот принимает анкеты, сохраняет их в базу и отправляет уведомления в чат администрации.',
      stack: 'React, TypeScript, Telegram Bot API, RCON, PostgreSQL',
    },
  },
  {
    id: 'coffee-lab',
    number: '02',
    title: 'Coffee Lab', // заглушка — замените на реальное название
    category: 'Кофейня · лендинг с записью',
    summary: 'Лендинг кофейни с онлайн-записью.',
    description:
      'Тёплая молочная страница с атмосферой кофейни, понятным меню и записью на утренние слоты. Без телефонов и длинных переписок.',
    tags: ['Лендинг', 'Дизайн', 'Анимации'],
    result: 'Гость выбирает напиток и время — без звонков и переписок.',
    mock: 'coffee',
    mockAlt:
      'Молочный лендинг кофейни Coffee Lab: крупный заголовок, чашка кофе и карточки напитков с ценами.',
    isPlaceholder: true,
    details: {
      task: 'Показать атмосферу кофейни и упростить запись на утренние слоты.',
      solution:
        'Сделали лендинг с крупной типографикой, карточками напитков и короткой формой записи. Анимации аккуратные: поддерживают настроение, но не мешают выбрать столик.',
      stack: 'React, TypeScript, Tailwind CSS, CSS-анимации',
    },
  },
  {
    id: 'fitness-flow',
    number: '03',
    title: 'Fitness Flow', // заглушка — замените на реальное название
    category: 'Фитнес · Telegram Mini App',
    summary: 'Telegram Mini App для тренировок.',
    description:
      'Расписание, отметки о выполнении и наглядный прогресс — всё внутри Telegram. Приложение открывается в один тап и не требует установки.',
    tags: ['Mini App', 'Telegram', 'UX'],
    result: 'Тренировки и прогресс — в Telegram, без лишних приложений.',
    mock: 'fitness',
    mockAlt:
      'Экран смартфона с Telegram Mini App Fitness Flow: приветствие, прогресс недели, расписание тренировок и нижняя навигация.',
    // Заглушка-скриншот: замените файл и alt, когда появится реальный проект
    image: {
      src: '/cases/fitness-flow-placeholder.webp',
      alt: 'Заглушка скриншота Fitness Flow: экран смартфона с Telegram Mini App для тренировок.',
      width: 1308,
      height: 950,
      placeholder: true,
    },
    isPlaceholder: true,
    details: {
      task: 'Упаковать расписание тренировок и прогресс в лёгкий формат, который всегда под рукой.',
      solution:
        'Собрали Mini App с недельным планом, отметками о выполнении и кольцом прогресса. Напоминания приходят в Telegram, а интерфейс остаётся понятным с первого экрана.',
      stack: 'Telegram Mini App, React, TypeScript, Tailwind CSS',
    },
  },
];

export const caseButtons = {
  more: 'Подробнее',
  less: 'Свернуть',
  taskLabel: 'Задача',
  solutionLabel: 'Решение',
  stackLabel: 'Стек',
  resultLabel: 'Результат',
  placeholder: 'Заглушка',
  placeholderNote: 'Скриншот проекта появится здесь',
} as const;

/* ── Процесс ────────────────────────────────────────────────── */

export const processSection = {
  kicker: '// КАК МЫ РАБОТАЕМ',
  title: 'От идеи до запуска — четыре шага',
  description:
    'Никаких «созвонов ради созвонов». Двигаемся по понятному маршруту и на каждом этапе показываем результат.',
} as const;

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    icon: 'brief',
    title: 'Бриф',
    text: 'Обсуждаем задачу, цели и сроки. Фиксируем смету.',
  },
  {
    number: '02',
    icon: 'prototype',
    title: 'Прототип и дизайн',
    text: 'Собираем структуру и визуал, согласуем до разработки.',
  },
  {
    number: '03',
    icon: 'code',
    title: 'Разработка',
    text: 'Верстаем, программируем, подключаем бота и интеграции.',
  },
  {
    number: '04',
    icon: 'launch',
    title: 'Запуск и поддержка',
    text: 'Публикуем, проверяем на устройствах и остаёмся на связи.',
  },
];

/* ── Почему MusksApps ───────────────────────────────────────── */

export const advantagesSection = {
  kicker: '// ПОЧЕМУ MUSKAPPS',
  title: 'Студия без лишней бюрократии',
  description:
    'Вы общаетесь напрямую с теми, кто делает проект. Поэтому решения принимаются быстро, а слова не расходятся с делом.',
} as const;

export const advantages: Advantage[] = [
  {
    icon: 'wallet',
    index: '01',
    title: 'Понятные цены',
    text: 'Смета до старта, без сюрпризов в конце.',
  },
  {
    icon: 'stack',
    index: '02',
    title: 'Современный стек',
    text: 'React, TypeScript, Tailwind, интеграции с Telegram и API.',
  },
  {
    icon: 'bolt',
    index: '03',
    title: 'Быстрый запуск',
    text: 'Первые результаты показываем уже через несколько дней.',
  },
  {
    icon: 'chat',
    index: '04',
    title: 'Остаёмся на связи',
    text: 'Поддержка и развитие после релиза.',
  },
];

/* ── Цены ───────────────────────────────────────────────────── */

export const pricingSection = {
  kicker: '// СТОИМОСТЬ',
  title: 'Прозрачные пакеты',
  description:
    'Три понятных старта — под разные задачи и бюджеты. В каждом уже есть всё необходимое, чтобы запуститься и начать получать заявки.',
  note: 'Цены ориентировочные. Точная смета — после короткого брифа. Хостинг и домен вы покупаете сами — помогу выбрать и подключить.',
  ctaLabel: 'Обсудить проект',
} as const;

/** Все цены ниже — заглушки. Замените на свои. */
export const pricingPlans: PricingPlan[] = [
  {
    id: 'landing',
    name: 'Лендинг',
    tagline: 'Одна страница, которая продаёт',
    priceFrom: '1 500 ₽',
    features: [
      'Индивидуальный дизайн под задачу',
      'Адаптив для телефонов и компьютеров',
      'Форма заявки с уведомлениями',
      'Базовая SEO-настройка',
      'Помощь с запуском на вашем хостинге',
    ],
    ctaLabel: 'Обсудить проект',
  },
  {
    id: 'turnkey',
    name: 'Сайт под ключ',
    tagline: 'Полноценный сайт для компании или эксперта',
    priceFrom: '3 000 ₽',
    features: [
      'Многостраничная структура',
      'Дизайн, анимации и адаптив',
      'Интеграции с CRM и Telegram',
      'Аналитика и карта сайта',
      'SEO-база и высокая скорость загрузки',
    ],
    featured: true,
    badge: 'Популярный выбор',
    ctaLabel: 'Обсудить проект',
  },
  {
    id: 'bot-app',
    name: 'Бот или веб-приложение',
    tagline: 'Когда нужна логика, а не просто страница',
    priceFrom: '5 000 ₽',
    features: [
      'Telegram-бот или Mini App',
      'Личный кабинет и роли пользователей',
      'База данных и подключение API',
      'Админ-панель для управления',
      'Поддержка после запуска',
    ],
    ctaLabel: 'Обсудить проект',
  },
];

/* ── FAQ ────────────────────────────────────────────────────── */

export const faqSection = {
  kicker: '// ЧАСТЫЕ ВОПРОСЫ',
  title: 'Отвечаем честно',
  description:
    'Собрали вопросы, которые задают чаще всего. Если не нашли свой — напишите в Telegram, отвечу лично.',
  telegramNote: 'Обычно отвечаю в течение рабочего дня.',
} as const;

export const faqItems: FaqItem[] = [
  {
    question: 'Сколько стоит сайт?',
    answer:
      'Лендинг — от 1 500 ₽, сайт под ключ — от 3 000 ₽, бот или веб-приложение — от 5 000 ₽. Точная сумма зависит от количества экранов, интеграций и логики. Смету фиксируем до старта, чтобы в конце не было сюрпризов.',
  },
  {
    question: 'Сколько времени занимает разработка?',
    answer:
      'Лендинг обычно готов за 3–7 рабочих дней, многостраничный сайт — за 1–3 недели. Боты и веб-приложения зависят от объёма логики: сроки называю сразу после брифа.',
  },
  {
    question: 'Что нужно от меня для старта?',
    answer:
      'Короткое описание задачи, примеры сайтов, которые нравятся, и материалы: тексты, логотип, фото. Если чего-то нет — помогу собрать структуру и подскажу, что подготовить.',
  },
  {
    question: 'Вы делаете Telegram-ботов?',
    answer:
      'Да: боты для заявок, записи, оплаты и уведомлений, а также Mini Apps с личным кабинетом. Могу подключить бота к сайту, CRM или базе данных.',
  },
  {
    question: 'Что с хостингом и доменом?',
    answer:
      'Хостинг и домен вы покупаете сами и оформляете на себя — оплата идёт напрямую провайдеру. Я помогаю выбрать подходящие варианты, подключаю домен, публикую сайт и настраиваю резервные копии и мониторинг доступности.',
  },
  {
    question: 'Что если мне не понравится дизайн?',
    answer:
      'Дизайн согласуем до разработки: показываю прототип и макет, вносим правки, пока не станет нравиться. В работе закладываю два круга правок, а глобальную смену концепции обсуждаем отдельно.',
  },
];

/* ── Финальный CTA ──────────────────────────────────────────── */

export const finalCta = {
  kicker: '// НАЧНЁМ?',
  title: {
    lead: 'Есть идея?',
    accent: 'Давай превратим её в сайт.',
  },
  text: 'Расскажи о задаче в двух словах — предложу структуру, сроки и стоимость.',
  primaryLabel: 'Обсудить проект',
  secondaryLabel: 'Написать в Telegram',
  points: ['Отвечаю в течение дня', 'Без обязательств и навязчивых звонков'],
} as const;

/* ── Футер ──────────────────────────────────────────────────── */

export const footer = {
  description:
    'Digital-студия, которая делает сайты, Telegram-ботов и веб-приложения. Быстро, современно и с понятной ценой.',
  servicesTitle: 'Услуги',
  sectionsTitle: 'Разделы',
  contactTitle: 'Начать проект',
  contactText: 'Расскажите о задаче — вернусь со структурой, сроками и сметой.',
  ctaLabel: 'Обсудить проект',
  telegramLabel: 'Написать в Telegram',
  madeBy: 'Сделано в MusksApps',
  backToTop: 'Наверх',
} as const;
