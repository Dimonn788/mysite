import { useRef, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { ChatSource } from '../content';
import { chatApi } from '../lib/api';

interface ChatLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  source: ChatSource;
  /** Вызывается после успешного старта чата (например, чтобы закрыть мобильное меню). */
  onNavigate?: () => void;
}

function readUtm(search: string): Record<string, string> | null {
  const params = new URLSearchParams(search);
  const utm: Record<string, string> = {};
  const pairs: Array<[string, string]> = [
    ['utm_source', 'source'],
    ['utm_medium', 'medium'],
    ['utm_campaign', 'campaign'],
    ['utm_term', 'term'],
    ['utm_content', 'content'],
  ];
  for (const [param, key] of pairs) {
    const value = params.get(param)?.trim();
    if (value) utm[key] = value.slice(0, 128);
  }
  return Object.keys(utm).length > 0 ? utm : null;
}

/**
 * Ссылка-CTA, которая запускает чат с сохранением источника на сервере
 * и переходит на /chat. Source не попадает в URL и не показывается клиенту.
 */
export function ChatLink({ source, onNavigate, children, ...rest }: ChatLinkProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const launching = useRef(false);

  const handleClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (launching.current) return;
    launching.current = true;

    try {
      await chatApi.start({
        source,
        page_url: `${location.pathname}${location.search}${location.hash}`.slice(0, 500),
        referrer: document.referrer ? document.referrer.slice(0, 1000) : null,
        utm: readUtm(location.search),
      });
    } catch {
      // Даже если старт не удался, открываем /chat: там пользователь увидит понятное состояние и повторит попытку.
    } finally {
      onNavigate?.();
      navigate('/chat');
      window.setTimeout(() => {
        launching.current = false;
      }, 800);
    }
  };

  return (
    <a href="/chat" {...rest} onClick={handleClick}>
      {children}
    </a>
  );
}
