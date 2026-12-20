import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, LockIcon, MessageIcon, SendIcon, ShieldIcon, TelegramIcon } from '../components/Icons';
import { Logo, LogoMark } from '../components/Logo';
import { Reveal } from '../components/Reveal';
import { site } from '../content';
import { ApiError, chatApi, type ChatState, type ClientChatMessage } from '../lib/api';

const POLL_INTERVAL_MS = 3500;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_NAME_LENGTH = 80;
const MAX_CONTACT_LENGTH = 120;

const STATUS_LABELS: Record<string, string> = {
  new: 'Заявка принята',
  in_progress: 'В работе',
  answered: 'Вам ответили',
  closed: 'Закрыта',
};

const STATUS_STYLES: Record<string, string> = {
  new: 'border-sky-deep/25 bg-sky-light/60 text-ink',
  in_progress: 'border-sky-deep/25 bg-sky-light/60 text-ink',
  answered: 'border-[#65A46B]/30 bg-[#EAF8EF] text-[#1B6B3D]',
  closed: 'border-ink/10 bg-milk text-text-muted',
};

const SUGGESTIONS = [
  'Нужен лендинг для запуска продукта',
  'Хочу Telegram-бота для заявок',
  'Нужно обновить дизайн сайта',
];

interface FieldErrors {
  name?: string;
  contact?: string;
  body?: string;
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

function errorText(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'Что-то пошло не так. Попробуйте ещё раз.';
}

export default function ChatPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [initAttempt, setInitAttempt] = useState(0);
  const [chatState, setChatState] = useState<ChatState | null>(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [body, setBody] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [notices, setNotices] = useState<number[]>([]);

  const messagesRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sendingRef = useRef(false);

  const conversation = chatState?.conversation ?? null;
  const messages = conversation?.messages ?? [];
  const hasRequest = Boolean(conversation);
  const isClosed = conversation?.status === 'closed';

  /* ── Первичная загрузка: сессия уже есть или создаём direct-сессию ── */
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setStatus('loading');
      setLoadError(null);
      try {
        let state = await chatApi.session();
        if (!state.hasSession) {
          const startedAt = Date.now();
          await chatApi.start({
            source: { type: 'direct', id: 'direct', title: 'Прямой переход' },
            page_url: '/chat',
            referrer: document.referrer ? document.referrer.slice(0, 1000) : null,
          });
          state = await chatApi.session();
          // Если cookie не сохранилась (например, заблокирована браузером), не крутим бесконечную загрузку.
          if (!state.hasSession && Date.now() - startedAt < 3000) {
            await new Promise((resolve) => window.setTimeout(resolve, 150));
            state = await chatApi.session();
          }
        }
        if (cancelled) return;
        setChatState(state);
        if (state.conversation) {
          setName(state.conversation.name);
          setContact(state.conversation.contact);
        }
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        setLoadError(errorText(error));
        setStatus('error');
      }
    };

