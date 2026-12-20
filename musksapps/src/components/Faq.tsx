import { useState } from 'react';
import { faqItems, faqSection, site } from '../content';
import { ArrowUpRight, Plus, TelegramIcon } from './Icons';
import { Reveal } from './Reveal';

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative isolate overflow-hidden border-t border-line-light bg-milk py-20 text-text-dark sm:py-24 lg:py-32"
    >
      <div
        className="pointer-events-none absolute -right-40 top-16 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.3),rgba(155,216,255,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-32 bottom-8 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.14),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />

      <div className="wrap relative z-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 xl:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <p className="inline-flex items-center gap-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky-text sm:text-[0.72rem]">
                <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
                {faqSection.kicker}
              </p>
            </Reveal>

            <Reveal delay={70}>
              <h2 className="mt-4 font-display text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.07] tracking-[-0.045em] text-ink">
                {faqSection.title}
              </h2>
            </Reveal>

            <Reveal delay={130}>
              <p className="mt-5 max-w-[420px] text-[0.96rem] leading-[1.72] text-text-muted sm:text-[1.04rem]">
                {faqSection.description}
              </p>
            </Reveal>

            <Reveal delay={190}>
              <div className="relative mt-7 overflow-hidden rounded-[24px] border border-line-light bg-paper p-5 shadow-soft sm:p-6">
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky/30 blur-2xl"
                  aria-hidden="true"
                />
                <p className="relative font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                  // Есть вопрос?
                </p>
                <p className="relative mt-2.5 text-[0.93rem] leading-[1.62] text-text-muted">{faqSection.telegramNote}</p>
                <a
                  href={site.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative mt-4 inline-flex items-center gap-2.5 rounded-full text-[0.95rem] font-extrabold text-ink transition-colors duration-200 hover:text-sky-text"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-sky text-[17px] text-ink transition-transform duration-300 group-hover:-rotate-6">
                    <TelegramIcon />
                  </span>
                  {site.telegramHandle}
                  <ArrowUpRight className="text-[1.05em] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={100}>
            <ul className="space-y-3">
              {faqItems.map((item, index) => {
                const isOpen = openIndex === index;
                const buttonId = `faq-button-${index}`;
                const panelId = `faq-panel-${index}`;

                return (
                  <li key={item.question}>
                    <div
                      className={`overflow-hidden rounded-[22px] border transition-[border-color,background-color,box-shadow] duration-300 ${
                        isOpen
                          ? 'border-sky-deep/40 bg-paper shadow-soft'
                          : 'border-line-light bg-paper/60 hover:border-sky-deep/25 hover:bg-paper'
                      }`}
                    >
                      <h3>
                        <button
                          type="button"
                          id={buttonId}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenIndex(isOpen ? null : index)}
                          className="flex w-full items-center justify-between gap-4 rounded-[22px] px-5 py-5 text-left sm:px-6 sm:py-[1.35rem]"
                        >
                          <span className="flex items-baseline gap-3 sm:gap-4">
                            <span className="shrink-0 font-mono text-[0.62rem] font-semibold tracking-[0.14em] text-sky-text">
                              0{index + 1}
                            </span>
                            <span className="text-[1rem] font-extrabold leading-[1.42] tracking-[-0.015em] text-ink sm:text-[1.08rem]">
                              {item.question}
                            </span>
                          </span>
                          <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-[16px] transition-[transform,background-color,border-color,color] duration-300 ease-smooth ${
                              isOpen
                                ? 'rotate-45 border-ink bg-ink text-milk'
                                : 'border-ink/10 bg-milk/70 text-ink'
                            }`}
                            aria-hidden="true"
                          >
                            <Plus />
                          </span>
                        </button>
                      </h3>

                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        aria-hidden={!isOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-smooth ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-5 pb-5 text-[0.93rem] leading-[1.72] text-text-muted sm:px-6 sm:pb-6 sm:pl-[3.9rem] sm:text-[0.96rem]">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
