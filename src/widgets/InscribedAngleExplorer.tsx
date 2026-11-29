"use client";
/**
 * 원주각 탐구(중3 원의 성질): 원 위의 점을 끌어 호 AB에 대한 원주각 ∠APB와 중심각 ∠AOB를 비교한다.
 * - "one": 점 P 하나. 중심각과 원주각, 지름 PQ로 나눠 보기(증명 도우미)
 * - "two": 점 P, Q 두 개. 같은 호에 대한 원주각끼리 비교(서로 다른 호 위에 있으면 합이 180°)
 * - "quad": 원 위의 네 점 A, B, C, D로 만든 사각형(원에 내접하는 사각형)의 마주 보는 두 각의 합
 *
 * params
 * - mode: "one" | "two" | "quad". 기본 "one"
 * - A, B, P, Q: 점의 처음 자리(각, 도, +x축에서 시계 반대 방향). 기본 A 210, B 330, P 100, Q 40
 * - quad: "quad" 모드의 네 점 [A, B, C, D](시계 반대 방향 순서). 기본 [215, 300, 20, 125]
 * - step: 점이 원을 따라 맞춰지는 각 간격(도). 기본 5
 * - central: 중심각 ∠AOB와 반지름 OA, OB를 보일지. 기본 true
 * - proof: 점 P를 지나는 지름 PQ를 처음부터 보일지("one"만). 기본 false
 * - lock: true | ["A", "B", "C", "D", "P", "Q", "central", "proof"] — 점을 고정하거나 토글을 숨긴다
 *
 * onState: { mode, a, b, p, q, central, angP, angQ, sameArc, diameter, quad, sumAC, sumBD, showCentral, proof }
 *   central = 점 P가 없는 쪽 호 AB에 대한 중심각(도, 180°보다 클 수 있음), angP = ∠APB, angQ = ∠AQB,
 *   sameArc = P와 Q가 같은 호 위에 있는지, diameter = 선분 AB가 지름인지,
 *   quad = [∠A, ∠B, ∠C, ∠D](사각형 ABCD의 내각), sumAC = ∠A + ∠C, sumBD = ∠B + ∠D. 각은 소수 넷째 자리까지
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Arc,
  Circle,
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  Toggle,
  WidgetFrame,
  angleDeg,
  fmtNum,
  isLocked,
  onCircle,
  useReportState,
  withDefaults,
  type Place,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원주각과 중심각",
  description: "원 위의 점을 끌어 한 호에 대한 원주각과 중심각을 비교하고, 같은 호에 대한 원주각이 모두 같은지, 지름에 대한 원주각이 몇 도인지 알아봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "one" | "two" | "quad";

type Params = {
  mode?: Mode;
  A?: number;
  B?: number;
  P?: number;
  Q?: number;
  quad?: number[];
  step?: number;
  central?: boolean;
  proof?: boolean;
  lock?: boolean | string[];
};

export type InscribedAngleExplorerState = {
  mode: Mode;
  a: number;
  b: number;
  p: number;
  q: number;
  central: number;
  angP: number;
  angQ: number;
  sameArc: boolean;
  diameter: boolean;
  quad: number[];
  sumAC: number;
  sumBD: number;
  showCentral: boolean;
  proof: boolean;
};

const RAD = Math.PI / 180;
const R = 4;
const O: Vec2 = [0, 0];
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const norm = (deg: number) => ((deg % 360) + 360) % 360;
const angGap = (x: number, y: number) => {
  const g = Math.abs(norm(x) - norm(y));
  return Math.min(g, 360 - g);
};
const ptAt = (deg: number): Vec2 => [R * Math.cos(deg * RAD), R * Math.sin(deg * RAD)];
const angOf = (p: Vec2) => norm(Math.atan2(p[1], p[0]) / RAD);
/** 점 x가 a에서 시계 반대 방향으로 b까지 가는 호 위(양 끝 제외)에 있는지 */
const onArcCCW = (a: number, b: number, x: number) => {
  const span = norm(b - a);
  const rel = norm(x - a);
  return rel > 1e-9 && rel < span - 1e-9;
};
const COMPASS: [Place, number][] = [
  ["e", 0],
  ["ne", 45],
  ["n", 90],
  ["nw", 135],
  ["w", 180],
  ["sw", 225],
  ["s", 270],
  ["se", 315],
];
const placeToward = (deg: number): Place => COMPASS.reduce((best, cur) => (angGap(cur[1], deg) < angGap(best[1], deg) ? cur : best))[0];
function freePlace(avoid: number[]): Place {
  let best: Place = "sw";
  let bestGap = -1;
  for (const [pl, d] of COMPASS) {
    const g = avoid.length ? Math.min(...avoid.map((x) => angGap(x, d))) : 180;
    if (g > bestGap + 1e-9) {
      bestGap = g;
      best = pl;
    }
  }
  return best;
}
const deg1 = (x: number) => `${fmtNum(x, { digits: 1 })}°`;