    void init();
    return () => {
      cancelled = true;
    };
  }, [initAttempt]);

  /* ── Polling раз в 3.5 секунды, только пока вкладка активна ── */
  useEffect(() => {
    if (status !== 'ready') return;

    let stopped = false;
    let inFlight = false;

    const poll = async () => {
      if (stopped || inFlight || sendingRef.current || document.visibilityState !== 'visible') return;
      inFlight = true;
      try {
        const next = await chatApi.session();
        if (stopped) return;
        if (next.hasSession) {
          setChatState(next);
          setSyncError(null);
          if (next.conversation) {
            setName((current) => current || next.conversation?.name || '');
            setContact((current) => current || next.conversation?.contact || '');
          }
        }
      } catch {
        if (!stopped) setSyncError('Не удалось обновить переписку. Пробуем снова…');
      } finally {
        inFlight = false;
      }
    };

    const timer = window.setInterval(() => void poll(), POLL_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void poll();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [status]);

  /* ── Автопрокрутка к последнему сообщению ── */
  useEffect(() => {
    const node = messagesRef.current;
    if (!node) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollTo({ top: node.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [messages.length, notices.length, status]);

  const focusFirstError = (errors: FieldErrors) => {
    if (errors.name) nameRef.current?.focus();
    else if (errors.contact) contactRef.current?.focus();
    else if (errors.body || errors.name === undefined) textareaRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const errors: FieldErrors = {};
    const trimmedBody = body.trim();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (!hasRequest) {
      if (!trimmedName) errors.name = 'Укажите, как к вам обращаться.';
      else if (trimmedName.length > MAX_NAME_LENGTH) errors.name = `Не более ${MAX_NAME_LENGTH} символов.`;
      if (trimmedContact.length < 2) errors.contact = 'Укажите Telegram, email или телефон.';
      else if (trimmedContact.length > MAX_CONTACT_LENGTH) errors.contact = `Не более ${MAX_CONTACT_LENGTH} символов.`;
    }

    if (!trimmedBody) errors.body = 'Напишите пару слов о задаче.';
    else if (trimmedBody.length > MAX_MESSAGE_LENGTH) errors.body = `Сообщение длиннее ${MAX_MESSAGE_LENGTH} символов.`;

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) {
      focusFirstError(errors);
      return;
    }

    setSending(true);
    sendingRef.current = true;

    try {
      const result = await chatApi.send({
        body: trimmedBody,
        name: hasRequest ? conversation?.name : trimmedName,
        contact: hasRequest ? conversation?.contact : trimmedContact,
      });

      setChatState({
        hasSession: result.hasSession,
        hasRequest: result.hasRequest,
        conversation: result.conversation,
      });
      if (result.conversation) {
        setName(result.conversation.name);
        setContact(result.conversation.contact);
        if (result.created) {
          const lastIndex = result.conversation.messages.length - 1;
          if (lastIndex >= 0) {
            setNotices((current) => (current.includes(lastIndex) ? current : [...current, lastIndex]));
          }
        }
      }
      setBody('');
      setFieldErrors({});
      setFormError(null);
      setSyncError(null);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'INVALID_NAME') setFieldErrors({ name: error.message });
        else if (error.code === 'INVALID_CONTACT') setFieldErrors({ contact: error.message });
        else if (error.code === 'INVALID_MESSAGE') setFieldErrors({ body: error.message });
        else setFormError(error.message);
      } else {
        setFormError(errorText(error));
      }
    } finally {
      setSending(false);
      sendingRef.current = false;
    }
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const applySuggestion = (suggestion: string) => {
    setBody((current) => (current.trim() ? `${current.trim()} ${suggestion}` : suggestion));
    setFieldErrors((current) => ({ ...current, body: undefined }));
    textareaRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-milk font-sans text-text-dark antialiased">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 backdrop-blur-xl">
        <div className="wrap flex h-[72px] items-center justify-between gap-4 lg:h-[80px]">
          <Logo href="/" />
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              to="/"
              className="text-[0.86rem] font-semibold text-milk/70 transition-colors hover:text-milk"
            >
              ← На главную
            </Link>
            <a
              href={site.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[0.8rem] font-bold text-milk transition-colors hover:border-sky/50 hover:text-sky sm:inline-flex"
            >
              <TelegramIcon className="text-[1.1em]" />
              {site.telegramHandle}
            </a>
          </div>
        </div>
      </header>

      <main className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-light opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-40 top-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.5),rgba(155,216,255,0)_66%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-32 bottom-[-10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.2),rgba(255,179,92,0)_66%)]"
          aria-hidden="true"
        />

        <div className="wrap relative z-10 max-w-[980px] pb-16 pt-9 sm:pt-12 lg:pb-24">
          <Reveal>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="inline-flex items-center gap-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky-text sm:text-[0.72rem]">
                <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
                // Диалог с MusksApps
              </p>
              <span className="inline-flex items-center gap-2 rounded-full border border-line-light bg-paper/70 px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-text-muted">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-sky-deep" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sky-deep" />
                </span>
                Отвечаю в течение рабочего дня
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="font-display text-[clamp(2.05rem,4.8vw,3.65rem)] font-bold leading-[1.05] tracking-[-0.045em] text-ink">
                  Обсудим ваш проект
                </h1>
                <p className="mt-3 max-w-[520px] text-[1rem] leading-[1.7] text-text-muted sm:text-[1.06rem]">
                  Опишите задачу — отвечу в этом чате.
                </p>
              </div>
              <div className="hidden items-center gap-2.5 text-[0.78rem] font-semibold text-text-muted lg:flex">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-sky-text shadow-soft">
                  <ShieldIcon className="text-[18px]" />
                </span>
                <span>
                  Без регистрации и паролей
                  <br />
                  <span className="font-medium text-text-muted/80">История сохраняется в этом браузере</span>
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <section
              aria-label="Чат с MusksApps"
              className="relative mt-8 overflow-hidden rounded-[28px] border border-line-light bg-paper shadow-[0_34px_90px_-48px_rgba(46,155,214,0.5)] sm:mt-10"
            >
              {/* Шапка чата */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-light bg-paper/95 px-4 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-sky-light shadow-[inset_0_0_0_1px_rgba(46,155,214,0.14)]">
                    <LogoMark className="h-7 w-7" />
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-paper bg-[#65A46B]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[0.92rem] font-semibold leading-tight tracking-[-0.035em] text-ink">
                      MusksApps
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 truncate font-mono text-[0.58rem] font-medium uppercase tracking-[0.12em] text-text-muted">
                      <LockIcon className="text-[11px] text-sky-text" />
                      Приватный чат по проекту
                    </p>
                  </div>
                </div>

                {conversation ? (
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase leading-none tracking-[0.12em] ${
                      STATUS_STYLES[conversation.status] ?? STATUS_STYLES.new
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        conversation.status === 'answered' ? 'bg-[#3C9460]' : conversation.status === 'closed' ? 'bg-text-muted/50' : 'bg-sky-deep'
                      }`}
                      aria-hidden="true"
                    />
                    {STATUS_LABELS[conversation.status] ?? 'Заявка принята'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-line-light bg-milk/70 px-3 py-1.5 font-mono text-[0.58rem] font-semibold uppercase leading-none tracking-[0.12em] text-text-muted">
                    <MessageIcon className="text-[12px]" />
                    Новый диалог
                  </span>
                )}
              </div>

              {/* Область сообщений */}
              <div className="relative">
                <div
                  ref={messagesRef}
                  className="chat-scroll relative max-h-[460px] min-h-[270px] overflow-y-auto bg-[linear-gradient(180deg,rgba(247,241,230,0.75)_0%,rgba(247,241,230,0.3)_100%)] px-4 py-6 sm:px-7 sm:py-7"
                  aria-live="polite"
                  aria-busy={sending}
                >
                  {status === 'loading' ? (
                    <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-4 text-center">
                      <span className="relative flex h-12 w-12 items-center justify-center rounded-[16px] bg-sky-light">
                        <MessageIcon className="animate-pulse text-[22px] text-sky-text" />
                      </span>
                      <div>
                        <p className="text-[0.92rem] font-bold text-ink">Открываем чат…</p>
                        <p className="mt-1 text-[0.82rem] text-text-muted">Это займёт пару секунд</p>
                      </div>
                    </div>
                  ) : null}

                  {status === 'error' ? (
                    <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 px-4 text-center">
                      <span className="grid h-12 w-12 place-items-center rounded-[16px] bg-musk/25 text-[#8A4A0F]">
                        <RefreshGlyph />
                      </span>
                      <p className="text-[0.95rem] font-bold text-ink">Не удалось открыть чат</p>
                      <p className="max-w-[360px] text-[0.85rem] leading-[1.6] text-text-muted">{loadError}</p>
                      <button
                        type="button"
                        onClick={() => setInitAttempt((value) => value + 1)}
                        className="btn-primary mt-1 !min-h-[44px] !px-5 !text-[0.84rem]"
                      >
                        Попробовать снова
                      </button>
                    </div>
                  ) : null}

                  {status === 'ready' && messages.length === 0 ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center px-2 text-center">
                      <span className="grid h-14 w-14 place-items-center rounded-[20px] bg-sky-light text-[26px] text-ink shadow-[0_14px_30px_-16px_rgba(46,155,214,0.6)]">
                        <MessageIcon />
                      </span>
                      <p className="mt-4 font-display text-[1.08rem] font-semibold tracking-[-0.035em] text-ink">
                        Расскажите, что нужно сделать
                      </p>
                      <p className="mt-2 max-w-[420px] text-[0.9rem] leading-[1.65] text-text-muted">
                        Опишите задачу в свободной форме: цель, сроки, примеры, которые нравятся. Можно начать с одного из вариантов:
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {SUGGESTIONS.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => applySuggestion(suggestion)}
                            className="rounded-full border border-line-light bg-paper/80 px-3.5 py-2 text-left text-[0.8rem] font-semibold text-ink/80 transition-[border-color,background-color,color] duration-200 hover:border-sky-deep/40 hover:bg-paper hover:text-ink"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {status === 'ready' && messages.length > 0 ? (
                    <div className="space-y-5">
                      {messages.map((message: ClientChatMessage, index: number) => {
                        const isClient = message.sender === 'client';
                        const time = formatMessageTime(message.created_at);
                        return (
                          <Fragment key={`${message.created_at}-${index}`}>
                            {isClient ? (
                              <div className="flex flex-col items-end">
                                <div className="max-w-[88%] rounded-[22px] rounded-br-[7px] bg-sky px-4 py-3 text-[0.94rem] font-medium leading-[1.62] text-ink shadow-[0_14px_28px_-18px_rgba(46,155,214,0.75)] sm:max-w-[74%]">
                                  <p className="whitespace-pre-wrap break-words">{message.body}</p>
                                </div>
                                <span className="mt-1.5 pr-1.5 font-mono text-[0.56rem] font-medium uppercase tracking-[0.1em] text-text-muted/80">
                                  Вы{time ? ` · ${time}` : ''}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-end gap-2.5">
                                <span className="mb-6 hidden h-8 w-8 shrink-0 place-items-center rounded-[11px] bg-sky-light text-[15px] text-ink sm:grid" aria-hidden="true">
                                  <MessageIcon />
                                </span>
                                <div className="flex max-w-[88%] flex-col items-start sm:max-w-[74%]">
                                  <div className="rounded-[22px] rounded-bl-[7px] border border-line-light bg-paper px-4 py-3 text-[0.94rem] leading-[1.62] text-ink shadow-[0_12px_26px_-20px_rgba(24,25,28,0.35)]">
                                    <p className="whitespace-pre-wrap break-words">{message.body}</p>
                                  </div>
                                  <span className="mt-1.5 pl-1.5 font-mono text-[0.56rem] font-medium uppercase tracking-[0.1em] text-text-muted/80">
                                    MusksApps{time ? ` · ${time}` : ''}
                                  </span>
                                </div>
                              </div>
                            )}

                            {notices.includes(index) ? (
                              <div className="flex justify-center py-1">
                                <p className="inline-flex items-center gap-2 rounded-full border border-sky-deep/20 bg-sky-light/65 px-4 py-2 text-center text-[0.78rem] font-bold leading-[1.45] text-ink">
                                  <CheckCircle className="shrink-0 text-[15px] text-sky-text" />
                                  Заявка принята. Отвечу здесь же в чате
                                </p>
                              </div>
                            ) : null}
                          </Fragment>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                {syncError && status === 'ready' ? (
                  <div className="border-t border-musk/30 bg-musk/15 px-4 py-2 text-center text-[0.78rem] font-semibold text-[#7A3E0A] sm:px-6">
                    {syncError}
                  </div>
                ) : null}
              </div>

              {/* Форма сообщения */}
              <form ref={formRef} onSubmit={handleSubmit} noValidate className="border-t border-line-light bg-paper p-4 sm:p-6">
                {status === 'error' ? (
                  <p className="text-center text-[0.86rem] leading-[1.6] text-text-muted">
                    Чат временно недоступен. Можно написать мне в{' '}
                    <a
                      href={site.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-sky-text underline decoration-sky-deep/30 underline-offset-2 hover:decoration-sky-deep"
                    >
                      Telegram {site.telegramHandle}
                    </a>
                    .
                  </p>
                ) : (
                  <>
                    {hasRequest && conversation ? (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-line-light bg-milk/60 px-3.5 py-2.5 text-[0.8rem] text-text-muted">
                        <span className="min-w-0 truncate">
                          Вы: <b className="font-extrabold text-ink">{conversation.name}</b>
                          <span className="mx-1.5 text-text-muted/40">·</span>
                          <span className="font-semibold text-ink/75">{conversation.contact}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-text-muted/75">
                          {isClosed ? 'Заявка закрыта' : 'Диалог сохранён'}
                        </span>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="chat-name" className="mb-1.5 block text-[0.82rem] font-extrabold text-ink">
                            Как к вам обращаться <span className="text-[#B45A14]">*</span>
                          </label>
                          <input
                            ref={nameRef}
                            id="chat-name"
                            name="name"
                            type="text"
                            autoComplete="given-name"
                            maxLength={MAX_NAME_LENGTH}
                            value={name}
                            onChange={(event) => {
                              setName(event.target.value);
                              if (fieldErrors.name) setFieldErrors((current) => ({ ...current, name: undefined }));
                            }}
                            placeholder="Например, Анна"
                            aria-invalid={Boolean(fieldErrors.name)}
                            aria-describedby={fieldErrors.name ? 'chat-name-error' : undefined}
                            className={`input-field ${fieldErrors.name ? 'input-field-error' : ''}`}
                          />
                          {fieldErrors.name ? (
                            <p id="chat-name-error" className="mt-1.5 text-[0.78rem] font-semibold text-[#9A4A12]">
                              {fieldErrors.name}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label htmlFor="chat-contact" className="mb-1.5 block text-[0.82rem] font-extrabold text-ink">
                            Контакт для связи <span className="text-[#B45A14]">*</span>
                          </label>
                          <input
                            ref={contactRef}
                            id="chat-contact"
                            name="contact"
                            type="text"
                            autoComplete="off"
                            maxLength={MAX_CONTACT_LENGTH}
                            value={contact}
                            onChange={(event) => {
                              setContact(event.target.value);
                              if (fieldErrors.contact) setFieldErrors((current) => ({ ...current, contact: undefined }));
                            }}
                            placeholder="Telegram, email или телефон"
                            aria-invalid={Boolean(fieldErrors.contact)}
                            aria-describedby={fieldErrors.contact ? 'chat-contact-error' : undefined}
                            className={`input-field ${fieldErrors.contact ? 'input-field-error' : ''}`}
                          />
                          {fieldErrors.contact ? (
                            <p id="chat-contact-error" className="mt-1.5 text-[0.78rem] font-semibold text-[#9A4A12]">
                              {fieldErrors.contact}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {isClosed ? (
                      <p className="mt-4 flex items-start gap-2 rounded-[14px] border border-line-light bg-milk/70 px-3.5 py-3 text-[0.82rem] leading-[1.6] text-text-muted">
                        <span className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-musk" aria-hidden="true" />
                        <span>Эта заявка закрыта. Напишите сообщение — создам новую заявку в этом же чате.</span>
                      </p>
                    ) : null}

                    <div className={hasRequest ? 'mt-4' : 'mt-4'}>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <label htmlFor="chat-message" className="text-[0.82rem] font-extrabold text-ink">
                          {hasRequest ? 'Сообщение' : 'Опишите задачу'} <span className="text-[#B45A14]">*</span>
                        </label>
                        <span className="font-mono text-[0.56rem] font-medium uppercase tracking-[0.1em] text-text-muted/70">
                          {body.length} / {MAX_MESSAGE_LENGTH}
                        </span>
                      </div>
                      <textarea
                        ref={textareaRef}
                        id="chat-message"
                        name="message"
                        rows={3}
                        maxLength={MAX_MESSAGE_LENGTH}
                        value={body}
                        onChange={(event) => {
                          setBody(event.target.value);
                          if (fieldErrors.body) setFieldErrors((current) => ({ ...current, body: undefined }));
                        }}
                        onKeyDown={handleTextareaKeyDown}
                        placeholder="Например: нужен лендинг для онлайн-курса, запуск через две недели…"
                        aria-invalid={Boolean(fieldErrors.body)}
                        aria-describedby={fieldErrors.body ? 'chat-message-error' : undefined}
                        className={`input-field min-h-[104px] resize-y leading-[1.6] ${fieldErrors.body ? 'input-field-error' : ''}`}
                      />
                      {fieldErrors.body ? (
                        <p id="chat-message-error" className="mt-1.5 text-[0.78rem] font-semibold text-[#9A4A12]">
                          {fieldErrors.body}
                        </p>
                      ) : null}
                    </div>

                    {formError ? (
                      <p
                        role="alert"
                        className="mt-4 rounded-[14px] border border-musk/50 bg-musk/15 px-3.5 py-3 text-[0.84rem] font-semibold leading-[1.55] text-[#7A3E0A]"
                      >
                        {formError}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-center text-[0.76rem] leading-[1.5] text-text-muted sm:text-left">
                        Enter — отправить, Shift+Enter — новая строка
                      </p>
                      <button
                        type="submit"
                        disabled={sending || !body.trim()}
                        className="btn-primary btn-sky group w-full shrink-0 !min-h-[50px] !px-6 !text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none sm:w-auto"
                      >
                        {sending ? 'Отправляем…' : 'Отправить'}
                        <SendIcon className="text-[1.08em] transition-transform duration-300 ease-smooth group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </>
                )}
              </form>
            </section>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
              <p className="text-[0.8rem] leading-[1.6] text-text-muted">
                {site.tagline}. Отвечаю в этом чате или в{' '}
                <a
                  href={site.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-sky-text underline decoration-sky-deep/30 underline-offset-2 hover:decoration-sky-deep"
                >
                  Telegram {site.telegramHandle}
                </a>
                .
              </p>
              <span className="font-mono text-[0.58rem] font-medium uppercase tracking-[0.14em] text-text-muted/70">
                © {site.year} {site.name}
              </span>
            </div>
          </Reveal>
        </div>
      </main>
    </div>
  );
}

function RefreshGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M6.1 8.2A7.5 7.5 0 0 1 19.4 10M17.9 15.8A7.5 7.5 0 0 1 4.6 14" />
    </svg>
  );
}
