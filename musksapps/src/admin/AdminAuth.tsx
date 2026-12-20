import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { LogoMark } from '../components/Logo';
import { adminApi, setCsrfToken, type AdminInfo } from '../lib/api';

type AuthStatus = 'loading' | 'authenticated' | 'guest';

interface AdminAuthValue {
  status: AuthStatus;
  admin: AdminInfo | null;
  login: (login: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [admin, setAdmin] = useState<AdminInfo | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await adminApi.me();
      setAdmin(data.admin);
      setStatus('authenticated');
    } catch {
      setAdmin(null);
      setStatus('guest');
    }
  }, []);

  useEffect(() => {
    void refresh();

    const onUnauthorized = () => {
      setCsrfToken('');
      setAdmin(null);
      setStatus('guest');
    };
    window.addEventListener('musk-admin-unauthorized', onUnauthorized);
    return () => window.removeEventListener('musk-admin-unauthorized', onUnauthorized);
  }, [refresh]);

  const login = useCallback(async (loginValue: string, password: string) => {
    const data = await adminApi.login(loginValue, password);
    setAdmin(data.admin);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch {
      // Сессия могла уже истечь — в любом случае возвращаем пользователя на вход.
    }
    setCsrfToken('');
    setAdmin(null);
    setStatus('guest');
  }, []);

  const value = useMemo<AdminAuthValue>(
    () => ({ status, admin, login, logout, refresh }),
    [status, admin, login, logout, refresh],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthValue {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return context;
}

/** Экран загрузки, пока проверяется админ-сессия. */
export function AdminBootScreen() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-milk px-6">
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.5),rgba(155,216,255,0)_66%)]"
        aria-hidden="true"
      />
      <div className="relative flex flex-col items-center gap-4 text-center">
        <span className="grid h-16 w-16 animate-pulse place-items-center rounded-[22px] bg-paper shadow-soft">
          <LogoMark className="h-10 w-10" />
        </span>
        <div>
          <p className="font-display text-[1.05rem] font-semibold tracking-[-0.035em] text-ink">Проверяем доступ…</p>
          <p className="mt-1.5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.16em] text-text-muted">
            MusksApps / Admin
          </p>
        </div>
      </div>
    </div>
  );
}
