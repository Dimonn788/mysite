import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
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
        ok: 'rgb(var(--ok-rgb) / <alpha-value>)',
        'ok-bg': 'rgb(var(--ok-bg-rgb) / <alpha-value>)',
        warn: 'rgb(var(--warn-rgb) / <alpha-value>)',
        err: 'rgb(var(--err-rgb) / <alpha-value>)',
        req: 'rgb(var(--req-rgb) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Unbounded', 'Manrope', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        'soft-lg': 'var(--shadow-soft-lg)',
        sky: 'var(--shadow-sky)',
        amber: 'var(--shadow-amber)',
        float: 'var(--shadow-float)',
        inset: 'var(--shadow-inset)',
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
