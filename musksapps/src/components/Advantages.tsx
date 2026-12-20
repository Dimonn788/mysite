import { advantages, advantagesSection } from '../content';
import { AdvantageIconGlyph } from './Icons';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function Advantages() {
  return (
    <section id="why" className="palette-ink relative isolate overflow-hidden bg-ink py-20 text-milk sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-45" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-44 top-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(46,155,214,0.26),rgba(46,155,214,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-48 left-[-8%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.13),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />
      <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Декоративные «капли» и пиксели */}
      <div
        className="pointer-events-none absolute right-[8%] top-24 hidden h-24 w-24 rounded-[42%_58%_56%_44%/48%_42%_58%_52%] border border-sky/20 lg:block"
        aria-hidden="true"
      >
        <span className="absolute -left-2 -top-2 h-4 w-4 rounded-[5px] bg-musk" />
      </div>

      <div className="wrap relative z-10">
        <SectionHeader
          theme="dark"
          kicker={advantagesSection.kicker}
          title={advantagesSection.title}
          description={advantagesSection.description}
        />

        <div className="mt-11 grid gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 xl:gap-6">
          {advantages.map((item, index) => (
            <Reveal key={item.title} delay={index * 80} className="h-full">
              <article className="advantage-card group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.035] p-6 shadow-inset transition-[transform,border-color,background-color,box-shadow] duration-300 ease-smooth hover:-translate-y-1 hover:border-sky/35 hover:bg-white/[0.055] hover:shadow-[0_34px_70px_-40px_rgba(46,155,214,0.55)] sm:p-7">
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-sky/0 blur-2xl transition-colors duration-500 group-hover:bg-sky/25"
                  aria-hidden="true"
                />
                <div className="relative flex items-start justify-between gap-4">
                  <span className="grid h-13 w-13 place-items-center rounded-[17px] bg-sky/12 text-[26px] text-sky shadow-[inset_0_0_0_1px_rgba(155,216,255,0.16)] transition-[background-color,color,transform] duration-300 ease-smooth group-hover:-rotate-3 group-hover:bg-sky group-hover:text-ink">
                    <AdvantageIconGlyph name={item.icon} />
                  </span>
                  <span
                    className="font-display text-[2.2rem] font-bold leading-none tracking-[-0.055em] text-milk/15 transition-colors duration-300 group-hover:text-sky/35 sm:text-[2.5rem]"
                    aria-hidden="true"
                  >
                    {item.index}
                  </span>
                </div>

                <h3 className="relative mt-7 font-display text-[1.22rem] font-semibold leading-[1.25] tracking-[-0.035em] text-milk sm:mt-8 sm:text-[1.3rem]">
                  {item.title}
                </h3>
                <p className="relative mt-3 text-[0.94rem] leading-[1.68] text-milk/65">{item.text}</p>

                <div className="relative mt-auto pt-7" aria-hidden="true">
                  <div className="h-px w-full bg-[linear-gradient(90deg,rgba(155,216,255,0.55),rgba(155,216,255,0))] opacity-50 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="mt-3 block h-1.5 w-1.5 rounded-[2px] bg-musk/80 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
