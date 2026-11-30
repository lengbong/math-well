"use client";
/**
 * 사인법칙과 코사인법칙(고2 대수, 삼각함수).
 *
 * - "sine": 반지름 R인 원(외접원) 위에 꼭짓점 A, B, C. 꼭짓점을 원을 따라 옮겨도 a ÷ sin A는 늘 지름 2R이다.
 *   "지름 그리기"를 켜면 B에서 지름 BA'을 긋는다. 같은 호 BC 위의 원주각이라 ∠A' = ∠A(또는 180° − ∠A),
 *   지름 위의 원주각이라 ∠BCA' = 90°. 그래서 a = 2R × sin A.
 * - "cosine": 두 변 b, c와 그 끼인각 A를 정한다. C에서 AB(또는 그 연장선)에 수선 CH를 내리면
 *   보라 가로 AH = b cos A, 파란 높이 CH = b sin A. 직각삼각형 CHB에 피타고라스 정리를 쓰면
 *   a² = (c − b cos A)² + (b sin A)² = b² + c² − 2bc cos A. A = 90°이면 피타고라스 정리 그대로.
 *
 * params
 * - mode: "sine" | "cosine". 기본 "sine"
 * - sine: R(기본 2), rSlider(기본 false), pos: 꼭짓점 A, B, C의 원 위 자리(도, 5° 단위. 기본 [110, 215, 325]),
 *   diameter(지름 그리기 처음 상태, 기본 false), allRatios(세 비 모두, 기본 false), lock: ["A","B","C","R"]
 * - cosine: b, c(기본 3, 5), A(끼인각, 도, 5° 단위, 기본 60), max(변의 최댓값, 기본 6), lock: ["b","c","A"]
 *
 * onState
 * - sine: { mode, R, A, B, C, a, b, c, ratioA, ratioB, ratioC, twoR, diameter }  (A, B, C = 삼각형의 각, 도)
 * - cosine: { mode, b, c, A, a, a2, cosA }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  angleDeg,
  dist,
  fmtNum,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";
import { clean } from "./H2TrigShared";

export const meta: WidgetMeta = {
  title: "외접원과 수선: 사인법칙·코사인법칙",
  description: "외접원 위에서 꼭짓점을 옮겨도 a ÷ sin A는 지름 2R로 같아요. 수선을 내려 피타고라스 정리를 넓히면 코사인법칙이 돼요.",
  strand: "geometry",
  lab: true,
};

type Params = {
  mode?: "sine" | "cosine";
  R?: number;
  rSlider?: boolean;
  pos?: number[];
  diameter?: boolean;
  allRatios?: boolean;
  b?: number;
  c?: number;
  A?: number;
  max?: number;
  lock?: boolean | string[];
};

export type H2TrigTriangleLawState =
  | { mode: "sine"; R: number; A: number; B: number; C: number; a: number; b: number; c: number; ratioA: number; ratioB: number; ratioC: number; twoR: number; diameter: boolean }
  | { mode: "cosine"; b: number; c: number; A: number; a: number; a2: number; cosA: number };

const n2 = (v: number) => fmtNum(v, { digits: 2 });
const n3 = (v: number) => fmtNum(v, { digits: 3 });
const rad = (d: number) => (d * Math.PI) / 180;

export default function H2TrigTriangleLaw({ params, onState }: WidgetProps<Params, H2TrigTriangleLawState>) {
  const p = withDefaults(params, {
    mode: "sine" as string,
    R: 2,
    rSlider: false,
    pos: [110, 215, 325] as number[],
    diameter: false,
    allRatios: false,
    b: 3,
    c: 5,
    A: 60,
    max: 6,
    lock: false as boolean | string[],
  });
  if (p.mode === "cosine") return <Cosine b0={p.b} c0={p.c} A0={p.A} max={p.max} lock={p.lock} onState={onState} />;
  const pos = Array.isArray(p.pos) && p.pos.length === 3 ? p.pos : [110, 215, 325];
  return <Sine R0={p.R} rSlider={p.rSlider} pos0={pos} diam0={p.diameter} all={p.allRatios} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, H2TrigTriangleLawState>["onState"];

/* ───────── 사인법칙: 외접원 ───────── */

const STEP = 5;
const norm = (d: number) => ((Math.round(d) % 360) + 360) % 360;

