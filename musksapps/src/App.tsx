import { useEffect } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AdminAuthProvider, AdminBootScreen, useAdminAuth } from './admin/AdminAuth';
import AdminLayout from './admin/AdminLayout';
import { LogoMark } from './components/Logo';
import { ThemeToggle } from './components/ThemeToggle';
import { site } from './content';
import AdminLinksPage from './pages/AdminLinksPage';
import AdminNoticesPage from './pages/AdminNoticesPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminRequestsPage from './pages/AdminRequestsPage';
import ChatPage from './pages/ChatPage';
import LandingPage from './pages/LandingPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const frame = window.requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView();
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);

  return null;
}

function RequireAdmin() {
  const { status } = useAdminAuth();
  const location = useLocation();

  if (status === 'loading') return <AdminBootScreen />;
  if (status === 'guest') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  return <Outlet />;
}

function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-milk px-5 py-16 font-sans text-text-dark">
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle variant="adaptive" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-grid-light opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_76%)]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.5),rgba(155,216,255,0)_66%)]"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-[560px] rounded-[30px] border border-line-light bg-paper p-7 text-center shadow-soft-lg sm:p-10">
        <LogoMark className="mx-auto h-14 w-14 drop-shadow-[0_8px_14px_rgba(46,155,214,0.25)]" />
        <p className="mt-5 inline-flex items-center gap-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-sky-text">
          <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
          // 404
        </p>
        <h1 className="mt-3 font-display text-[clamp(1.9rem,4.6vw,2.8rem)] font-bold leading-[1.08] tracking-[-0.045em] text-ink">
          Страница не найдена
        </h1>
        <p className="mx-auto mt-3 max-w-[380px] text-[0.94rem] leading-[1.7] text-text-muted">
          Возможно, ссылка устарела или в адресе опечатка. Вернитесь на сайт или напишите мне в чат — подскажу, что дальше.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-primary btn-sky !min-h-[48px] !px-6 !text-[0.9rem]">
            На главную
          </Link>
          <Link to="/chat" className="btn-secondary-light !min-h-[48px] !px-6 !text-[0.9rem]">
            Открыть чат
          </Link>
        </div>
        <p className="mt-7 font-mono text-[0.56rem] font-medium uppercase tracking-[0.14em] text-text-muted/65">
          {site.siteUrl.replace(/^https?:\/\//, '')} · © {site.year} {site.name}
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/chat" element={<ChatPage />} />

        <Route
          path="/admin"
          element={
            <AdminAuthProvider>
              <Outlet />
            </AdminAuthProvider>
          }
        >
          <Route index element={<Navigate to="/admin/requests" replace />} />
          <Route path="login" element={<AdminLoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route path="requests" element={<AdminRequestsPage />} />
              <Route path="requests/:id" element={<AdminRequestsPage />} />
              <Route path="links" element={<AdminLinksPage />} />
              <Route path="notices" element={<AdminNoticesPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