/** P가 없는 쪽 호 AB: 시작각, 크기(도) */
function arcAway(a: number, b: number, p: number): { from: number; size: number } {
  return onArcCCW(a, b, p) ? { from: b, size: norm(a - b) } : { from: a, size: norm(b - a) };
}

export default function InscribedAngleExplorer({ params, onState }: WidgetProps<Params, InscribedAngleExplorerState>) {
  const p = withDefaults(params, {
    mode: "one" as string,
    A: 210,
    B: 330,
    P: 100,
    Q: 40,
    quad: [215, 300, 20, 125] as number[],
    step: 5,
    central: true,
    proof: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "two" ? "two" : p.mode === "quad" ? "quad" : "one";
  const step = p.step > 0 ? p.step : 5;
  if (mode === "quad") {
    const init = Array.isArray(p.quad) && p.quad.length === 4 && p.quad.every((x) => typeof x === "number") ? p.quad.map(norm) : [215, 300, 20, 125];
    return <Quad init={init} step={step} lock={p.lock} onState={onState} />;
  }
  return <Single mode={mode} init={[norm(p.A), norm(p.B), norm(p.P), norm(p.Q)]} step={step} central0={p.central} proof0={p.proof} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, InscribedAngleExplorerState>["onState"];

function Single({
  mode,
  init,
  step,
  central0,
  proof0,
  lock,
  onState,
}: {
  mode: "one" | "two";
  init: number[];
  step: number;
  central0: boolean;
  proof0: boolean;
  lock: boolean | string[];
  onState: Report;
}) {
  const [ang, setAng] = useState<number[]>(init);
  const [showCentral, setShowCentral] = useState(central0);
  const [proof, setProof] = useState(proof0);
  const keyStep = R * step * RAD;

  const [a, b, pp, qq] = ang;
  const A = ptAt(a), B = ptAt(b), P = ptAt(pp), Q = ptAt(qq);
  const arcP = arcAway(a, b, pp);
  const central = arcP.size;
  const angP = angleDeg(P, A, B);
  const angQ = angleDeg(Q, A, B);
  const sameArc = onArcCCW(a, b, pp) === onArcCCW(a, b, qq);
  const diameter = Math.abs(central - 180) < 1e-6;
  const usesQ = mode === "two";
  const proofOn = mode === "one" && proof;
  const Pd = ptAt(pp + 180);

  useReportState(onState, {
    mode,
    a: r4(a),
    b: r4(b),
    p: r4(pp),
    q: r4(qq),
    central: r4(central),
    angP: r4(angP),
    angQ: usesQ ? r4(angQ) : 0,
    sameArc: usesQ ? sameArc : true,
    diameter,
    quad: [],
    sumAC: 0,
    sumBD: 0,
    showCentral,
    proof: proofOn,
  });

  const names = usesQ ? ["A", "B", "P", "Q"] : ["A", "B", "P"];
  const move = (i: number) => (q: Vec2) => {
    const deg = norm(Math.round(angOf(q) / step) * step);
    if (angGap(deg, ang[i]) < 1e-9) return;
    for (let j = 0; j < names.length; j++) if (j !== i && angGap(deg, ang[j]) < 2 * step - 1e-9) return;
    const n = [...ang];
    n[i] = deg;
    setAng(n);
  };

  const midArc = arcP.from + arcP.size / 2;
  const oAvoid = [midArc];
  if (showCentral) oAvoid.push(a, b);
  if (proofOn) oAvoid.push(pp, pp + 180);
  const tones = { A: "ink", B: "ink", P: "brand", Q: "algebra" } as const;
  const pts = names.map((n, i) => ({ n, i, deg: ang[i], q: ptAt(ang[i]) }));

  return (
    <WidgetFrame
      hint={usesQ ? "점 P와 Q를 원 위에서 끌어 보세요. A, B도 옮길 수 있어요" : "원 위의 점을 끌어 보세요"}
      readout={
        <>
          <Readout label="∠APB" tone="brand" emphasis>{deg1(angP)}</Readout>
          {usesQ && (
            <Readout label="∠AQB" tone="algebra" emphasis>{deg1(angQ)}</Readout>
          )}
          {showCentral && (
            <Readout label={central > 180 + 1e-6 ? "∠AOB (호 쪽, 180°보다 커요)" : "∠AOB"} tone="gold">{deg1(central)}</Readout>
          )}
          {diameter && <Readout tone="good">AB가 지름이에요</Readout>}
          {usesQ && !sameArc && <Readout tone="soft">P와 Q가 서로 다른 호 위에 있어요</Readout>}
        </>
      }
      controls={
        <>
          {!isLocked(lock, "central") && <Toggle label="중심각 보기" checked={showCentral} onChange={setShowCentral} tone="gold" />}
          {mode === "one" && !isLocked(lock, "proof") && <Toggle label="P를 지나는 지름 긋기" checked={proof} onChange={setProof} tone="algebra" />}
        </>
      }
    >
      <Stage xMin={-R - 1.5} xMax={R + 1.5} yMin={-R - 1.5} yMax={R + 1.5} maxHeight={400} label={`원 O 위의 점 A, B, P${usesQ ? ", Q" : ""}. ∠APB ${deg1(angP)}${usesQ ? `, ∠AQB ${deg1(angQ)}` : ""}${showCentral ? `, 중심각 ${deg1(central)}` : ""}`}>
        <Circle center={O} r={R} tone="ink" weight={2} />
        <Arc center={O} r={R} from={arcP.from * RAD} to={(arcP.from + arcP.size) * RAD} tone="gold" weight={5} />
        {showCentral && (
          <>
            <Arc center={O} r={0.75} from={arcP.from * RAD} to={(arcP.from + arcP.size) * RAD} sector tone="gold" weight={1.5} fillOpacity={0.25} />
            <Segment from={O} to={A} tone="gold" weight={2} />
            <Segment from={O} to={B} tone="gold" weight={2} />
          </>
        )}
        {proofOn && (
          <>
            <Segment from={P} to={Pd} tone="algebra" weight={1.75} dashed />
            <Point x={Pd[0]} y={Pd[1]} tone="algebra" radius={4} />
            <Label x={Pd[0]} y={Pd[1]} place={placeToward(pp + 180)} gap={11} tone="algebra" weight="bold">
              Q
            </Label>
          </>
        )}
        {usesQ && (
          <>
            <Segment from={Q} to={A} tone="algebra" weight={2.25} />
            <Segment from={Q} to={B} tone="algebra" weight={2.25} />
            <AngleMark vertex={Q} a={A} b={B} radius={22} tone="algebra" />
          </>
        )}
        <Segment from={P} to={A} tone="brand" weight={2.5} />
        <Segment from={P} to={B} tone="brand" weight={2.5} />
        <AngleMark vertex={P} a={A} b={B} radius={26} tone="brand" />
        <Point x={0} y={0} radius={4} />
        <Label x={0} y={0} place={freePlace(oAvoid)} gap={9} weight="bold">
          O
        </Label>
        {pts.map(({ n, q, deg }) => (
          <Label key={n} x={q[0]} y={q[1]} place={placeToward(deg)} gap={12} tone={tones[n as keyof typeof tones]} weight="bold">
            {n}
          </Label>
        ))}
        {pts.map(({ n, q, i }) =>
          isLocked(lock, n) ? (
            <Point key={n} x={q[0]} y={q[1]} radius={5} tone={tones[n as keyof typeof tones]} />
          ) : (
            <DragPoint
              key={n}
              x={q[0]}
              y={q[1]}
              label={`원 위의 점 ${n}`}
              tone={tones[n as keyof typeof tones]}
              radius={6}
              constrain={onCircle(O, R)}
              keyStep={keyStep}
              onChange={move(i)}
              valueText={() => `∠APB ${deg1(angP)}${usesQ ? `, ∠AQB ${deg1(angQ)}` : ""}`}
            />
          ),
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 원에 내접하는 사각형 ───────── */
function Quad({ init, step, lock, onState }: { init: number[]; step: number; lock: boolean | string[]; onState: Report }) {
  const [ang, setAng] = useState<number[]>(init);
  const keyStep = R * step * RAD;
  const V = ang.map(ptAt);
  const names = ["A", "B", "C", "D"];
  const inner = V.map((v, i) => angleDeg(v, V[(i + 3) % 4], V[(i + 1) % 4]));
  const sumAC = inner[0] + inner[2];
  const sumBD = inner[1] + inner[3];
  useReportState(onState, {
    mode: "quad",
    a: r4(ang[0]),
    b: r4(ang[1]),
    p: 0,
    q: 0,
    central: 0,
    angP: 0,
    angQ: 0,
    sameArc: true,
    diameter: false,
    quad: inner.map(r4),
    sumAC: r4(sumAC),
    sumBD: r4(sumBD),
    showCentral: false,
    proof: false,
  });
  const minGap = Math.max(15, 3 * step);
  const move = (i: number) => (q: Vec2) => {
    const deg = norm(Math.round(angOf(q) / step) * step);
    if (angGap(deg, ang[i]) < 1e-9) return;
    const prev = ang[(i + 3) % 4], next = ang[(i + 1) % 4];
    // 순서를 지키며 이웃과 너무 가까워지지 않게
    if (!onArcCCW(prev, next, deg) || angGap(deg, prev) < minGap || angGap(deg, next) < minGap) return;
    const n = [...ang];
    n[i] = deg;
    setAng(n);
  };
  const tones = ["gold", "algebra", "gold", "algebra"] as const;
  return (
    <WidgetFrame
      hint="네 꼭짓점을 원 위에서 끌어 사각형의 모양을 바꿔 보세요"
      readout={
        <>
          <Readout label="∠A" tone="gold">{deg1(inner[0])}</Readout>
          <Readout label="∠C" tone="gold">{deg1(inner[2])}</Readout>
          <Readout label="∠A + ∠C" tone="good" emphasis>{deg1(sumAC)}</Readout>
          <Readout label="∠B" tone="algebra">{deg1(inner[1])}</Readout>
          <Readout label="∠D" tone="algebra">{deg1(inner[3])}</Readout>
          <Readout label="∠B + ∠D" tone="good" emphasis>{deg1(sumBD)}</Readout>
        </>
      }
    >
      <Stage xMin={-R - 1.5} xMax={R + 1.5} yMin={-R - 1.5} yMax={R + 1.5} maxHeight={400} label={`원에 내접하는 사각형 ABCD. ∠A + ∠C ${deg1(sumAC)}, ∠B + ∠D ${deg1(sumBD)}`}>
        <Circle center={O} r={R} tone="ink" weight={2} />
        <Polygon points={V} tone="ink" weight={2.5} fillTone="geometry" fillOpacity={0.08} />
        {V.map((v, i) => (
          <AngleMark key={i} vertex={v} a={V[(i + 3) % 4]} b={V[(i + 1) % 4]} radius={22} tone={tones[i]} />
        ))}
        <Point x={0} y={0} radius={3.5} tone="soft" />
        <Label x={0} y={0} place="sw" gap={8} tone="soft" weight="bold">
          O
        </Label>
        {V.map((v, i) => (
          <Label key={i} x={v[0]} y={v[1]} place={placeToward(ang[i])} gap={12} tone={tones[i]} weight="bold">
            {names[i]}
          </Label>
        ))}
        {V.map((v, i) =>
          isLocked(lock, names[i]) ? (
            <Point key={i} x={v[0]} y={v[1]} radius={5} />
          ) : (
            <DragPoint key={i} x={v[0]} y={v[1]} label={`꼭짓점 ${names[i]}`} tone={tones[i]} radius={6} constrain={onCircle(O, R)} keyStep={keyStep} onChange={move(i)} />
          ),
        )}
      </Stage>
    </WidgetFrame>
  );
}
