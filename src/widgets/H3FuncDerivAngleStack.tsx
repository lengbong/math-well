"use client";
/**
 * 두 번 돌리기(고3 미적분Ⅱ, 삼각함수의 덧셈정리).
 * 먼저 α만큼 돌린 방향으로 cos β(파랑)만큼 가서 Q, 거기서 직각으로 sin β(초록)만큼 가면 P = (cos(α+β), sin(α+β)).
 * mode "sin": P의 높이 = 파랑 조각의 높이 sin α cos β + 초록 조각의 높이 cos α sin β (오른쪽 쌓은 막대)
 * mode "cos": P의 가로 = 파랑 조각의 가로 cos α cos β − 초록 조각이 왼쪽으로 간 sin α sin β (아래 막대)
 * mode "lines": 원점을 지나는 두 직선(기울기 tan α, tan(α+β))이 이루는 각 β. tan의 덧셈정리를 기울기로 본다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Arc,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "두 번 돌리기",
  description: "α만큼 돌리고 다시 β만큼 돌린 점의 높이와 가로를 두 조각으로 나눠, 삼각함수의 덧셈정리를 그림으로 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "sin" | "cos" | "lines". 기본 "sin"
 * - alpha, beta: 처음 각(도). 기본 30, 45
 * - lock: true 또는 ["alpha"], ["beta"] — 잠근 각은 슬라이더가 없다
 * - wrong: (sin) sin α + sin β를 함께 보여 줄지. 기본 true
 *
 * onState: { mode, alpha, beta, sum, sinSum, cosSum, sa, ca, sb, cb, px, py }   (sinSum = sin(α+β), cosSum = cos(α+β), 값은 소수 넷째 자리 반올림)
 */
type Params = { mode?: string; alpha?: number; beta?: number; lock?: boolean | string[]; wrong?: boolean };
export interface H3FuncDerivAngleStackState {
  mode: string;
  alpha: number;
  beta: number;
  sum: number;
  sinSum: number;
  cosSum: number;
  sa: number;
  ca: number;
  sb: number;
  cb: number;
  px: number;
  py: number;
}

type Mode = "sin" | "cos" | "lines";
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const f3 = (v: number) => fmtNum(v, { digits: 3, fixed: true });
const rad = (d: number) => (d * Math.PI) / 180;

