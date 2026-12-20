import { processSection, processSteps } from '../content';
import { ProcessIconGlyph } from './Icons';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function Process() {
  return (
    <section id="process" className="relative isolate overflow-hidden bg-milk py-20 text-text-dark sm:py-24 lg:py-32">
      <div
        className="pointer-events-none absolute -left-44 top-24 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.34),rgba(155,216,255,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-40 bottom-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.18),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />

      <div className="wrap relative z-10">
        <SectionHeader
          kicker={processSection.kicker}
          title={processSection.title}
          description={processSection.description}
        />

        <ol className="relative mt-12 grid gap-6 sm:mt-16 lg:grid-cols-4 lg:gap-6">
          {/* Вертикальная линия на мобильных и планшете */}
          <li
            className="pointer-events-none absolute bottom-9 left-7 top-9 w-px border-l border-dashed border-ink/20 lg:hidden"
            aria-hidden="true"
          />
          {/* Горизонтальная линия на десктопе */}
          <li
            className="pointer-events-none absolute left-[9%] right-[9%] top-8 hidden h-px border-t border-dashed border-ink/20 lg:block"
            aria-hidden="true"
          />

          {processSteps.map((step, index) => (
            <li key={step.number} className="relative">
              <Reveal delay={index * 90} className="group relative h-full">
                <div className="absolute left-0 top-1 z-10 grid h-14 w-14 place-items-center rounded-[18px] bg-ink text-[25px] text-sky shadow-[0_16px_30px_-14px_rgba(15,17,21,0.6),0_0_0_5px_var(--milk)] transition-[background-color,color,transform] duration-300 ease-smooth group-hover:-rotate-6 group-hover:bg-sky-deep group-hover:text-milk lg:left-5 lg:top-0 lg:h-16 lg:w-16 lg:rounded-[20px] lg:text-[28px]">
                  <ProcessIconGlyph name={step.icon} />
                </div>

                <div className="ml-[76px] h-full rounded-[24px] border border-line-light bg-paper p-5 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-smooth group-hover:-translate-y-1 group-hover:border-sky-deep/40 group-hover:shadow-soft-lg lg:ml-0 lg:mt-8 lg:p-6 lg:pt-12">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                        Шаг 0{index + 1}
                      </p>
                      <h3 className="mt-2 font-display text-[1.16rem] font-semibold leading-[1.25] tracking-[-0.035em] text-ink lg:text-[1.22rem] xl:text-[1.3rem]">
                        {step.title}
                      </h3>
                    </div>
                    <span
                      className="shrink-0 font-display text-[2rem] font-bold leading-[0.9] tracking-[-0.055em] text-ink/20 lg:text-[2.35rem]"
                      aria-hidden="true"
                    >
                      {step.number}
                    </span>
                  </div>
                  <p className="mt-3 text-[0.93rem] leading-[1.68] text-text-muted">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal delay={120}>
          <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-[22px] border border-line-light bg-paper/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="text-[0.9rem] font-semibold text-ink/80">
              Первый шаг — короткий бриф. Обычно хватает 15–20 минут переписки.
            </p>
            <span className="inline-flex shrink-0 items-center gap-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
              <span className="h-1.5 w-1.5 rounded-full bg-musk" aria-hidden="true" />
              Без обязательств
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
