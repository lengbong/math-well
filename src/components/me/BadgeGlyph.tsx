import type { BadgeIcon } from "@/lib/badges";

/** 배지 그림(24×24, currentColor) */
export function BadgeGlyph({ icon, className = "h-6 w-6" }: { icon: BadgeIcon; className?: string }) {
  const p = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  switch (icon) {
    case "step":
      return (
        <svg {...p}>
          <path d="M4 19h5v-4h5v-4h6" />
          <path d="M17 8l3 3-3 3" />
        </svg>
      );
    case "well":
      return (
        <svg {...p}>
          <ellipse cx="12" cy="8" rx="8" ry="3" />
          <path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
          <path d="M8.5 8.2c1.8.9 5.2.9 7 0" />
        </svg>
      );
    case "flame":
      return (
        <svg {...p}>
          <path d="M12 3c.7 3.3-3 5-3 8.8a3 3 0 0 0 1.3 2.5C10 12 11.5 10.5 12.5 9.3 15.3 12 17 14 17 16.5a5 5 0 0 1-10 0c0-1.3.4-2.5 1.1-3.5" />
        </svg>
      );
    case "why":
      return (
        <svg {...p}>
          <path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.4-1.5 1.2-1.5 2.1v.7" />
          <path d="M12 18.3v.2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case "flag":
      return (
        <svg {...p}>
          <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
        </svg>
      );
    case "flask":
      return (
        <svg {...p}>
          <path d="M9.5 3.5h5M10.5 3.5v5.2L5.3 17.6A2 2 0 0 0 7 20.5h10a2 2 0 0 0 1.7-2.9l-5.2-8.9V3.5" />
          <path d="M7.6 14.5h8.8" />
        </svg>
      );
    case "chat":
      return (
        <svg {...p}>
          <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
          <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />
        </svg>
      );
    case "compass":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2 5-5 2 2-5z" />
        </svg>
      );
    case "stairs":
      return (
        <svg {...p}>
          <path d="M3 20h4v-4h4v-4h4V8h4V4" />
          <path d="M3 20h18" />
        </svg>
      );
  }
}
