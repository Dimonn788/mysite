import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertIcon,
  ArrowLeftIcon,
  Check,
  ClockIcon,
  InboxIcon,
  RefreshIcon,
  SearchIcon,
  SendIcon,
  TrashIcon,
} from '../components/Icons';
import {
  adminApi,
  ApiError,
  type AdminMessage,
  type AdminRequestDetail,
  type AdminRequestSummary,
  type RequestCounts,
  type RequestStatus,
} from '../lib/api';

const POLL_INTERVAL_MS = 5000;

type FilterKey = 'all' | 'new' | 'in_progress' | 'closed';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'Все' },
  { key: 'new', label: 'Новые' },
  { key: 'in_progress', label: 'В работе' },
  { key: 'closed', label: 'Закрытые' },
];

const STATUS_META: Record<RequestStatus, { label: string; className: string; dot: string }> = {
  new: { label: 'Новая', className: 'border-sky-deep/25 bg-sky-light/70 text-ink', dot: 'bg-sky-deep' },
  in_progress: { label: 'В работе', className: 'border-musk/50 bg-musk/25 text-warn', dot: 'bg-warn' },
  answered: { label: 'Отвечена', className: 'border-ok/30 bg-ok-bg text-ok', dot: 'bg-ok' },
  closed: { label: 'Закрыта', className: 'border-line-light bg-milk text-text-muted', dot: 'bg-text-muted/50' },
};

const SOURCE_TYPE_LABELS: Record<string, string> = {
  service: 'Услуга',
  case: 'Кейс',
  plan: 'Тариф',
  custom: 'Своё',
  direct: 'Прямой переход / кнопка на сайте',
};

