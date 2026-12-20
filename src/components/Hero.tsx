import { hero, site } from '../content';
import { ArrowDown, ArrowRight, BoltIcon, Check, CheckCircle, TelegramIcon } from './Icons';
import { LogoMark } from './Logo';
import { Reveal } from './Reveal';

function HeroMock() {
  const m = hero.mock;
  const bars = [38, 54, 46, 68, 58, 82, 100];

  return (
    <div
      className="hero-stage relative mx-auto h-[420px] w-full max-w-[610px] sm:h-[500px] lg:h-[525px] lg:max-w-none xl:h-[560px]"
      role="img"
      aria-label={m.ariaLabel}
    >
      {/* Мягкое свечение и декоративные формы позади мокапа */}
      <div
        className="absolute left-[8%] top-[6%] h-[78%] w-[86%] rounded-[42px] bg-[linear-gradient(140deg,rgba(155,216,255,0.32),rgba(46,155,214,0.08)_55%,rgba(255,179,92,0.2))] blur-[2px]"
        aria-hidden="true"
      />
      <div
        className="absolute -right-6 top-[18%] h-28 w-28 rounded-full border border-sky/25 sm:h-36 sm:w-36"
        aria-hidden="true"
      />
      <div
        className="absolute -left-4 bottom-[16%] h-20 w-20 rounded-[28px] border border-musk/30 sm:h-24 sm:w-24"
        aria-hidden="true"
      />

      {/* Окно браузера с мини-лендингом */}
      <div className="hero-browser absolute left-0 right-[4%] top-[9%] z-10 overflow-hidden rounded-[20px] border border-white/20 bg-paper text-text-dark shadow-[0_46px_100px_-34px_rgba(0,0,0,0.85),0_0_0_1px_rgba(155,216,255,0.10)] sm:right-[5%] sm:rounded-[24px]">
        <div className="flex h-[34px] items-center gap-2 border-b border-white/[0.06] bg-[#101318] px-3 sm:h-[40px] sm:px-4">
          <div className="flex shrink-0 gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-[#FF7A6B]/85 sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-musk/85 sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-sky/85 sm:h-2.5 sm:w-2.5" />
          </div>
          <div className="mx-auto flex h-[20px] w-[56%] items-center justify-center gap-1.5 rounded-full bg-white/[0.07] px-2 font-mono text-[7.5px] font-medium tracking-[0.05em] text-milk/60 sm:h-[24px] sm:text-[9px]">
            <svg viewBox="0 0 12 12" className="h-2 w-2 shrink-0 text-sky/80" fill="none" aria-hidden="true">
              <rect x="2.2" y="5.2" width="7.6" height="5.4" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M4 5.2V4a2 2 0 0 1 4 0v1.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <span className="truncate">{m.browserUrl}</span>
          </div>
          <span className="hidden shrink-0 items-center gap-1 font-mono text-[7.5px] font-semibold uppercase tracking-[0.14em] text-sky/80 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-sky" />
            Live
          </span>
        </div>

        <div className="relative overflow-hidden bg-paper px-3.5 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
          <div
            className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.65),rgba(155,216,255,0)_68%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.24),rgba(255,179,92,0)_68%)]"
            aria-hidden="true"
          />

          {/* Мини-навигация лендинга */}
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <LogoMark className="h-[22px] w-[22px] sm:h-[26px] sm:w-[26px]" />
              <span className="text-[10px] font-extrabold tracking-[-0.04em] text-ink sm:text-[12px]">
                Musks<span className="text-sky-deep">Apps</span>
              </span>
            </div>
            <div className="hidden items-center gap-3.5 text-[8px] font-bold text-text-dark/50 sm:flex lg:text-[9px]">
              <span>Услуги</span>
              <span>Кейсы</span>
              <span>Цены</span>
            </div>
            <span className="rounded-full bg-ink px-2.5 py-1 text-[7.5px] font-bold text-milk sm:px-3 sm:py-1.5 sm:text-[8.5px]">
              Обсудить
            </span>
          </div>

          <div className="relative mt-4 grid items-center gap-3 sm:mt-5 sm:grid-cols-[1.18fr_0.82fr] sm:gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-2 py-1 font-mono text-[6.5px] font-semibold uppercase tracking-[0.14em] text-text-dark/65 sm:text-[7.5px]">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-deep" />
                {m.browserEyebrow}
              </span>

              <p className="mt-2 font-display text-[clamp(1.02rem,1.72vw,1.52rem)] font-bold leading-[1.08] tracking-[-0.05em] text-ink">
                {m.browserTitle[0]}
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10">{m.browserTitle[1]}</span>
                  <span
                    className="absolute inset-x-0 bottom-[0.06em] z-0 h-[0.32em] -rotate-1 rounded-full bg-sky/70"
                    aria-hidden="true"
                  />
                </span>
              </p>

              <p className="mt-2 max-w-[270px] text-[8.5px] font-medium leading-[1.55] text-text-muted sm:text-[9.5px] lg:text-[10.5px]">
                {m.browserText}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1.5 text-[8px] font-bold text-milk sm:px-3 sm:py-2 sm:text-[9px]">
                  {m.browserPrimary}
                  <ArrowRight className="text-[11px]" />
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 px-2.5 py-1.5 text-[8px] font-bold text-ink/70 sm:px-3 sm:py-2 sm:text-[9px]">
                  {m.browserSecondary}
                </span>
              </div>
            </div>

            {/* Мини-график заявок внутри лендинга */}
            <div className="relative hidden sm:block">
              <div className="rounded-[16px] border border-white/10 bg-ink p-2.5 text-milk shadow-[0_18px_35px_-18px_rgba(15,17,21,0.65)] lg:rounded-[20px] lg:p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[6.5px] font-medium uppercase tracking-[0.14em] text-milk/50 lg:text-[7.5px]">
                    Заявки
                  </span>
                  <span className="rounded-full bg-sky/15 px-1.5 py-0.5 font-mono text-[7px] font-semibold text-sky lg:text-[8px]">
                    +38%
                  </span>
                </div>
                <p className="mt-1.5 font-display text-[0.95rem] font-bold leading-none tracking-[-0.04em] lg:text-[1.2rem]">
                  124
                </p>
                <div className="mt-3 flex h-[42px] items-end gap-1 lg:h-[56px] lg:gap-1.5" aria-hidden="true">
                  {bars.map((height, index) => (
                    <span
                      key={index}
                      className={`flex-1 rounded-t-[4px] ${index === bars.length - 1 ? 'bg-musk' : 'bg-sky/75'}`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[6px] uppercase tracking-[0.1em] text-milk/35 lg:text-[7px]">
                  <span>Пн</span>
                  <span>Ср</span>
                  <span>Пт</span>
                  <span>Вс</span>
                </div>
              </div>
              <span
                className="absolute -right-2 -top-2 h-4 w-4 rounded-[5px] bg-musk shadow-[0_6px_14px_rgba(255,179,92,0.5)]"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Три мини-карточки внизу лендинга */}
          <div className="relative mt-3.5 grid grid-cols-3 gap-1.5 sm:mt-4 sm:gap-2.5">
            {m.browserCards.map((card, index) => (
              <div
                key={card.label}
                className="rounded-[12px] border border-ink/[0.08] bg-white/75 px-2 py-2 backdrop-blur-sm sm:rounded-[14px] sm:px-2.5 sm:py-2.5"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      index === 2 ? 'bg-musk' : 'bg-sky-deep'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono text-[6.5px] font-semibold uppercase tracking-[0.1em] text-text-muted sm:text-[7.5px]">
                    {card.label}
                  </span>
                </div>
                <p className="mt-1 text-[10px] font-extrabold tracking-[-0.02em] text-ink sm:text-[12px] lg:text-[13px]">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Плавающая карточка Telegram-бота */}
      <div className="hero-card-tg absolute right-0 top-0 z-20 w-[188px] rounded-[18px] border border-white/70 bg-paper p-2.5 text-text-dark shadow-float sm:w-[236px] sm:rounded-[22px] sm:p-3.5">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] bg-sky-deep text-milk shadow-[0_8px_18px_-6px_rgba(46,155,214,0.7)] sm:h-10 sm:w-10 sm:rounded-[13px]">
            <TelegramIcon className="text-[17px] sm:text-[20px]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[7.5px] font-semibold uppercase tracking-[0.13em] text-text-muted sm:text-[8.5px]">
                {m.telegramLabel}
              </span>
              <span className="shrink-0 font-mono text-[7px] text-text-muted/65 sm:text-[8px]">{m.telegramTime}</span>
            </div>
            <p className="mt-1 text-[0.8rem] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[0.98rem]">
              {m.telegramTitle}
            </p>
            <p className="mt-0.5 truncate text-[8.5px] font-medium text-text-muted sm:text-[10px]">{m.telegramMeta}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 rounded-[11px] bg-[#EAF8EF] px-2.5 py-1.5 text-[8px] font-bold text-[#1B7A45] sm:mt-3 sm:gap-2 sm:rounded-xl sm:py-2 sm:text-[9.5px]">
          <CheckCircle className="shrink-0 text-[12px] sm:text-[14px]" />
          <span>Анкета сохранена в базе</span>
        </div>
      </div>

      {/* Плавающая карточка скорости */}
      <div className="hero-card-speed absolute bottom-0 left-0 z-20 flex w-[158px] items-center gap-2.5 rounded-[18px] border border-white/70 bg-paper p-2.5 text-text-dark shadow-float sm:w-[202px] sm:gap-3 sm:rounded-[22px] sm:p-3.5">
        <div
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full sm:h-12 sm:w-12"
          style={{ background: 'conic-gradient(var(--sky-deep) 0 98%, rgba(24,25,28,0.08) 98% 100%)' }}
          aria-hidden="true"
        >
          <div className="grid h-[calc(100%-6px)] w-[calc(100%-6px)] place-items-center rounded-full bg-paper">
            <BoltIcon className="text-[14px] text-sky-deep sm:text-[17px]" />
          </div>
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[7px] font-semibold uppercase leading-[1.35] tracking-[0.11em] text-text-muted sm:text-[8px]">
            {m.speedLabel}
          </p>
          <p className="mt-0.5 font-display text-[1.15rem] font-bold leading-none tracking-[-0.04em] text-ink sm:text-[1.5rem]">
            {m.speedValue}
            <span className="ml-0.5 font-mono text-[8px] font-semibold tracking-normal text-text-muted sm:text-[10px]">
              {m.speedMax}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero relative isolate overflow-hidden bg-ink text-milk">
      {/* Фон: сетка, свечения, зерно */}
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-80" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-48 h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(46,155,214,0.28),rgba(46,155,214,0)_64%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-56 left-[-12%] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.13),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[32%] top-[22%] hidden h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.16),rgba(155,216,255,0)_70%)] blur-xl lg:block"
        aria-hidden="true"
      />
      <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Пиксельные акценты */}
      <div className="pointer-events-none absolute right-[7%] top-[18%] hidden xl:block" aria-hidden="true">
        <span className="absolute right-0 top-0 h-3 w-3 rounded-[4px] bg-musk" />
        <span className="absolute right-5 top-0 h-3 w-3 rounded-[4px] bg-sky/70" />
        <span className="absolute right-0 top-5 h-3 w-3 rounded-[4px] bg-sky/35" />
      </div>

      <div className="wrap relative z-10 pb-16 pt-9 sm:pb-20 sm:pt-12 lg:pb-[5.5rem] lg:pt-14">
        <div className="hero-intro">
          <div className="flex items-center justify-between gap-4">
            <div className="hero-badge inline-flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.045] px-3.5 py-2 font-mono text-[0.6rem] font-medium uppercase leading-[1.5] tracking-[0.13em] text-milk/80 backdrop-blur-sm sm:py-2.5 sm:text-[0.68rem]">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-sky" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sky shadow-[0_0_12px_rgba(155,216,255,0.95)]" />
              </span>
              <span>{hero.badge}</span>
            </div>
            <span className="hidden shrink-0 items-center gap-2 font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-milk/55 lg:inline-flex">
              <span className="h-px w-8 bg-milk/25" aria-hidden="true" />
              MusksApps / Digital studio
            </span>
          </div>

          <h1 className="mt-6 font-display text-[clamp(2.5rem,6vw,5.2rem)] font-bold leading-[1.02] tracking-[-0.045em] text-milk sm:mt-7">
            <span className="block">Делаем сайты,</span>
            <span className="block">
              которые <span className="text-gradient">{hero.title.line2Accent}</span>
            </span>
            <span className="text-gradient block">{hero.title.line3}</span>
          </h1>
        </div>

        <div className="mt-9 grid gap-12 sm:mt-11 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-center lg:gap-8 xl:gap-10">
          <Reveal className="hero-copy">
            <p className="max-w-[560px] text-[1rem] leading-[1.72] text-milk/70 sm:text-[1.08rem] lg:text-[1.1rem]">
              {hero.subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={site.ctaUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary btn-sky group w-full sm:w-auto"
              >
                {hero.primaryCta}
                <ArrowRight className="text-[1.08em] transition-transform duration-300 ease-smooth group-hover:translate-x-1" />
              </a>
              <a href={hero.secondaryHref} className="btn-secondary-dark group w-full sm:w-auto">
                {hero.secondaryCta}
                <ArrowDown className="text-[1.02em] transition-transform duration-300 ease-smooth group-hover:translate-y-0.5" />
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2.5 sm:gap-x-5" aria-label="Коротко о работе с нами">
              {hero.facts.map((fact) => (
                <li key={fact} className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-milk/80 sm:text-[0.84rem]">
                  <span
                    className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-sky/15 text-[10px] text-sky"
                    aria-hidden="true"
                  >
                    <Check />
                  </span>
                  {fact}
                </li>
              ))}
            </ul>

            <div className="mt-8 hidden items-center gap-3 lg:flex">
              <span className="flex -space-x-2" aria-hidden="true">
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-sky text-[10px] font-extrabold text-ink">
                  M
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-musk text-[10px] font-extrabold text-ink">
                  A
                </span>
              </span>
              <p className="max-w-[230px] text-[0.78rem] font-medium leading-[1.45] text-milk/65">
                Дизайн, код и запуск — в одних руках. Без менеджеров-посредников.
              </p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <HeroMock />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
