/** 셸에서 쓰는 선 아이콘(24×24, currentColor). 외부 아이콘 세트를 쓰지 않고 직접 그렸다. */
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const HomeIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
  </svg>
);

/** 지도: 층층이 내려가는 노드와 선 */
export const MapIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <circle cx="6" cy="5.5" r="2" />
    <circle cx="16" cy="5.5" r="2" />
    <circle cx="11" cy="12" r="2" />
    <circle cx="18" cy="18.5" r="2" />
    <circle cx="7" cy="18.5" r="2" />
    <path d="M7 7.3 10 10.3M15 7.3 12 10.3M10 13.8 7.8 16.7M12.2 13.7 16.8 16.9" />
  </svg>
);

export const FlaskIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M9.5 3.5h5M10.5 3.5v5.2L5.3 17.6A2 2 0 0 0 7 20.5h10a2 2 0 0 0 1.7-2.9l-5.2-8.9V3.5" />
    <path d="M7.6 14.5h8.8" />
  </svg>
);

export const RecordIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M8.5 15.5v-3M12 15.5v-7M15.5 15.5v-5" />
  </svg>
);

export const FlameIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3.5c.6 3-2.8 4.6-2.8 8a2.8 2.8 0 0 0 1.2 2.3C9.5 12 11 10.6 12 9.5c2.6 2.4 4.5 4.3 4.5 6.6a4.5 4.5 0 0 1-9 0c0-1.2.4-2.3 1-3.2" />
  </svg>
);

export const LevelIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3.8 14.4 8.7l5.4.8-3.9 3.8.9 5.4L12 16.2l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" />
  </svg>
);

export const ArrowRightIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const CloseIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/** 복습: 한 바퀴 돌아오는 화살표 */
/** 도감: 겹친 카드 두 장(한 장 정리 카드) */
export const CardsIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <rect x="8.5" y="3" width="12" height="15.5" rx="2" />
    <path d="M5.5 6.5V18.5a2 2 0 0 0 2 2h9" />
    <path d="M11.5 7.5h6M11.5 10.5h4" />
  </svg>
);

export const ReviewIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
    <path d="M19.8 4.5v3.6h-3.6" />
    <path d="M9.2 12.2 11.2 14.2 15 10.4" />
  </svg>
);

/** 오답 노트: 줄 쳐진 공책 */
export const NoteIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M6 3.8h9.5L19 7.3V19a1.2 1.2 0 0 1-1.2 1.2H6A1.2 1.2 0 0 1 4.8 19V5A1.2 1.2 0 0 1 6 3.8z" />
    <path d="M8.5 10h7M8.5 13.5h7M8.5 17h4" />
  </svg>
);

/** 단원 평가: 답을 표시한 시험지 */
export const TestIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <rect x="5" y="3.8" width="14" height="16.4" rx="1.8" />
    <path d="M8.3 9 9.6 10.3 12 7.9M8.3 15 9.6 16.3 12 13.9M14.3 9.4h1.9M14.3 15.4h1.9" />
  </svg>
);

/** 인쇄 */
export const PrintIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M7.5 8.5V4h9v4.5M7.5 16.5H5.6A1.6 1.6 0 0 1 4 14.9v-4.8a1.6 1.6 0 0 1 1.6-1.6h12.8a1.6 1.6 0 0 1 1.6 1.6v4.8a1.6 1.6 0 0 1-1.6 1.6h-1.9" />
    <rect x="7.5" y="13.5" width="9" height="6.5" rx="0.8" />
  </svg>
);

export const SearchIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.5-4.5" />
  </svg>
);
