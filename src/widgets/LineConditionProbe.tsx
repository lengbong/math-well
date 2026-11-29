"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { DragPoint, Label, Line, Point, Readout, Segment, Slider, Stage, Tex, WidgetFrame, clamp, cleanFloat, fmtCoord, fmtFrac, fmtSigned, gcd, isLocked, roundTo, texFrac, toFraction, useReportState, withDefaults, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선 위의 점 가려내기",
  description: "탐색 점을 끌어 좌표를 직선의 방정식에 넣어 봐요. 식이 참이 되는 점만 직선 위에 놓여요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "pointSlope"(기본) — 한 점 A와 기울기 m. 식 y − y₁ = m(x − x₁)
 *         "general" — 계수 a, b, c. 식 ax + by + c = 0 (b = 0이면 y축에 평행한 직선)
 * - a: 점 A [x, y](pointSlope). 기본 [1, 2].  m: 기울기. 기본 2.  mRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5]
 * - coef: [a, b, c](general). 기본 [1, 1, -2].  coefRange: [최소, 최대]. 기본 [-6, 6]
 * - probe: 탐색 점 P의 처음 자리(0.5 간격). 기본 [3, 3].  noProbe: true면 탐색 점을 두지 않는다
 * - targets: [[x, y], …] — 표시해 둘 점(퍼즐용). 직선이 지나는 개수가 hits
 * - showEquation: 식을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["a", "m", "coef", "probe"]
 *
 * onState: { mode, a: [x, y]|null, m: number|null, line: [A, B, C]|null, vertical, probe: [x, y]|null, value: number|null, onLine, hits }
 *   line = 직선을 Ax + By + C = 0으로 쓴 정수 계수(서로소, 첫 0 아닌 계수가 양수). 직선이 아니면 null
 *   value = pointSlope에서는 (y − y₁) − m(x − x₁), general에서는 ax + by + c (탐색 점의 좌표를 넣은 값)
 */
type Mode = "pointSlope" | "general";
type Params = {
  mode?: Mode;
  a?: Vec2;
  m?: number;
  mRange?: [number, number, number];
  coef?: [number, number, number];
  coefRange?: [number, number];
  probe?: Vec2;
  noProbe?: boolean;
  targets?: Vec2[];
  showEquation?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface LineConditionProbeState {
  mode: Mode;
  a: Vec2 | null;
  m: number | null;
  line: [number, number, number] | null;
  vertical: boolean;
  probe: Vec2 | null;
  value: number | null;
  onLine: boolean;
  hits: number;
}

/** 변의 이름표 자리: 변이 좌표축을 가로지르면 축의 눈금 숫자를 피해 더 긴 쪽의 가운데로 */
const clearMid = (a: number, b: number) => (a * b < 0 ? (Math.abs(a) > Math.abs(b) ? a / 2 : b / 2) : (a + b) / 2);
const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((k) => typeof k === "number" && Number.isFinite(k)) ? [v[0], v[1]] : d);

/** 정수 계수로, 서로소로, 첫 0 아닌 계수를 양수로 */
function normalize(A: number, B: number, C: number): [number, number, number] | null {
  if (A === 0 && B === 0) return null;
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1;
  const sign = (A !== 0 ? A : B) < 0 ? -1 : 1;
  return [cleanFloat((sign * A) / g), cleanFloat((sign * B) / g), cleanFloat((sign * C) / g)];
}
/** ax + by + c 꼴(tex). 계수 1은 숨긴다 */
function texGeneral(a: number, b: number, c: number): string {
  let out = "";
  const add = (k: number, sym: string) => {
    if (k === 0) return;
    const mag = Math.abs(k);
    const body = sym ? (mag === 1 ? sym : `${mag}${sym}`) : `${mag}`;
    out += out ? ` ${k < 0 ? "-" : "+"} ${body}` : `${k < 0 ? "-" : ""}${body}`;
  };
  add(a, "x");
  add(b, "y");
  add(c, "");
  return out || "0";
}
const par = (v: number) => (v < 0 ? `(${texFrac(v)})` : texFrac(v));
/** x − x₁ 꼴 */
const minus = (sym: string, v: number) => (v === 0 ? sym : `${sym} ${v < 0 ? "+" : "-"} ${Math.abs(v)}`);

