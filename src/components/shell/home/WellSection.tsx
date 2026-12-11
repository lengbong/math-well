import { useId } from "react";
import { GRADES } from "@/content/curriculum";
import { STRAND_VAR } from "@/components/map/strandStyle";
import { WELL_PALETTE as P, stratumColor } from "@/components/map/wellPalette";
import { BOTTOM_Y, GROUND_Y, LABEL_X, SHAFT, SHAFT_MID, WELL_VIEW, type WellModel } from "./well";

/**
 * 홈의 그림: 우물 단면. 위가 초6, 아래로 한 층마다 한 학년 깊어진다(지금 파는 층만 크게).
 * 익힌 만큼 우물을 더 깊이 파 내려가고(물낯도 함께 내려간다), 층마다 그 학년 개념이 보석으로 박혀 있다.
 * 물결·두레박은 천천히 움직이고, 움직임 줄이기를 켜면 멈춘다. 그림이라 화면 낭독기에서는 감춘다(설명은 아래 글).
 */

/** 물결·두레박 움직임. React 19가 <head>로 올리고 한 번만 넣는다. */
const CSS = `
@keyframes mw-well-wave { from { transform: translateX(0) } to { transform: translateX(26px) } }
@keyframes mw-well-wave-back { from { transform: translateX(0) } to { transform: translateX(-34px) } }
@keyframes mw-well-bob { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(1.4px) } }
@media (prefers-reduced-motion: no-preference) {
  .mw-well-wave { animation: mw-well-wave 5.2s linear infinite }
  .mw-well-wave-back { animation: mw-well-wave-back 8s linear infinite }
  .mw-well-bob { animation: mw-well-bob 3.4s ease-in-out infinite }
}
`;

const WAVE = 26;
const X0 = SHAFT.innerL - 2 * WAVE;
const X1 = SHAFT.innerR + 2 * WAVE;

/** 물낯(채운 모양): 왼쪽으로 한 물결 넓게 그려 두고 오른쪽으로 한 물결만큼 흘린다 */
function waveFill(y: number, bottom: number) {
  const n = Math.ceil((X1 - X0) / WAVE);
  return `M${X0} ${y}${` q${WAVE / 4} -1.8 ${WAVE / 2} 0 t${WAVE / 2} 0`.repeat(n)}V${bottom}H${X0}Z`;
}
function waveLine(y: number, len: number) {
  const n = Math.ceil((X1 - X0 + 2 * len) / len);
  return `M${X0} ${y}${` q${len / 4} 1.2 ${len / 2} 0 t${len / 2} 0`.repeat(n)}`;
}
const diamond = (x: number, y: number, r: number) => `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`;