export default function H3FuncDerivAngleStack({ params, onState }: WidgetProps<Params, H3FuncDerivAngleStackState>) {
  const p = withDefaults(params, { mode: "sin" as string, alpha: 30, beta: 45, lock: false as boolean | string[], wrong: true });
  const mode: Mode = p.mode === "cos" || p.mode === "lines" ? p.mode : "sin";
  const maxSum = mode === "lines" ? 85 : 120;
  const [alphaRaw, setAlpha] = useState(() => clamp(roundTo(p.alpha, 5), 5, 80));
  const [betaRaw, setBeta] = useState(() => clamp(roundTo(p.beta, 5), 5, 80));
  // 두 각의 합이 너무 커지면 나중에 움직인 쪽을 줄인다
  const alpha = Math.min(alphaRaw, maxSum - 5);
  const beta = Math.min(betaRaw, maxSum - alpha);
  const sum = alpha + beta;
  const a = rad(alpha), b = rad(beta);
  const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
  const px = Math.cos(a + b), py = Math.sin(a + b);
  useReportState(onState, {
    mode,
    alpha,
    beta,
    sum,
    sinSum: r4(py),
    cosSum: r4(px),
    sa: r4(sa),
    ca: r4(ca),
    sb: r4(sb),
    cb: r4(cb),
    px: r4(px),
    py: r4(py),
  });

  const setA = (v: number) => {
    setAlpha(v);
    if (v + betaRaw > maxSum) setBeta(maxSum - v);
  };
  const setB = (v: number) => {
    setBeta(v);
    if (alphaRaw + v > maxSum) setAlpha(maxSum - v);
  };

  const controls = (
    <>
      {!isLocked(p.lock, "alpha") && <Slider label="각 α" value={alpha} onChange={setA} min={5} max={80} step={5} unit="°" tone="gold" />}
      {!isLocked(p.lock, "beta") && <Slider label="각 β" value={beta} onChange={setB} min={5} max={80} step={5} unit="°" tone="algebra" />}
    </>
  );

  if (mode === "lines") return <LinesView alpha={alpha} beta={beta} controls={controls} />;

  const O: [number, number] = [0, 0];
  const Q: [number, number] = [cb * ca, cb * sa];
  const P: [number, number] = [px, py];
  const C: [number, number] = [px, Q[1]]; // Q에서 가로로, P에서 세로로 만나는 점
  const xMax = 1.3;
  const barX = 1.18;

  return (
    <WidgetFrame
      hint={mode === "sin" ? "α와 β를 바꿔 보세요. P의 높이는 어떤 두 조각으로 나뉘나요?" : "α와 β를 바꿔 보세요. P의 가로 위치는 어떻게 정해지나요?"}
      readout={
        mode === "sin" ? (
          <>
            <Readout label="파랑 조각" tone="function">
              <Tex>{`\\sin\\alpha\\cos\\beta = ${f3(sa * cb)}`}</Tex>
            </Readout>
            <Readout label="초록 조각" tone="geometry">
              <Tex>{`\\cos\\alpha\\sin\\beta = ${f3(ca * sb)}`}</Tex>
            </Readout>
            <Readout label="P의 높이" emphasis>
              <Tex>{`\\sin ${sum}^\\circ = ${f3(py)}`}</Tex>
            </Readout>
            {p.wrong && (
              <Readout label="비교: 그냥 더하면" tone="bad">
                <Tex>{`\\sin ${alpha}^\\circ + \\sin ${beta}^\\circ = ${f3(sa + sb)}`}</Tex>
              </Readout>
            )}
          </>
        ) : (
          <>
            <Readout label="파랑 조각의 가로" tone="function">
              <Tex>{`\\cos\\alpha\\cos\\beta = ${f3(ca * cb)}`}</Tex>
            </Readout>
            <Readout label="초록 조각이 왼쪽으로" tone="geometry">
              <Tex>{`\\sin\\alpha\\sin\\beta = ${f3(sa * sb)}`}</Tex>
            </Readout>
            <Readout label="P의 가로" emphasis>
              <Tex>{`\\cos ${sum}^\\circ = ${f3(px)}`}</Tex>
            </Readout>
          </>
        )
      }
      controls={controls}
    >
      <Stage xMin={-0.62} xMax={xMax} yMin={mode === "cos" ? -0.36 : -0.12} yMax={1.12} grid={{ step: 0.25 }} axes={{ step: 0.5 }} maxHeight={480} label={`α ${alpha}도, β ${beta}도. 점 P의 좌표는 (${f3(px)}, ${f3(py)})`}>
        <Arc center={O} r={1} from={-0.02} to={Math.PI * 0.72} tone="faint" weight={1.5} dashed />
        {/* α 방향(흐린 반직선) */}
        <Segment from={O} to={[1.08 * ca, 1.08 * sa]} tone="faint" weight={1.5} />
        <AngleMark vertex={O} a={[1, 0]} b={Q} radius={34} tex="\alpha" tone="gold" />
        <AngleMark vertex={O} a={Q} b={P} radius={52} tex="\beta" tone="algebra" />
        {/* 그림자(조각의 높이·가로) */}
        {mode === "sin" ? (
          <>
            <Segment from={[Q[0], 0]} to={Q} tone="function" weight={2} dashed />
            <Segment from={Q} to={C} tone="faint" weight={1.5} dashed />
            <Segment from={C} to={P} tone="geometry" weight={2} dashed />
            <AngleMark vertex={P} a={Q} b={C} radius={24} tex="\alpha" tone="gold" />
            <StackBar x={barX} parts={[{ from: 0, to: Q[1], tone: "function" }, { from: Q[1], to: py, tone: "geometry" }]} />
            <Segment from={P} to={[barX, py]} tone="faint" weight={1} dashed />
            <Label x={barX} y={py} place="n" tone="ink" weight="bold">
              {`sin(α+β)`}
            </Label>
          </>
        ) : (
          <>
            <Segment from={[Q[0], 0]} to={Q} tone="faint" weight={1.5} dashed />
            <Segment from={[px, 0]} to={P} tone="faint" weight={1.5} dashed />
            <Segment from={Q} to={C} tone="geometry" weight={2} dashed />
            <Segment from={C} to={P} tone="faint" weight={1.5} dashed />
            <AngleMark vertex={P} a={Q} b={C} radius={24} tex="\alpha" tone="gold" />
            {/* 아래 막대 세 줄: 파랑(Q까지 간 가로) − 초록(왼쪽으로 되돌아간 가로) = 검정(P의 가로) */}
            <Segment from={[px, -0.32]} to={[px, 0]} tone="faint" weight={1} dashed />
            <HBar y={-0.08} from={0} to={Q[0]} tone="function" />
            <HBar y={-0.17} from={px} to={Q[0]} tone="geometry" minus />
            <HBar y={-0.26} from={0} to={px} tone="ink" />
            {/* 이름표는 막대가 없는 빈 쪽에 단다(α+β > 90°이면 P가 y축 왼쪽으로 간다) */}
            <Label x={px >= 0 ? px : Q[0]} y={-0.17} place={px >= 0 ? "w" : "e"} tone="geometry" weight="bold">
              되돌아감
            </Label>
            <Label x={0} y={-0.26} place={px >= 0 ? "w" : "e"} tone="ink" weight="bold">
              cos(α+β)
            </Label>
          </>
        )}
        {/* 반지름 1, 파랑 cos β, 초록 sin β */}
        <Segment from={O} to={P} tone="ink" weight={2.5} />
        <Segment from={O} to={Q} tone="function" weight={5} />
        <Segment from={Q} to={P} tone="geometry" weight={5} />
        <AngleMark vertex={Q} a={O} b={P} radius={12} tone="soft" />
        <Label x={Q[0] * 0.72} y={Q[1] * 0.72} place="se" tone="function" weight="bold">
          cos β
        </Label>
        <Label x={(Q[0] + px) / 2} y={(Q[1] + py) / 2} place="ne" tone="geometry" weight="bold">
          sin β
        </Label>
        <Label x={px / 2} y={py / 2} place="nw" tone="ink">
          1
        </Label>
        <Point x={Q[0]} y={Q[1]} tone="function" radius={4} />
        <Label x={Q[0]} y={Q[1]} place="e" tone="function" weight="bold">
          Q
        </Label>
        <Point x={px} y={py} tone="ink" radius={5} />
        <Label x={px} y={py} place="n" tone="ink" weight="bold">
          P
        </Label>
      </Stage>
    </WidgetFrame>
  );
}