function StatusPill({ status, size = 'normal' }: { status: RequestStatus; size?: 'normal' | 'small' }) {
  const meta = STATUS_META[status] ?? STATUS_META.new;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono font-semibold uppercase leading-none tracking-[0.1em] ${meta.className} ${
        size === 'small' ? 'px-2.5 py-1 text-[0.54rem]' : 'px-3 py-1.5 text-[0.58rem]'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function errorMessage(error: unknown, fallback = 'Не удалось выполнить действие. Попробуйте ещё раз.'): string {
  return error instanceof ApiError ? error.message : fallback;
}

function formatListTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(date)
    : new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' }).format(date);
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatMessageTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function contactLink(contact: string): { href: string; external: boolean } | null {
  const value = contact.trim();
  if (/^@[A-Za-z0-9_]{3,32}$/.test(value)) {
    return { href: `https://t.me/${value.slice(1)}`, external: true };
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { href: `mailto:${value}`, external: false };
  }
  const phone = value.replace(/[^\d+]/g, '');
  if (/^\+?\d{7,15}$/.test(phone)) {
    return { href: `tel:${phone}`, external: false };
  }
  return null;
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

/* ── Элемент списка заявок ─────────────────────────────────── */

function RequestListItem({
  item,
  active,
  onOpen,
}: {
  item: AdminRequestSummary;
  active: boolean;
  onOpen: () => void;
}) {
  const preview = item.last_message?.body ?? 'Сообщений пока нет';
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-current={active ? 'true' : undefined}
        className={`group relative w-full rounded-[18px] border p-3.5 text-left transition-[border-color,background-color,box-shadow,transform] duration-200 sm:p-4 ${
          active
            ? 'border-sky-deep/45 bg-sky-light/35 shadow-[0_16px_36px_-24px_rgba(46,155,214,0.55)]'
            : item.unread_count > 0
              ? 'border-line-light bg-paper hover:border-sky-deep/30 hover:bg-paper'
              : 'border-line-light bg-paper/60 hover:border-sky-deep/30 hover:bg-paper'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            {item.unread_count > 0 ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-sky-deep shadow-[0_0_0_3px_rgba(155,216,255,0.55)]" aria-hidden="true" />
            ) : null}
            <span className="truncate text-[0.94rem] font-extrabold tracking-[-0.015em] text-ink">{item.name}</span>
            <span className="shrink-0 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-text-muted/75">
              #{item.id}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[0.58rem] font-medium uppercase tracking-[0.08em] text-text-muted/70">
            {formatListTime(item.updated_at)}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusPill status={item.status} size="small" />
          {item.unread_count > 0 ? (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 font-mono text-[0.56rem] font-bold text-milk">
              {item.unread_count}
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate font-mono text-[0.56rem] font-medium uppercase tracking-[0.08em] text-text-muted/75">
            {item.source_title}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-[0.85rem] leading-[1.55] text-text-muted">
          {item.last_message?.sender === 'admin' ? (
            <span className="font-bold text-text-muted/80">Вы: </span>
          ) : null}
          {preview}
        </p>
      </button>
    </li>
  );
}

/* ── Страница заявок ───────────────────────────────────────── */

export default function AdminRequestsPage() {
  const params = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const rawId = params.id;
  const detailId = rawId && /^\d{1,9}$/.test(rawId) ? Number(rawId) : null;
  const invalidId = Boolean(rawId) && detailId === null;
  const hasDetailRoute = Boolean(rawId);

  const [filter, setFilter] = useState<FilterKey>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [list, setList] = useState<AdminRequestSummary[]>([]);
  const [counts, setCounts] = useState<RequestCounts | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [listSyncError, setListSyncError] = useState(false);
  const [listReloadKey, setListReloadKey] = useState(0);

  const [detail, setDetail] = useState<AdminRequestDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);

  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [telegramError, setTelegramError] = useState<string | null>(null);

  const listInFlight = useRef(false);
  const detailInFlight = useRef(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  /* Поиск с задержкой 300 мс */
  useEffect(() => {
    const timer = window.setTimeout(() => setSearchQuery(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadList = useCallback(
    async (silent = false) => {
      if (listInFlight.current) return;
      listInFlight.current = true;
      if (!silent) setListLoading(true);
      try {
        const data = await adminApi.requests({ status: filter, q: searchQuery });
        setList(data.items);
        setCounts(data.counts);
        setListError(null);
        setListSyncError(false);
      } catch (error) {
        if (!silent) setListError(errorMessage(error, 'Не удалось загрузить заявки.'));
        else setListSyncError(true);
      } finally {
        listInFlight.current = false;
        if (!silent) setListLoading(false);
      }
    },
    [filter, searchQuery],
  );

  useEffect(() => {
    void loadList(false);
  }, [loadList, listReloadKey]);

  const loadDetail = useCallback(
    async (silent = false) => {
      if (!detailId || detailInFlight.current) return;
      detailInFlight.current = true;
      if (!silent) setDetailLoading(true);
      try {
        const data = await adminApi.request(detailId);
        setDetail(data.request);
        setDetailError(null);
      } catch (error) {
        if (!silent) {
          setDetailError(errorMessage(error, 'Не удалось загрузить заявку.'));
          setDetail(null);
        }
      } finally {
        detailInFlight.current = false;
        if (!silent) setDetailLoading(false);
      }
    },
    [detailId],
  );

  useEffect(() => {
    setReply('');
    setReplyError(null);
    setActionError(null);
    setTelegramError(null);
    setConfirmDelete(false);
    if (!detailId) {
      setDetail(null);
      setDetailError(null);
      setDetailLoading(false);
      return;
    }
    setDetail(null);
    setDetailError(null);
    void loadDetail(false);
  }, [detailId, detailReloadKey, loadDetail]);

  /* Автообновление списка и открытой заявки каждые 5 секунд, пока вкладка активна */
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      void loadList(true);
      void loadDetail(true);
    };
    const timer = window.setInterval(tick, POLL_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadList, loadDetail]);

  /* Прокрутка переписки вниз при открытии заявки и новых сообщениях */
  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollTo({ top: node.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [detail?.id, detail?.messages.length]);

  const openRequest = (id: number) => {
    navigate(`/admin/requests/${id}`);
  };

  const goBackToList = () => {
    navigate('/admin/requests');
  };

  const changeStatus = async (nextStatus: RequestStatus) => {
    if (!detail || statusUpdating || detail.status === nextStatus) return;
    setStatusUpdating(true);
    setActionError(null);
    try {
      const result = await adminApi.setStatus(detail.id, nextStatus);
      setDetail((current) =>
        current ? { ...current, status: result.status, updated_at: result.updated_at } : current,
      );
      setList((current) =>
        current.map((item) =>
          item.id === detail.id ? { ...item, status: result.status, updated_at: result.updated_at } : item,
        ),
      );
      void loadList(true);
    } catch (error) {
      setActionError(errorMessage(error, 'Не удалось изменить статус заявки.'));
    } finally {
      setStatusUpdating(false);
    }
  };

  const deleteChat = async () => {
    if (!detail || deleting) return;
    setDeleting(true);
    setActionError(null);
    try {
      await adminApi.deleteRequest(detail.id);
      setConfirmDelete(false);
      setDetail(null);
      setList((current) => current.filter((item) => item.id !== detail.id));
      navigate('/admin/requests', { replace: true });
      void loadList(true);
    } catch (error) {
      setActionError(errorMessage(error, 'Не удалось удалить чат. Попробуйте ещё раз.'));
    } finally {
      setDeleting(false);
    }
  };

  const retryTelegram = async () => {
    if (!detail || retrying) return;
    setRetrying(true);
    setTelegramError(null);
    try {
      const result = await adminApi.retryNotification(detail.id);
      setDetail((current) => (current ? { ...current, notification: result.notification } : current));
    } catch (error) {
      setTelegramError(errorMessage(error, 'Не удалось отправить уведомление повторно.'));
    } finally {
      setRetrying(false);
    }
  };

  const sendReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!detail || sending) return;
    const text = reply.trim();
    if (!text) {
      setReplyError('Введите текст ответа.');
      replyRef.current?.focus();
      return;
    }
    if (text.length > 4000) {
      setReplyError('Ответ длиннее 4000 символов.');
      return;
    }

    setSending(true);
    setReplyError(null);
    try {
      const result = await adminApi.reply(detail.id, text);
      const newMessage: AdminMessage = result.message;
      setDetail((current) => {
        if (!current) return current;
        const exists = current.messages.some((message) => message.id === newMessage.id);
        return {
          ...current,
          status: result.status,
          updated_at: result.updated_at,
          messages: exists ? current.messages : [...current.messages, newMessage],
        };
      });
      setReply('');
      setList((current) =>
        current.map((item) =>
          item.id === detail.id
            ? {
                ...item,
                status: result.status,
                updated_at: result.updated_at,
                last_message: { sender: 'admin', body: newMessage.body, created_at: newMessage.created_at },
              }
            : item,
        ),
      );
      void loadList(true);
    } catch (error) {
      setReplyError(errorMessage(error, 'Не удалось отправить ответ.'));
    } finally {
      setSending(false);
    }
  };

  const handleReplyKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const cLink = detail ? contactLink(detail.contact) : null;
  const unreadTotal = counts?.unread ?? 0;
  const replyTooLong = reply.trim().length > 4000;

  return (
    <div className="lg:flex lg:h-[calc(100vh-56px)] lg:min-h-[620px] lg:flex-col">
      {/* Заголовок страницы */}
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky-text">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
            // Обращения
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-[clamp(1.9rem,3.2vw,2.7rem)] font-bold leading-[1.05] tracking-[-0.045em] text-ink">
              Заявки
            </h1>
            {unreadTotal > 0 ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-deep/25 bg-sky-light/60 px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-deep" aria-hidden="true" />
                Непрочитанных сообщений: {unreadTotal}
              </span>
            ) : null}
          </div>
        </div>
        <p className="hidden items-center gap-2 font-mono text-[0.58rem] font-medium uppercase tracking-[0.12em] text-text-muted/75 sm:inline-flex">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-sky-deep" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-deep" />
          </span>
          Автообновление · 5 сек
        </p>
      </div>

      <div className="mt-5 grid min-h-0 flex-1 gap-5 lg:grid-cols-[370px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
        {/* Список заявок */}
        <section
          aria-label="Список заявок"
          className={`${hasDetailRoute ? 'hidden lg:flex' : 'flex'} h-full min-h-0 flex-col overflow-hidden rounded-[26px] border border-line-light bg-paper shadow-soft`}
        >
          <div className="shrink-0 border-b border-line-light p-4">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[17px] text-text-muted/70" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Имя, контакт, текст или номер…"
                aria-label="Поиск по заявкам"
                className="input-field !min-h-[44px] !py-2.5 !pl-10 !text-[0.86rem]"
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {FILTERS.map((item) => {
                const active = filter === item.key;
                const count = counts ? counts[item.key] : 0;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    aria-pressed={active}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-2.5 py-2 text-[0.72rem] font-extrabold transition-[border-color,background-color,color,box-shadow] duration-200 ${
                      active
                        ? 'border-ink bg-ink text-milk shadow-[0_10px_22px_-14px_rgba(15,17,21,0.6)]'
                        : 'border-line-light bg-milk/50 text-ink/75 hover:border-sky-deep/35 hover:bg-milk'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`font-mono text-[0.6rem] font-semibold ${
                        active ? 'text-sky' : 'text-text-muted/70'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="chat-scroll min-h-0 flex-1 overflow-y-auto p-3">
            {listLoading && list.length === 0 ? (
              <div className="space-y-2.5" aria-label="Загрузка заявок">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="animate-pulse rounded-[18px] border border-line-light bg-milk/50 p-4">
                    <div className="h-3.5 w-1/3 rounded-full bg-ink/10" />
                    <div className="mt-3 h-3 w-3/4 rounded-full bg-ink/[0.07]" />
                    <div className="mt-2 h-3 w-1/2 rounded-full bg-ink/[0.05]" />
                  </div>
                ))}
              </div>
            ) : null}

            {!listLoading && listError ? (
              <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-[16px] bg-musk/25 text-warn">
                  <AlertIcon />
                </span>
                <p className="text-[0.92rem] font-bold text-ink">Не удалось загрузить заявки</p>
                <p className="max-w-[280px] text-[0.82rem] leading-[1.6] text-text-muted">{listError}</p>
                <button
                  type="button"
                  onClick={() => setListReloadKey((value) => value + 1)}
                  className="btn-primary !min-h-[42px] !px-4 !text-[0.8rem]"
                >
                  Повторить
                </button>
              </div>
            ) : null}

            {!listError && !listLoading && list.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-[16px] bg-sky-light text-[22px] text-sky-text">
                  <InboxIcon />
                </span>
                <p className="text-[0.92rem] font-bold text-ink">
                  {searchQuery ? 'Ничего не нашлось' : filter === 'all' ? 'Заявок пока нет' : 'В этом фильтре пусто'}
                </p>
                <p className="max-w-[280px] text-[0.82rem] leading-[1.6] text-text-muted">
                  {searchQuery
                    ? 'Попробуйте изменить запрос или сбросить поиск.'
                    : 'Когда клиент напишет в чат на сайте, заявка появится здесь.'}
                </p>
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    className="text-[0.82rem] font-bold text-sky-text underline decoration-sky-deep/30 underline-offset-2 hover:decoration-sky-deep"
                  >
                    Сбросить поиск
                  </button>
                ) : null}
              </div>
            ) : null}

            {list.length > 0 ? (
              <ul className="space-y-2.5">
                {list.map((item) => (
                  <RequestListItem
                    key={item.id}
                    item={item}
                    active={detailId === item.id}
                    onOpen={() => openRequest(item.id)}
                  />
                ))}
              </ul>
            ) : null}

            {listSyncError ? (
              <p className="mt-3 px-2 text-center text-[0.76rem] font-semibold text-warn">
                Не удалось обновить список. Попробуем через несколько секунд.
              </p>
            ) : null}
          </div>
        </section>

        {/* Карточка выбранной заявки */}
        <section
          aria-label="Карточка заявки"
          className={`${hasDetailRoute ? 'flex' : 'hidden lg:flex'} h-full min-h-0 flex-col overflow-hidden rounded-[26px] border border-line-light bg-paper shadow-soft`}
        >
          {!hasDetailRoute ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-[22px] bg-sky-light text-[30px] text-sky-text shadow-[0_18px_36px_-22px_rgba(46,155,214,0.6)]">
                <InboxIcon />
              </span>
              <p className="mt-5 font-display text-[1.2rem] font-semibold tracking-[-0.035em] text-ink">
                Выберите заявку
              </p>
              <p className="mt-2 max-w-[340px] text-[0.9rem] leading-[1.65] text-text-muted">
                Слева — все обращения. Откройте любое, чтобы увидеть источник, контакт и ответить клиенту.
              </p>
            </div>
          ) : null}

          {hasDetailRoute && invalidId ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-musk/25 text-warn">
                <AlertIcon />
              </span>
              <p className="mt-4 font-display text-[1.1rem] font-semibold text-ink">Некорректный номер заявки</p>
              <button
                type="button"
                onClick={goBackToList}
                className="btn-primary mt-5 !min-h-[44px] !px-5 !text-[0.84rem]"
              >
                <ArrowLeftIcon />
                К списку заявок
              </button>
            </div>
          ) : null}

          {hasDetailRoute && !invalidId && detailLoading && !detail ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <span className="grid h-12 w-12 animate-pulse place-items-center rounded-[16px] bg-sky-light text-[22px] text-sky-text">
                <InboxIcon />
              </span>
              <p className="text-[0.9rem] font-bold text-ink">Загружаем заявку…</p>
            </div>
          ) : null}

          {hasDetailRoute && !invalidId && detailError && !detail ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-musk/25 text-warn">
                <AlertIcon />
              </span>
              <p className="mt-4 font-display text-[1.1rem] font-semibold text-ink">Не удалось открыть заявку</p>
              <p className="mt-2 max-w-[340px] text-[0.86rem] leading-[1.6] text-text-muted">{detailError}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDetailReloadKey((value) => value + 1)}
                  className="btn-primary !min-h-[44px] !px-5 !text-[0.84rem]"
                >
                  <RefreshIcon />
                  Повторить
                </button>
                <button type="button" onClick={goBackToList} className="btn-secondary-light !min-h-[44px] !px-5 !text-[0.84rem]">
                  К списку
                </button>
              </div>
            </div>
          ) : null}

          {detail && !invalidId ? (
            <div className="flex h-full min-h-0 flex-col">
              {/* Шапка заявки */}
              <div className="shrink-0 border-b border-line-light p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={goBackToList}
                      className="mb-2 inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-text-muted transition-colors hover:text-ink lg:hidden"
                    >
                      <ArrowLeftIcon className="text-[15px]" />
                      К списку заявок
                    </button>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <h2 className="font-display text-[1.42rem] font-bold leading-none tracking-[-0.04em] text-ink sm:text-[1.62rem]">
                        Заявка #{detail.id}
                      </h2>
                      <StatusPill status={detail.status} />
                    </div>
                    <p className="mt-2 font-mono text-[0.58rem] font-medium uppercase tracking-[0.1em] text-text-muted/75">
                      Создана {formatDateTime(detail.created_at)} · обновлена {formatDateTime(detail.updated_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {detail.status === 'closed' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void changeStatus('in_progress')}
                          disabled={statusUpdating || deleting}
                          className="btn-secondary-light !min-h-[40px] !px-4 !text-[0.79rem] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <RefreshIcon className="text-[1.02em]" />
                          Открыть снова
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          disabled={deleting}
                          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full border border-err/45 bg-err/10 px-4 text-[0.79rem] font-extrabold text-err transition-colors hover:border-err/70 hover:bg-err/15 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <TrashIcon className="text-[1.02em]" />
                          Удалить чат
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => void changeStatus('in_progress')}
                          disabled={statusUpdating || detail.status === 'in_progress'}
                          className="btn-secondary-light !min-h-[40px] !px-4 !text-[0.79rem] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <ClockIcon className="text-[1.02em]" />
                          В работе
                        </button>
                        <button
                          type="button"
                          onClick={() => void changeStatus('closed')}
                          disabled={statusUpdating}
                          className="btn-secondary-light !min-h-[40px] !border-ink/20 !px-4 !text-[0.79rem] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Check className="text-[1.02em]" />
                          Закрыть
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {confirmDelete && detail.status === 'closed' ? (
                  <div
                    role="alertdialog"
                    aria-label="Подтверждение удаления чата"
                    className="mx-4 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-err/40 bg-err/10 px-4 py-3 sm:mx-5"
                  >
                    <p className="text-[0.82rem] font-bold leading-[1.5] text-err">
                      Удалить чат и все сообщения? Это действие нельзя отменить.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void deleteChat()}
                        disabled={deleting}
                        className="inline-flex min-h-[36px] items-center justify-center rounded-full bg-err px-4 text-[0.78rem] font-extrabold text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <TrashIcon className="mr-1.5 text-[1em]" />
                        {deleting ? 'Удаляем…' : 'Удалить навсегда'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        disabled={deleting}
                        className="btn-secondary-light !min-h-[36px] !px-4 !text-[0.78rem] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Отмена
                      </button>
                    </div>
                  </div>
                ) : null}

                {actionError ? (
                  <p role="alert" className="mt-3 rounded-[12px] border border-musk/50 bg-musk/15 px-3 py-2 text-[0.8rem] font-semibold text-warn">
                    {actionError}
                  </p>
                ) : null}
              </div>

              {/* Источник, контакт и метаданные */}
              <div className="shrink-0 border-b border-line-light bg-paper px-4 py-4 sm:px-5">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
                  <div className="palette-ink relative overflow-hidden rounded-[20px] bg-ink p-4 text-milk">
                    <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-sky/25 blur-2xl" aria-hidden="true" />
                    <div className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-musk/15 blur-2xl" aria-hidden="true" />
                    <p className="relative font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-sky">
                      // Источник обращения
                    </p>
                    <p className="relative mt-2 font-display text-[1.02rem] font-semibold leading-[1.32] tracking-[-0.03em] text-milk">
                      {detail.source_title}
                    </p>
                    <p className="relative mt-2.5 font-mono text-[0.54rem] font-medium uppercase tracking-[0.1em] text-milk/50">
                      {SOURCE_TYPE_LABELS[detail.source_type] ?? detail.source_type} · {detail.source_id}
                    </p>
                  </div>

                  <div className="rounded-[20px] border border-line-light bg-milk/55 p-4">
                    <p className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-sky-text">
                      // Клиент
                    </p>
                    <p className="mt-2 text-[0.98rem] font-extrabold leading-tight tracking-[-0.015em] text-ink">
                      {detail.name}
                    </p>
                    <p className="mt-1.5 break-all text-[0.88rem]">
                      {cLink ? (
                        <a
                          href={cLink.href}
                          {...(cLink.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                          className="font-extrabold text-sky-text underline decoration-sky-deep/35 decoration-2 underline-offset-2 transition-colors hover:text-ink"
                        >
                          {detail.contact}
                        </a>
                      ) : (
                        <span className="font-bold text-ink/80">{detail.contact}</span>
                      )}
                    </p>
                    <p className="mt-2.5 font-mono text-[0.54rem] font-medium uppercase tracking-[0.1em] text-text-muted/75">
                      Источник виден только администратору
                    </p>
                  </div>
                </div>

                {(detail.page_url || detail.referrer || Object.keys(detail.utm).length > 0) && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.78rem] leading-[1.5]">
                    {detail.page_url ? (
                      <span className="min-w-0">
                        <span className="font-mono text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-text-muted/70">
                          Страница входа:
                        </span>{' '}
                        <span className="break-all font-mono text-[0.7rem] font-medium text-ink/75">{detail.page_url}</span>
                      </span>
                    ) : null}
                    {detail.referrer ? (
                      <span className="min-w-0">
                        <span className="font-mono text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-text-muted/70">
                          Referrer:
                        </span>{' '}
                        {isHttpUrl(detail.referrer) ? (
                          <a
                            href={detail.referrer}
                            target="_blank"
                            rel="noreferrer"
                            className="break-all font-mono text-[0.7rem] font-medium text-sky-text underline decoration-sky-deep/25 underline-offset-2 hover:decoration-sky-deep"
                          >
                            {detail.referrer}
                          </a>
                        ) : (
                          <span className="break-all font-mono text-[0.7rem] font-medium text-ink/70">{detail.referrer}</span>
                        )}
                      </span>
                    ) : null}
                    {Object.entries(detail.utm).map(([key, value]) =>
                      typeof value === 'string' && value ? (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line-light bg-paper px-2.5 py-1 font-mono text-[0.58rem] font-medium text-ink/70"
                        >
                          <span className="text-text-muted/70">utm_{key}</span>
                          {value}
                        </span>
                      ) : null,
                    )}
                  </div>
                )}

                {detail.notification ? (
                  detail.notification.status === 'failed' ? (
                    <div className="mt-3 flex flex-col gap-3 rounded-[16px] border border-musk/50 bg-musk/15 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-[0.84rem] font-extrabold text-warn">
                          <AlertIcon className="shrink-0 text-[16px]" />
                          Telegram: ошибка отправки
                        </p>
                        <p className="mt-1 break-words text-[0.78rem] leading-[1.5] text-warn/80">
                          {detail.notification.error ?? 'Не удалось отправить уведомление.'}
                        </p>
                        {telegramError ? (
                          <p className="mt-1 text-[0.78rem] font-semibold text-warn">{telegramError}</p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => void retryTelegram()}
                        disabled={retrying}
                        className="btn-primary btn-sky !min-h-[40px] shrink-0 !px-4 !text-[0.79rem] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
                      >
                        <RefreshIcon className={retrying ? 'animate-spin text-[1.02em]' : 'text-[1.02em]'} />
                        {retrying ? 'Отправляем…' : 'Отправить ещё раз'}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] font-bold text-ok">
                      <Check className="text-[15px] text-ok" />
                      Telegram: уведомление отправлено
                      <span className="font-mono text-[0.56rem] font-medium uppercase tracking-[0.1em] text-text-muted/70">
                        {formatDateTime(detail.notification.sent_at)}
                      </span>
                    </p>
                  )
                ) : null}
              </div>

              {/* Переписка */}
              <div
                ref={threadRef}
                className="chat-scroll thread-bg relative min-h-[180px] max-h-[420px] flex-1 overflow-y-auto px-4 py-5 sm:px-5 lg:max-h-none"
                aria-label="Переписка по заявке"
                aria-live="polite"
              >
                <div className="space-y-4">
                  {detail.messages.map((message) => {
                    const isAdmin = message.sender === 'admin';
                    const time = formatMessageTime(message.created_at);
                    return isAdmin ? (
                      <div key={message.id} className="flex flex-col items-end">
                        <div className="max-w-[90%] rounded-[20px] rounded-br-[7px] bg-sky px-4 py-3 text-[0.9rem] font-medium leading-[1.62] text-ink shadow-[0_14px_28px_-20px_rgba(46,155,214,0.75)] sm:max-w-[78%]">
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        </div>
                        <span className="mt-1.5 pr-1.5 font-mono text-[0.54rem] font-medium uppercase tracking-[0.1em] text-text-muted/75">
                          Админ{time ? ` · ${time}` : ''}
                        </span>
                      </div>
                    ) : (
                      <div key={message.id} className="flex flex-col items-start">
                        <div className="max-w-[90%] rounded-[20px] rounded-bl-[7px] border border-line-light bg-paper px-4 py-3 text-[0.9rem] leading-[1.62] text-ink shadow-[0_12px_26px_-22px_rgba(24,25,28,0.35)] sm:max-w-[78%]">
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        </div>
                        <span className="mt-1.5 pl-1.5 font-mono text-[0.54rem] font-medium uppercase tracking-[0.1em] text-text-muted/75">
                          Клиент{time ? ` · ${time}` : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Поле ответа */}
              <form ref={formRef} onSubmit={sendReply} noValidate className="shrink-0 border-t border-line-light bg-paper p-4 sm:p-5">
                <label htmlFor="admin-reply" className="mb-1.5 flex items-center justify-between gap-3 text-[0.82rem] font-extrabold text-ink">
                  <span>Ответ клиенту</span>
                  <span className={`font-mono text-[0.55rem] font-medium uppercase tracking-[0.1em] ${replyTooLong ? 'text-err' : 'text-text-muted/75'}`}>
                    {reply.length} / 4000
                  </span>
                </label>
                <textarea
                  ref={replyRef}
                  id="admin-reply"
                  rows={3}
                  value={reply}
                  onChange={(event) => {
                    setReply(event.target.value);
                    if (replyError) setReplyError(null);
                  }}
                  onKeyDown={handleReplyKeyDown}
                  placeholder="Напишите ответ клиенту…"
                  className={`input-field min-h-[92px] resize-y !py-3 leading-[1.6] ${replyError ? 'input-field-error' : ''}`}
                  aria-invalid={Boolean(replyError)}
                  aria-describedby={replyError ? 'admin-reply-error' : undefined}
                />

                {replyError ? (
                  <p id="admin-reply-error" role="alert" className="mt-2 text-[0.8rem] font-semibold text-err">
                    {replyError}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-col-reverse items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-center text-[0.74rem] leading-[1.5] text-text-muted sm:text-left">
                    Enter — отправить, Shift+Enter — новая строка
                  </p>
                  <button
                    type="submit"
                    disabled={sending || !reply.trim() || replyTooLong}
                    className="btn-primary btn-sky group w-full shrink-0 !min-h-[46px] !px-5 !text-[0.86rem] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:hover:shadow-none sm:w-auto"
                  >
                    {sending ? 'Отправляем…' : 'Отправить'}
                    <SendIcon className="text-[1.05em] transition-transform duration-300 ease-smooth group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
