import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AdminBootScreen, useAdminAuth } from '../admin/AdminAuth';
import { ArrowRight, ChartIcon, InboxIcon, LockIcon, ShieldIcon } from '../components/Icons';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { site } from '../content';
import { ApiError } from '../lib/api';

const FEATURES = [
  { icon: InboxIcon, title: 'Заявки и переписка', text: 'Все обращения с сайта и ответы клиентам в одном окне.' },
  { icon: ShieldIcon, title: 'Источник обращения', text: 'Видно, какая карточка услуги, кейса или тарифа сработала.' },
  { icon: ChartIcon, title: 'Переходы трекера', text: 'Короткие ссылки trakermusks.layero.app и статистика кликов.' },
];

function readFrom(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === 'string' && from.startsWith('/admin') && !from.startsWith('/admin/login') ? from : '/admin/requests';
}

export default function AdminLoginPage() {
  const { status, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = readFrom(location.state);

  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'authenticated') navigate(from, { replace: true });
  }, [status, from, navigate]);

  if (status === 'loading') return <AdminBootScreen />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedLogin = loginValue.trim();
    if (!trimmedLogin) {
      setError('Введите логин администратора.');
      return;
    }
    if (!password) {
      setError('Введите пароль.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await login(trimmedLogin, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось войти. Попробуйте ещё раз.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-milk font-sans text-text-dark antialiased lg:grid lg:grid-cols-[0.92fr_1.08fr]">
      {/* Брендовая тёмная панель */}
      <aside className="palette-ink relative isolate flex flex-col justify-between overflow-hidden bg-ink px-5 py-7 text-milk sm:px-8 sm:py-9 lg:min-h-screen lg:px-12 lg:py-12">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(46,155,214,0.3),rgba(46,155,214,0)_66%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-36 -left-28 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.14),rgba(255,179,92,0)_66%)]"
          aria-hidden="true"
        />
        <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative">
          <Logo href="/" />
          <p className="mt-8 flex items-center gap-2.5 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-sky sm:mt-10">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
            // Admin panel
          </p>
          <h1 className="mt-4 max-w-[520px] font-display text-[clamp(2rem,4.1vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.045em]">
            Панель управления <span className="text-gradient">MusksApps</span>
          </h1>
          <p className="mt-4 max-w-[440px] text-[0.95rem] leading-[1.7] text-milk/60">
            Заявки, переписка с клиентами и переходы по ссылкам — в одном месте. Доступ только для администратора.
          </p>
        </div>

        <ul className="relative mt-8 hidden space-y-3 lg:block">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <li
                key={feature.title}
                className="flex items-start gap-3.5 rounded-[20px] border border-white/10 bg-white/[0.035] p-4 backdrop-blur-sm xl:max-w-[480px]"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] bg-sky/12 text-[20px] text-sky">
                  <Icon />
                </span>
                <span>
                  <span className="block text-[0.92rem] font-extrabold text-milk">{feature.title}</span>
                  <span className="mt-1 block text-[0.83rem] leading-[1.6] text-milk/55">{feature.text}</span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.58rem] font-medium uppercase tracking-[0.16em] text-milk/55">
          <span>musksapps.layero.app / admin</span>
          <span className="hidden sm:inline">© {site.year} {site.name}</span>
        </div>
      </aside>

      {/* Форма входа */}
      <main className="relative flex items-center justify-center overflow-hidden px-4 py-10 sm:px-8 lg:min-h-screen lg:px-12 lg:py-12">
        <div
          className="pointer-events-none absolute -right-24 top-10 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.42),rgba(155,216,255,0)_66%)]"
          aria-hidden="true"
        />
        <div className="relative w-full max-w-[460px]">
          <div className="relative overflow-hidden rounded-[28px] border border-line-light bg-paper p-6 shadow-[0_36px_90px_-48px_rgba(46,155,214,0.45)] sm:p-8 lg:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-sky/25 blur-2xl" aria-hidden="true" />

            <div className="relative flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky-text">
                <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
                // Вход
              </p>
              <div className="flex items-center gap-2">
                <ThemeToggle variant="adaptive" className="!h-10 !w-10 !text-[16px] sm:!h-11 sm:!w-11" />
                <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-sky-light text-[20px] text-ink">
                  <LockIcon />
                </span>
              </div>
            </div>

            <h2 className="relative mt-4 font-display text-[1.72rem] font-semibold leading-[1.12] tracking-[-0.04em] text-ink sm:text-[1.95rem]">
              Вход в админ-панель
            </h2>
            <p className="relative mt-2.5 text-[0.92rem] leading-[1.65] text-text-muted">
              Введите логин и пароль администратора. Публичной регистрации нет.
            </p>

            <form onSubmit={handleSubmit} noValidate className="relative mt-7 space-y-4">
              <div>
                <label htmlFor="admin-login" className="mb-1.5 block text-[0.82rem] font-extrabold text-ink">
                  Логин
                </label>
                <input
                  id="admin-login"
                  name="login"
                  type="text"
                  autoComplete="username"
                  maxLength={120}
                  value={loginValue}
                  onChange={(event) => {
                    setLoginValue(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="admin"
                  className="input-field !min-h-[50px]"
                  aria-invalid={Boolean(error)}
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-[0.82rem] font-extrabold text-ink">
                  Пароль
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    maxLength={200}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Введите пароль"
                    className="input-field !min-h-[50px] !pr-[5.4rem]"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'admin-login-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-2 text-[0.72rem] font-bold text-text-muted transition-colors hover:bg-milk hover:text-ink"
                    aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  >
                    {showPassword ? 'Скрыть' : 'Показать'}
                  </button>
                </div>
              </div>

              {error ? (
                <p
                  id="admin-login-error"
                  role="alert"
                  className="rounded-[14px] border border-musk/50 bg-musk/15 px-3.5 py-3 text-[0.84rem] font-semibold leading-[1.55] text-warn"
                >
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary btn-sky group w-full !min-h-[52px] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {submitting ? 'Проверяем…' : 'Войти в панель'}
                <ArrowRight className="text-[1.06em] transition-transform duration-300 ease-smooth group-hover:translate-x-1" />
              </button>
            </form>

            <div className="relative mt-6 flex items-start gap-2.5 rounded-[16px] border border-line-light bg-milk/55 px-3.5 py-3">
              <ShieldIcon className="mt-0.5 shrink-0 text-[16px] text-sky-text" />
              <p className="text-[0.78rem] leading-[1.6] text-text-muted">
                Сессия защищена HttpOnly-cookie и действует 7 дней. После пяти неудачных попыток вход на минуту блокируется.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-[0.82rem] font-semibold text-text-muted">
            <Link to="/" className="transition-colors hover:text-ink">
              ← Вернуться на сайт
            </Link>
            <span className="hidden h-1 w-1 rounded-full bg-text-muted/40 sm:inline-block" aria-hidden="true" />
            <Link to="/chat" className="transition-colors hover:text-ink">
              Открыть чат с клиентом
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
