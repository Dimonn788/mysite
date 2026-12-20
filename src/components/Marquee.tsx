import { marqueeItems } from '../content';

function StarSeparator() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0 text-sky-deep" fill="currentColor" aria-hidden="true">
      <path d="M12 0c.6 7.1 4.9 11.4 12 12-7.1.6-11.4 4.9-12 12-.6-7.1-4.9-11.4-12-12C7.1 11.4 11.4 7.1 12 0Z" />
    </svg>
  );
}

export function Marquee() {
  return (
    <section
      aria-label="Направления студии MusksApps"
      className="marquee relative overflow-hidden border-b border-line-light bg-milk py-4 text-text-dark sm:py-[1.15rem]"
    >
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((groupIndex) => (
          <div
            key={groupIndex}
            className="marquee-group flex shrink-0 items-center"
            aria-hidden={groupIndex === 1 ? true : undefined}
          >
            {marqueeItems.map((item) => (
              <span key={`${groupIndex}-${item}`} className="flex shrink-0 items-center">
                <span className="whitespace-nowrap px-5 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-text-dark/80 sm:px-8 sm:text-[0.78rem]">
                  {item}
                </span>
                <StarSeparator />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