/** 오른쪽에 세운 쌓은 막대(높이 조각) */
function StackBar({ x, parts }: { x: number; parts: { from: number; to: number; tone: "function" | "geometry" }[] }) {
  const s = useStage();
  const w = 14;
  const cx = s.sx(x);
  return (
    <g pointerEvents="none">
      {parts.map((q, i) => {
        const y1 = s.sy(Math.max(q.from, q.to));
        const y2 = s.sy(Math.min(q.from, q.to));
        return <rect key={i} x={cx - w / 2} y={y1} width={w} height={Math.max(0, y2 - y1)} className={q.tone === "function" ? "fill-strand-function" : "fill-strand-geometry"} opacity={0.85} />;
      })}
    </g>
  );
}

/** 아래에 눕힌 막대(가로 조각). minus면 빗금처럼 옅게: 빼는 부분 */
function HBar({ y, from, to, tone, minus = false }: { y: number; from: number; to: number; tone: "function" | "geometry" | "ink"; minus?: boolean }) {
  const s = useStage();
  const h = minus ? 8 : 10;
  const x1 = s.sx(Math.min(from, to));
  const x2 = s.sx(Math.max(from, to));
  const cy = s.sy(y);
  const cls = tone === "function" ? "fill-strand-function" : tone === "geometry" ? "fill-strand-geometry" : "fill-ink";
  return (
    <g pointerEvents="none">
      <rect x={x1} y={cy - h / 2} width={Math.max(0, x2 - x1)} height={h} className={cls} opacity={minus ? 0.95 : 0.8} />
      {minus && x2 - x1 > 18 && (
        <text x={(x1 + x2) / 2} y={cy + 4} textAnchor="middle" className="fill-surface" fontSize={11} fontWeight={700}>
          −
        </text>
      )}
    </g>
  );
}

