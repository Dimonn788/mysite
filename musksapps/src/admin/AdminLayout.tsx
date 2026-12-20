import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChartIcon, ExternalIcon, InboxIcon, LogOutIcon, NoticeIcon } from '../components/Icons';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAdminAuth } from './AdminAuth';

const navItems = [
  { to: '/admin/requests', label: 'Заявки', icon: InboxIcon },
  { to: '/admin/links', label: 'Переходы', icon: ChartIcon },
  { to: '/admin/notices', label: 'Плашки', icon: NoticeIcon },
];

function navClass({ isActive }: { isActive: boolean }): string {
  return `group flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-[0.9rem] font-bold transition-[background-color,color,border-color] duration-200 ${
    isActive
      ? 'border border-sky/25 bg-sky/15 text-milk'
      : 'border border-transparent text-milk/55 hover:border-white/10 hover:bg-white/[0.04] hover:text-milk'
  }`;
}

function navClassLight({ isActive }: { isActive: boolean }): string {
  return `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.8rem] font-extrabold transition-colors duration-200 ${
    isActive
      ? 'border-sky/40 bg-sky/15 text-sky'
      : 'border-white/10 bg-white/[0.04] text-milk/65 hover:border-white/20 hover:text-milk'
  }`;
}

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-milk font-sans text-text-dark antialiased">
      {/* Сайдбар на десктопе */}
      <aside className="palette-ink fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col overflow-hidden bg-ink p-6 text-milk lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-45" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -bottom-24 -left-20 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(46,155,214,0.28),rgba(46,155,214,0)_66%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 top-10 h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.12),rgba(255,179,92,0)_66%)]"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <Logo href="/" />
            <p className="mt-8 flex items-center gap-2 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-sky">
              <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
              // Admin panel
            </p>
          </div>
          <ThemeToggle variant="dark" />
        </div>

        <nav aria-label="Разделы админ-панели" className="relative mt-7 flex-1">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink to={item.to} className={navClass}>
                    <Icon className="text-[19px] text-sky" />
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 rounded-[18px] border border-white/10 bg-white/[0.035] p-4">
            <p className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-milk/60">
              Автообновление
            </p>
            <p className="mt-2 flex items-center gap-2 text-[0.82rem] font-bold text-milk/80">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-sky" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sky" />
              </span>
              Заявки — каждые 5 секунд
            </p>
          </div>
        </nav>

        <div className="relative mt-6 space-y-3 border-t border-white/10 pt-5">
          <Link
            to="/"
            className="flex items-center justify-between rounded-[12px] px-2 py-2 text-[0.82rem] font-semibold text-milk/55 transition-colors hover:text-milk"
          >
            Открыть сайт
            <ExternalIcon className="text-[15px]" />
          </Link>
          <div className="flex items-center justify-between gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] p-3">
            <div className="min-w-0">
              <p className="truncate text-[0.82rem] font-extrabold text-milk">{admin?.login ?? 'admin'}</p>
              <p className="mt-0.5 font-mono text-[0.55rem] font-medium uppercase tracking-[0.12em] text-milk/60">
                Администратор
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-[17px] text-milk/70 transition-[border-color,color,background-color] hover:border-sky/50 hover:bg-sky/10 hover:text-sky disabled:opacity-50"
              aria-label="Выйти из админ-панели"
              title="Выйти"
            >
              <LogOutIcon />
            </button>
          </div>
          <div className="flex items-center gap-1.5 px-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-[2px] bg-musk" />
            <span className="h-2 w-2 rounded-[2px] bg-sky" />
            <span className="h-2 w-2 rounded-[2px] bg-sky/35" />
            <span className="h-2 w-2 rounded-[2px] bg-sky/15" />
          </div>
        </div>
      </aside>

      {/* Мобильная шапка */}
      <header className="palette-ink sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-milk backdrop-blur-xl lg:hidden">
        <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-6">
          <Logo href="/" />
          <div className="flex items-center gap-2">
            <ThemeToggle variant="dark" />
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[0.78rem] font-bold text-milk/80 transition-colors hover:border-sky/50 hover:text-sky disabled:opacity-50"
            >
              <LogOutIcon className="text-[15px]" />
              Выйти
            </button>
          </div>
        </div>
        <nav aria-label="Разделы админ-панели" className="flex gap-2 px-4 pb-3 sm:px-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={navClassLight}>
                <Icon className="text-[16px]" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </header>

      <div className="lg:pl-[248px]">
        <main className="mx-auto w-full max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
