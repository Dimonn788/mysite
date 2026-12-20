import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertIcon,
  Check,
  CopyIcon,
  ExternalIcon,
  NoticeIcon,
  RefreshIcon,
  TrashIcon,
} from '../components/Icons';
import { site } from '../content';
import { adminApi, ApiError, type SiteNotice } from '../lib/api';

const SITE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{1,47}$/;
const SITE_URL_PUBLIC = (site.siteUrl || 'https://musksapps.layero.app').replace(/\/+$/, '');

function noticeUrl(siteKey: string): string {
  return `${SITE_URL_PUBLIC}/api/notice?site=${encodeURIComponent(siteKey)}`;
}

function errorMessage(error: unknown, fallback = 'Не удалось выполнить действие. Попробуйте ещё раз.'): string {
  return error instanceof ApiError ? error.message : fallback;
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function AdminNoticesPage() {
  const [items, setItems] = useState<SiteNotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [siteKey, setSiteKey] = useState('');
  const [siteName, setSiteName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const inFlight = useRef(false);
  const copyTimer = useRef<number | null>(null);
  const siteKeyRef = useRef<HTMLInputElement>(null);
  const siteNameRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (silent = false) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (silent) setRefreshing(true);
    else setLoading(true);
    setLoadError(null);
    try {
      const data = await adminApi.notices();
      setItems(data.items);
    } catch (error) {
      setLoadError(errorMessage(error, 'Не удалось загрузить список плашек.'));
    } finally {
      inFlight.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, [load, reloadKey]);

  const createNotice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (creating) return;
    const key = siteKey.trim().toLowerCase();
    const name = siteName.trim();
    if (!SITE_KEY_PATTERN.test(key)) {
      setFormError('Ключ сайта: от 2 до 48 символов — латиница, цифры, дефис или подчёркивание.');
      siteKeyRef.current?.focus();
      return;
    }
    if (!name) {
      setFormError('Укажите название сайта.');
      siteNameRef.current?.focus();
      return;
    }

    setCreating(true);
    setFormError(null);
    setActionError(null);
    setSuccessMessage(null);
    try {
      const created = await adminApi.createNotice({ siteKey: key, siteName: name });
      setItems((current) => [created, ...current.filter((item) => item.siteKey !== created.siteKey)]);
      setSiteKey('');
      setSiteName('');
      setSuccessMessage(`Сайт «${created.siteName}» добавлен — плашка показывается.`);
    } catch (error) {
      setFormError(errorMessage(error, 'Не удалось добавить сайт. Попробуйте ещё раз.'));
    } finally {
      setCreating(false);
    }
  };

  const updateNotice = async (
    item: SiteNotice,
    patch: { paid?: boolean; showNotice?: boolean },
    successText: string,
  ) => {
    if (busyKey !== null) return;
    setBusyKey(item.siteKey);
    setActionError(null);
    setSuccessMessage(null);
    try {
      const updated = await adminApi.updateNotice(item.siteKey, patch);
      setItems((current) => current.map((entry) => (entry.siteKey === updated.siteKey ? updated : entry)));
      setSuccessMessage(successText);
    } catch (error) {
      setActionError(errorMessage(error, 'Не удалось обновить плашку. Попробуйте ещё раз.'));
    } finally {
      setBusyKey(null);
    }
  };

  const deleteNotice = async (item: SiteNotice) => {
    if (busyKey !== null) return;
    setBusyKey(item.siteKey);
    setActionError(null);
    setSuccessMessage(null);
    try {
      await adminApi.deleteNotice(item.siteKey);
      setItems((current) => current.filter((entry) => entry.siteKey !== item.siteKey));
      setConfirmDeleteKey(null);
      setSuccessMessage(`Сайт «${item.siteName}» удалён из списка плашек.`);
    } catch (error) {
      setActionError(errorMessage(error, 'Не удалось удалить сайт. Попробуйте ещё раз.'));
    } finally {
      setBusyKey(null);
    }
  };

  const copyPublicUrl = async (key: string) => {
    const value = noticeUrl(key);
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
      setCopiedKey(key);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1900);
    } else {
      setActionError(`Не удалось скопировать автоматически. Скопируйте вручную: ${value}`);
    }
  };

  const paidCount = items.filter((item) => item.paid).length;

  return (
    <div className="pb-4">
      {/* Заголовок */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky-text">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
            // Плашки сайтов
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,2.7rem)] font-bold leading-[1.05] tracking-[-0.045em] text-ink">
            Плашки
          </h1>
          <p className="mt-2 max-w-[640px] text-[0.92rem] leading-[1.65] text-text-muted">
            Управление плашкой «Сайт сделан MusksApps» на других сайтах. Пока сайт не отмечен оплаченным, плашка
            показывается; после оплаты публичный API отдаёт <span className="font-mono text-[0.8rem] font-semibold text-ink/75">show: false</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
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

      {successMessage || actionError ? (
        <div className="mt-5 space-y-2">
          {successMessage ? (
            <p
              role="status"
              className="flex items-start gap-2 rounded-[16px] border border-ok/35 bg-ok-bg px-4 py-3 text-[0.84rem] font-bold leading-[1.55] text-ok"
            >
              <Check className="mt-0.5 shrink-0 text-[16px]" />
              <span>{successMessage}</span>
            </p>
          ) : null}
          {actionError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-[16px] border border-musk/50 bg-musk/15 px-4 py-3 text-[0.84rem] font-semibold leading-[1.55] text-warn"
            >
              <AlertIcon className="mt-0.5 shrink-0 text-[16px]" />
              <span>{actionError}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(270px,0.58fr)_minmax(0,1.42fr)] lg:gap-5">
        {/* Форма добавления */}
        <section
          aria-label="Добавление нового сайта"
          className="order-first h-fit rounded-[26px] border border-line-light bg-paper p-4 shadow-soft sm:p-5 lg:order-2"
        >
          <p className="inline-flex items-center gap-2.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
            // Новый сайт
          </p>
          <h2 className="mt-2.5 font-display text-[1.3rem] font-semibold leading-[1.15] tracking-[-0.035em] text-ink">
            Добавить сайт
          </h2>
          <p className="mt-2 text-[0.86rem] leading-[1.65] text-text-muted">
            Ключ используется в запросе <span className="font-mono text-[0.76rem] font-semibold text-ink/75">/api/notice?site=ключ</span>.
            Новый сайт сразу получает плашку.
          </p>

          <form onSubmit={createNotice} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="notice-site-name" className="mb-1.5 block text-[0.8rem] font-extrabold text-ink">
                Название сайта <span className="text-req">*</span>
              </label>
              <input
                ref={siteNameRef}
                id="notice-site-name"
                type="text"
                maxLength={120}
                value={siteName}
                onChange={(event) => {
                  setSiteName(event.target.value);
                  setFormError(null);
                }}
                placeholder="Например, Horiz4nSMP"
                className={`input-field !min-h-[46px] !text-[0.9rem] ${formError ? 'input-field-error' : ''}`}
                aria-invalid={Boolean(formError)}
              />
            </div>

            <div>
              <label htmlFor="notice-site-key" className="mb-1.5 block text-[0.8rem] font-extrabold text-ink">
                Ключ сайта <span className="text-req">*</span>
              </label>
              <input
                ref={siteKeyRef}
                id="notice-site-key"
                type="text"
                inputMode="text"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={48}
                value={siteKey}
                onChange={(event) => {
                  setSiteKey(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48));
                  setFormError(null);
                }}
                placeholder="naprimer-site"
                className={`input-field !min-h-[46px] font-mono !text-[0.88rem] !font-semibold ${formError ? 'input-field-error' : ''}`}
                aria-invalid={Boolean(formError)}
                aria-describedby="notice-site-key-hint"
              />
              <p id="notice-site-key-hint" className="mt-1.5 break-all font-mono text-[0.62rem] font-medium text-text-muted/80">
                {SITE_URL_PUBLIC.replace(/^https?:\/\//, '')}/api/notice?site={siteKey || 'key'} · 2–48 символов: a-z, 0-9, «-», «_»
              </p>
            </div>

            {formError ? (
              <p role="alert" className="rounded-[14px] border border-musk/50 bg-musk/15 px-3.5 py-3 text-[0.82rem] font-semibold leading-[1.55] text-warn">
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={creating}
              className="btn-primary btn-sky group w-full !min-h-[50px] !text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <NoticeIcon className="text-[1.08em]" />
              {creating ? 'Добавляем…' : 'Добавить сайт'}
            </button>
          </form>
        </section>

        {/* Список сайтов */}
        <section
          aria-label="Список сайтов с плашками"
          className="order-2 min-w-0 rounded-[26px] border border-line-light bg-paper p-4 shadow-soft sm:p-5 lg:order-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                // Все сайты
              </p>
              <h2 className="mt-1.5 font-display text-[1.2rem] font-semibold tracking-[-0.035em] text-ink">
                Плашки на сайтах
              </h2>
            </div>
            <span className="rounded-full border border-line-light bg-milk/60 px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-text-muted">
              {items.length} всего · {paidCount} оплачено
            </span>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3" aria-label="Загрузка списка сайтов">
              {[0, 1].map((index) => (
                <div key={index} className="h-[230px] animate-pulse rounded-[20px] border border-line-light bg-milk/40" />
              ))}
            </div>
          ) : loadError ? (
            <div role="alert" className="mt-4 rounded-[20px] border border-musk/45 bg-musk/10 p-5 text-center">
              <AlertIcon className="mx-auto text-[26px] text-warn" />
              <p className="mt-3 text-[0.9rem] font-bold text-ink">{loadError}</p>
              <button
                type="button"
                onClick={() => {
                  setReloadKey((value) => value + 1);
                  void load();
                }}
                className="btn-secondary-light mt-4 !min-h-[42px] !px-4 !text-[0.8rem]"
              >
                <RefreshIcon className="text-[1.05em]" />
                Попробовать снова
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="mt-4 rounded-[20px] border border-dashed border-line-light bg-milk/40 px-4 py-12 text-center">
              <p className="text-[0.9rem] font-bold text-ink">Пока нет ни одного сайта</p>
              <p className="mt-1.5 text-[0.82rem] text-text-muted">Добавьте сайт в форме справа — плашка появится автоматически.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {items.map((item) => {
                const busy = busyKey === item.siteKey;
                const url = noticeUrl(item.siteKey);
                return (
                  <article
                    key={item.siteKey}
                    className="relative overflow-hidden rounded-[20px] border border-line-light bg-milk/35 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-[1.12rem] font-semibold leading-[1.2] tracking-[-0.03em] text-ink">
                          {item.siteName}
                        </h3>
                        <p className="mt-1 break-all font-mono text-[0.7rem] font-semibold text-text-muted">
                          site_key: <span className="text-ink/80">{item.siteKey}</span>
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase leading-none tracking-[0.08em] ${
                          item.paid
                            ? 'border-ok/35 bg-ok-bg text-ok'
                            : 'border-musk/45 bg-musk/15 text-warn'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${item.paid ? 'bg-ok' : 'bg-musk'}`}
                          aria-hidden="true"
                        />
                        {item.paid ? 'Оплачено — плашка скрыта' : 'Не оплачено — плашка показывается'}
                      </span>
                    </div>

                    <div className="mt-4 rounded-[16px] border border-line-light bg-paper px-3.5 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[0.82rem] font-extrabold text-ink">Показывать плашку</p>
                          <p className="mt-0.5 text-[0.74rem] text-text-muted">
                            {item.showNotice ? 'Плашка сейчас показывается на сайте' : 'Плашка сейчас скрыта на сайте'}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.showNotice}
                          aria-label={`Показывать плашку на сайте ${item.siteName}`}
                          disabled={busy}
                          onClick={() =>
                            void updateNotice(
                              item,
                              { showNotice: !item.showNotice },
                              item.showNotice
                                ? `Плашка на сайте «${item.siteName}» скрыта.`
                                : `Плашка на сайте «${item.siteName}» снова показывается.`,
                            )
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${
                            item.showNotice ? 'border-sky-deep/45 bg-sky' : 'border-line-light bg-milk'
                          }`}
                        >
                          <span
                            className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-paper shadow-[0_3px_8px_rgba(24,25,28,0.22)] transition-transform duration-200 ease-smooth ${
                              item.showNotice ? 'translate-x-[22px]' : 'translate-x-[3px]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {item.paid ? (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void updateNotice(
                                item,
                                { paid: false },
                                `Сайт «${item.siteName}» возвращён в неоплаченные — плашка показывается.`,
                              )
                            }
                            className="btn-secondary-light !min-h-[38px] !px-4 !text-[0.78rem] disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            Вернуть плашку / Не оплачено
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteKey(item.siteKey)}
                            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-full border border-err/45 bg-err/10 px-4 text-[0.78rem] font-extrabold text-err transition-colors hover:border-err/70 hover:bg-err/15 disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            <TrashIcon className="text-[1.02em]" />
                            Удалить сайт
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void updateNotice(
                              item,
                              { paid: true },
                              `Сайт «${item.siteName}» отмечен оплаченным — плашка скрыта.`,
                            )
                          }
                          className="btn-primary !min-h-[38px] !px-4 !text-[0.78rem] disabled:cursor-not-allowed disabled:opacity-55"
                        >
                          <Check className="text-[1.05em]" />
                          {busy ? 'Сохраняем…' : 'Отметить оплаченным'}
                        </button>
                      )}
                      <span className="ml-auto font-mono text-[0.58rem] font-medium uppercase tracking-[0.08em] text-text-muted/75">
                        Изменено: {formatDateTime(item.updatedAt)}
                      </span>
                    </div>

                    {confirmDeleteKey === item.siteKey && item.paid ? (
                      <div
                        role="alertdialog"
                        aria-label="Подтверждение удаления сайта"
                        className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-err/40 bg-err/10 px-3.5 py-3"
                      >
                        <p className="text-[0.8rem] font-bold leading-[1.5] text-err">
                          Удалить «{item.siteName}» из списка плашек?
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void deleteNotice(item)}
                            className="inline-flex min-h-[34px] items-center justify-center rounded-full bg-err px-3.5 text-[0.76rem] font-extrabold text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            <TrashIcon className="mr-1.5 text-[1em]" />
                            {busy ? 'Удаляем…' : 'Удалить'}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteKey(null)}
                            className="btn-secondary-light !min-h-[34px] !px-3.5 !text-[0.76rem] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Отмена
                          </button>
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-3 flex flex-col gap-2 rounded-[16px] border border-line-light bg-paper px-3.5 py-3 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[0.55rem] font-semibold uppercase tracking-[0.12em] text-text-muted">
                          Публичный URL API
                        </p>
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 flex items-center gap-1.5 break-all font-mono text-[0.68rem] font-semibold text-sky-text transition-colors hover:text-sky-deep"
                        >
                          <span className="break-all">{url}</span>
                          <ExternalIcon className="shrink-0 text-[0.95em]" />
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyPublicUrl(item.siteKey)}
                        className="btn-secondary-light shrink-0 !min-h-[38px] !px-3.5 !text-[0.76rem]"
                        aria-label={`Скопировать URL для ${item.siteName}`}
                      >
                        {copiedKey === item.siteKey ? (
                          <>
                            <Check className="text-[1.05em]" />
                            Скопировано
                          </>
                        ) : (
                          <>
                            <CopyIcon className="text-[1.05em]" />
                            Копировать
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
