"use client";
/**
 * 한 모서리를 k칸으로 나누면(초6 직육면체의 부피, 큰 부피의 단위).
 * 같은 k로 선분(길이), 정사각형(넓이), 정육면체(부피)를 나란히 나눠 보여 준다.
 * 길이는 k개, 넓이는 k × k개, 부피는 k × k × k개로 늘어나는 것을 눈으로 비교한다.
 * 1 m = 100 cm라서 1 m³ = 100 × 100 × 100 cm³가 되는 까닭을 작은 k로 먼저 본다.
 *
 * params
 * - k: 처음 칸 수(기본 2), max: 최댓값(기본 10)
 * - lock: true면 칸 수 고정
 *
 * onState: { k, line, square, cube }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, WidgetFrame, clamp, tone, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "한 모서리를 나누면",
  description: "한 모서리를 똑같이 나누면 길이·넓이·부피의 칸 수가 각각 몇 배로 늘어나는지 견줘 봐요.",
  strand: "geometry",
  lab: true,
};

export interface E6VolCircleScaleUpState {
  k: number;
  line: number;
  square: number;
  cube: number;
}

const LINE = tone("number");
const SQ = tone("function");
const CUBE = tone("geometry");

function LinePanel({ k }: { k: number }) {
  const x0 = 20, x1 = 180, y = 95;
  const w = (x1 - x0) / k;
  return (
    <svg viewBox="0 0 200 190" width="100%" role="img" aria-label={`선분을 ${k}칸으로 나눈 그림`} className="block">
      <rect x={x0} y={y - 9} width={w} height={18} className={LINE.fill} opacity={0.35} />
      <line x1={x0} y1={y} x2={x1} y2={y} className={LINE.stroke} strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: k + 1 }, (_, i) => (
        <line key={i} x1={x0 + i * w} y1={y - 9} x2={x0 + i * w} y2={y + 9} className={LINE.stroke} strokeWidth={i === 0 || i === k ? 2.5 : 1.5} />
      ))}
    </svg>
  );
}

function SquarePanel({ k }: { k: number }) {
  const S = 130, ox = 35, oy = 30;
  const c = S / k;
  return (
    <svg viewBox="0 0 200 190" width="100%" role="img" aria-label={`정사각형을 가로 ${k}칸, 세로 ${k}칸으로 나눈 그림`} className="block">
      <rect x={ox} y={oy} width={S} height={S} className={SQ.fillSoft} />
      <rect x={ox} y={oy + S - c} width={c} height={c} className={SQ.fill} opacity={0.45} />
      {Array.from({ length: k - 1 }, (_, i) => (
        <g key={i} className={SQ.stroke} strokeWidth={1}>
          <line x1={ox + (i + 1) * c} y1={oy} x2={ox + (i + 1) * c} y2={oy + S} />
          <line x1={ox} y1={oy + (i + 1) * c} x2={ox + S} y2={oy + (i + 1) * c} />
        </g>
      ))}
      <rect x={ox} y={oy} width={S} height={S} fill="none" className={SQ.stroke} strokeWidth={2.5} />
    </svg>
  );
}

function CubePanel({ k }: { k: number }) {
  const S = 108, ox = 22, oy = 62, dx = 50, dy = -34;
  const c = S / k;
  const pts = (a: [number, number][]) => a.map((p) => p.join(",")).join(" ");
  const top: [number, number][] = [[ox, oy], [ox + S, oy], [ox + S + dx, oy + dy], [ox + dx, oy + dy]];
  const right: [number, number][] = [[ox + S, oy], [ox + S + dx, oy + dy], [ox + S + dx, oy + S + dy], [ox + S, oy + S]];
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 1; i < k; i++) {
    const t = i / k;
    // 앞면
    lines.push({ x1: ox + i * c, y1: oy, x2: ox + i * c, y2: oy + S });
    lines.push({ x1: ox, y1: oy + i * c, x2: ox + S, y2: oy + i * c });
    // 윗면
    lines.push({ x1: ox + i * c, y1: oy, x2: ox + i * c + dx, y2: oy + dy });
    lines.push({ x1: ox + t * dx, y1: oy + t * dy, x2: ox + S + t * dx, y2: oy + t * dy });
    // 오른쪽 면
    lines.push({ x1: ox + S, y1: oy + i * c, x2: ox + S + dx, y2: oy + i * c + dy });
    lines.push({ x1: ox + S + t * dx, y1: oy + t * dy, x2: ox + S + t * dx, y2: oy + S + t * dy });
  }
  // 맨 앞 위 오른쪽 모서리의 작은 정육면체 하나(앞·위·오른쪽 세 면이 다 보인다)
  const ex = dx / k, ey = dy / k;
  const ux = ox + S - c;
  const uFront: [number, number][] = [[ux, oy], [ox + S, oy], [ox + S, oy + c], [ux, oy + c]];
  const uTop: [number, number][] = [[ux, oy], [ox + S, oy], [ox + S + ex, oy + ey], [ux + ex, oy + ey]];
  const uRight: [number, number][] = [[ox + S, oy], [ox + S + ex, oy + ey], [ox + S + ex, oy + c + ey], [ox + S, oy + c]];
  return (
    <svg viewBox="0 0 200 190" width="100%" role="img" aria-label={`정육면체를 가로, 세로, 높이 모두 ${k}칸으로 나눈 그림`} className="block">
      <rect x={ox} y={oy} width={S} height={S} className={CUBE.fillSoft} />
      <polygon points={pts(top)} className={CUBE.fillSoft} />
      <polygon points={pts(right)} className={CUBE.fillSoft} />
      <polygon points={pts(right)} className="fill-ink" opacity={0.06} />
      <polygon points={pts(uFront)} className={CUBE.fill} opacity={0.5} />
      <polygon points={pts(uTop)} className={CUBE.fill} opacity={0.35} />
      <polygon points={pts(uRight)} className={CUBE.fill} opacity={0.65} />
      <g className={CUBE.stroke} strokeWidth={0.9}>
        {lines.map((l, i) => (
          <line key={i} {...l} />
        ))}
      </g>
      <g fill="none" className={CUBE.stroke} strokeWidth={2.2} strokeLinejoin="round">
        <rect x={ox} y={oy} width={S} height={S} />
        <polygon points={pts(top)} />
        <polygon points={pts(right)} />
      </g>
    </svg>
  );
}

export default function E6VolCircleScaleUp({ params, onState }: WidgetProps<Record<string, unknown>, E6VolCircleScaleUpState>) {
  const p = withDefaults(params, { k: 2, max: 10, lock: false as boolean });
  const max = clamp(Math.round(p.max), 2, 12);
  const [k, setK] = useState(() => clamp(Math.round(p.k), 1, max));
  const sq = k * k;
  const cube = k * k * k;
  useReportState(onState, { k, line: k, square: sq, cube });

  const caption = "mt-1 text-center text-xs leading-snug sm:text-sm";
  return (
    <WidgetFrame
      hint="한 모서리를 몇 칸으로 나눌지 바꿔 보세요"
      readout={
        <>
          <Readout label="길이" tone="number">{`${k}칸`}</Readout>
          <Readout label="넓이" tone="function">{`${k} × ${k} = ${sq}칸`}</Readout>
          <Readout label="부피" tone="geometry" emphasis>{`${k} × ${k} × ${k} = ${cube}개`}</Readout>
        </>
      }
      controls={!p.lock && <Stepper label="한 모서리를 나눈 칸 수" value={k} onChange={setK} min={1} max={max} unit="칸" tone="geometry" />}
    >
      <div className="grid grid-cols-3 gap-1 sm:gap-3">
        <figure className="min-w-0">
          <LinePanel k={k} />
          <figcaption className={`${caption} ${LINE.text}`}>
            <b>선분</b>
            <br />
            {`${k}칸`}
          </figcaption>
        </figure>
        <figure className="min-w-0">
          <SquarePanel k={k} />
          <figcaption className={`${caption} ${SQ.text}`}>
            <b>정사각형</b>
            <br />
            {`${k} × ${k} = ${sq}칸`}
          </figcaption>
        </figure>
        <figure className="min-w-0">
          <CubePanel k={k} />
          <figcaption className={`${caption} ${CUBE.text}`}>
            <b>정육면체</b>
            <br />
            {`${k} × ${k} × ${k} = ${cube}개`}
          </figcaption>
        </figure>
      </div>
    </WidgetFrame>
  );
}
