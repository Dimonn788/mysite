import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeaderProps {
  kicker: string;
  title: ReactNode;
  description?: ReactNode;
  theme?: 'light' | 'dark';
  className?: string;
}

export function SectionHeader({
  kicker,
  title,
  description,
  theme = 'light',
  className = '',
}: SectionHeaderProps) {
  const isDark = theme === 'dark';

  return (
    <div className={className}>
      <Reveal>
        <p
          className={`inline-flex items-center gap-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] sm:text-[0.72rem] ${
            isDark ? 'text-sky' : 'text-sky-text'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-[2px] bg-musk" aria-hidden="true" />
          {kicker}
        </p>
      </Reveal>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:items-end lg:gap-12">
        <Reveal delay={70}>
          <h2
            className={`font-display text-[clamp(2rem,4.2vw,3.55rem)] font-bold leading-[1.07] tracking-[-0.045em] ${
              isDark ? 'text-milk' : 'text-ink'
            }`}
          >
            {title}
          </h2>
        </Reveal>

        {description ? (
          <Reveal delay={140}>
            <p
              className={`max-w-[460px] text-[0.96rem] leading-[1.72] sm:text-[1.04rem] lg:justify-self-end lg:pb-0.5 ${
                isDark ? 'text-milk/65' : 'text-text-muted'
              }`}
            >
              {description}
            </p>
          </Reveal>
        ) : null}
      </div>
    </div>
  );
}