export function WellSection({ model, className = "" }: { model: WellModel; className?: string }) {
  const uid = `mwwell${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { floorY, waterY, layer, bottom, gems, edges } = model;
  const shaftW = SHAFT.innerR - SHAFT.innerL;
  const wallW = SHAFT.innerL - SHAFT.outerL;
  const rimTop = GROUND_Y - 15;

  return (
    <>
      <style href="mathwell-well" precedence="default">
        {CSS}
      </style>
      <svg viewBox={`0 0 ${WELL_VIEW.w} ${WELL_VIEW.h}`} className={`block h-auto w-full ${className}`} aria-hidden>
        <defs>
          <clipPath id={`${uid}-shaft`}>
            <rect x={SHAFT.innerL} y={GROUND_Y - 30} width={shaftW} height={floorY - GROUND_Y + 30} />
          </clipPath>
          <linearGradient id={`${uid}-air`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: P.shaftTop }} />
            <stop offset="1" style={{ stopColor: P.shaftBottom }} />
          </linearGradient>
          <linearGradient id={`${uid}-water`} gradientUnits="userSpaceOnUse" x1="0" y1={waterY - 2} x2="0" y2={floorY}>
            <stop offset="0" style={{ stopColor: P.waterTop }} />
            <stop offset="1" style={{ stopColor: P.waterDeep }} />
          </linearGradient>
          <pattern id={`${uid}-brick`} width="18" height="12" patternUnits="userSpaceOnUse">
            <rect width="18" height="12" style={{ fill: P.stone }} />
            <path d="M0 .5H18M0 6.5H18M4.5 .5V6.5M13.5 6.5V12" style={{ stroke: P.mortar }} strokeWidth="1" />
          </pattern>
        </defs>

        {/* 땅속: 지층 7개(아래로 갈수록 물빛이 짙어진다)와 바닥 바위 */}
        {GRADES.map((g, i) => (
          <rect key={g.id} x={30} y={edges[i]} width={WELL_VIEW.w - 30} height={edges[i + 1] - edges[i]} style={{ fill: stratumColor(i) }} />
        ))}
        <path
          d={edges
            .slice(1, -1)
            .map((y) => `M30 ${y}H${WELL_VIEW.w}`)
            .join("")}
          stroke="var(--color-brand-deep)"
          strokeOpacity=".12"
        />
        <rect x={30} y={BOTTOM_Y} width={WELL_VIEW.w - 30} height={WELL_VIEW.h - BOTTOM_Y} rx={3} style={{ fill: P.bedrock }} />

        {/* 학년 이름 */}
        {GRADES.map((g, i) => (
          <text
            key={g.id}
            x={LABEL_X}
            y={(edges[i] + edges[i + 1]) / 2}
            dominantBaseline="central"
            textAnchor="end"
            fontSize={i === layer ? 13 : 11.5}
            fontWeight={i === layer ? 700 : 500}
            style={{ fill: i === layer ? "var(--color-brand-deep)" : "var(--color-ink-soft)" }}
          >
            {g.short}
          </text>
        ))}

        {/* 보석: 익힘 = 빛나는 보석, 배우는 중 = 테두리만, 아직 = 작은 점 */}
        <g>
          {gems.map((g) => {
            const k = g.focus ? 1.2 : 1;
            if (g.state === "none") {
              return <circle key={g.id} cx={g.x} cy={g.y} r={1.25 * k} fill="var(--color-ink-faint)" opacity={0.45} />;
            }
            if (g.state === "learning") {
              return (
                <path
                  key={g.id}
                  d={diamond(g.x, g.y, 3.6 * k)}
                  fill="var(--color-surface)"
                  style={{ stroke: STRAND_VAR[g.strand] }}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
              );
            }
            const r = 4.4 * k;
            return (
              <g key={g.id}>
                <circle cx={g.x} cy={g.y} r={r * 1.5} style={{ fill: STRAND_VAR[g.strand] }} opacity={0.22} />
                <path d={diamond(g.x, g.y, r)} style={{ fill: STRAND_VAR[g.strand] }} />
                <path d={`M${g.x} ${g.y - r}L${g.x - r / 2} ${g.y}H${g.x}Z`} fill="var(--color-surface)" opacity={0.55} />
              </g>
            );
          })}
        </g>

        {/* 우물 몸통: 판 곳까지. 아직 안 판 곳은 점선 */}
        {!bottom && (
          <path
            d={`M${SHAFT.innerL} ${floorY + 3}V${BOTTOM_Y - 2}M${SHAFT.innerR} ${floorY + 3}V${BOTTOM_Y - 2}`}
            stroke="var(--color-brand-deep)"
            strokeOpacity=".3"
            strokeDasharray="3 4"
          />
        )}
        <rect x={SHAFT.innerL} y={GROUND_Y} width={shaftW} height={floorY - GROUND_Y} fill={`url(#${uid}-air)`} />
        <g clipPath={`url(#${uid}-shaft)`}>
          {/* 두레박: 물 위에 떠 있다 */}
          <g className="mw-well-bob">
            <path d={`M${SHAFT_MID} 41V${waterY - 13}`} stroke="var(--color-ink-faint)" strokeWidth="1.4" />
            <path d={`M${SHAFT_MID - 8} ${waterY - 8}Q${SHAFT_MID} ${waterY - 17} ${SHAFT_MID + 8} ${waterY - 8}`} fill="none" stroke="var(--color-gold)" strokeWidth="1.5" />
            <path d={`M${SHAFT_MID - 8.5} ${waterY - 8}H${SHAFT_MID + 8.5}L${SHAFT_MID + 6.5} ${waterY + 4}H${SHAFT_MID - 6.5}Z`} fill="var(--color-gold)" />
            <path d={`M${SHAFT_MID - 7.6} ${waterY - 3}H${SHAFT_MID + 7.6}`} stroke="var(--color-ink)" strokeOpacity=".18" strokeWidth="1.4" />
          </g>
          {/* 물 */}
          <g className="mw-well-wave">
            <path d={waveFill(waterY, floorY + 2)} fill={`url(#${uid}-water)`} opacity={0.94} />
          </g>
          <g className="mw-well-wave-back">
            <path d={waveLine(waterY + 4.5, 34)} fill="none" style={{ stroke: P.waterLine }} strokeWidth="1.2" strokeLinecap="round" opacity={0.55} />
          </g>
        </g>
        {/* 돌벽 */}
        <rect x={SHAFT.outerL} y={GROUND_Y} width={wallW} height={floorY - GROUND_Y} fill={`url(#${uid}-brick)`} />
        <rect x={SHAFT.innerR} y={GROUND_Y} width={wallW} height={floorY - GROUND_Y} fill={`url(#${uid}-brick)`} />
        <path d={`M${SHAFT.outerL} ${floorY + 0.5}H${SHAFT.outerR}`} style={{ stroke: P.bedrock }} strokeWidth="2" strokeLinecap="round" />

        {/* 땅 위: 땅, 우물 머리, 지붕과 도르래 */}
        <path d={`M30 ${GROUND_Y}H${WELL_VIEW.w}`} stroke="var(--color-line)" strokeWidth="2" />
        <path
          d={`M${SHAFT.outerL - 46} ${GROUND_Y - 2.5}h7M${SHAFT.outerR + 22} ${GROUND_Y - 2.5}h9M${SHAFT.outerR + 62} ${GROUND_Y - 2.5}h5`}
          stroke="var(--color-line)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x={SHAFT.outerL - 5} y={rimTop} width={wallW + 5} height={GROUND_Y - rimTop} fill={`url(#${uid}-brick)`} />
        <rect x={SHAFT.innerR} y={rimTop} width={wallW + 5} height={GROUND_Y - rimTop} fill={`url(#${uid}-brick)`} />
        <rect x={SHAFT.outerL - 8} y={rimTop - 4} width={wallW + 11} height={5} rx={2} style={{ fill: P.bedrock }} />
        <rect x={SHAFT.innerR - 3} y={rimTop - 4} width={wallW + 11} height={5} rx={2} style={{ fill: P.bedrock }} />

        <rect x={SHAFT.outerL + 2} y={22} width={4} height={rimTop - 26} rx={1.5} fill="var(--color-brand-deep)" />
        <rect x={SHAFT.outerR - 6} y={22} width={4} height={rimTop - 26} rx={1.5} fill="var(--color-brand-deep)" />
        <path d={`M${SHAFT.outerL + 4} 36H${SHAFT.outerR - 4}`} stroke="var(--color-ink-faint)" strokeWidth="2" />
        <circle cx={SHAFT_MID} cy={36} r={5.5} fill="var(--color-surface)" stroke="var(--color-brand-deep)" strokeWidth="2" />
        <path
          d={`M${SHAFT.outerL - 16} 27L${SHAFT_MID} 7L${SHAFT.outerR + 16} 27Z`}
          fill="var(--color-brand-deep)"
          stroke="var(--color-brand-deep)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d={`M${SHAFT.outerL - 10} 25.5H${SHAFT.outerR + 10}`} stroke="var(--color-brand)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </>
  );
}
