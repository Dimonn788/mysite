import { useEffect, useRef, useState } from 'react';
import { generalSources, navItems, site } from '../content';
import { ChatLink } from './ChatLink';
import { ArrowRight, ArrowUpRight, CloseIcon, MenuIcon, TelegramIcon } from './Icons';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Пока открыто меню, фоновый контент недоступен для скринридеров и Tab.
    const background = [document.getElementById('main'), document.querySelector('footer')].filter(
      (node): node is HTMLElement => Boolean(node),
    );
    background.forEach((node) => node.setAttribute('inert', ''));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      // Держим фокус внутри полноэкранного меню.
      if (event.key === 'Tab' && menuRef.current) {
        const focusable = Array.from(
          menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !menuRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !menuRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 40);

    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((node) => node.removeAttribute('inert'));
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => menuButtonRef.current?.focus(), 30);
    }
  };

  return (
    <>
      <header
        className={`palette-ink sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? 'border-white/10 bg-ink/90 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl'
            : 'border-white/[0.07] bg-ink/75 backdrop-blur-xl'
        }`}
      >
        <div className="wrap flex h-[72px] items-center justify-between gap-6 lg:h-[80px]">
          <Logo />

          <nav aria-label="Основная навигация" className="hidden lg:block">
            <ul className="flex items-center gap-8 xl:gap-10">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="nav-link text-[0.92rem] font-semibold text-milk/75 transition-colors duration-200 hover:text-milk"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle variant="dark" />
            <ChatLink
              source={generalSources.header}
              className="btn-primary btn-sky hidden !min-h-[44px] !px-5 !text-[0.86rem] sm:inline-flex"
            >
              Обсудить проект
              <ArrowRight className="text-[1.05em]" />
            </ChatLink>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[1.35rem] text-milk transition duration-200 hover:border-sky/60 hover:bg-sky/10 hover:text-sky active:scale-95 lg:hidden"
              aria-label="Открыть меню"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          ref={menuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Меню сайта"
          className="mobile-menu palette-ink fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-ink text-milk lg:hidden"
        >
          <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-70" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-24 top-[-10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.22),transparent_66%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.16),transparent_66%)]"
            aria-hidden="true"
          />

          <div className="wrap relative flex h-[72px] shrink-0 items-center justify-between gap-3">
            <Logo onClick={() => closeMenu()} />
            <div className="flex items-center gap-2">
              <ThemeToggle variant="dark" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closeMenu(true)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[1.35rem] text-milk transition duration-200 hover:border-sky/60 hover:bg-sky/10 hover:text-sky active:scale-95"
                aria-label="Закрыть меню"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="wrap relative flex flex-1 flex-col justify-center py-8">
            <nav aria-label="Мобильная навигация">
              <ul>
                {navItems.map((item, index) => (
                  <li key={item.href} className="menu-item" style={{ animationDelay: `${60 + index * 45}ms` }}>
                    <a
                      href={item.href}
                      onClick={() => closeMenu()}
                      className="group flex items-baseline gap-4 border-b border-white/10 py-4 font-display text-[clamp(1.9rem,8.2vw,2.8rem)] font-semibold leading-none tracking-[-0.04em] text-milk transition-colors duration-200 hover:text-sky"
                    >
                      <span className="font-mono text-[0.68rem] font-medium tracking-[0.18em] text-sky/70">
                        0{index + 1}
                      </span>
                      <span>{item.label}</span>
                      <ArrowUpRight className="ml-auto self-center text-[1.15rem] text-milk/30 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div
              className="menu-item mt-8 flex flex-col gap-3 sm:flex-row"
              style={{ animationDelay: `${60 + navItems.length * 45}ms` }}
            >
              <ChatLink
                source={generalSources.header}
                onNavigate={() => closeMenu()}
                className="btn-primary btn-sky w-full sm:flex-1"
              >
                Обсудить проект
                <ArrowRight className="text-[1.05em]" />
              </ChatLink>
              <a
                href={site.telegramUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => closeMenu()}
                className="btn-secondary-dark w-full sm:w-auto"
              >
                <TelegramIcon className="text-[1.1em]" />
                Telegram
              </a>
            </div>

            <div
              className="menu-item mt-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] font-medium uppercase tracking-[0.16em] text-milk/60"
              style={{ animationDelay: `${100 + navItems.length * 45}ms` }}
            >
              <span>{site.telegramHandle}</span>
              <span>© {site.year} {site.name}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