function Sine({ R0, rSlider, pos0, diam0, all, lock, onState }: { R0: number; rSlider: boolean; pos0: number[]; diam0: boolean; all: boolean; lock: boolean | string[]; onState: Report }) {
  const [R, setR] = useState(R0);
  const [pos, setPos] = useState<number[]>(pos0.map(norm));
  const [diam, setDiam] = useState(diam0);
  const at = (d: number): Vec2 => [R * Math.cos(rad(d)), R * Math.sin(rad(d))];
  const [A, B, C] = pos.map(at);
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const angA = angleDeg(A, B, C);
  const angB = angleDeg(B, C, A);
  const angC = angleDeg(C, A, B);
  const sinA = Math.sin(rad(angA));
  const ratio = (s: number, ang: number) => clean(s / Math.sin(rad(ang)), 6);
  useReportState(onState, {
    mode: "sine",
    R,
    A: clean(angA, 6),
    B: clean(angB, 6),
    C: clean(angC, 6),
    a: clean(a, 6),
    b: clean(b, 6),
    c: clean(c, 6),
    ratioA: ratio(a, angA),
    ratioB: ratio(b, angB),
    ratioC: ratio(c, angC),
    twoR: 2 * R,
    diameter: diam,
  });

  const A2: Vec2 = [-B[0], -B[1]]; // B의 맞은편 끝(지름 BA')
  // "2R = …" 글자 자리: 지름 BA′ 옆 후보들 가운데 변·보조선·꼭짓점 이름에서 가장 먼 곳
  const twoRAt: Vec2 = (() => {
    const ux = (A2[0] - B[0]) / (2 * R);
    const uy = (A2[1] - B[1]) / (2 * R);
    const nx = -uy;
    const ny = ux;
    const off = R * (0.13 + 0.2 * Math.abs(nx)); // 글자가 가로로 길어, 지름이 세로에 가까울수록 더 띄운다
    const segs: [Vec2, Vec2][] = [[A, B], [B, C], [C, A], [A2, C]];
    const toSeg = (q: Vec2, [s0, s1]: [Vec2, Vec2]) => {
      const dx = s1[0] - s0[0];
      const dy = s1[1] - s0[1];
      const L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((q[0] - s0[0]) * dx + (q[1] - s0[1]) * dy) / L2));
      return Math.hypot(q[0] - s0[0] - t * dx, q[1] - s0[1] - t * dy);
    };
    let best: Vec2 = [B[0] * 0.3 + A2[0] * 0.7, B[1] * 0.3 + A2[1] * 0.7];
    let bestScore = -1;
    for (const t of [0.7, 0.3, 0.55, 0.45, 0.82, 0.18]) {
      for (const sd of [1, -1]) {
        const q: Vec2 = [B[0] + ux * 2 * R * t + nx * off * sd, B[1] + uy * 2 * R * t + ny * off * sd];
        const score = Math.min(...segs.map((sg) => toSeg(q, sg)), Math.hypot(q[0], q[1]) + 0.05 * R, ...[A, B, C, A2].map((v) => Math.hypot(q[0] - v[0], q[1] - v[1]) - 0.1 * R));
        if (score > bestScore + 1e-9) {
          bestScore = score;
          best = q;
        }
      }
    }
    return best;
  })();

  const move = (i: number) => (q: Vec2) => {
    const d = norm(Math.round(((Math.atan2(q[1], q[0]) * 180) / Math.PI) / STEP) * STEP);
    // 다른 꼭짓점과 10° 안으로 겹치지 않게
    if (pos.some((o, j) => j !== i && Math.min(Math.abs(o - d), 360 - Math.abs(o - d)) < 10)) return;
    setPos((ps) => ps.map((o, j) => (j === i ? d : o)));
  };
  const onRing: Constraint = Object.assign(
    (q: Vec2): Vec2 => {
      const d = Math.round(((Math.atan2(q[1], q[0]) * 180) / Math.PI) / STEP) * STEP;
      return at(d);
    },
    {
      along: (q: Vec2, dir: 1 | -1): Vec2 => {
        const d = Math.round(((Math.atan2(q[1], q[0]) * 180) / Math.PI) / STEP) * STEP + dir * STEP;
        return at(d);
      },
    },
  );
  const out = (P: Vec2, k = 0.42): Vec2 => [P[0] * (1 + k / R), P[1] * (1 + k / R)];
  const V = (rSlider ? 3 : R) + 0.9;
  const names = ["A", "B", "C"];
  return (
    <WidgetFrame
      hint="꼭짓점을 원을 따라 끌어 보세요. 분홍 비는 어떻게 될까요?"
      readout={
        <>
          <Readout label="a (변 BC)" tone="data">
            {n2(a)}
          </Readout>
          <Readout label="∠A">{`${fmtNum(angA, { digits: 1 })}°`}</Readout>
          <Readout label="sin A">{n3(sinA)}</Readout>
          <Readout label="a ÷ sin A" tone="data" emphasis>
            {n2(a / sinA)}
          </Readout>
          <Readout label="지름 2R" tone="geometry" emphasis>
            {n2(2 * R)}
          </Readout>
          {all && (
            <>
              <Readout label="b ÷ sin B" tone="brand">
                {n2(b / Math.sin(rad(angB)))}
              </Readout>
              <Readout label="c ÷ sin C" tone="gold">
                {n2(c / Math.sin(rad(angC)))}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          <Toggle label="지름 BA′ 그리기" checked={diam} onChange={setDiam} tone="geometry" />
          {rSlider && !isLocked(lock, "R") && <Slider label="외접원의 반지름 R" value={R} onChange={setR} min={1} max={3} step={0.5} format={n2} tone="geometry" />}
        </>
      }
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} maxHeight={380} label={`반지름 ${n2(R)}인 외접원과 삼각형 ABC. a = ${n2(a)}, A = ${fmtNum(angA, { digits: 1 })}°`}>
        <Circle center={[0, 0]} r={R} tone="soft" weight={1.75} />
        <Point x={0} y={0} tone="soft" radius={3} />
        <Label x={0} y={0} place="se" tone="soft" size={12}>
          O
        </Label>
        <Polygon points={[A, B, C]} tone="ink" weight={1.5} fillTone="faint" fillOpacity={0.08} />
        <Segment from={C} to={A} tone="brand" weight={3} />
        <Segment from={A} to={B} tone="gold" weight={3} />
        <Segment from={B} to={C} tone="data" weight={5} />
        <Label x={(B[0] + C[0]) / 2} y={(B[1] + C[1]) / 2} place={(B[1] + C[1]) / 2 > 0 ? "n" : "s"} tone="data" size={14} weight="bold">
          a
        </Label>
        <AngleMark vertex={A} a={B} b={C} tone="data" radius={22} right={false} />
        {diam && (
          <>
            <Segment from={B} to={A2} tone="geometry" weight={3.5} />
            <Segment from={A2} to={C} tone="geometry" weight={2} dashed />
            <AngleMark vertex={A2} a={B} b={C} tone="data" radius={22} right={false} />
            <AngleMark vertex={C} a={B} b={A2} tone="geometry" radius={12} />
            <Point x={A2[0]} y={A2[1]} tone="geometry" radius={4.5} />
            <Label x={out(A2)[0]} y={out(A2)[1]} place="c" tone="geometry" size={14} weight="bold">
              A′
            </Label>
            <Label x={twoRAt[0]} y={twoRAt[1]} place="c" tone="geometry" size={13} weight="bold">
              {`2R = ${n2(2 * R)}`}
            </Label>
          </>
        )}
        {[A, B, C].map((P, i) => (
          <Label key={names[i]} x={out(P)[0]} y={out(P)[1]} place="c" tone="ink" size={15} weight="bold">
            {names[i]}
          </Label>
        ))}
        {[A, B, C].map((P, i) =>
          isLocked(lock, names[i]) ? (
            <Point key={i} x={P[0]} y={P[1]} tone="ink" radius={4.5} />
          ) : (
            <DragPoint key={i} x={P[0]} y={P[1]} onChange={move(i)} constrain={onRing} tone="ink" label={`꼭짓점 ${names[i]}`} valueText={() => `원 위 ${pos[i]}° 자리`} />
          ),
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 코사인법칙: 수선 내리기 ───────── */

/** √ 꼴: 49 → "7", 19 → "√19", 정수가 아니면 소수 */
function rootText(sq: number): string {
  const r = Math.sqrt(sq);
  if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
  if (Math.abs(sq - Math.round(sq)) < 1e-9) return `√${Math.round(sq)} ≈ ${n2(r)}`;
  return n2(r);
}

function Cosine({ b0, c0, A0, max, lock, onState }: { b0: number; c0: number; A0: number; max: number; lock: boolean | string[]; onState: Report }) {
  const [b, setB] = useState(b0);
  const [c, setC] = useState(c0);
  const [A, setA] = useState(A0);
  const cosA = clean(Math.cos(rad(A)));
  const sinA = clean(Math.sin(rad(A)));
  const a2 = clean(b * b + c * c - 2 * b * c * cosA, 9);
  const a = Math.sqrt(a2);
  useReportState(onState, { mode: "cosine", b, c, A, a: clean(a, 9), a2, cosA });

  const PA: Vec2 = [0, 0];
  const PB: Vec2 = [c, 0];
  const PC: Vec2 = [b * cosA, b * sinA];
  const H: Vec2 = [b * cosA, 0];
  const hb = c - b * cosA; // HB(부호 있는 가로)
  // 무대는 b, c에만 맞춘다(A를 바꾸는 동안 크기가 출렁이지 않게)
  const xMin = -b - 0.8;
  const xMax = Math.max(b, c) + 0.9;
  const cosTxt = (v: number) => (v < 0 ? `(${n3(v)})` : n3(v));
  return (
    <WidgetFrame
      hint="두 변 b, c와 끼인각 A를 바꿔 보세요. 분홍 변 a는 얼마일까요?"
      readout={
        <>
          <Readout label="보라 AH = b cos A" tone="algebra">
            {`${n2(b)} × ${cosTxt(cosA)} = ${n2(b * cosA)}`}
          </Readout>
          <Readout label="파란 CH = b sin A" tone="function">
            {`${n2(b)} × ${n3(sinA)} = ${n2(b * sinA)}`}
          </Readout>
          <Readout label="a² = b² + c² − 2bc cos A" tone="data" emphasis>
            {`${n2(b * b)} + ${n2(c * c)} − ${n2(2 * b * c)} × ${cosTxt(cosA)} = ${n2(a2)}`}
          </Readout>
          <Readout label="a" tone="data" emphasis>
            {rootText(a2)}
          </Readout>
          <Readout label="피타고라스와의 차이 b² + c² − a²">{n2(b * b + c * c - a2)}</Readout>
        </>
      }
      controls={
        <>
          {!isLocked(lock, "A") && <Slider label="끼인각 A" value={A} onChange={setA} min={5} max={175} step={5} unit="°" tone="data" marks={[90]} />}
          {!isLocked(lock, "b") && <Slider label="변 b (AC)" value={b} onChange={setB} min={1} max={max} step={1} tone="brand" />}
          {!isLocked(lock, "c") && <Slider label="변 c (AB)" value={c} onChange={setC} min={1} max={max} step={1} tone="gold" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={-1.1} yMax={b + 0.7} maxHeight={360} grid label={`b = ${b}, c = ${c}, 끼인각 ${A}°인 삼각형. a = ${rootText(a2)}`}>
        <Segment from={[xMin, 0]} to={[xMax, 0]} tone="faint" weight={1} dashed />
        <Polygon points={[PA, PB, PC]} tone="ink" weight={0} fillTone="data" fillOpacity={0.06} />
        {/* 수선과 그 발 */}
        <Segment from={H} to={PC} tone="function" weight={4} dashed={false} />
        {Math.abs(b * cosA) > 1e-9 && <Segment from={PA} to={H} tone="algebra" weight={5} />}
        {A !== 90 && <AngleMark vertex={H} a={[H[0] + (hb >= 0 ? 1 : -1), 0]} b={PC} tone="function" radius={11} />}
        <Segment from={PA} to={PB} tone="gold" weight={3} />
        <Segment from={PA} to={PC} tone="brand" weight={3} />
        <Segment from={PB} to={PC} tone="data" weight={5} />
        <AngleMark vertex={PA} a={PB} b={PC} tone="data" radius={24} right={A === 90} />
        {/* 수선의 발 H가 가까이 오면 "c = …"를 변의 왼쪽 부분으로 옮겨 H와 떼어 놓는다 */}
        <Label x={Math.abs(H[0] - c * 0.78) < c * 0.25 ? c * 0.32 : c * 0.78} y={0} place="s" gap={14} tone="gold" size={14} weight="bold">
          {`c = ${c}`}
        </Label>
        <SideBName C={PC} c={c} text={`b = ${b}`} />
        <Label x={(PB[0] + PC[0]) / 2} y={(PB[1] + PC[1]) / 2} place="ne" tone="data" size={15} weight="bold">
          a
        </Label>
        <LegNames ah={b * cosA} ch={b * sinA} c={c} />
        {[
          [PA, "A", cosA >= 0 ? "sw" : "se"],
          [PB, "B", "se"],
          [PC, "C", "n"],
        ].map(([P, nm, pl]) => (
          <Label key={nm as string} x={(P as Vec2)[0]} y={(P as Vec2)[1]} place={pl as "sw"} tone="ink" size={15} weight="bold">
            {nm as string}
          </Label>
        ))}
        {A !== 90 && (
          <Label x={H[0]} y={0} place={cosA >= 0 ? "s" : "sw"} gap={cosA >= 0 ? 8 : 14} tone="function" size={13} weight="bold">
            H
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/**
 * 수선의 두 조각 이름 "b cos A"(보라 AH), "b sin A"(파란 CH). 좁은 화면에서 변·다른 이름과 겹치지 않게
 * 들어갈 자리가 있을 때만 그림 안에 쓴다(없으면 값 표시줄의 "보라 AH = b cos A", "파란 CH = b sin A"가 알려 준다).
 * A = (0, 0), H = (ah, 0), C = (ah, ch), B = (c, 0).
 */
function LegNames({ ah, ch, c }: { ah: number; ch: number; c: number }) {
  const s = useStage();
  const W = 56; // 이름 한 개의 폭(px, 12px 굵은 글씨)
  const ux = s.unitX;
  const uy = s.unitY;
  const acute = ah >= 0;
  // b cos A: 예각이면 AH 위쪽(삼각형 안, 높이 22px 자리에서 폭이 W 이상일 때), 둔각이면 연장선 아래
  const insideW = acute && ch > 1e-9 ? Math.abs(ah) * ux * (1 - 22 / (ch * uy)) : 0;
  const showCos = acute ? insideW >= W + 14 : Math.abs(ah) * ux >= W;
  // b sin A: CH의 가운데 높이에서 오른쪽(변 a까지) 또는 왼쪽(변 b까지)에 자리가 있을 때
  const roomE = acute ? ((c - ah) / 2) * ux : 0;
  const roomW = acute ? (ah / 2) * ux : Infinity;
  const tall = ch * uy >= 30;
  const sinPlace: "e" | "w" | null = !tall ? null : roomE >= W + 12 ? "e" : roomW >= W + 12 && !(showCos && ch * uy < 70) ? "w" : null;
  return (
    <>
      {showCos && (
        <Label x={acute ? ah * 0.62 : ah / 2} y={0} place={acute ? "n" : "s"} tone="algebra" size={12} weight="bold">
          b cos A
        </Label>
      )}
      {sinPlace && (
        <Label x={ah} y={ch / 2} place={sinPlace} tone="function" size={12} weight="bold">
          b sin A
        </Label>
      )}
    </>
  );
}

/**
 * 변 b(AC)의 이름. 예각이면 변의 왼쪽 위(삼각형 밖). 둔각이면 C가 A의 왼쪽 위라 그 자리에 수선 CH가 있으므로,
 * 직각삼각형 HAC 안에 자리가 있으면 그 안에, 없으면 삼각형 ABC 안쪽(변의 오른쪽 위)에 쓴다.
 * 둔각이 커서 변 b와 변 a 사이가 좁으면(글자가 변 a에 걸친다) 그리지 않는다. 값은 아래 '변 b (AC)' 슬라이더에 있다.
 */
function SideBName({ C, c, text }: { C: Vec2; c: number; text: string }) {
  const s = useStage();
  if (C[0] >= 0) {
    return (
      <Label x={C[0] / 2} y={C[1] / 2} place="nw" tone="brand" size={14} weight="bold">
        {text}
      </Label>
    );
  }
  const fits = (Math.abs(C[0]) / 2) * s.unitX >= 60 && C[1] * s.unitY >= 60;
  if (fits) {
    return (
      <Label x={C[0] / 2} y={C[1] / 2} place="sw" gap={4} tone="brand" size={14} weight="bold">
        {text}
      </Label>
    );
  }
  // 글자를 놓을 자리(변 b의 0.45 지점)에서 위쪽 변 a까지의 세로 틈
  const x0 = C[0] * 0.45;
  const room = ((C[1] * (c - x0)) / (c - C[0]) - C[1] * 0.45) * s.unitY;
  if (room < 26) return null;
  return (
    <Label x={x0} y={C[1] * 0.45} place="ne" gap={5} tone="brand" size={14} weight="bold">
      {text}
    </Label>
  );
}
