import type { ChatSource } from '../content';

export const REQUEST_TIMEOUT_MS = 20_000;
export const TRACKER_TIMEOUT_MS = 25_000;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let csrfToken = '';

export function setCsrfToken(token: string): void {
  csrfToken = token;
}

export function getCsrfToken(): string {
  return csrfToken;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeoutMs?: number;
}

async function request<T>(path: string, options: RequestOptions = {}, admin = false): Promise<T> {
  const { body, timeoutMs = REQUEST_TIMEOUT_MS, headers: rawHeaders, ...rest } = options;
  const method = (rest.method ?? 'GET').toUpperCase();
  const headers = new Headers(rawHeaders);
  headers.set('Accept', 'application/json');
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (admin && !['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfToken) {
    headers.set('X-CSRF-Token', csrfToken);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(path, {
      ...rest,
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      signal: controller.signal,
    });

    const text = await response.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text) as unknown;
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const apiError = (data as { error?: { code?: unknown; message?: unknown } } | null)?.error;
      const code = typeof apiError?.code === 'string' ? apiError.code : 'REQUEST_FAILED';
      const message =
        typeof apiError?.message === 'string' && apiError.message
          ? apiError.message
          : 'Не удалось выполнить запрос. Попробуйте ещё раз.';

      if (admin && response.status === 401) {
        csrfToken = '';
        window.dispatchEvent(new Event('musk-admin-unauthorized'));
      }
      throw new ApiError(response.status, code, message);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const name = (error as { name?: string } | null)?.name;
    if (name === 'AbortError' || name === 'TimeoutError') {
      throw new ApiError(0, 'TIMEOUT', 'Сервер отвечает слишком долго. Попробуйте ещё раз.');
    }
    throw new ApiError(0, 'NETWORK_ERROR', 'Нет связи с сервером. Проверьте соединение и попробуйте снова.');
  } finally {
    window.clearTimeout(timer);
  }
}

/* ── Чат клиента ─────────────────────────────────────────────── */

export interface ClientChatMessage {
  sender: 'client' | 'admin';
  body: string;
  created_at: string;
}

export interface ClientConversation {
  status: string;
  name: string;
  contact: string;
  created_at: string;
  updated_at: string;
  messages: ClientChatMessage[];
}

export interface ChatState {
  hasSession: boolean;
  hasRequest: boolean;
  conversation: ClientConversation | null;
  /** Выбранная услуга/источник; клиент видит её в чате и может изменить. */
  source: ChatSource | null;
}

export interface ChatStartInput {
  source: ChatSource;
  page_url?: string;
  referrer?: string | null;
  utm?: Record<string, string> | null;
}

export interface ChatSendInput {
  body: string;
  name?: string;
  contact?: string;
}

export interface ChatSendResult extends ChatState {
  created: boolean;
}

export const chatApi = {
  start(input: ChatStartInput): Promise<{ ok: true }> {
    return request<{ ok: true }>('/api/chat/start', { method: 'POST', body: input });
  },
  session(): Promise<ChatState> {
    return request<ChatState>('/api/chat/session');
  },
  send(input: ChatSendInput): Promise<ChatSendResult> {
    return request<ChatSendResult>('/api/chat/messages', { method: 'POST', body: input });
  },
  selectSource(source: ChatSource): Promise<ChatState> {
    return request<ChatState>('/api/chat/source', { method: 'PATCH', body: { source } });
  },
};

/* ── Админка ─────────────────────────────────────────────────── */

export type RequestStatus = 'new' | 'in_progress' | 'answered' | 'closed';

export interface AdminInfo {
  login: string;
}

export interface RequestCounts {
  all: number;
  new: number;
  in_progress: number;
  answered: number;
  closed: number;
  unread: number;
}

export interface AdminRequestSummary {
  id: number;
  name: string;
  contact: string;
  status: RequestStatus;
  source_type: string;
  source_title: string;
  created_at: string;
  updated_at: string;
  last_message: { sender: 'client' | 'admin'; body: string; created_at: string } | null;
  unread_count: number;
}

export interface AdminMessage {
  id: number;
  request_id: number;
  sender: 'client' | 'admin';
  body: string;
  created_at: string;
  read_at: string | null;
}

export interface NotificationInfo {
  status: 'sent' | 'failed' | string;
  error: string | null;
  sent_at: string;
}

export interface AdminRequestDetail {
  id: number;
  session_id: string;
  source_type: string;
  source_id: string;
  source_title: string;
  name: string;
  contact: string;
  status: RequestStatus;
  page_url: string | null;
  referrer: string | null;
  utm: Record<string, string>;
  created_at: string;
  updated_at: string;
  messages: AdminMessage[];
  notification: NotificationInfo | null;
  telegram_configured: boolean;
}

export interface AdminOverview {
  requests: RequestCounts & { total: number; today: number };
  unread: number;
}

export interface TrackerLink {
  id: number;
  code: string;
  title: string;
  target_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  short_url: string;
  clicks_total: number;
  clicks_today: number;
  clicks_7d: number;
  last_click_at: string | null;
}

