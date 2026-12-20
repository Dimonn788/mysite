import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface LogoMarkProps {
  className?: string;
}

/** Фирменный знак: молочно-голубой скруглённый квадрат с тёмной буквой M. */
export function LogoMark({ className = '' }: LogoMarkProps) {
  const gradientId = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Логотип MusksApps"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="8" y1="6" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFBF4" />
          <stop offset="1" stopColor="#C9ECFF" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="18" fill={`url(#${gradientId})`} />
      <path
        d="M19 44V21.8c0-1.5 1.8-2.2 2.8-1.2L32 29.6l10.2-9c1-1 2.8-.3 2.8 1.2V44"
        fill="none"
        stroke="#0F1115"
        strokeWidth="5.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="45" y="12" width="6" height="6" rx="2" fill="#FFB35C" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  onClick?: () => void;
  href?: string;
}

/** Горизонтальный логотип для тёмного фона: знак + MusksApps. */
export function Logo({ className = '', onClick, href = '#top' }: LogoProps) {
  const classes = `group inline-flex shrink-0 items-center gap-2.5 rounded-xl ${className}`;
  const content: ReactNode = (
    <>
      <LogoMark className="h-10 w-10 shrink-0 drop-shadow-[0_5px_10px_rgba(0,0,0,0.28)] transition-transform duration-300 ease-smooth group-hover:-rotate-3 group-hover:scale-[1.04]" />
      <span className="font-sans text-[1.24rem] font-medium leading-none tracking-[-0.04em] text-milk">
        Musks<span className="font-extrabold text-sky">Apps</span>
      </span>
    </>
  );

  if (href.startsWith('#')) {
    return (
      <a href={href} onClick={onClick} className={classes} aria-label="MusksApps — на главную">
        {content}
      </a>
    );
  }

  return (
    <Link to={href} onClick={onClick} className={classes} aria-label="MusksApps — на главную">
      {content}
    </Link>
  );
}
