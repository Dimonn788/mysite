import type { AppConfig } from './config.js';

export interface NotificationPayload {
  requestId: number;
  sourceTitle: string;
  name: string;
  contact: string;
  message: string;
  /** new_request — первое сообщение/заявка, new_message — повторное сообщение клиента. */
  kind?: 'new_request' | 'new_message';
}

export interface NotificationResult {
  status: 'sent' | 'failed';
  error: string | null;
}

export type Notifier = (payload: NotificationPayload) => Promise<NotificationResult>;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncateText(value: string, max = 300): string {
  const normalized = value.replace(/\s+/g, ' ').trim();
  const chars = Array.from(normalized);
  if (chars.length <= max) return normalized;
  return `${chars.slice(0, Math.max(1, max - 1)).join('')}…`;
}

/** Короткий превью сообщения: первые 2 слова, не более 20 символов. */
export function buildMessagePreview(value: string, maxWords = 2, maxChars = 20): string {
  const words = value.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const first = words.slice(0, maxWords).join(' ');
  const chars = Array.from(first);
  if (chars.length <= maxChars) return first;
  return `${chars.slice(0, Math.max(1, maxChars - 1)).join('')}…`;
}

export function buildTelegramText(payload: NotificationPayload): string {
  if (payload.kind === 'new_message') {
    return [
      `<b>В заказе №${payload.requestId} новое сообщение!!</b>`,
      escapeHtml(buildMessagePreview(payload.message)),
    ].join('\n');
  }

  const source = escapeHtml(payload.sourceTitle || 'Прямой переход');
  const name = escapeHtml(payload.name);
  const contact = escapeHtml(payload.contact);
  const message = escapeHtml(truncateText(payload.message, 300));

  return [
    `<b>ЗАКАЗ №${payload.requestId} — ${source}</b>`,
    `<b>Имя:</b> ${name}`,
    `<b>Задача:</b> ${message}`,
    `<b>Контакт:</b> ${contact}`,
  ].join('\n');
}

function sanitizeError(value: unknown, token: string): string {
  let text = value instanceof Error ? value.message : typeof value === 'string' ? value : 'unknown error';
  if (token) text = text.split(token).join('***');
  return text.replace(/\s+/g, ' ').trim().slice(0, 240) || 'unknown error';
}

/**
 * Исходящие уведомления через Telegram Bot API sendMessage.
 * Long polling / webhook не используются: бот работает только как отправщик.
 */
export function createTelegramNotifier(config: AppConfig): Notifier {
  return async (payload: NotificationPayload): Promise<NotificationResult> => {
    if (!config.telegramBotToken || config.telegramAdminChatIds.length === 0) {
      return {
        status: 'failed',
        error: 'Telegram не настроен: проверьте TELEGRAM_BOT_TOKEN и TELEGRAM_ADMIN_CHAT_ID',
      };
    }

    const text = buildTelegramText(payload);
    const replyMarkup = {
      inline_keyboard: [
        [
          {
            text: 'Открыть заявку',
            url: `${config.publicSiteUrl}/admin/requests/${payload.requestId}`,
          },
        ],
      ],
    };

    const failures: string[] = [];

    for (const chatId of config.telegramAdminChatIds) {
      try {
        const response = await fetch(`https://api.telegram.org/bot${config.telegramBotToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: true,
            reply_markup: replyMarkup,
          }),
          signal: AbortSignal.timeout(8_000),
        });

        const data = (await response.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
        if (!response.ok || !data?.ok) {
          throw new Error(data?.description || `HTTP ${response.status}`);
        }
      } catch (error) {
        failures.push(sanitizeError(error, config.telegramBotToken));
      }
    }

    if (failures.length > 0) {
      return {
        status: 'failed',
        error: `Не удалось отправить уведомление (${failures.length} из ${config.telegramAdminChatIds.length}): ${failures[0]}`,
      };
    }

    return { status: 'sent', error: null };
  };
}
