import type { SVGProps } from "react";

/** Line icons (24×24, currentColor). Ids match backend/data/apps.json feature icons. */
const PATHS: Record<string, React.ReactNode> = {
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 9l3 3-3 3M12.5 15H17" />
    </>
  ),
  session: (
    <>
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7" />
      <path d="M20 4v4.7h-4.7" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3" />
      <path d="M4 20v-4.7h4.7" />
    </>
  ),
  gauge: (
    <>
      <path d="M4.5 17a8.5 8.5 0 1 1 15 0" />
      <path d="M12 13l4-4.5" />
      <circle cx="12" cy="13.5" r="1.4" />
      <path d="M7 17.5h10" />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
      <path d="M12 11v5M9.8 13.2 12 11l2.2 2.2" />
    </>
  ),
  tunnel: (
    <>
      <path d="M3 19V11a9 9 0 0 1 18 0v8" />
      <path d="M7.5 19v-7a4.5 4.5 0 0 1 9 0v7" />
      <path d="M2 19h20" />
    </>
  ),
  server: (
    <>
      <rect x="3.5" y="4" width="17" height="7" rx="2" />
      <rect x="3.5" y="13" width="17" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z" />
      <path d="M8.8 12.2l2.2 2.2 4.3-4.6" />
    </>
  ),
  broom: (
    <>
      <path d="M14.5 3.5l-4 7" />
      <path d="M7 11.5h8.5l1.5 9H5.5z" />
      <path d="M9 15.5l-.5 5M12.5 15.5v5" />
    </>
  ),
  devices: (
    <>
      <rect x="2.5" y="4.5" width="14" height="10" rx="1.5" />
      <path d="M6 18h7M9.5 14.5V18" />
      <rect x="17" y="9" width="4.5" height="10" rx="1.2" />
    </>
  ),
  import: (
    <>
      <path d="M12 3.5v11M8 10.5l4 4 4-4" />
      <path d="M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
      <path d="M5 19.5h14" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </>
  ),
  github: (
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </>
  ),
  soon: (
    <>
      <circle cx="12" cy="12" r="8.5" strokeDasharray="3 3" />
      <path d="M12 8v4l2.5 2" />
    </>
  ),
  linux: (
    <>
      <path d="M12 3c-2.2 0-3.4 1.9-3.4 4.4 0 1.4.3 2.3-.6 3.7C6.7 13 5.5 14.8 5.5 17c0 .6.1 1.1.3 1.5" />
      <path d="M12 3c2.2 0 3.4 1.9 3.4 4.4 0 1.4-.3 2.3.6 3.7 1.3 1.9 2.5 3.7 2.5 5.9 0 .6-.1 1.1-.3 1.5" />
      <path d="M8 20.5c1-.9 1.6-2.1 1.6-3.4M16 20.5c-1-.9-1.6-2.1-1.6-3.4M8 20.5h8" />
      <path d="M10.5 7.5h.01M13.5 7.5h.01M10.8 9.5h2.4" />
    </>
  ),
  windows: (
    <>
      <path d="M3.5 5.8 10.5 4.8v6.7h-7zM12.5 4.5l8-1.1v8.1h-8zM3.5 12.5h7v6.7l-7-1zM12.5 12.5h8v8.1l-8-1.1z" />
    </>
  ),
  macos: (
    <>
      <path d="M16.4 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.5 2.2 2.6 2.1 1.1 0 1.4-.7 2.7-.7 1.3 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2a8 8 0 0 0 1.1-2.3c0 0-2-.8-2-3.8z" />
      <path d="M14.3 6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" />
    </>
  ),
  android: (
    <>
      <path d="M5.5 16V11a6.5 6.5 0 0 1 13 0v5z" />
      <path d="M7.5 6.5 6 4.5M16.5 6.5 18 4.5M9.5 10h.01M14.5 10h.01" />
      <path d="M8 16v3.5M16 16v3.5" />
    </>
  ),
};

export function Icon({
  name,
  size = 22,
  ...rest
}: { name: string; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {PATHS[name] ?? PATHS.terminal}
    </svg>
  );
}

/** nanoTunnel mark: nested arches receding into a point. */
export function NanoTunnelMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="ntm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#0b1622" stroke="url(#ntm)" strokeOpacity=".5" />
      <path d="M6 25V15a10 10 0 0 1 20 0v10" fill="none" stroke="url(#ntm)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10.5 25v-9a5.5 5.5 0 0 1 11 0v9" fill="none" stroke="url(#ntm)" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      <circle cx="16" cy="19" r="2" fill="#a3e635" />
    </svg>
  );
}
