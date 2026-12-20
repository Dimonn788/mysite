import type { CaseMock } from '../content';

/* ═══════════════════════════════════════════════════════════════
   01 · Horiz4nSMP — тёмный live-дашборд с красными акцентами
   ═══════════════════════════════════════════════════════════════ */

const dashboardMetrics = [
  { label: 'Онлайн', value: '142', suffix: '/200', alert: false },
  { label: 'TPS', value: '19.8', suffix: '', alert: false },
  { label: 'Пинг', value: '24', suffix: 'мс', alert: false },
  { label: 'Заявки', value: '12', suffix: 'новых', alert: true },
];

const dashboardRequests = [
  { name: 'Neymar_78', time: '2 мин назад', status: 'новый', tone: 'red' },
  { name: 'Kotik_Max', time: '8 мин назад', status: 'в работе', tone: 'amber' },
  { name: 'Vika_Play', time: '14 мин назад', status: 'новый', tone: 'red' },
  { name: 'Sanya_FF', time: '21 мин назад', status: 'принят', tone: 'green' },
];

function DashboardMock() {
  return (
    <div className="relative flex min-h-[370px] w-full flex-1 flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#08090C] font-sans text-milk shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] sm:min-h-[400px]">
      {/* Верхняя панель */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-[8px] bg-[#FF5A5A] font-display text-[10px] font-bold text-[#1B0909] sm:h-7 sm:w-7 sm:text-[11px]">
            H
          </span>
          <span className="truncate font-display text-[0.66rem] font-semibold tracking-[-0.03em] sm:text-[0.78rem]">
            Horiz4nSMP
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FF5A5A]/15 px-2 py-0.5 font-mono text-[6.5px] font-semibold uppercase tracking-[0.14em] text-[#FF8585] sm:text-[7.5px]">
            <span className="h-1 w-1 rounded-full bg-[#FF5A5A]" />
            live
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[36px_1fr] sm:grid-cols-[48px_1fr]">
        {/* Боковое меню */}
        <aside className="flex flex-col items-center gap-2 border-r border-white/[0.06] py-3" aria-hidden="true">
          <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-[#FF5A5A]/15 text-[#FF7B7B] sm:h-8 sm:w-8">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="3" width="5.5" height="5.5" rx="1.5" />
              <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.5" />
              <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.5" />
              <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.5" />
            </svg>
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-[9px] text-white/35 sm:h-8 sm:w-8">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M3 16h14M5 13v-3M10 13V6M15 13V9" />
            </svg>
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-[9px] text-white/35 sm:h-8 sm:w-8">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="10" cy="7" r="3" />
              <path d="M4.5 16.5c.7-2.8 2.6-4.3 5.5-4.3s4.8 1.5 5.5 4.3" />
            </svg>
          </span>
          <span className="mt-auto grid h-7 w-7 place-items-center rounded-[9px] text-white/35 sm:h-8 sm:w-8">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M4 6h12M4 10h12M4 14h12" />
              <circle cx="7" cy="6" r="1.5" fill="#08090C" />
              <circle cx="13" cy="10" r="1.5" fill="#08090C" />
              <circle cx="8.5" cy="14" r="1.5" fill="#08090C" />
            </svg>
          </span>
        </aside>

        {/* Контент дашборда */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col p-2.5 sm:p-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[6.5px] font-medium uppercase tracking-[0.16em] text-white/40 sm:text-[7.5px]">
                Обзор сервера
              </p>
              <p className="mt-0.5 font-display text-[0.86rem] font-semibold leading-tight tracking-[-0.035em] sm:text-[1.08rem]">
                Всё под контролем
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[7px] uppercase tracking-[0.12em] text-white/45 sm:inline">
              За 24 часа
            </span>
          </div>

          {/* Метрики */}
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:grid-cols-4 sm:gap-2">
            {dashboardMetrics.map((metric) => (
              <div
                key={metric.label}
                className={`rounded-[12px] border p-2 sm:p-2.5 ${
                  metric.alert
                    ? 'border-[#FF5A5A]/25 bg-[#FF5A5A]/[0.08]'
                    : 'border-white/[0.07] bg-white/[0.03]'
                }`}
              >
                <p className="font-mono text-[6.5px] font-medium uppercase tracking-[0.14em] text-white/40 sm:text-[7px]">
                  {metric.label}
                </p>
                <p className="mt-1 flex items-baseline gap-1 font-display text-[0.92rem] font-bold leading-none tracking-[-0.04em] text-white sm:text-[1.15rem]">
                  {metric.value}
                  {metric.suffix ? (
                    <span
                      className={`font-mono text-[6.5px] font-medium tracking-normal sm:text-[7.5px] ${
                        metric.alert ? 'text-[#FF8B8B]' : 'text-white/40'
                      }`}
                    >
                      {metric.suffix}
                    </span>
                  ) : null}
                </p>
              </div>
            ))}
          </div>

          {/* График и заявки */}
          <div className="mt-2 grid flex-1 gap-2 sm:grid-cols-[1.32fr_0.68fr]">
            <div className="flex flex-col rounded-[14px] border border-white/[0.07] bg-white/[0.025] p-2.5 sm:p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[6.5px] font-medium uppercase tracking-[0.14em] text-white/40 sm:text-[7px]">
                    TPS за 24 часа
                  </p>
                  <p className="mt-0.5 font-display text-[0.95rem] font-bold leading-none tracking-[-0.04em] sm:text-[1.1rem]">
                    19.8
                  </p>
                </div>
                <span className="rounded-full bg-[#FF5A5A]/15 px-2 py-0.5 font-mono text-[7px] font-semibold text-[#FF8585]">
                  +2.4%
                </span>
              </div>

              <svg
                viewBox="0 0 320 104"
                preserveAspectRatio="none"
                className="mt-2 h-[92px] w-full sm:h-auto sm:min-h-[112px] sm:flex-1"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="tpsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FF5A5A" stopOpacity="0.38" />
                    <stop offset="1" stopColor="#FF5A5A" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[22, 50, 78].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    x2="320"
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.07)"
                    strokeDasharray="3 5"
                  />
                ))}
                <path
                  d="M0 82 C24 78 36 64 56 68 C78 72 92 44 116 50 C140 56 152 76 176 58 C198 42 212 26 238 34 C262 41 284 18 320 12 L320 104 L0 104Z"
                  fill="url(#tpsFill)"
                />
                <path
                  d="M0 82 C24 78 36 64 56 68 C78 72 92 44 116 50 C140 56 152 76 176 58 C198 42 212 26 238 34 C262 41 284 18 320 12"
                  fill="none"
                  stroke="#FF5A5A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="314" cy="13.4" r="8" fill="#FF5A5A" opacity="0.2" />
                <circle cx="314" cy="13.4" r="3.2" fill="#FF6B6B" />
              </svg>

              <div className="mt-1.5 flex items-center justify-between font-mono text-[6px] uppercase tracking-[0.12em] text-white/30 sm:text-[6.5px]">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>сейчас</span>
              </div>
            </div>

            <div className="hidden flex-col rounded-[14px] border border-white/[0.07] bg-white/[0.025] p-3 sm:flex">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[7px] font-medium uppercase tracking-[0.14em] text-white/40">
                  Заявки
                </p>
                <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#FF5A5A] px-1 font-mono text-[7px] font-bold text-[#1B0909]">
                  3
                </span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {dashboardRequests.map((request) => (
                  <li key={request.name} className="flex items-center gap-2">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        request.tone === 'red'
                          ? 'bg-[#FF5A5A]'
                          : request.tone === 'amber'
                            ? 'bg-[#FFB35C]'
                            : 'bg-[#65D48A]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[8px] font-bold leading-tight text-white/85">{request.name}</p>
                      <p className="truncate font-mono text-[6px] text-white/35">{request.time}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[6px] uppercase tracking-[0.06em] text-white/40">
                      {request.status}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-center justify-between rounded-[9px] bg-white/[0.04] px-2 py-1.5">
                <span className="font-mono text-[6px] uppercase tracking-[0.12em] text-white/40">RCON</span>
                <span className="inline-flex items-center gap-1 font-mono text-[6px] font-semibold uppercase tracking-[0.1em] text-[#7FE0A0]">
                  <span className="h-1 w-1 rounded-full bg-[#65D48A]" />
                  online
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   02 · Coffee Lab — молочный лендинг кофейни
   ═══════════════════════════════════════════════════════════════ */

const coffeeDrinks = [
  { name: 'Флэт уайт', note: 'двойной эспрессо', price: '240 ₽', color: '#B97745' },
  { name: 'Раф лаванда', note: 'сливки и мёд', price: '290 ₽', color: '#C7A4D6' },
  { name: 'Фильтр V60', note: 'эфиопия · 250 мл', price: '260 ₽', color: '#7A4A2A' },
];

function CoffeeCup() {
  return (
    <svg viewBox="0 0 220 220" className="h-auto w-full drop-shadow-[0_18px_22px_rgba(92,55,32,0.18)]" aria-hidden="true">
      <defs>
        <linearGradient id="coffeeCircle" x1="30" y1="20" x2="190" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F6D9B4" />
          <stop offset="1" stopColor="#E7B67F" />
        </linearGradient>
      </defs>
      <circle cx="110" cy="110" r="100" fill="url(#coffeeCircle)" />
      <circle cx="110" cy="110" r="78" fill="none" stroke="#FFFBF4" strokeOpacity="0.45" strokeDasharray="2 7" strokeLinecap="round" strokeWidth="2" />
      <ellipse cx="110" cy="173" rx="70" ry="13" fill="#5C3720" opacity="0.2" />
      <ellipse cx="110" cy="167" rx="59" ry="11" fill="#FFF9F0" />
      <path d="M153 104h11c14 0 22 8 22 19 0 13-9 22-25 22h-10" fill="none" stroke="#FFF9F0" strokeWidth="10" strokeLinecap="round" />
      <path d="M66 92h88v37c0 24-18 39-44 39s-44-15-44-39V92Z" fill="#FFF9F0" />
      <path d="M77 112c3 19 13 30 33 30s30-11 33-30" fill="none" stroke="#E9D6C3" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="110" cy="93" rx="44" ry="12" fill="#5C3720" />
      <ellipse cx="110" cy="92" rx="36" ry="8" fill="#9A5B32" />
      <path d="M104 76c-9-8 7-14 0-24M123 76c-9-8 7-14 0-24" fill="none" stroke="#A87046" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="35" cy="146" rx="6" ry="9" transform="rotate(-28 35 146)" fill="#7A4A2A" />
      <path d="M32 140c3 4 4 8 3 12" fill="none" stroke="#C99566" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="188" cy="64" rx="5" ry="7.5" transform="rotate(24 188 64)" fill="#9A5B32" />
      <path d="M190 59c-2 3-3 6-3 9" fill="none" stroke="#D3A477" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CoffeeMock() {
  return (
    <div className="relative flex min-h-[370px] w-full flex-1 flex-col overflow-hidden rounded-[16px] bg-[#F2E5D3] p-3 text-[#2B1B12] shadow-[0_30px_70px_-32px_rgba(0,0,0,0.8)] sm:min-h-[400px] sm:p-5">
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.5),rgba(255,179,92,0)_68%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(185,119,69,0.26),rgba(185,119,69,0)_68%)]"
        aria-hidden="true"
      />

      {/* Навигация лендинга */}
      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-[#2B1B12] text-[#F2E5D3] sm:h-7 sm:w-7">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <ellipse cx="10" cy="10" rx="4" ry="6" transform="rotate(35 10 10)" />
              <path d="M7.4 13.2c1.7-1.6 3.3-3.5 4.7-5.7" />
            </svg>
          </span>
          <span className="font-display text-[9px] font-bold uppercase tracking-[0.14em] sm:text-[11px]">Coffee Lab</span>
        </div>
        <div className="hidden items-center gap-3.5 text-[8px] font-bold text-[#2B1B12]/60 sm:flex lg:text-[9px]">
          <span>Меню</span>
          <span>О кофейне</span>
          <span>Запись</span>
        </div>
        <span className="rounded-full bg-[#2B1B12] px-2.5 py-1.5 text-[7.5px] font-bold text-[#FFF9F0] sm:px-3 sm:text-[8.5px]">
          Записаться
        </span>
      </div>

      {/* Hero кофейни */}
      <div className="relative mt-4 grid flex-1 grid-cols-[1.18fr_0.82fr] items-center gap-2 sm:mt-5 sm:gap-4">
        <div>
          <p className="font-mono text-[6px] font-semibold uppercase tracking-[0.16em] text-[#9A5B32] sm:text-[7.5px]">
            Спешелти-кофейня · с 2019
          </p>
          <p className="mt-2 font-display text-[clamp(1.06rem,2vw,1.72rem)] font-bold leading-[1.05] tracking-[-0.05em] text-[#2B1B12]">
            Утро начинается
            <br />
            с правильного
            <br />
            <span className="relative inline-block">
              кофе
              <svg
                viewBox="0 0 120 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-2 w-full text-musk sm:-bottom-2 sm:h-2.5"
                fill="none"
                aria-hidden="true"
              >
                <path d="M3 10C28 3 62 2 117 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </p>
          <p className="mt-3 max-w-[240px] text-[8px] font-medium leading-[1.6] text-[#2B1B12]/60 sm:mt-4 sm:text-[9.5px] lg:text-[10.5px]">
            Обжариваем зерно каждую неделю и варим кофе, который хочется пить медленно.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4 sm:gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2B1B12] px-2.5 py-1.5 text-[7.5px] font-bold text-[#FFF9F0] sm:px-3.5 sm:py-2 sm:text-[9px]">
              Записаться на утро
              <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </span>
            <span className="hidden rounded-full border border-[#2B1B12]/15 px-3 py-2 text-[9px] font-bold text-[#2B1B12]/70 sm:inline-flex">
              Смотреть меню
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 sm:mt-4">
            <span className="flex -space-x-1.5" aria-hidden="true">
              <span className="grid h-4 w-4 place-items-center rounded-full border border-[#F2E5D3] bg-[#E7B67F] text-[5.5px] font-extrabold text-[#2B1B12] sm:h-5 sm:w-5 sm:text-[6.5px]">А</span>
              <span className="grid h-4 w-4 place-items-center rounded-full border border-[#F2E5D3] bg-[#C7A4D6] text-[5.5px] font-extrabold text-[#2B1B12] sm:h-5 sm:w-5 sm:text-[6.5px]">М</span>
              <span className="grid h-4 w-4 place-items-center rounded-full border border-[#F2E5D3] bg-[#9BD8FF] text-[5.5px] font-extrabold text-[#2B1B12] sm:h-5 sm:w-5 sm:text-[6.5px]">К</span>
            </span>
            <span className="font-mono text-[6.5px] font-medium uppercase tracking-[0.08em] text-[#2B1B12]/50 sm:text-[7.5px]">
              4.9 · 240+ отзывов
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[230px]">
          <CoffeeCup />
          <span className="absolute -right-1 bottom-1 hidden items-center gap-1.5 rounded-full border border-white/70 bg-[#FFFBF4] px-2.5 py-1.5 text-[8px] font-extrabold text-[#2B1B12] shadow-[0_10px_24px_-10px_rgba(92,55,32,0.45)] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#65A46B]" />
            Флэт уайт · 240 ₽
          </span>
          <span className="absolute -left-2 top-2 hidden rounded-full bg-[#2B1B12]/90 px-2.5 py-1 font-mono text-[6.5px] font-semibold uppercase tracking-[0.12em] text-[#FFF9F0] sm:inline-block">
            свежая обжарка
          </span>
        </div>
      </div>

      {/* Карточки напитков */}
      <div className="relative mt-4 grid grid-cols-3 gap-1.5 sm:mt-5 sm:gap-2.5">
        {coffeeDrinks.map((drink) => (
          <div
            key={drink.name}
            className="rounded-[14px] border border-[#2B1B12]/[0.08] bg-[#FFFBF4]/85 p-2 backdrop-blur-sm sm:rounded-[18px] sm:p-2.5 lg:p-3"
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className="grid h-6 w-6 place-items-center rounded-full text-[#FFF9F0] sm:h-8 sm:w-8"
                style={{ backgroundColor: drink.color }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 20 20" className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M5 8h8v3.5a4 4 0 0 1-4 4h0a4 4 0 0 1-4-4V8ZM13 9h1.3a1.8 1.8 0 0 1 0 3.6H13M7 5.5c-.7-.8.6-1.2 0-2M10 5.5c-.7-.8.6-1.2 0-2" />
                </svg>
              </span>
              <span className="whitespace-nowrap font-display text-[0.62rem] font-bold tracking-[-0.03em] text-[#2B1B12] sm:text-[0.76rem]">
                {drink.price}
              </span>
            </div>
            <p className="mt-2 truncate text-[8.5px] font-extrabold leading-tight text-[#2B1B12] sm:text-[10.5px]">{drink.name}</p>
            <p className="mt-0.5 truncate text-[6.5px] font-medium text-[#2B1B12]/50 sm:text-[8px]">{drink.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   03 · Fitness Flow — Telegram Mini App на экране смартфона
   ═══════════════════════════════════════════════════════════════ */

const weekDays = [
  { day: 'Пн', done: true },
  { day: 'Вт', done: true },
  { day: 'Ср', rest: true },
  { day: 'Чт', done: true },
  { day: 'Пт', today: true },
  { day: 'Сб', done: false },
  { day: 'Вс', rest: true },
];

function FitnessMock() {
  return (
    <div className="relative flex min-h-[400px] w-full flex-1 items-center justify-center overflow-hidden rounded-[16px] bg-[#10141B] shadow-[0_30px_70px_-32px_rgba(0,0,0,0.8)] sm:min-h-[430px]">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(46,155,214,0.45),rgba(46,155,214,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.3),rgba(255,179,92,0)_68%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-4 top-5 hidden h-16 w-16 rounded-[22px] border border-sky/25 sm:block"
        aria-hidden="true"
      >
        <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-[4px] bg-musk" />
      </div>

      {/* Плавающие подписи вокруг телефона */}
      <div className="hero-chip absolute left-5 top-10 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink/80 px-3 py-2 text-milk shadow-float backdrop-blur md:flex lg:hidden xl:flex">
        <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-sky/15 text-sky">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <path d="M4 14.5 8 10l3 2.5 5-6" />
            <path d="M12.5 6.5H16V10" />
          </svg>
        </span>
        <span>
          <span className="block font-mono text-[6.5px] font-medium uppercase tracking-[0.14em] text-milk/45">Прогресс</span>
          <span className="mt-0.5 block text-[10px] font-extrabold leading-none">+12% за месяц</span>
        </span>
      </div>

      <div className="hero-chip absolute bottom-12 right-5 hidden items-center gap-2 rounded-2xl border border-white/10 bg-ink/80 px-3 py-2 text-milk shadow-float backdrop-blur md:flex lg:hidden xl:flex">
        <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-musk/15 text-musk">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 3.5c3 2 4.8 4.5 4.8 7.6a4.8 4.8 0 0 1-9.6 0c0-1.4.4-2.5 1.1-3.6.8.8 1.4 1.6 1.8 2.5.7-2.4 1.3-4.5 1.9-6.5Z" />
          </svg>
        </span>
        <span>
          <span className="block font-mono text-[6.5px] font-medium uppercase tracking-[0.14em] text-milk/45">Серия</span>
          <span className="mt-0.5 block text-[10px] font-extrabold leading-none">4 тренировки</span>
        </span>
      </div>

      {/* Корпус смартфона */}
      <div className="relative z-10 flex h-[356px] w-[206px] flex-col overflow-hidden rounded-[34px] border-[6px] border-[#1C212B] bg-[#0B0E13] px-2.5 pb-2 pt-5 text-milk shadow-[0_34px_70px_-24px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(255,255,255,0.06)] sm:h-[384px] sm:w-[228px] sm:rounded-[38px] sm:border-[7px] sm:px-3 sm:pt-6">
        <div className="absolute left-1/2 top-2 h-[14px] w-[62px] -translate-x-1/2 rounded-full bg-[#05070A] sm:w-[72px]" aria-hidden="true" />

        {/* Шапка приложения */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[6px] font-medium uppercase tracking-[0.16em] text-milk/40 sm:text-[6.5px]">
              Привет, Алекс
            </p>
            <p className="mt-0.5 font-display text-[0.78rem] font-semibold leading-tight tracking-[-0.035em] sm:text-[0.9rem]">
              Неделя 3 из 8
            </p>
          </div>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sky text-[9px] font-extrabold text-ink sm:h-8 sm:w-8 sm:text-[10px]">
            А
          </span>
        </div>

        {/* Прогресс недели */}
        <div className="relative mt-2.5 overflow-hidden rounded-[18px] bg-[linear-gradient(135deg,#C9ECFF_0%,#9BD8FF_45%,#5BB9E8_100%)] p-2.5 text-ink shadow-[0_16px_30px_-18px_rgba(46,155,214,0.9)] sm:mt-3 sm:rounded-[20px] sm:p-3">
          <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/25 blur-xl" aria-hidden="true" />
          <div className="relative flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[6px] font-semibold uppercase tracking-[0.14em] text-ink/55 sm:text-[6.5px]">
                Прогресс недели
              </p>
              <p className="mt-1 font-display text-[1.15rem] font-bold leading-none tracking-[-0.045em] sm:text-[1.35rem]">
                4 <span className="font-sans text-[10px] font-bold tracking-normal text-ink/55 sm:text-[11px]">из 5</span>
              </p>
              <p className="mt-1.5 text-[7px] font-bold leading-tight text-ink/65 sm:text-[8px]">
                Осталась одна тренировка
              </p>
            </div>
            <div
              className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full sm:h-[60px] sm:w-[60px]"
              style={{ background: 'conic-gradient(#0F1115 0 80%, rgba(15,17,21,0.14) 80% 100%)' }}
              aria-hidden="true"
            >
              <div className="grid h-[42px] w-[42px] place-items-center rounded-full bg-[#B7E4FF] sm:h-[48px] sm:w-[48px]">
                <span className="font-display text-[11px] font-bold leading-none tracking-[-0.04em] sm:text-[13px]">80%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Дни недели */}
        <div className="mt-2.5 grid grid-cols-7 gap-1 sm:mt-3">
          {weekDays.map((item) => (
            <div key={item.day} className="flex flex-col items-center gap-1">
              <span className="font-mono text-[5.5px] font-medium uppercase tracking-[0.06em] text-milk/35 sm:text-[6px]">
                {item.day}
              </span>
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-[7.5px] font-extrabold sm:h-[27px] sm:w-[27px] sm:text-[8.5px] ${
                  item.today
                    ? 'bg-musk text-ink shadow-[0_6px_14px_-4px_rgba(255,179,92,0.7)]'
                    : item.done
                      ? 'bg-sky/20 text-sky'
                      : item.rest
                        ? 'border border-white/[0.07] text-milk/25'
                        : 'border border-white/15 text-milk/60'
                }`}
                aria-hidden="true"
              >
                {item.done ? (
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m2.5 6.3 2.2 2.2 4.8-5" />
                  </svg>
                ) : item.rest ? (
                  '·'
                ) : (
                  '5'
                )}
              </span>
            </div>
          ))}
        </div>

        {/* Тренировка на сегодня */}
        <div className="mt-3 flex items-center justify-between">
          <p className="font-mono text-[6px] font-semibold uppercase tracking-[0.16em] text-milk/40 sm:text-[6.5px]">
            Сегодня
          </p>
          <span className="font-mono text-[6px] font-medium uppercase tracking-[0.1em] text-sky/75 sm:text-[6.5px]">
            18:30
          </span>
        </div>

        <div className="mt-1.5 rounded-[16px] border border-white/[0.08] bg-white/[0.045] p-2 sm:rounded-[18px] sm:p-2.5">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[11px] bg-sky text-ink sm:h-9 sm:w-9 sm:rounded-[12px]">
              <svg viewBox="0 0 20 20" className="h-4 w-4 sm:h-[18px] sm:w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <path d="M6.5 7v6M13.5 7v6M3.5 9v2M16.5 9v2M6.5 10h7" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[9px] font-extrabold leading-tight sm:text-[10px]">Силовая</p>
              <p className="mt-0.5 truncate font-mono text-[6px] text-milk/40 sm:text-[6.5px]">45 мин · верх тела</p>
            </div>
            <span className="shrink-0 rounded-full bg-musk px-2 py-1 text-[6.5px] font-extrabold text-ink sm:px-2.5 sm:text-[7px]">
              Начать
            </span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
            <span className="block h-full w-[68%] rounded-full bg-[linear-gradient(90deg,#2E9BD6,#9BD8FF)]" />
          </div>
        </div>

        {/* Следующая тренировка */}
        <div className="mt-1.5 flex items-center justify-between gap-2 rounded-[14px] border border-white/[0.06] px-2 py-1.5 sm:px-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-musk" aria-hidden="true" />
            <span className="truncate text-[8px] font-bold text-milk/75 sm:text-[8.5px]">Растяжка · 20 мин</span>
          </div>
          <span className="shrink-0 font-mono text-[6px] text-milk/35 sm:text-[6.5px]">Суббота</span>
        </div>

        {/* Нижняя навигация */}
        <div className="mt-auto flex items-center justify-around rounded-full border border-white/[0.08] bg-white/[0.045] px-2 py-1.5">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-sky text-ink" aria-hidden="true">
            <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M2.5 7.2 8 2.8l5.5 4.4v5.3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V7.2Z" />
            </svg>
          </span>
          <span className="grid h-5 w-5 place-items-center text-milk/35" aria-hidden="true">
            <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M2.5 12.5h11M4 10.5V8M8 10.5V4.5M12 10.5V6.5" />
            </svg>
          </span>
          <span className="grid h-5 w-5 place-items-center text-milk/35" aria-hidden="true">
            <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="8" cy="5.5" r="2.3" />
              <path d="M3.5 13.2c.6-2.2 2.1-3.4 4.5-3.4s3.9 1.2 4.5 3.4" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

export function CaseMockView({ type }: { type: CaseMock }) {
  if (type === 'dashboard') return <DashboardMock />;
  if (type === 'coffee') return <CoffeeMock />;
  return <FitnessMock />;
}