export interface TrackerOverview {
  generated_at: string;
  days: number;
  totals: { all_time: number; today: number; week: number };
  daily: Array<{ date: string; count: number }>;
  top_links: Array<{
    id: number;
    code: string;
    title: string;
    short_url: string;
    clicks_total: number;
    clicks_today: number;
    last_click_at: string | null;
  }>;
  top_referrers: Array<{ host: string; count: number }>;
}

export interface TrackerLinkInput {
  title: string;
  code: string;
  target_url: string;
  is_active?: boolean;
}

export interface TrackerLinkUpdate {
  title?: string;
  code?: string;
  target_url?: string;
  is_active?: boolean;
}

export interface SiteNotice {
  siteKey: string;
  siteName: string;
  showNotice: boolean;
  paid: boolean;
  updatedAt: string;
}

export interface SiteNoticeInput {
  siteKey: string;
  siteName: string;
}

export interface SiteNoticeUpdate {
  paid?: boolean;
  showNotice?: boolean;
}

export const adminApi = {
  async login(login: string, password: string): Promise<{ admin: AdminInfo; csrfToken: string }> {
    const data = await request<{ admin: AdminInfo; csrfToken: string }>(
      '/api/admin/login',
      { method: 'POST', body: { login, password } },
      true,
    );
    setCsrfToken(data.csrfToken);
    return data;
  },
  async me(): Promise<{ admin: AdminInfo; csrfToken: string }> {
    const data = await request<{ admin: AdminInfo; csrfToken: string }>('/api/admin/me', {}, true);
    setCsrfToken(data.csrfToken);
    return data;
  },
  async logout(): Promise<void> {
    try {
      await request('/api/admin/logout', { method: 'POST', body: {} }, true);
    } finally {
      setCsrfToken('');
    }
  },
  overview(): Promise<AdminOverview> {
    return request<AdminOverview>('/api/admin/overview', {}, true);
  },
  requests(params: { status?: string; q?: string } = {}): Promise<{ items: AdminRequestSummary[]; counts: RequestCounts }> {
    const search = new URLSearchParams();
    if (params.status && params.status !== 'all') search.set('status', params.status);
    if (params.q && params.q.trim()) search.set('q', params.q.trim());
    const query = search.toString();
    return request(`/api/admin/requests${query ? `?${query}` : ''}`, {}, true);
  },
  request(id: number): Promise<{ request: AdminRequestDetail }> {
    return request(`/api/admin/requests/${id}`, {}, true);
  },
  reply(id: number, body: string): Promise<{ message: AdminMessage; status: RequestStatus; updated_at: string }> {
    return request(`/api/admin/requests/${id}/messages`, { method: 'POST', body: { body } }, true);
  },
  setStatus(id: number, status: RequestStatus): Promise<{ status: RequestStatus; updated_at: string }> {
    return request(`/api/admin/requests/${id}/status`, { method: 'PATCH', body: { status } }, true);
  },
  async deleteRequest(id: number): Promise<{ ok: true }> {
    return request<{ ok: true }>(`/api/admin/requests/${id}`, { method: 'DELETE' }, true);
  },
  retryNotification(id: number): Promise<{ notification: NotificationInfo }> {
    return request(`/api/admin/requests/${id}/notify`, { method: 'POST', body: {} }, true);
  },
  trackerLinks(): Promise<{ items: TrackerLink[] }> {
    return request('/api/admin/tracker/links', { timeoutMs: TRACKER_TIMEOUT_MS }, true);
  },
  trackerCreateLink(input: TrackerLinkInput): Promise<{ link: TrackerLink }> {
    return request('/api/admin/tracker/links', { method: 'POST', body: input, timeoutMs: TRACKER_TIMEOUT_MS }, true);
  },
  trackerUpdateLink(id: number, input: TrackerLinkUpdate): Promise<{ link: TrackerLink }> {
    return request(`/api/admin/tracker/links/${id}`, { method: 'PATCH', body: input, timeoutMs: TRACKER_TIMEOUT_MS }, true);
  },
  async trackerDeleteLink(id: number): Promise<void> {
    await request(`/api/admin/tracker/links/${id}`, { method: 'DELETE', timeoutMs: TRACKER_TIMEOUT_MS }, true);
  },
  trackerOverview(days = 14): Promise<TrackerOverview> {
    return request(`/api/admin/tracker/overview?days=${days}`, { timeoutMs: TRACKER_TIMEOUT_MS }, true);
  },
  notices(): Promise<{ items: SiteNotice[] }> {
    return request<{ items: SiteNotice[] }>('/api/admin/notices', {}, true);
  },
  createNotice(input: SiteNoticeInput): Promise<SiteNotice> {
    return request<SiteNotice>('/api/admin/notices', { method: 'POST', body: input }, true);
  },
  updateNotice(siteKey: string, patch: SiteNoticeUpdate): Promise<SiteNotice> {
    return request<SiteNotice>(`/api/admin/notices/${encodeURIComponent(siteKey)}`, { method: 'PATCH', body: patch }, true);
  },
  async deleteNotice(siteKey: string): Promise<void> {
    await request(`/api/admin/notices/${encodeURIComponent(siteKey)}`, { method: 'DELETE' }, true);
  },
};
