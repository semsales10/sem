import React from "react";

/** Original line-icon set on a 24-unit grid. */
const G: Record<string, React.ReactNode> = {
  home: (<><path d="M4.5 10.6 12 4.5l7.5 6.1V19a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z" /><path d="M9.75 20v-5.25h4.5V20" /></>),
  bolt: <path d="M13 3.5 5.5 13.2h5.6L10.5 20.5 18.5 10.6h-5.7z" />,
  wifi: (<><path d="M4 9.5a12 12 0 0 1 16 0M6.8 12.6a8 8 0 0 1 10.4 0M9.6 15.6a4 4 0 0 1 4.8 0" /><circle cx="12" cy="18.6" r="0.9" fill="currentColor" /></>),
  shield: (<><path d="M12 3.6 18.8 6v5.1c0 4.3-2.9 7.7-6.8 9.3-3.9-1.6-6.8-5-6.8-9.3V6z" /></>),
  shieldCheck: (<><path d="M12 3.6 18.8 6v5.1c0 4.3-2.9 7.7-6.8 9.3-3.9-1.6-6.8-5-6.8-9.3V6z" /><path d="m9.2 12.1 2 2 3.6-3.8" /></>),
  card: (<><rect x="3.5" y="6" width="17" height="12" rx="2.4" /><path d="M3.5 10h17M7 14.5h3.5" /></>),
  cart: (<><path d="M3.5 5h2.2l2 10h9.6l1.9-7H7" /><circle cx="9.5" cy="18.8" r="1.2" /><circle cx="16.5" cy="18.8" r="1.2" /></>),
  doc: (<><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z" /><path d="M14 3.5V8h4M9 12h6M9 15.5h6" /></>),
  receipt: (<><path d="M6.5 3.5h11v17l-2.2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-.8.5z" /><path d="M9 8h6M9 11.5h6M9 15h3.5" /></>),
  car: (<><path d="M5 15.5V12l1.8-4.4a1.5 1.5 0 0 1 1.4-.9h7.6a1.5 1.5 0 0 1 1.4.9L19 12v3.5" /><path d="M4 15.5h16v2.5H4zM5 12h14" /><circle cx="8" cy="15.2" r="0.6" fill="currentColor" /><circle cx="16" cy="15.2" r="0.6" fill="currentColor" /></>),
  bank: (<><path d="m3.5 9 8.5-5 8.5 5M5 9v8.5M9.5 9v8.5M14.5 9v8.5M19 9v8.5M3.5 20h17" /></>),
  chart: (<><path d="m4 16.5 5.5-5.5 4 4L20 8.5" /><path d="M15 8.5h5v5" /></>),
  house: (<><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></>),
  wallet: (<><path d="M4 7.5a2 2 0 0 1 2-2h11v3" /><rect x="4" y="7.5" width="16" height="11.5" rx="2" /><circle cx="16" cy="13.3" r="1.1" fill="currentColor" /></>),
  user: (<><circle cx="12" cy="8.5" r="3.6" /><path d="M5 19.5c1.2-3.4 4-5 7-5s5.8 1.6 7 5" /></>),
  users: (<><circle cx="9" cy="9" r="3.1" /><path d="M3.5 19c1-3 3.2-4.5 5.5-4.5s4.5 1.5 5.5 4.5" /><circle cx="16.5" cy="8" r="2.6" /><path d="M15.5 13.6c2.3 0 4.2 1.3 5 3.9" /></>),
  lock: (<><rect x="5.5" y="10.5" width="13" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>),
  check: <path d="m5.5 12.5 4.2 4.2 8.8-9" />,
  x: <path d="m7 7 10 10M17 7 7 17" />,
  calendar: (<><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>),
  refresh: (<><path d="M19 11.5a7 7 0 0 0-12.4-4.3L5 9M5 12.5a7 7 0 0 0 12.4 4.3L19 15" /><path d="M5 4.5V9h4.5M19 19.5V15h-4.5" /></>),
  target: (<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="0.6" fill="currentColor" /></>),
  piggy: (<><path d="M5 12.5a6.5 5.5 0 0 1 12.6-1.8H19v3.6l-1.6.8-1 2.9h-2.2l-.5-1.2h-3.4l-.5 1.2H7.6l-.9-2.5A5 5 0 0 1 5 12.5z" /><circle cx="15" cy="11" r="0.6" fill="currentColor" /></>),
  leaf: (<><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" /><path d="M5 19 13 11" /></>),
  briefcase: (<><rect x="3.5" y="7.5" width="17" height="12" rx="2" /><path d="M9 7.5V5.5h6v2M3.5 12.5h17" /></>),
  folder: (<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4.3l2 2H19a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" />),
  plane: <path d="M21 4.5 3.5 11.2l6 2.3 2.3 6.2zM9.5 13.5 21 4.5" />,
  book: (<><path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v14H6.5A1.5 1.5 0 0 0 5 19.5z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19" /></>),
  eyeOff: (<><path d="M4 12s3-6 8-6c1.7 0 3.2.7 4.4 1.6M20 12s-3 6-8 6c-1.7 0-3.2-.7-4.4-1.6" /><path d="m4.5 4.5 15 15" /></>),
  pause: (<><rect x="6.5" y="5" width="3.6" height="14" rx="1" /><rect x="13.9" y="5" width="3.6" height="14" rx="1" /></>),
  link: (<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>),
  hexagon: (<><path d="M12 3.5 19.4 7.8v8.4L12 20.5 4.6 16.2V7.8z" /><path d="M12 8.2v7.6M8.8 10l6.4 4M15.2 10l-6.4 4" /></>),
  coinStack: (<><ellipse cx="12" cy="7" rx="6.5" ry="2.5" /><path d="M5.5 7v5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V7M5.5 12v5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-5" /></>),
  fingerprint: (<><path d="M6.5 16c.5-1.6.8-3 .8-4.5a4.7 4.7 0 0 1 9.4 0c0 2.8-.4 5-1.2 7" /><path d="M12 11.5c0 3.3-.6 5.8-1.8 8M9.5 19.5c.4-.8.7-1.6.9-2.4M4.6 13c.2-.6.3-1.1.3-1.5a7.1 7.1 0 0 1 12.7-4.4M19.1 10c.2.5.2 1 .2 1.5 0 1.4-.1 2.7-.3 3.9" /></>),
  sparkle: <path d="M12 4c.6 4.2 3.8 7.4 8 8-4.2.6-7.4 3.8-8 8-.6-4.2-3.8-7.4-8-8 4.2-.6 7.4-3.8 8-8z" />,
  clock: (<><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>),
  alert: (<><path d="M12 4 20.5 19h-17z" /><path d="M12 10v4M12 16.6v.1" /></>),
  minus: <path d="M6 12h12" />,
  arrowRight: <path d="M5 12h13M13 6l6 6-6 6" />,
  phone: (<><rect x="7" y="3.5" width="10" height="17" rx="2.2" /><path d="M10.5 17.5h3" /></>),
  mail: (<><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="m4 7 8 6 8-6" /></>),
  tv: (<><rect x="3.5" y="5.5" width="17" height="11.5" rx="2" /><path d="M8.5 20h7" /></>),
};

export type IconName = keyof typeof G;

export const Icon: React.FC<{
  name: IconName;
  size: number;
  color?: string;
  stroke?: number;
  style?: React.CSSProperties;
}> = ({ name, size, color = "currentColor", stroke = 1.8, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0, color, ...style }}
  >
    {G[name]}
  </svg>
);

/** Icon inside a solid or tinted circular chip. */
export const IconChip: React.FC<{
  name: IconName;
  size: number;
  bg: string;
  fg: string;
  radius?: number;
  style?: React.CSSProperties;
}> = ({ name, size, bg, fg, radius, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius ?? size / 2,
      background: bg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      ...style,
    }}
  >
    <Icon name={name} size={size * 0.52} color={fg} />
  </div>
);
