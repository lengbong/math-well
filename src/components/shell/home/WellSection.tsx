import { GRADES } from "@/content/curriculum";

const STRAND_FILLS = [
  "var(--color-strand-number)",
  "var(--color-strand-algebra)",
  "var(--color-strand-function)",
  "var(--color-strand-geometry)",
  "var(--color-strand-data)",
];

/** 홈의 그림: 우물 단면. 위가 초6, 아래로 내려갈수록 고3. 층마다 다섯 갈래의 개념(점)이 박혀 있다. */
export function WellSection({ className = "" }: { className?: string }) {
  const top = 70;
  const layerH = 28;
  const left = 58;
  const right = 182;
  return (
    <svg viewBox="0 0 240 290" className={className} aria-hidden>
      {/* 땅 */}
      <path d="M8 70h50M182 70h50" stroke="var(--color-line)" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 76h30M196 76h22M24 82h12" stroke="var(--color-line)" strokeWidth="1.5" strokeLinecap="round" />
      {/* 지붕과 도르래 */}
      <path d="M48 26 120 6l72 20" fill="none" stroke="var(--color-brand-deep)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 24v40M178 24v40" stroke="var(--color-brand-deep)" strokeWidth="3" strokeLinecap="round" />
      <path d="M62 34h116" stroke="var(--color-ink-faint)" strokeWidth="2" />
      <circle cx="120" cy="34" r="5" fill="var(--color-surface)" stroke="var(--color-brand-deep)" strokeWidth="2" />
      {/* 밧줄과 두레박: 셋째 층쯤 내려가 있다 */}
      <path d="M120 39v94" stroke="var(--color-ink-faint)" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M110 133h20l-2.5 14h-15z" fill="var(--color-gold)" />
      <path d="M110 133c0-6 20-6 20 0" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" />
      {/* 층 */}
      {GRADES.map((g, i) => {
        const y = top + i * layerH;
        return (
          <g key={g.id}>
            <rect x={left} y={y} width={right - left} height={layerH} fill="var(--color-brand)" fillOpacity={0.06 + i * 0.075} />
            <text x={right + 10} y={y + layerH / 2 + 4} fontSize="10" fill="var(--color-ink-faint)" fontWeight={600}>
              {g.short}
            </text>
            {STRAND_FILLS.map((f, k) => {
              // 층마다 조금씩 다른 자리에 점을 둔다(결정적)
              const cx = left + 14 + k * 24 + ((i * 7 + k * 5) % 9) - 4;
              const cy = y + 8 + ((i * 11 + k * 3) % 12);
              const skip = (i + k) % 4 === 3 || (k === 2 && i < 1);
              return skip ? null : <circle key={k} cx={cx} cy={cy} r={i < 3 ? 3.2 : 2.6} fill={f} opacity={i < 2 ? 0.95 : 0.55} />;
            })}
          </g>
        );
      })}
      {/* 벽 */}
      <path d={`M${left} ${top - 8}V${top + layerH * 7}`} stroke="var(--color-brand-deep)" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${right} ${top - 8}V${top + layerH * 7}`} stroke="var(--color-brand-deep)" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${left} ${top + layerH * 7}h${right - left}`} stroke="var(--color-brand-deep)" strokeWidth="5" strokeLinecap="round" />
      {/* 바닥의 물 */}
      <path
        d={`M${left + 6} ${top + layerH * 7 - 8}q10 -5 20 0t20 0t20 0t20 0t20 0t12 0`}
        fill="none"
        stroke="var(--color-brand)"
        strokeWidth="1.5"
        opacity="0.7"
      />
    </svg>
  );
}