/** 원점을 지나는 두 직선과 그 사이의 각 β */
function LinesView({ alpha, beta, controls }: { alpha: number; beta: number; controls: ReactNode }) {
  const a = rad(alpha), b = rad(beta);
  const m1 = Math.tan(a), m2 = Math.tan(a + b);
  const X1 = 1.6, Y1 = 2.6;
  return (
    <WidgetFrame
      hint="α와 β를 바꿔 보세요. 두 직선의 기울기로 사이각의 tan를 구할 수 있을까요?"
      readout={
        <>
          <Readout label="파란 직선의 기울기" tone="function">
            <Tex>{`m_1 = \\tan\\alpha = ${f3(m1)}`}</Tex>
          </Readout>
          <Readout label="초록 직선의 기울기" tone="geometry">
            <Tex>{`m_2 = \\tan(\\alpha+\\beta) = ${f3(m2)}`}</Tex>
          </Readout>
          <Readout label="사이각" tone="algebra" emphasis>
            <Tex>{`\\frac{m_2 - m_1}{1 + m_1 m_2} = ${f3((m2 - m1) / (1 + m1 * m2))} = \\tan ${beta}^\\circ`}</Tex>
          </Readout>
        </>
      }
      controls={controls}
    >
      <Stage xMin={-0.3} xMax={X1} yMin={-0.3} yMax={Y1} grid={{ step: 0.5 }} axes={{ step: 0.5 }} maxHeight={460} label={`기울기 ${f3(m1)}인 직선과 기울기 ${f3(m2)}인 직선, 사이각 ${beta}도`}>
        <Line from={[0, 0]} to={[1, m1]} tone="function" weight={3} />
        <Line from={[0, 0]} to={[Math.cos(a + b), Math.sin(a + b)]} tone="geometry" weight={3} />
        <AngleMark vertex={[0, 0]} a={[1, 0]} b={[1, m1]} radius={40} tex="\alpha" tone="gold" />
        <AngleMark vertex={[0, 0]} a={[1, m1]} b={[Math.cos(a + b), Math.sin(a + b)]} radius={60} tex="\beta" tone="algebra" />
        {/* x = 1에서의 높이 = 기울기 */}
        <Segment from={[1, 0]} to={[1, Math.min(m1, Y1)]} tone="function" weight={2} dashed />
        {m2 <= Y1 && <Segment from={[1, m1]} to={[1, m2]} tone="geometry" weight={2} dashed />}
        <Point x={1} y={m1} tone="function" radius={4} />
        <Label x={1} y={m1} place="e" tone="function" weight="bold">
          {`m₁`}
        </Label>
        {m2 <= Y1 && (
          <>
            <Point x={1} y={m2} tone="geometry" radius={4} />
            <Label x={1} y={m2} place="e" tone="geometry" weight="bold">
              {`m₂`}
            </Label>
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
