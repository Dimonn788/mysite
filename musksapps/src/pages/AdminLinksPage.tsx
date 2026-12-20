import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  AlertIcon,
  Check,
  CopyIcon,
  ExternalIcon,
  LinkIcon,
  RefreshIcon,
  TrashIcon,
} from '../components/Icons';
import { adminApi, ApiError, type TrackerLink, type TrackerOverview } from '../lib/api';
import { TRACKER_PUBLIC_URL } from '../lib/config';

const OVERVIEW_DAYS = 14;
const POLL_INTERVAL_MS = 15_000;
const CODE_PATTERN = /^[a-z0-9-_]{2,32}$/;
const RESERVED_CODES = new Set(['root', 'healthz', 'api', 'r', 'admin']);

interface FormState {
  title: string;
  code: string;
  target_url: string;
}

interface FormErrors {
  title?: string;
  code?: string;
  target_url?: string;
  form?: string;
}

const EMPTY_FORM: FormState = { title: '', code: '', target_url: '' };

function shortUrl(link: TrackerLink): string {
  return link.short_url || `${TRACKER_PUBLIC_URL}/r/${link.code}`;
}

function errorMessage(error: unknown, fallback = 'Не удалось выполнить действие. Попробуйте ещё раз.'): string {
  return error instanceof ApiError ? error.message : fallback;
}

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateTime(value: string | null): string {
  const date = parseDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function dayNumber(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric' }).format(date);
}

function dayFull(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date);
}

function StatCard({
  label,
  value,
  hint,
  variant,
}: {
  label: string;
  value: number;
  hint: string;
  variant: 'dark' | 'sky' | 'plain' | 'amber';
}) {
  const styles: Record<typeof variant, string> = {
    dark: 'border-ink bg-ink text-milk',
    sky: 'border-sky-deep/20 bg-[linear-gradient(160deg,#FFFBF4_0%,#E2F4FF_100%)] text-ink',
    plain: 'border-line-light bg-paper text-ink',
    amber: 'border-musk/35 bg-[linear-gradient(160deg,#FFFBF4_0%,#FFEBD2_100%)] text-ink',
  };
  return (
    <div className={`relative overflow-hidden rounded-[22px] border p-4 shadow-soft sm:p-5 ${styles[variant]}`}>
      {variant === 'dark' ? (
        <>
          <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-sky/25 blur-2xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-musk/15 blur-2xl" aria-hidden="true" />
        </>
      ) : null}
      <p
        className={`relative font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] ${
          variant === 'dark' ? 'text-sky' : 'text-text-muted'
        }`}
      >
        {label}
      </p>
      <p className="relative mt-3 font-display text-[2rem] font-bold leading-none tracking-[-0.05em] sm:text-[2.3rem]">
        {new Intl.NumberFormat('ru-RU').format(value)}
      </p>
      <p
        className={`relative mt-2.5 text-[0.78rem] font-semibold ${
          variant === 'dark' ? 'text-milk/55' : 'text-text-muted'
        }`}
      >
        {hint}
      </p>
    </div>
  );
}

