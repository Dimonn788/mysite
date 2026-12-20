import { serviceSource, services, servicesSection } from '../content';
import { ChatLink } from './ChatLink';
import { ArrowRight, ServiceIconGlyph } from './Icons';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function Services() {
  return (
    <section id="services" className="relative isolate overflow-hidden bg-milk py-20 text-text-dark sm:py-24 lg:py-32">
      <div
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.38),rgba(155,216,255,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.16),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute right-[7%] top-24 hidden h-16 w-16 rounded-[24px] border border-sky-deep/20 lg:block" aria-hidden="true">
        <span className="absolute -right-2 -top-2 h-4 w-4 rounded-[6px] bg-musk" />
      </div>

      <div className="wrap relative z-10">
        <SectionHeader
          kicker={servicesSection.kicker}
          title={servicesSection.title}
          description={servicesSection.description}
        />

        <div className="mt-11 grid gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={(index % 3) * 80} className="h-full">
              <article className="service-card group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-line-light bg-paper p-6 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-smooth hover:-translate-y-1 hover:border-sky-deep/55 hover:shadow-soft-lg sm:p-7">
                <div
                  className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-sky/0 blur-2xl transition-colors duration-500 group-hover:bg-sky/45"
                  aria-hidden="true"
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-sky-light text-[27px] text-ink shadow-[inset_0_0_0_1px_rgba(46,155,214,0.14)] transition-[background-color,transform,box-shadow] duration-300 ease-smooth group-hover:-rotate-3 group-hover:bg-sky group-hover:shadow-[0_12px_26px_-12px_rgba(46,155,214,0.65)]">
                    <ServiceIconGlyph name={service.icon} />
                  </span>
                  <span
                    className="font-mono text-[0.68rem] font-semibold tracking-[0.18em] text-text-muted/55 dark:text-text-muted/70"
                    aria-hidden="true"
                  >
                    0{index + 1}
                  </span>
                </div>

                <h3 className="relative mt-6 font-display text-[1.2rem] font-semibold leading-[1.28] tracking-[-0.035em] text-ink sm:text-[1.3rem]">
                  {service.title}
                </h3>
                <p className="relative mt-3 flex-1 text-[0.95rem] leading-[1.68] text-text-muted">
                  {service.description}
                </p>

                <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-line-light pt-5">
                  <span className="whitespace-nowrap font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-ink/75 sm:text-[0.72rem]">
                    {service.priceFrom}
                  </span>
                  <ChatLink
                    source={serviceSource(service)}
                    className="group/link inline-flex shrink-0 items-center gap-1.5 rounded-full text-[0.86rem] font-extrabold text-ink transition-colors duration-200 hover:text-sky-text"
                    aria-label={`${service.ctaLabel}: ${service.title}`}
                  >
                    {service.ctaLabel}
                    <ArrowRight className="text-[1.05em] transition-transform duration-300 ease-smooth group-hover/link:translate-x-1" />
                  </ChatLink>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
