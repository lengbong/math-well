/**
 * 배지를 메달로 그린다: 리본 + 꽃모양 테두리 메달 + 가운데 배지 그림(BadgeGlyph).
 * - 얻은 메달: 금빛 메달에 리본 색(배지 갈래마다 다른 토큰 색)
 * - 아직: 점선 윤곽만, 메달 둘레에 금빛 진행 고리(now/goal)
 * 색은 토큰(var(--color-*))만 쓴다. 그림일 뿐이라 화면 낭독기에서는 감춘다(이름·진행은 옆 글자가 읽힌다).
 */
import type { BadgeIcon } from "@/lib/badges";
import { BadgeGlyph } from "./BadgeGlyph";

/** 배지 그림마다 리본 색 */
const RIBBON: Record<BadgeIcon, string> = {
  step: "var(--color-brand)",
  well: "var(--color-strand-function)",
  flame: "var(--color-bad)",
  why: "var(--color-strand-algebra)",
  flag: "var(--color-strand-geometry)",
  flask: "var(--color-strand-data)",
  chat: "var(--color-brand-deep)",
  compass: "var(--color-good)",
  stairs: "var(--color-ink)",
};

// 메달 가운데(viewBox 64×80)
const CX = 32;
const CY = 50;

/** 꽃모양 테두리: 바깥 r1과 안쪽 r2를 번갈아 잇는 점 */
function rosette(r1: number, r2: number, bumps = 16): string {
  const pts: string[] = [];
  for (let k = 0; k < bumps * 2; k++) {
    const a = (k * Math.PI) / bumps - Math.PI / 2;
    const r = k % 2 ? r2 : r1;
    pts.push(`${(CX + r * Math.cos(a)).toFixed(2)},${(CY + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

const ROSETTE = rosette(22, 19.6);
const RING_R = 21;
const RING_C = 2 * Math.PI * RING_R;
const GLYPH_DEEP = "text-[color-mix(in_oklab,var(--color-gold)_55%,var(--color-ink))]";

export function Medal({
  icon,
  earned,
  progress,
  className = "h-20 w-16",
}: {
  icon: BadgeIcon;
  earned: boolean;
  /** 0~1(아직 못 얻은 메달의 진행 고리) */
  progress: number;
  className?: string;
}) {
  const ribbon = RIBBON[icon];
  const p = Math.max(0, Math.min(1, progress));
  return (
    <span className={`relative inline-block shrink-0 ${className}`} aria-hidden>
      <svg viewBox="0 0 64 80" className="absolute inset-0 h-full w-full overflow-visible" focusable="false">
        {earned ? (
          <>
            {/* 리본 두 가닥(뒤 → 앞), 가운데 밝은 줄 */}
            <path d="M14 3h13l9 30H24z" fill={ribbon} />
            <path d="M14 3h13l9 30H24z" fill="var(--color-ink)" opacity=".18" />
            <path d="M19 3h3l9 30h-3z" fill="var(--color-surface)" opacity=".5" />
            <path d="M37 3h13L40 33H28z" fill={ribbon} />
            <path d="M42 3h3L35 33h-3z" fill="var(--color-surface)" opacity=".5" />
            {/* 메달 */}
            <polygon points={ROSETTE} fill="var(--color-gold)" stroke="var(--color-gold)" strokeWidth={2.4} strokeLinejoin="round" />
            <circle cx={CX} cy={CY} r={16.2} fill="var(--color-gold-soft)" />
            <circle cx={CX} cy={CY} r={16.2} fill="none" stroke="var(--color-ink)" strokeOpacity=".16" strokeWidth={1.4} />
            <path d="M19.5 44.5a14 14 0 0 1 8-8.2" fill="none" stroke="var(--color-surface)" strokeWidth={2} strokeLinecap="round" opacity=".85" />
          </>
        ) : (
          <>
            <path d="M14 3h13l9 30H24z" fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth={1.4} strokeDasharray="3 2.4" strokeLinejoin="round" />
            <path d="M37 3h13L40 33H28z" fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth={1.4} strokeDasharray="3 2.4" strokeLinejoin="round" />
            <circle cx={CX} cy={CY} r={RING_R} fill="var(--color-surface)" stroke="var(--color-sunken)" strokeWidth={3.2} />
            {p > 0 && (
              <circle
                cx={CX}
                cy={CY}
                r={RING_R}
                fill="none"
                stroke="var(--color-gold)"
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeDasharray={`${(p * RING_C).toFixed(2)} ${RING_C.toFixed(2)}`}
                transform={`rotate(-90 ${CX} ${CY})`}
              />
            )}
            <circle cx={CX} cy={CY} r={16.2} fill="none" stroke="var(--color-line)" strokeWidth={1.2} strokeDasharray="2.6 2.2" />
          </>
        )}
      </svg>
      {/* 배지 그림: 메달 크기를 따라간다(가운데 원의 2/3쯤) */}
      <span className={`absolute top-[62.5%] left-1/2 h-[27%] w-[34%] -translate-x-1/2 -translate-y-1/2 ${earned ? GLYPH_DEEP : "text-ink-faint"}`}>
        <BadgeGlyph icon={icon} className="block h-full w-full" />
      </span>
    </span>
  );
}
