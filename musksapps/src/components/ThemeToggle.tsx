import { useTheme } from '../theme';
import { MoonIcon, SunIcon } from './Icons';

interface ThemeToggleProps {
  /** `dark` — для тёмных шапок, `adaptive` — для светлых/темозависимых поверхностей. */
  variant?: 'dark' | 'adaptive';
  className?: string;
}

export function ThemeToggle({ variant = 'dark', className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Включить светлую тему' : 'Включить тёмную тему';
  const palette =
    variant === 'dark'
      ? 'border-white/15 bg-white/[0.04] text-milk hover:border-sky/60 hover:bg-sky/10 hover:text-sky'
      : 'border-line-light bg-paper text-ink hover:border-sky-deep/45 hover:bg-milk hover:text-sky-text';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[18px] transition duration-200 hover:scale-[1.03] active:scale-95 ${palette} ${className}`}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
