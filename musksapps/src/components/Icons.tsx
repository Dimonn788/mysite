import type { ReactNode, SVGProps } from 'react';
import type { AdvantageIcon, ProcessIcon, ServiceIcon } from '../content';

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ── Интерфейсные иконки ────────────────────────────────────── */

export function ArrowRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ArrowDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4v15M6 13l6 6 6-6" />
    </Svg>
  );
}

export function ChevronsUpDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m7 9 5-5 5 5M7 15l5 5 5-5" />
    </Svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5" />
    </Svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20.2 14.3A8.3 8.3 0 0 1 9.7 3.8a8.4 8.4 0 1 0 10.5 10.5Z" />
    </Svg>
  );
}

export function Check(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.6 4.1 4.1L19 7" />
    </Svg>
  );
}

export function CheckCircle(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.7 2.7 5.5-5.5" />
    </Svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8.5h16M4 15.5h16" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function TelegramIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 3 3 10.4l6.2 2.3L21 3Z" />
      <path d="m9.2 12.7 2.3 6.3L21 3" />
    </Svg>
  );
}

export function ExternalIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14 4h6v6M20 4l-9 9M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5" />
    </Svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13 2 4.8 13h5.9L10 22l8.9-11.6h-6L13 2Z" />
    </Svg>
  );
}

/* ── Иконки услуг ───────────────────────────────────────────── */

function LandingIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 8.5h18M7 12.5h5M7 16h3" />
      <path d="m14.5 11.7 5 2-2.3.8-.8 2.3-1.9-5.1Z" />
    </Svg>
  );
}

function PagesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4" y="3" width="12.5" height="15.5" rx="2.6" />
      <path d="M7.5 7h5.5M7.5 10h5.5M7.5 13h3" />
      <path d="M16.5 6.8h1.2A2.3 2.3 0 0 1 20 9.1v8.4a2.5 2.5 0 0 1-2.5 2.5H9.2" />
    </Svg>
  );
}

function BotIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v7.2a2.6 2.6 0 0 1-2.6 2.6H11l-4.6 3.4v-3.5A2.6 2.6 0 0 1 4 13.8V6.6Z" />
      <path d="M12 4V2.4" />
      <circle cx="9.1" cy="9.8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.9" cy="9.8" r="0.9" fill="currentColor" stroke="none" />
      <path d="M9.5 12.7c.7.7 1.5 1 2.5 1s1.8-.3 2.5-1" />
    </Svg>
  );
}

function AppIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 8.8h18M8.8 8.8V20" />
      <path d="M12.3 12.2h5.2M12.3 15.6h3.4" />
      <circle cx="6" cy="6.4" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="8" cy="6.4" r="0.6" fill="currentColor" stroke="none" />
    </Svg>
  );
}

function DesignIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m11 3 2.1 5L18 10l-4.9 2L11 17l-2.1-5L4 10l4.9-2L11 3Z" />
      <path d="m18.5 14.5.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9.9-2.2Z" />
    </Svg>
  );
}

function SupportIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="3.4" />
      <path d="m6 6 3.6 3.6M18 6l-3.6 3.6M6 18l3.6-3.6M18 18l-3.6-3.6" />
    </Svg>
  );
}

const serviceIcons: Record<ServiceIcon, (props: IconProps) => ReactNode> = {
  landing: LandingIcon,
  pages: PagesIcon,
  bot: BotIcon,
  app: AppIcon,
  design: DesignIcon,
  support: SupportIcon,
};

export function ServiceIconGlyph({ name, ...props }: IconProps & { name: ServiceIcon }) {
  const Component = serviceIcons[name];
  return <Component {...props} />;
}

/* ── Иконки процесса ────────────────────────────────────────── */

function BriefIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="4.5" width="14" height="16" rx="3" />
      <rect x="9" y="2.6" width="6" height="3.6" rx="1.3" />
      <path d="M8.5 11h7M8.5 14.5h5M8.5 18h3" />
    </Svg>
  );
}

function PrototypeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
      <path d="m4.5 11.5 7.5 4 7.5-4M4.5 15.5l7.5 4 7.5-4" />
    </Svg>
  );
}

function CodeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.6 4.5l-3.2 15" />
    </Svg>
  );
}

function LaunchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12.6 15.3 8.7 11.4c1.1-3.4 3.8-6.5 9.8-8.2-.8 5.8-3.1 9.9-5.9 12.1Z" />
      <path d="m8.7 11.4-3.4.8 2.2 2.3M12.6 15.3l-.8 3.4-2.3-2.2" />
      <circle cx="15.2" cy="8.2" r="1.35" />
      <path d="M7.8 16.2c-.9.9-1.3 2.1-1.3 3.6 1.5 0 2.7-.4 3.6-1.3" />
    </Svg>
  );
}

