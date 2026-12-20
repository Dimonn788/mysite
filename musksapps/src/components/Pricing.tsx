import { planSource, pricingPlans, pricingSection } from '../content';
import { ChatLink } from './ChatLink';
import { ArrowRight, Check } from './Icons';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function Pricing() {
  return (
    <section id="pricing" className="relative isolate overflow-hidden bg-milk py-20 text-text-dark sm:py-24 lg:py-32">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[540px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(155,216,255,0.34),rgba(155,216,255,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-32 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.16),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />

      <div className="wrap relative z-10">
        <SectionHeader
          kicker={pricingSection.kicker}
          title={pricingSection.title}
          description={pricingSection.description}
        />

        <div className="mt-11 grid items-stretch gap-5 sm:mt-14 lg:grid-cols-3 lg:gap-6">
          {pricingPlans.map((plan, index) => {
            const featured = Boolean(plan.featured);

            return (
              <Reveal key={plan.id} delay={index * 90} className="h-full">
                <div className={`h-full ${featured ? 'lg:-mt-4' : ''}`}>
                  <article
                    className={`pricing-card group relative flex h-full flex-col overflow-hidden rounded-[28px] border p-6 transition-[transform,border-color,box-shadow] duration-300 ease-smooth hover:-translate-y-1 sm:p-7 lg:p-8 ${
                      featured
                        ? 'border-sky-deep/65 bg-[linear-gradient(165deg,var(--card-feat-1)_0%,var(--card-feat-2)_44%,var(--card-feat-3)_100%)] shadow-sky hover:border-sky-deep hover:shadow-[0_34px_90px_-30px_rgba(46,155,214,0.56)]'
                        : 'border-line-light bg-paper shadow-soft hover:border-sky-deep/35 hover:shadow-soft-lg'
                    }`}
                  >
                    {featured ? (
                      <>
                        <div
                          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.75),rgba(155,216,255,0)_68%)]"
                          aria-hidden="true"
                        />
                        <div className="pointer-events-none absolute right-5 top-24 hidden lg:block" aria-hidden="true">
                          <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-[3px] bg-sky-deep/50" />
                          <span className="absolute right-4 top-0 h-2.5 w-2.5 rounded-[3px] bg-musk" />
                          <span className="absolute right-0 top-4 h-2.5 w-2.5 rounded-[3px] bg-sky-deep/25" />
                        </div>
                      </>
                    ) : (
                      <div
                        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-sky/0 blur-2xl transition-colors duration-500 group-hover:bg-sky/30"
                        aria-hidden="true"
                      />
                    )}

                    <div className="relative flex min-h-[30px] flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-text-muted">
                        Пакет 0{index + 1}
                      </span>
                      {plan.badge ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1.5 font-mono text-[0.58rem] font-bold uppercase leading-none tracking-[0.12em] text-ink shadow-[0_8px_18px_-8px_rgba(46,155,214,0.75)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
                          {plan.badge}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="relative mt-5 min-h-[2.3em] font-display text-[1.5rem] font-semibold leading-[1.15] tracking-[-0.04em] text-ink sm:text-[1.64rem] xl:text-[1.75rem]">
                      {plan.name}
                    </h3>
                    <p className="relative mt-2.5 min-h-[3.2em] text-[0.93rem] leading-[1.6] text-text-muted">{plan.tagline}</p>

                    <div className="relative mt-6 flex flex-wrap items-end gap-x-2 gap-y-1 border-b border-line-light pb-6">
                      <span className="mb-1.5 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-text-muted">
                        от
                      </span>
                      <span className="whitespace-nowrap font-display text-[clamp(2.05rem,3.1vw,2.7rem)] font-bold leading-none tracking-[-0.055em] text-ink">
                        {plan.priceFrom}
                      </span>
                    </div>

                    <ul className="relative mt-6 flex-1 space-y-3.5">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3 text-[0.93rem] leading-[1.55] text-ink/80">
                          <span
                            className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${
                              featured ? 'bg-sky-deep text-milk' : 'bg-sky-light text-ink'
                            }`}
                            aria-hidden="true"
                          >
                            <Check />
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <ChatLink
                      source={planSource(plan)}
                      className={`group/btn relative mt-8 w-full ${
                        featured ? 'btn-primary btn-sky' : 'btn-secondary-light'
                      }`}
                      aria-label={`${plan.ctaLabel}: пакет «${plan.name}»`}
                    >
                      {plan.ctaLabel}
                      <ArrowRight className="text-[1.06em] transition-transform duration-300 ease-smooth group-hover/btn:translate-x-1" />
                    </ChatLink>
                  </article>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={100}>
          <p className="mx-auto mt-9 flex max-w-[640px] items-start justify-center gap-2.5 text-center text-[0.86rem] leading-[1.6] text-text-muted sm:mt-11">
            <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-musk" aria-hidden="true" />
            <span>{pricingSection.note}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
