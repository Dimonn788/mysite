import { finalCta, generalSources, site } from '../content';
import { ChatLink } from './ChatLink';
import { ArrowRight, Check, CheckCircle, TelegramIcon } from './Icons';
import { Reveal } from './Reveal';

export function FinalCta() {
  return (
    <section id="contact" className="relative isolate overflow-hidden bg-milk pb-20 pt-2 text-text-dark sm:pb-24 lg:pb-28">
      <div className="wrap">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] border border-[var(--cta-border)] bg-[linear-gradient(135deg,var(--cta-1)_0%,var(--cta-2)_42%,var(--cta-3)_100%)] p-6 shadow-[0_44px_110px_-54px_rgba(46,155,214,0.55)] sm:rounded-[44px] sm:p-10 lg:p-14 xl:p-16">
            {/* Фон панели: сетка, свечения, зерно */}
            <div className="pointer-events-none absolute inset-0 bg-grid-light opacity-70 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-32 -top-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.95),rgba(155,216,255,0)_66%)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.32),rgba(255,179,92,0)_66%)]"
              aria-hidden="true"
            />
            <div className="grain-light pointer-events-none absolute inset-0" aria-hidden="true" />

            {/* Декоративные скруглённые формы */}
            <div
              className="pointer-events-none absolute -left-10 bottom-8 hidden h-28 w-28 rounded-[44%_56%_58%_42%/50%_42%_58%_50%] border border-sky-deep/20 lg:block"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute left-[44%] top-8 hidden h-3.5 w-3.5 rounded-[4px] bg-musk lg:block" aria-hidden="true" />
            <div className="pointer-events-none absolute left-[48%] top-8 hidden h-3.5 w-3.5 rounded-[4px] bg-sky-deep/35 lg:block" aria-hidden="true" />

            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10 xl:gap-14">
              <div>
                <p className="inline-flex items-center gap-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky-text sm:text-[0.72rem]">
                  <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
                  {finalCta.kicker}
                </p>

                <h2 className="mt-5 font-display text-[clamp(2.05rem,4.6vw,4.15rem)] font-bold leading-[1.04] tracking-[-0.05em] text-ink">
                  {finalCta.title.lead}
                  <br />
                  <span className="text-sky-deep">{finalCta.title.accent}</span>
                </h2>

                <p className="mt-5 max-w-[520px] text-[1rem] leading-[1.7] text-text-muted sm:text-[1.08rem]">
                  {finalCta.text}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <ChatLink
                    source={generalSources.finalCta}
                    className="btn-primary group min-h-[58px] w-full !px-7 !text-[0.98rem] sm:w-auto"
                  >
                    {finalCta.primaryLabel}
                    <ArrowRight className="text-[1.08em] transition-transform duration-300 ease-smooth group-hover:translate-x-1" />
                  </ChatLink>
                  {site.telegramHandle ? (
                    <a
                      href={site.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary-light group min-h-[58px] w-full !px-7 !text-[0.98rem] sm:w-auto"
                    >
                      <TelegramIcon className="text-[1.15em] transition-transform duration-300 ease-smooth group-hover:-rotate-6" />
                      {finalCta.secondaryLabel}
                    </a>
                  ) : null}
                </div>

                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5">
                  {finalCta.points.map((point) => (
                    <li key={point} className="inline-flex items-center gap-2 text-[0.84rem] font-semibold text-ink/70">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-deep text-[11px] text-milk" aria-hidden="true">
                        <Check />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Декоративная композиция «идея → запуск» */}
              <div className="relative hidden h-[370px] md:block lg:h-[420px]" aria-hidden="true">
                <div className="absolute right-2 top-1/2 h-[310px] w-[310px] -translate-y-1/2 rounded-[46%_54%_58%_42%/48%_42%_58%_52%] bg-[linear-gradient(145deg,#C9ECFF_0%,#9BD8FF_42%,#2E9BD6_100%)] shadow-[0_36px_80px_-36px_rgba(46,155,214,0.65)] lg:h-[350px] lg:w-[350px]">
                  <div className="absolute inset-6 rounded-[inherit] border border-white/35" />
                  <div className="absolute inset-12 rounded-[inherit] border border-white/20" />
                </div>

                {/* Карточка «Идея» */}
                <div className="hero-chip absolute left-0 top-5 z-10 w-[215px] rounded-[22px] border border-[var(--cta-border)] bg-paper/95 p-4 shadow-float backdrop-blur xl:w-[238px] xl:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-text-muted">
                      01 · Идея
                    </span>
                    <span className="h-2 w-2 rounded-full bg-musk" />
                  </div>
                  <p className="mt-3 text-[0.9rem] font-extrabold leading-[1.45] tracking-[-0.015em] text-ink xl:text-[0.98rem]">
                    «Нужен сайт, который приводит клиентов»
                  </p>
                  <p className="mt-3 flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-text-muted">
                    <span className="h-px w-4 bg-ink/20" />
                    сообщение в Telegram
                  </p>
                </div>

                {/* Пунктирная стрелка */}
                <svg
                  viewBox="0 0 120 90"
                  className="absolute left-[42%] top-[44%] z-10 hidden h-[84px] w-[110px] text-ink/35 xl:block"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 14c30-14 66-4 82 30 6 14 10 22 18 32" strokeDasharray="3 7" />
                  <path d="m97 70 12 7 4-14" />
                </svg>

                {/* Карточка «Запуск» */}
                <div className="hero-chip-alt palette-ink absolute bottom-2 right-0 z-20 w-[248px] overflow-hidden rounded-[22px] border border-white/15 bg-ink p-3 text-milk shadow-[0_34px_70px_-28px_rgba(15,17,21,0.65)] xl:w-[278px] xl:p-3.5">
                  <div className="flex items-center gap-2 px-1 pb-2.5">
                    <span className="flex gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#FF7A6B]/80" />
                      <span className="h-2 w-2 rounded-full bg-musk/80" />
                      <span className="h-2 w-2 rounded-full bg-sky/80" />
                    </span>
                    <span className="ml-auto rounded-full bg-white/[0.07] px-2.5 py-1 font-mono text-[0.55rem] tracking-[0.06em] text-milk/50">
                      musksapps.layero.app
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-[15px] bg-paper p-3.5 text-ink xl:p-4">
                    <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-sky/50 blur-2xl" />
                    <div className="relative flex items-center justify-between gap-2">
                      <span className="font-mono text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                        Запуск
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-ok-bg px-2 py-1 text-[0.56rem] font-extrabold text-ok">
                        <CheckCircle className="text-[11px]" />
                        готово
                      </span>
                    </div>
                    <p className="relative mt-2.5 font-display text-[1.25rem] font-bold leading-[1.08] tracking-[-0.045em] text-ink xl:text-[1.45rem]">
                      Сайт работает
                      <br />
                      на тебя
                    </p>
                    <div className="relative mt-3.5 flex items-center gap-1.5">
                      <span className="rounded-full bg-ink px-2.5 py-1.5 font-mono text-[0.52rem] font-semibold uppercase tracking-[0.1em] text-milk">
                        3 дня
                      </span>
                      <span className="rounded-full bg-sky-light px-2.5 py-1.5 font-mono text-[0.52rem] font-semibold uppercase tracking-[0.1em] text-ink">
                        98/100
                      </span>
                      <span className="ml-auto grid h-7 w-7 place-items-center rounded-full bg-musk text-ink">
                        <ArrowRight className="text-[13px]" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Пиксельные акценты */}
                <span className="absolute right-0 top-3 h-4 w-4 rounded-[5px] bg-musk shadow-[0_8px_18px_-6px_rgba(255,179,92,0.8)]" />
                <span className="absolute bottom-6 left-10 h-3 w-3 rounded-[4px] bg-sky-deep/50" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
