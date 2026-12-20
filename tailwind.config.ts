import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        'ink-soft': 'rgb(var(--ink-soft-rgb) / <alpha-value>)',
        milk: 'rgb(var(--milk-rgb) / <alpha-value>)',
        paper: 'rgb(var(--paper-rgb) / <alpha-value>)',
        sky: 'rgb(var(--sky-rgb) / <alpha-value>)',
        'sky-light': 'rgb(var(--sky-light-rgb) / <alpha-value>)',
        'sky-deep': 'rgb(var(--sky-deep-rgb) / <alpha-value>)',
        'sky-text': 'rgb(var(--sky-text-rgb) / <alpha-value>)',
        musk: 'rgb(var(--musk-rgb) / <alpha-value>)',
        'text-dark': 'rgb(var(--text-dark-rgb) / <alpha-value>)',
        'text-muted': 'rgb(var(--text-muted-rgb) / <alpha-value>)',
        'line-dark': 'var(--line-dark)',
        'line-light': 'var(--line-light)',
      },
      fontFamily: {
        display: ['Unbounded', 'Manrope', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 2px 4px rgba(24,25,28,0.03), 0 18px 44px -22px rgba(24,25,28,0.16)',
        'soft-lg': '0 4px 8px rgba(24,25,28,0.04), 0 34px 70px -28px rgba(46,155,214,0.30)',
        sky: '0 24px 70px -24px rgba(46,155,214,0.48)',
        amber: '0 24px 60px -26px rgba(255,179,92,0.42)',
        float: '0 22px 55px -18px rgba(15,17,21,0.45), 0 6px 18px -8px rgba(15,17,21,0.25)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      maxWidth: {
        site: '1320px',
      },
      spacing: {
        13: '3.25rem',
      },
      opacity: {
        8: '0.08',
        12: '0.12',
        15: '0.15',
        18: '0.18',
        35: '0.35',
        45: '0.45',
        55: '0.55',
        58: '0.58',
        62: '0.62',
        65: '0.65',
        85: '0.85',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(var(--float-rotate, 0deg))' },
          '50%': { transform: 'translate3d(0, -12px, 0) rotate(var(--float-rotate, 0deg))' },
        },
        'float-soft': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -7px, 0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.65' },
          '70%': { transform: 'scale(2.1)', opacity: '0' },
          '100%': { transform: 'scale(2.1)', opacity: '0' },
        },
        'grow-bar': {
          from: { transform: 'scaleY(0.1)' },
          to: { transform: 'scaleY(1)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        float: 'float 7s ease-in-out infinite',
        'float-soft': 'float-soft 5.5s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.2, 0.7, 0.3, 1) infinite',
        'spin-slow': 'spin-slow 28s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