export default function LineConditionProbe({ params, onState }: WidgetProps<Params, LineConditionProbeState>) {
  const pr = withDefaults(params, {
    mode: "pointSlope" as string,
    a: [1, 2] as number[],
    m: 2,
    mRange: [-3, 3, 0.5] as number[],
    coef: [1, 1, -2] as number[],
    coefRange: [-6, 6] as number[],
    probe: [3, 3] as number[],
    noProbe: false,
    targets: undefined as number[][] | undefined,
    showEquation: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode: Mode = pr.mode === "general" ? "general" : "pointSlope";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const mR: [number, number, number] = pr.mRange.length === 3 && pr.mRange[1] > pr.mRange[0] && pr.mRange[2] > 0 ? [pr.mRange[0], pr.mRange[1], pr.mRange[2]] : [-3, 3, 0.5];
  const cR: [number, number] = pr.coefRange.length === 2 && pr.coefRange[1] > pr.coefRange[0] ? [Math.round(pr.coefRange[0]), Math.round(pr.coefRange[1])] : [-6, 6];
  const lk = (k: string) => isLocked(pr.lock, k);
  const fit = (v: Vec2, step = 1): Vec2 => [clamp(roundTo(v[0], step), xMin, xMax), clamp(roundTo(v[1], step), yMin, yMax)];
  const targets: Vec2[] = (pr.targets ?? []).map((t) => vec(t, [0, 0]));
  const c0 = pr.coef.length === 3 ? pr.coef : [1, 1, -2];
  const inC = (v: number) => clamp(Math.round(v), cR[0], cR[1]);

  const [A, setA] = useState<Vec2>(() => fit(vec(pr.a, [1, 2])));
  const [m, setM] = useState(() => clamp(roundTo(pr.m, mR[2], mR[0]), mR[0], mR[1]));
  const [ca, setCa] = useState(() => inC(c0[0]));
  const [cb, setCb] = useState(() => inC(c0[1]));
  const [cc, setCc] = useState(() => inC(c0[2]));
  const [P, setP] = useState<Vec2>(() => fit(vec(pr.probe, [3, 3]), 0.5));
  const hasProbe = !pr.noProbe;

  // 직선: La·x + Lb·y + Lc = 0
  let La: number, Lb: number, Lc: number;
  if (mode === "pointSlope") {
    const f = toFraction(m, 100);
    La = f.n;
    Lb = -f.d;
    Lc = cleanFloat(f.d * A[1] - f.n * A[0]);
  } else {
    La = ca;
    Lb = cb;
    Lc = cc;
  }
  const line = normalize(La, Lb, Lc);
  const vertical = !!line && Lb === 0;
  const at = (q: Vec2) => cleanFloat(La * q[0] + Lb * q[1] + Lc);
  const hits = line ? targets.filter((t) => Math.abs(at(t)) < 1e-9).length : 0;
  const lhs = cleanFloat(P[1] - A[1]);
  const run = cleanFloat(P[0] - A[0]);
  const rhs = cleanFloat(m * run);
  const value = !hasProbe ? null : mode === "pointSlope" ? cleanFloat(lhs - rhs) : at(P);
  const onLine = hasProbe && !!line && Math.abs(value as number) < 1e-9;

  useReportState(onState, { mode, a: mode === "pointSlope" ? A : null, m: mode === "pointSlope" ? m : null, line, vertical, probe: hasProbe ? P : null, value, onLine, hits });

  // 직선 위 두 점(그리기용)
  const n2 = La * La + Lb * Lb;
  const base: Vec2 = n2 ? [(-Lc * La) / n2, (-Lc * Lb) / n2] : [0, 0];
  const far: Vec2 = [base[0] + Lb, base[1] - La];
  const eqTex = mode === "pointSlope" ? `${minus("y", A[1])} = ${m === 1 ? "" : m === -1 ? "-" : texFrac(m)}${A[0] === 0 ? "x" : `(${minus("x", A[0])})`}` : `${texGeneral(ca, cb, cc)} = 0`;
  const slopeText = !line ? "" : vertical ? "없어요" : fmtFrac(cleanFloat(-La / Lb));
  const corner: Vec2 = [P[0], A[1]];

  return (
    <WidgetFrame
      hint={hasProbe ? "탐색 점 P(●)를 끌어 좌표를 식에 넣어 보세요" : mode === "pointSlope" ? "점 A를 끌고 기울기를 바꿔 보세요" : "계수 a, b, c를 바꿔 보세요"}
      readout={
        <>
          {pr.showEquation && (
            <Readout label="직선의 방정식" tone="function">
              <Tex>{eqTex}</Tex>
            </Readout>
          )}
          {mode === "general" && line && pr.showEquation && (
            <Readout label="기울기" tone={vertical ? "bad" : undefined}>
              {slopeText}
            </Readout>
          )}
          {mode === "general" && !line && <Readout tone="bad">a와 b가 모두 0이면 직선이 아니에요</Readout>}
          {hasProbe && mode === "pointSlope" && (
            <>
              <Readout label="좌변" tone="geometry">
                <Tex>{`${texFrac(P[1])} - ${par(A[1])} = ${texFrac(lhs)}`}</Tex>
              </Readout>
              <Readout label="우변" tone="gold">
                <Tex>{`${texFrac(m)} \\times ${par(run)} = ${texFrac(rhs)}`}</Tex>
              </Readout>
            </>
          )}
          {hasProbe && mode === "general" && line && (
            <Readout label="P의 좌표를 넣은 값" tone="brand">
              <Tex>{`${ca === 0 ? "" : `${ca} \\times ${par(P[0])}`}${ca !== 0 && cb !== 0 ? " + " : ""}${cb === 0 ? "" : `${par(cb)} \\times ${par(P[1])}`}${cc === 0 ? "" : ` ${cc < 0 ? "-" : "+"} ${Math.abs(cc)}`} = ${texFrac(value as number)}`}</Tex>
            </Readout>
          )}
          {hasProbe &&
            line &&
            (onLine ? (
              <Readout tone="good" emphasis>
                식이 참이에요. P는 직선 위의 점이에요
              </Readout>
            ) : (
              <Readout label="P는">직선 밖의 점이에요</Readout>
            ))}
          {targets.length > 0 && (
            <Readout label="지나는 표시 점" tone={hits === targets.length ? "good" : undefined} emphasis={hits === targets.length}>
              {`${hits}개 / ${targets.length}개`}
            </Readout>
          )}
        </>
      }
      controls={
        mode === "pointSlope" ? (
          !lk("m") ? (
            <Slider label="기울기 m" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} format={(v) => fmtFrac(v)} tone="function" />
          ) : undefined
        ) : !lk("coef") ? (
          <>
            <Slider label="a" value={ca} onChange={setCa} min={cR[0]} max={cR[1]} step={1} tone="function" />
            <Slider label="b" value={cb} onChange={setCb} min={cR[0]} max={cR[1]} step={1} tone="function" />
            <Slider label="c" value={cc} onChange={setCc} min={cR[0]} max={cR[1]} step={1} tone="function" />
          </>
        ) : undefined
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label="좌표평면 위의 직선과 탐색 점 P">
        {line && <Line from={base} to={far} tone="function" weight={2.5} />}
        {hasProbe && mode === "pointSlope" && (run !== 0 || lhs !== 0) && (
          <>
            {run !== 0 && <Segment from={A} to={corner} tone="gold" weight={2.5} />}
            {lhs !== 0 && <Segment from={corner} to={P} tone="geometry" weight={2.5} />}
            {run !== 0 && (
              <Label x={clearMid(A[0], P[0])} y={A[1]} place={lhs >= 0 ? "s" : "n"} gap={A[1] === 0 && lhs >= 0 ? 24 : 7} tone="gold" size={13} weight="bold">
                {fmtSigned(run)}
              </Label>
            )}
            {lhs !== 0 && (
              <Label x={P[0]} y={clearMid(A[1], P[1])} place={run >= 0 ? "e" : "w"} gap={P[0] === 0 && run < 0 ? 24 : 7} tone="geometry" size={13} weight="bold">
                {fmtSigned(lhs)}
              </Label>
            )}
          </>
        )}
        {targets.map((t, i) => (
          <g key={i} pointerEvents="none">
            <Point x={t[0]} y={t[1]} tone="gold" radius={8} hollow />
            <Point x={t[0]} y={t[1]} tone="gold" radius={2.5} />
          </g>
        ))}
        {mode === "pointSlope" &&
          (lk("a") ? <Point x={A[0]} y={A[1]} tone="function" radius={6} /> : <DragPoint x={A[0]} y={A[1]} label="점 A" tone="function" snap={1} bubble={(v) => `A${fmtCoord(v)}`} valueText={(v) => `A${fmtCoord(v)}`} onChange={(v) => setA(fit(v))} />)}
        {mode === "pointSlope" && (
          <Label x={A[0]} y={A[1]} place={m >= 0 ? "nw" : "sw"} gap={12} tone="function" size={13} weight="bold">
            {`A${fmtCoord(A)}`}
          </Label>
        )}
        {hasProbe &&
          (lk("probe") ? (
            <Point x={P[0]} y={P[1]} tone={onLine ? "good" : "brand"} radius={6} />
          ) : (
            <DragPoint x={P[0]} y={P[1]} label="탐색 점 P" tone={onLine ? "good" : "brand"} snap={0.5} keyStep={0.5} bubble={(v) => `P${fmtCoord(v)}`} valueText={(v) => `P${fmtCoord(v)}`} onChange={(v) => setP(fit(v, 0.5))} />
          ))}
        {hasProbe && (
          <Label x={P[0]} y={P[1]} place={mode === "pointSlope" && m >= 0 ? "se" : "ne"} gap={12} tone={onLine ? "good" : "brand"} size={13} weight="bold">
            {`P${fmtCoord(P)}`}
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}