const processIcons: Record<ProcessIcon, (props: IconProps) => ReactNode> = {
  brief: BriefIcon,
  prototype: PrototypeIcon,
  code: CodeIcon,
  launch: LaunchIcon,
};

export function ProcessIconGlyph({ name, ...props }: IconProps & { name: ProcessIcon }) {
  const Component = processIcons[name];
  return <Component {...props} />;
}

/* ── Иконки преимуществ ─────────────────────────────────────── */

function WalletIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20.4 13.2 12.8 20.8a2 2 0 0 1-2.8 0L3.2 14a2 2 0 0 1-.6-1.5l.4-7.1a2 2 0 0 1 1.8-1.8l7.1-.4a2 2 0 0 1 1.5.6l7 7a2 2 0 0 1 0 2.4Z" />
      <circle cx="7.9" cy="7.8" r="1.3" />
      <path d="M12 9.2v5.6M10 11.4h3.3c.7 0 1.1.4 1.1 1s-.4 1-1.1 1H10" />
    </Svg>
  );
}

function StackIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z" />
      <path d="m3 12 9 4.8 9-4.8M3 16.2l9 4.8 9-4.8" />
    </Svg>
  );
}

function ChatHeartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L3.5 20l1.4-5A8 8 0 1 1 20.5 11.5Z" />
      <path d="M8.5 11.7c0-1.2.9-2 1.9-2 .7 0 1.3.4 1.6 1 .3-.6.9-1 1.6-1 1 0 1.9.8 1.9 2 0 1.8-3.5 3.7-3.5 3.7s-3.5-1.9-3.5-3.7Z" />
    </Svg>
  );
}

const advantageIcons: Record<AdvantageIcon, (props: IconProps) => ReactNode> = {
  wallet: WalletIcon,
  stack: StackIcon,
  bolt: BoltIcon,
  chat: ChatHeartIcon,
};

export function AdvantageIconGlyph({ name, ...props }: IconProps & { name: AdvantageIcon }) {
  const Component = advantageIcons[name];
  return <Component {...props} />;
}

/* ── Иконки чата и админ-панели ─────────────────────────────── */

export function SendIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 3 3 10.4l6.2 2.3L21 3Z" />
      <path d="m9.2 12.7 2.3 6.3L21 3" />
    </Svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3 5 6v5.5c0 4 2.7 7.3 7 9.5 4.3-2.2 7-5.5 7-9.5V6l-7-3Z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </Svg>
  );
}

export function MessageIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L3.5 20l1.4-5A8 8 0 1 1 20.5 11.5Z" />
      <path d="M8.5 10h7M8.5 13.5h4.5" />
    </Svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
      <path d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2" />
    </Svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M6.1 8.2A7.5 7.5 0 0 1 19.4 10M17.9 15.8A7.5 7.5 0 0 1 4.6 14" />
    </Svg>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.5 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3.5M15 8l4 4-4 4M19 12H9" />
    </Svg>
  );
}

export function InboxIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 13.5 6.2 5.8A2 2 0 0 1 8.1 4.3h7.8a2 2 0 0 1 1.9 1.5L20 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4.5Z" />
      <path d="M4 13.5h4.5l1 2h5l1-2H20" />
    </Svg>
  );
}

export function ChartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 19.5h16M6.5 16V11M11 16V6.5M15.5 16v-7M20 16V8.5" />
    </Svg>
  );
}

export function LinkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1.4 1.4" />
      <path d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.4-1.4" />
    </Svg>
  );
}

export function NoticeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 10.2v3.6a1.6 1.6 0 0 0 1.6 1.6h1.8l2.9 4.1a.9.9 0 0 0 1.6-.5v-3.9l5.7 2.6a1 1 0 0 0 1.4-.9V6.8a1 1 0 0 0-1.4-.9L7.9 9.6" />
      <path d="M7.9 9.6v5.8M19.5 9.5v5M21.6 7.2c.7.9 1.1 1.9 1.1 3s-.4 2.1-1.1 3" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="3" />
      <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7M12 14.5v2.2" />
    </Svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7M10 11v5M14 11v5" />
    </Svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.5V12l3 1.8" />
    </Svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.6 2.9 19.2h18.2L12 3.6Z" />
      <path d="M12 9.4v4.3" />
      <circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none" />
    </Svg>
  );
}

