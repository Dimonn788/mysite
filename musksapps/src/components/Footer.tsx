import { footer, generalSources, navItems, services, site } from '../content';
import { ChatLink } from './ChatLink';
import { ArrowRight, ArrowUpRight, TelegramIcon } from './Icons';
import { Logo } from './Logo';
import { Reveal } from './Reveal';

function ArrowUp({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20V5M6 11l6-6 6 6" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="palette-ink relative isolate overflow-hidden bg-ink text-milk">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -bottom-40 left-1/3 h-[460px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(46,155,214,0.18),rgba(46,155,214,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 top-0 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.10),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />
      <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="wrap relative z-10 pb-8 pt-16 lg:pt-20">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[1.45fr_0.8fr_0.7fr_1.05fr] lg:gap-8 xl:gap-12">
            {/* Бренд */}
            <div className="max-w-[340px]">
              <Logo />
              <p className="mt-5 text-[0.93rem] leading-[1.72] text-milk/55">{footer.description}</p>
              <a
                href={site.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="group mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-[0.82rem] font-bold text-milk transition-[border-color,background-color,color] duration-200 hover:border-sky/50 hover:bg-sky/10 hover:text-sky"
              >
                <TelegramIcon className="text-[1.15em] transition-transform duration-300 group-hover:-rotate-6" />
                {site.telegramHandle}
              </a>

              <div className="mt-7 hidden items-center gap-2.5 lg:flex" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-musk" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-sky" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-sky/35" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-sky/15" />
              </div>
            </div>

            {/* Услуги */}
            <nav aria-label="Услуги">
              <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky">
                {footer.servicesTitle}
              </p>
              <ul className="mt-5 space-y-3">
                {services.map((service) => (
                  <li key={service.id}>
                    <a
                      href="#services"
                      className="text-[0.9rem] font-medium leading-[1.5] text-milk/60 transition-colors duration-200 hover:text-milk"
                    >
                      {service.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Разделы */}
            <nav aria-label="Разделы сайта">
              <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky">
                {footer.sectionsTitle}
              </p>
              <ul className="mt-5 space-y-3">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-[0.9rem] font-medium leading-[1.5] text-milk/60 transition-colors duration-200 hover:text-milk"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    className="text-[0.9rem] font-medium leading-[1.5] text-milk/60 transition-colors duration-200 hover:text-milk"
                  >
                    Контакты
                  </a>
                </li>
              </ul>
            </nav>

            {/* Начать проект */}
            <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-5 shadow-inset sm:p-6">
              <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky">
                {footer.contactTitle}
              </p>
              <p className="mt-3 text-[0.9rem] leading-[1.65] text-milk/65">{footer.contactText}</p>
              <ChatLink
                source={generalSources.footer}
                className="btn-primary btn-sky group mt-4 w-full !min-h-[46px] !px-5 !text-[0.85rem]"
              >
                {footer.ctaLabel}
                <ArrowRight className="text-[1.05em] transition-transform duration-300 ease-smooth group-hover:translate-x-1" />
              </ChatLink>
              <a
                href={site.trackerUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-start gap-1.5 font-mono text-[0.62rem] font-medium uppercase leading-[1.6] tracking-[0.12em] text-milk/65 transition-colors duration-200 hover:text-sky"
              >
                <span>Хочешь сделать сайт? Обращайся — trakermusks.layero.app</span>
                <ArrowUpRight className="mt-0.5 shrink-0 text-[1.05em]" />
              </a>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-milk/60">
            © {site.year} {site.name}. Все права защищены.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-milk/60">
            <span className="text-milk/75">{footer.madeBy}</span>
            <a
              href={site.trackerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sky/80 transition-colors duration-200 hover:text-sky"
            >
              trakermusks.layero.app
              <ArrowUpRight className="text-[1.05em]" />
            </a>
            <a
              href="#top"
              className="group inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-milk"
              aria-label="Вернуться наверх"
            >
              {footer.backToTop}
              <ArrowUp className="text-[1.05em] transition-transform duration-300 ease-smooth group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