export default function AdminLinksPage() {
  const [links, setLinks] = useState<TrackerLink[]>([]);
  const [overview, setOverview] = useState<TrackerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const inFlight = useRef(false);
  const copyTimer = useRef<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (silent = false) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [linksData, overviewData] = await Promise.all([
        adminApi.trackerLinks(),
        adminApi.trackerOverview(OVERVIEW_DAYS),
      ]);
      setLinks(linksData.items);
      setOverview(overviewData);
      setLoadError(null);
      setSyncError(false);
    } catch (error) {
      if (!silent) setLoadError(errorMessage(error, 'Не удалось загрузить данные трекера.'));
      else setSyncError(true);
    } finally {
      inFlight.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load, reloadKey]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, POLL_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void load(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, [load]);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
    setSuccessMessage(null);
  };

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    const title = form.title.trim();
    const code = form.code.trim();
    const target = form.target_url.trim();

    if (!title) errors.title = 'Укажите название ссылки.';
    else if (Array.from(title).length > 120) errors.title = 'Не более 120 символов.';

    if (!CODE_PATTERN.test(code)) {
      errors.code = '2–32 символа: только a-z, 0-9, дефис и подчёркивание.';
    } else if (RESERVED_CODES.has(code)) {
      errors.code = 'Этот код зарезервирован — выберите другой.';
    }

    if (!/^https?:\/\//i.test(target)) {
      errors.target_url = 'Укажите ссылку, начинающуюся с http:// или https://.';
    } else {
      try {
        const parsed = new URL(target);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.target_url = 'Разрешены только http:// и https://.';
        }
      } catch {
        errors.target_url = 'Некорректный URL.';
      }
    }
    return errors;
  };

  const createLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (creating) return;

    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      if (errors.title) titleRef.current?.focus();
      else if (errors.code) codeRef.current?.focus();
      else if (errors.target_url) urlRef.current?.focus();
      return;
    }

    setCreating(true);
    setSuccessMessage(null);
    try {
      const code = form.code.trim();
      const result = await adminApi.trackerCreateLink({
        title: form.title.trim(),
        code,
        target_url: form.target_url.trim(),
      });
      setForm(EMPTY_FORM);
      setFormErrors({});
      setSuccessMessage(`Ссылка создана: ${shortUrl(result.link)}`);
      await load(true);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'CODE_TAKEN' || error.code === 'INVALID_CODE' || error.code === 'CODE_RESERVED') {
          setFormErrors({ code: error.message });
          codeRef.current?.focus();
        } else if (error.code === 'INVALID_TARGET_URL') {
          setFormErrors({ target_url: error.message });
          urlRef.current?.focus();
        } else if (error.code === 'INVALID_TITLE') {
          setFormErrors({ title: error.message });
          titleRef.current?.focus();
        } else {
          setFormErrors({ form: error.message });
        }
      } else {
        setFormErrors({ form: 'Не удалось создать ссылку. Попробуйте ещё раз.' });
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleLink = async (link: TrackerLink) => {
    if (busyId !== null) return;
    setBusyId(link.id);
    setActionError(null);
    try {
      await adminApi.trackerUpdateLink(link.id, { is_active: !link.is_active });
      await load(true);
    } catch (error) {
      setActionError(errorMessage(error, 'Не удалось изменить состояние ссылки.'));
    } finally {
      setBusyId(null);
    }
  };

  const deleteLink = async (link: TrackerLink) => {
    if (deletingId !== null) return;
    setDeletingId(link.id);
    setActionError(null);
    try {
      await adminApi.trackerDeleteLink(link.id);
      setConfirmDeleteId(null);
      await load(true);
    } catch (error) {
      setActionError(errorMessage(error, 'Не удалось удалить ссылку.'));
    } finally {
      setDeletingId(null);
    }
  };

  const copyLink = async (link: TrackerLink) => {
    const value = shortUrl(link);
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = value;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand('copy');
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopiedId(link.id);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 1900);
    } else {
      setActionError(`Не удалось скопировать автоматически. Скопируйте вручную: ${value}`);
    }
  };

  const daily = overview?.daily ?? [];
  const maxDaily = Math.max(1, ...daily.map((item) => item.count));
  const activeLinksCount = links.filter((link) => link.is_active).length;
  const maxTopLinkClicks = Math.max(1, ...(overview?.top_links.map((item) => item.clicks_total) ?? [1]));
  const maxReferrerCount = Math.max(1, ...(overview?.top_referrers.map((item) => item.count) ?? [1]));

  return (
    <div className="pb-4">
      {/* Заголовок */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky-text">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
            // Трекер переходов
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,2.7rem)] font-bold leading-[1.05] tracking-[-0.045em] text-ink">
            Переходы
          </h1>
          <p className="mt-2 max-w-[620px] text-[0.92rem] leading-[1.65] text-text-muted">
            Короткие ссылки <span className="font-mono text-[0.8rem] font-semibold text-ink/75">trakermusks.layero.app/r/…</span> и
            статистика переходов. Данные приходят из отдельного сервиса-трекера.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <p className="hidden items-center gap-2 font-mono text-[0.58rem] font-medium uppercase tracking-[0.12em] text-text-muted/75 md:inline-flex">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-sky-deep" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-deep" />
            </span>
            Обновление раз в 15 сек
          </p>
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={loading || refreshing}
            className="btn-secondary-light !min-h-[42px] !px-4 !text-[0.8rem] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <RefreshIcon className={refreshing ? 'animate-spin text-[1.05em]' : 'text-[1.05em]'} />
            {refreshing ? 'Обновляем…' : 'Обновить'}
          </button>
        </div>
      </div>

      {loadError && !overview ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-[26px] border border-line-light bg-paper px-6 py-16 text-center shadow-soft">
          <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-musk/25 text-[26px] text-[#8A4A0F]">
            <AlertIcon />
          </span>
          <p className="mt-4 font-display text-[1.15rem] font-semibold text-ink">Трекер не отвечает</p>
          <p className="mt-2 max-w-[420px] text-[0.88rem] leading-[1.65] text-text-muted">{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className="btn-primary mt-5 !min-h-[44px] !px-5 !text-[0.84rem]"
          >
            <RefreshIcon />
            Попробовать снова
          </button>
        </div>
      ) : null}

      {loading && !overview ? (
        <div className="mt-7 space-y-5" aria-label="Загрузка статистики">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="h-[132px] animate-pulse rounded-[22px] border border-line-light bg-paper" />
            ))}
          </div>
          <div className="h-[310px] animate-pulse rounded-[26px] border border-line-light bg-paper" />
        </div>
      ) : null}

      {overview ? (
        <>
          {syncError ? (
            <p className="mt-4 rounded-[14px] border border-musk/45 bg-musk/15 px-3.5 py-2.5 text-[0.8rem] font-semibold text-[#7A3E0A]">
              Не удалось обновить данные трекера. Показана последняя загруженная статистика.
            </p>
          ) : null}

          {/* Сводные карточки */}
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <StatCard label="Всего переходов" value={overview.totals.all_time} hint="За всё время, включая trakermusks.layero.app" variant="dark" />
            <StatCard label="Сегодня" value={overview.totals.today} hint="С начала суток по UTC" variant="sky" />
            <StatCard label="За 7 дней" value={overview.totals.week} hint="Включая сегодняшний день" variant="plain" />
            <StatCard label="Активные ссылки" value={activeLinksCount} hint={`Из ${links.length} созданных ссылок`} variant="amber" />
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
            {/* График по дням */}
            <section aria-label="График переходов по дням" className="rounded-[26px] border border-line-light bg-paper p-4 shadow-soft sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                    // Динамика
                  </p>
                  <h2 className="mt-1.5 font-display text-[1.16rem] font-semibold tracking-[-0.035em] text-ink">
                    Переходы за {overview.days} дней
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-line-light bg-milk/60 px-3 py-1.5 font-mono text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-text-muted">
                  <span className="h-2 w-2 rounded-[2px] bg-sky-deep" aria-hidden="true" />
                  Клики
                  <span className="ml-1 h-2 w-2 rounded-[2px] bg-musk" aria-hidden="true" />
                  Сегодня
                </span>
              </div>

              <div
                className="mt-5 flex h-[200px] items-end gap-1 sm:gap-2"
                role="img"
                aria-label={`Столбчатый график переходов за ${overview.days} дней. Всего за период: ${daily.reduce((sum, item) => sum + item.count, 0)}.`}
              >
                {daily.map((item, index) => {
                  const isToday = index === daily.length - 1;
                  const height = item.count > 0 ? Math.max(6, Math.round((item.count / maxDaily) * 100)) : 3;
                  const showLabel = isToday || (daily.length - 1 - index) % 2 === 0;
                  return (
                    <div key={item.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                      <span
                        className={`font-mono text-[0.54rem] font-semibold leading-none ${
                          item.count > 0 ? (isToday ? 'text-[#9A5A16]' : 'text-text-muted/80') : 'text-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        {item.count}
                      </span>
                      <div className="flex w-full flex-1 items-end justify-center">
                        <div
                          title={`${dayFull(item.date)}: ${item.count}`}
                          className={`w-full max-w-[34px] rounded-t-[7px] transition-[height] duration-500 ease-smooth ${
                            item.count === 0
                              ? 'bg-ink/[0.07]'
                              : isToday
                                ? 'bg-[linear-gradient(180deg,#FFB35C_0%,#FFD59E_100%)] shadow-[0_-8px_20px_-12px_rgba(255,179,92,0.8)]'
                                : 'bg-[linear-gradient(180deg,#2E9BD6_0%,#9BD8FF_100%)] hover:opacity-80'
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span
                        className={`h-4 shrink-0 font-mono text-[0.54rem] font-semibold leading-none ${
                          isToday ? 'text-[#9A5A16]' : 'text-text-muted/60'
                        }`}
                        aria-hidden={!showLabel}
                      >
                        {showLabel ? dayNumber(item.date) : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[0.54rem] font-medium uppercase tracking-[0.1em] text-text-muted/55">
                <span>{daily[0] ? dayFull(daily[0].date) : ''}</span>
                <span>Сегодня</span>
              </div>
            </section>

            {/* Топ ссылок и referrer-доменов */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <section aria-label="Топ ссылок" className="rounded-[26px] border border-line-light bg-paper p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-[1.05rem] font-semibold tracking-[-0.03em] text-ink">Топ ссылок</h2>
                  <LinkIcon className="text-[18px] text-sky-text" />
                </div>
                {overview.top_links.length === 0 ? (
                  <p className="mt-3 text-[0.84rem] leading-[1.6] text-text-muted">Пока нет данных. Создайте первую ссылку.</p>
                ) : (
                  <ol className="mt-4 space-y-3.5">
                    {overview.top_links.map((item, index) => (
                      <li key={item.id}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="min-w-0 truncate text-[0.84rem] font-bold text-ink">
                            <span className="mr-2 font-mono text-[0.58rem] font-semibold text-text-muted/60">0{index + 1}</span>
                            {item.title}
                          </span>
                          <span className="shrink-0 font-mono text-[0.64rem] font-semibold text-ink/75">
                            {new Intl.NumberFormat('ru-RU').format(item.clicks_total)}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-milk">
                          <span
                            className="block h-full rounded-full bg-[linear-gradient(90deg,var(--sky-deep),var(--sky))]"
                            style={{ width: `${Math.max(5, Math.round((item.clicks_total / maxTopLinkClicks) * 100))}%` }}
                          />
                        </div>
                        <p className="mt-1 truncate font-mono text-[0.55rem] font-medium text-text-muted/65">
                          /r/{item.code} · сегодня {item.clicks_today}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <section aria-label="Топ источников переходов" className="rounded-[26px] border border-line-light bg-paper p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-[1.05rem] font-semibold tracking-[-0.03em] text-ink">Откуда переходят</h2>
                  <ExternalIcon className="text-[18px] text-sky-text" />
                </div>
                {overview.top_referrers.length === 0 ? (
                  <p className="mt-3 text-[0.84rem] leading-[1.6] text-text-muted">Referrer-данных пока нет — переходы были прямыми.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {overview.top_referrers.map((item) => (
                      <li key={item.host}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="min-w-0 truncate text-[0.82rem] font-bold text-ink">{item.host}</span>
                          <span className="shrink-0 font-mono text-[0.64rem] font-semibold text-ink/75">{item.count}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-milk">
                          <span
                            className="block h-full rounded-full bg-[linear-gradient(90deg,var(--musk),#FFD59E)]"
                            style={{ width: `${Math.max(5, Math.round((item.count / maxReferrerCount) * 100))}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>

          {/* Управление ссылками */}
          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)]">
            {/* Форма создания */}
            <section
              aria-label="Создание короткой ссылки"
              className="order-first h-fit rounded-[26px] border border-line-light bg-paper p-5 shadow-soft sm:p-6 xl:order-2"
            >
              <p className="inline-flex items-center gap-2.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
                // Новая ссылка
              </p>
              <h2 className="mt-2.5 font-display text-[1.3rem] font-semibold leading-[1.15] tracking-[-0.035em] text-ink">
                Создать короткую ссылку
              </h2>
              <p className="mt-2 text-[0.86rem] leading-[1.65] text-text-muted">
                Ссылка вида <span className="font-mono text-[0.76rem] font-semibold text-ink/75">trakermusks.layero.app/r/код</span>{' '}
                считает каждый переход и редиректит на целевой адрес.
              </p>

              <form ref={formRef} onSubmit={createLink} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="link-title" className="mb-1.5 block text-[0.8rem] font-extrabold text-ink">
                    Название <span className="text-[#B45A14]">*</span>
                  </label>
                  <input
                    ref={titleRef}
                    id="link-title"
                    type="text"
                    maxLength={120}
                    value={form.title}
                    onChange={(event) => updateField('title', event.target.value)}
                    placeholder="Например, Telegram-канал студии"
                    className={`input-field !min-h-[46px] !text-[0.9rem] ${formErrors.title ? 'input-field-error' : ''}`}
                    aria-invalid={Boolean(formErrors.title)}
                    aria-describedby={formErrors.title ? 'link-title-error' : undefined}
                  />
                  {formErrors.title ? (
                    <p id="link-title-error" className="mt-1.5 text-[0.78rem] font-semibold text-[#9A4A12]">
                      {formErrors.title}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="link-code" className="mb-1.5 block text-[0.8rem] font-extrabold text-ink">
                    Код ссылки <span className="text-[#B45A14]">*</span>
                  </label>
                  <input
                    ref={codeRef}
                    id="link-code"
                    type="text"
                    inputMode="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={32}
                    value={form.code}
                    onChange={(event) =>
                      updateField('code', event.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '').slice(0, 32))
                    }
                    placeholder="naprimer-code"
                    className={`input-field !min-h-[46px] font-mono !text-[0.88rem] !font-semibold ${formErrors.code ? 'input-field-error' : ''}`}
                    aria-invalid={Boolean(formErrors.code)}
                    aria-describedby={formErrors.code ? 'link-code-error' : 'link-code-hint'}
                  />
                  {formErrors.code ? (
                    <p id="link-code-error" className="mt-1.5 text-[0.78rem] font-semibold text-[#9A4A12]">
                      {formErrors.code}
                    </p>
                  ) : (
                    <p id="link-code-hint" className="mt-1.5 break-all font-mono text-[0.62rem] font-medium text-text-muted/80">
                      {TRACKER_PUBLIC_URL.replace(/^https?:\/\//, '')}/r/{form.code || 'code'} · 2–32 символа: a-z, 0-9, «-», «_»
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="link-target" className="mb-1.5 block text-[0.8rem] font-extrabold text-ink">
                    Целевой URL <span className="text-[#B45A14]">*</span>
                  </label>
                  <input
                    ref={urlRef}
                    id="link-target"
                    type="url"
                    inputMode="url"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={2048}
                    value={form.target_url}
                    onChange={(event) => updateField('target_url', event.target.value)}
                    placeholder="https://example.com/page"
                    className={`input-field !min-h-[46px] !text-[0.9rem] ${formErrors.target_url ? 'input-field-error' : ''}`}
                    aria-invalid={Boolean(formErrors.target_url)}
                    aria-describedby={formErrors.target_url ? 'link-target-error' : 'link-target-hint'}
                  />
                  {formErrors.target_url ? (
                    <p id="link-target-error" className="mt-1.5 text-[0.78rem] font-semibold text-[#9A4A12]">
                      {formErrors.target_url}
                    </p>
                  ) : (
                    <p id="link-target-hint" className="mt-1.5 text-[0.74rem] leading-[1.5] text-text-muted/80">
                      Только http:// или https://. Скрипты и опасные схемы запрещены.
                    </p>
                  )}
                </div>

                {formErrors.form ? (
                  <p role="alert" className="rounded-[14px] border border-musk/50 bg-musk/15 px-3.5 py-3 text-[0.82rem] font-semibold leading-[1.55] text-[#7A3E0A]">
                    {formErrors.form}
                  </p>
                ) : null}

                {successMessage ? (
                  <p role="status" className="flex items-start gap-2 rounded-[14px] border border-[#65A46B]/35 bg-[#EAF8EF] px-3.5 py-3 text-[0.8rem] font-bold leading-[1.55] text-[#1B6B3D]">
                    <Check className="mt-0.5 shrink-0 text-[15px]" />
                    <span className="break-all">{successMessage}</span>
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={creating}
                  className="btn-primary btn-sky group w-full !min-h-[50px] !text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  <LinkIcon className="text-[1.08em]" />
                  {creating ? 'Создаём…' : 'Создать ссылку'}
                </button>
              </form>
            </section>

            {/* Список ссылок */}
            <section
              aria-label="Список ссылок трекера"
              className="order-2 min-w-0 rounded-[26px] border border-line-light bg-paper p-4 shadow-soft sm:p-5 xl:order-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                    // Все ссылки
                  </p>
                  <h2 className="mt-1.5 font-display text-[1.2rem] font-semibold tracking-[-0.035em] text-ink">
                    Ссылки трекера
                  </h2>
                </div>
                <span className="rounded-full border border-line-light bg-milk/60 px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-text-muted">
                  {links.length} всего · {activeLinksCount} активных
                </span>
              </div>

              {actionError ? (
                <p role="alert" className="mt-4 rounded-[14px] border border-musk/50 bg-musk/15 px-3.5 py-3 text-[0.82rem] font-semibold leading-[1.55] text-[#7A3E0A]">
                  {actionError}
                </p>
              ) : null}

              {links.length === 0 ? (
                <div className="mt-5 flex flex-col items-center justify-center rounded-[20px] border border-dashed border-ink/15 bg-milk/40 px-4 py-12 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-[16px] bg-sky-light text-[22px] text-sky-text">
                    <LinkIcon />
                  </span>
                  <p className="mt-3 text-[0.92rem] font-bold text-ink">Ссылок пока нет</p>
                  <p className="mt-1.5 max-w-[300px] text-[0.82rem] leading-[1.6] text-text-muted">
                    Создайте первую короткую ссылку в форме — она сразу появится здесь вместе со статистикой.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {links.map((link) => {
                    const isCopied = copiedId === link.id;
                    const isConfirming = confirmDeleteId === link.id;
                    const isDeleting = deletingId === link.id;
                    const isBusy = busyId === link.id;
                    const url = shortUrl(link);
                    return (
                      <li
                        key={link.id}
                        className={`rounded-[20px] border p-4 transition-[border-color,background-color] duration-200 ${
                          link.is_active ? 'border-line-light bg-milk/45' : 'border-line-light bg-milk/25'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                link.is_active ? 'bg-[#3C9460] shadow-[0_0_0_3px_rgba(101,164,107,0.18)]' : 'bg-text-muted/35'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className={`truncate text-[0.96rem] font-extrabold tracking-[-0.015em] ${link.is_active ? 'text-ink' : 'text-ink/55'}`}>
                                {link.title}
                              </p>
                              <p className="mt-1 font-mono text-[0.56rem] font-medium uppercase tracking-[0.1em] text-text-muted/70">
                                Создана {formatDateTime(link.created_at)} · {link.is_active ? 'активна' : 'выключена'}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={link.is_active}
                              aria-label={link.is_active ? `Отключить ссылку ${link.code}` : `Включить ссылку ${link.code}`}
                              onClick={() => void toggleLink(link)}
                              disabled={isBusy || deletingId !== null}
                              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${
                                link.is_active ? 'border-sky-deep/45 bg-sky' : 'border-line-light bg-milk'
                              }`}
                            >
                              <span
                                className={`h-5 w-5 rounded-full bg-paper shadow-[0_3px_8px_rgba(15,17,21,0.22)] transition-transform duration-200 ease-smooth ${
                                  link.is_active ? 'translate-x-[23px]' : 'translate-x-[3px]'
                                } ${isBusy ? 'animate-pulse' : ''}`}
                                aria-hidden="true"
                              />
                            </button>

                            {!isConfirming ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setActionError(null);
                                  setConfirmDeleteId(link.id);
                                }}
                                disabled={isDeleting || deletingId !== null}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-light text-[16px] text-text-muted transition-[border-color,color,background-color] duration-200 hover:border-[#C77A26]/50 hover:bg-musk/15 hover:text-[#8A4A0F] disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label={`Удалить ссылку ${link.title}`}
                                title="Удалить ссылку"
                              >
                                <TrashIcon />
                              </button>
                            ) : null}
                          </div>
                        </div>

                        {isConfirming ? (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-[14px] border border-musk/45 bg-musk/15 px-3.5 py-2.5">
                            <p className="text-[0.8rem] font-bold text-[#7A3E0A]">
                              Удалить ссылку? История кликов сохранится в статистике.
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void deleteLink(link)}
                                disabled={isDeleting}
                                className="inline-flex min-h-[34px] items-center rounded-full bg-ink px-3.5 text-[0.74rem] font-extrabold text-milk transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-55"
                              >
                                {isDeleting ? 'Удаляем…' : 'Да, удалить'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isDeleting}
                                className="inline-flex min-h-[34px] items-center rounded-full border border-ink/15 bg-paper px-3.5 text-[0.74rem] font-bold text-ink/75 transition-colors hover:border-ink/35 hover:text-ink disabled:opacity-55"
                              >
                                Отмена
                              </button>
                            </div>
                          </div>
                        ) : null}

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex min-w-0 items-center gap-1.5 rounded-full border border-sky-deep/25 bg-paper px-3 py-2 font-mono text-[0.68rem] font-semibold text-sky-text transition-[border-color,background-color,color] duration-200 hover:border-sky-deep/50 hover:bg-sky-light/40 hover:text-ink"
                            title="Открыть короткую ссылку в новой вкладке"
                          >
                            <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
                            <ExternalIcon className="shrink-0 text-[13px] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => void copyLink(link)}
                            className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-[0.74rem] font-bold transition-[border-color,background-color,color] duration-200 ${
                              isCopied
                                ? 'border-[#65A46B]/35 bg-[#EAF8EF] text-[#1B6B3D]'
                                : 'border-line-light bg-paper text-ink/75 hover:border-ink/25 hover:text-ink'
                            }`}
                          >
                            {isCopied ? <Check className="text-[14px]" /> : <CopyIcon className="text-[14px]" />}
                            {isCopied ? 'Скопировано' : 'Копировать'}
                          </button>
                        </div>

                        <div className="mt-3 rounded-[14px] border border-line-light bg-paper/70 px-3 py-2.5">
                          <p className="font-mono text-[0.54rem] font-semibold uppercase tracking-[0.1em] text-text-muted/65">
                            Ведёт на
                          </p>
                          {/^https?:\/\//i.test(link.target_url) ? (
                            <a
                              href={link.target_url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 block truncate font-mono text-[0.7rem] font-medium text-ink/75 underline decoration-ink/15 underline-offset-2 transition-colors hover:text-sky-text hover:decoration-sky-deep/40"
                              title={link.target_url}
                            >
                              {link.target_url}
                            </a>
                          ) : (
                            <p className="mt-1 truncate font-mono text-[0.7rem] text-ink/70">{link.target_url}</p>
                          )}
                        </div>

                        <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                          <div className="flex items-baseline gap-1.5">
                            <dt className="font-mono text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-text-muted/65">
                              Кликов:
                            </dt>
                            <dd className="font-display text-[0.9rem] font-bold tracking-[-0.03em] text-ink">{link.clicks_total}</dd>
                          </div>
                          <div className="flex items-baseline gap-1.5">
                            <dt className="font-mono text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-text-muted/65">
                              Сегодня:
                            </dt>
                            <dd className="font-display text-[0.9rem] font-bold tracking-[-0.03em] text-ink">{link.clicks_today}</dd>
                          </div>
                          <div className="flex items-baseline gap-1.5">
                            <dt className="font-mono text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-text-muted/65">
                              Последний переход:
                            </dt>
                            <dd className="text-[0.78rem] font-bold text-ink/75">{formatDateTime(link.last_click_at)}</dd>
                          </div>
                        </dl>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
