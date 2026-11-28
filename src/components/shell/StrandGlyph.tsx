import type { StrandId } from "@/content/types";

/** 갈래마다 하나씩 있는 작은 그림 기호(currentColor) */
export function StrandGlyph({ strand, className = "h-5 w-5" }: { strand: StrandId; className?: string }) {
  const p = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  switch (strand) {
    case "number": // 수직선
      return (
        <svg {...p}>
          <path d="M3 14h18M6 11.5v5M12 11.5v5M18 11.5v5" />
          <circle cx="15" cy="7" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "algebra": // 저울
      return (
        <svg {...p}>
          <path d="M12 4v15M7 19h10M5 8h14" />
          <path d="M5 8l-2.5 5a2.5 2.5 0 0 0 5 0zM19 8l-2.5 5a2.5 2.5 0 0 0 5 0z" />
        </svg>
      );
    case "function": // 곡선
      return (
        <svg {...p}>
          <path d="M4 4v16h16" />
          <path d="M6.5 17c3-1 4-9 7-10s3.5 2 5 2" />
        </svg>
      );
    case "geometry": // 삼각형과 원
      return (
        <svg {...p}>
          <path d="M4 19 11 6l7 13z" />
          <circle cx="17" cy="8" r="3" />
        </svg>
      );
    case "data": // 막대
      return (
        <svg {...p}>
          <path d="M5 20V12M10 20V6M15 20v-9M20 20v-5M3 20h18" />
        </svg>
      );
  }
}
