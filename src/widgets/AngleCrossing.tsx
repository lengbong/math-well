"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Arc,
  DragPoint,
  Label,
  Line,
  Point,
  Ray,
  Readout,
  Stage,
  Toggle,
  WidgetFrame,
  isLocked,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "각과 맞꼭지각",
  description: "반직선을 돌려 예각·직각·둔각·평각을 만들고, 두 직선을 돌려도 맞꼭지각이 늘 같은지 확인해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "vertical"(두 직선과 네 각, 기본) | "angle"(각 AOB 하나와 분류)
 * - a: 첫 손잡이의 방향(도). vertical에서는 직선 AB, angle에서는 반직선 OB. 기본 vertical 20, angle 50
 * - b: 둘째 직선 CD의 방향(도, vertical에서만). 기본 75
 * - step: 손잡이가 맞춰지는 각의 간격(도). 기본 5
 * - showValues: 각의 크기를 처음부터 보일지. 기본 true (끄면 아이가 토글로 켤 수 있다)
 * - lock: true | ["a", "b"] — 잠긴 손잡이는 움직이지 않는다
 *
 * onState
 * - vertical: { mode, a, b, c, d, perpendicular }  (a=∠AOC, b=∠COB, c=∠BOD, d=∠DOA, 도)
 * - angle:    { mode, angle, kind }  kind = "acute" | "right" | "obtuse" | "straight"
 */
type Params = {
  mode?: "vertical" | "angle";
  a?: number;
  b?: number;
  step?: number;
  showValues?: boolean;
  lock?: boolean | string[];
};

export type AngleCrossingState =
  | { mode: "vertical"; a: number; b: number; c: number; d: number; perpendicular: boolean }
  | { mode: "angle"; angle: number; kind: "acute" | "right" | "obtuse" | "straight" };

const R = 2.7;
const O: Vec2 = [0, 0];
const rad = (d: number) => (d * Math.PI) / 180;
const at = (deg: number, r = R): Vec2 => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];
const norm360 = (d: number) => ((d % 360) + 360) % 360;
const round = (v: number, step: number) => Math.round(v / step) * step;
/** 점의 방향(도)을 step 간격으로 */
const degOf = (q: Vec2, step: number) => norm360(round(norm360((Math.atan2(q[1], q[0]) * 180) / Math.PI), step));

/** 원 위 점으로 맞추는 제약: 각을 step 간격으로 맞추고 fix로 마지막 보정 */
function angleConstraint(step: number, fix: (deg: number) => number): Constraint {
  const c = ((p: Vec2) => at(fix(round(norm360((Math.atan2(p[1], p[0]) * 180) / Math.PI), step)))) as Constraint;
  c.along = (p, dir) => {
    const cur = norm360(round(norm360((Math.atan2(p[1], p[0]) * 180) / Math.PI), step));
    let r = fix(cur + dir * step);
    if (norm360(r) === cur) r = fix(cur + 2 * dir * step); // 막힌 칸(겹치는 직선)은 건너뛴다
    return at(r);
  };
  return c;
}

export const angleKind = (x: number) => (x >= 180 ? "straight" : x === 90 ? "right" : x < 90 ? "acute" : "obtuse");
const KIND_KO = { acute: "예각", right: "직각", obtuse: "둔각", straight: "평각" } as const;

export default function AngleCrossing({ params, onState }: WidgetProps<Params, AngleCrossingState>) {
  const p = withDefaults(params, {
    mode: "vertical" as string,
    a: undefined as number | undefined,
    b: 75,
    step: 5,
    showValues: true,
    lock: false as boolean | string[],
  });
  const mode = p.mode === "angle" ? "angle" : "vertical";
  return mode === "angle" ? <AngleMode p={p} onState={onState} /> : <VerticalMode p={p} onState={onState} />;
}

type P = { a: number | undefined; b: number; step: number; showValues: boolean; lock: boolean | string[] };

/* ───────── 각 하나 ───────── */

function AngleMode({ p, onState }: { p: P; onState?: (s: AngleCrossingState) => void }) {
  const step = p.step > 0 ? p.step : 5;
  const fix = (d: number) => Math.min(180, Math.max(step, d > 270 ? step : d));
  const [ang, setAng] = useState(() => fix(round(p.a ?? 50, step)));
  const [show, setShow] = useState(p.showValues);
  const kind = angleKind(ang);
  useReportState(onState, { mode: "angle", angle: ang, kind });
  const B = at(ang);
  const A = at(0);
  const locked = isLocked(p.lock, "a");

  return (
    <WidgetFrame
      hint={locked ? undefined : "점 B를 돌려 보세요"}
      readout={
        <>
          <Readout label="∠AOB" tone="geometry">
            {show ? `${ang}°` : "?"}
          </Readout>
          <Readout tone={kind === "right" ? "good" : "soft"} emphasis={kind === "right" || kind === "straight"}>
            {KIND_KO[kind]}
          </Readout>
        </>
      }
      controls={!p.showValues && <Toggle label="각의 크기 보이기" checked={show} onChange={setShow} />}
    >
      <Stage xMin={-3.6} xMax={3.6} yMin={-0.9} yMax={3.4} maxHeight={340} label={`각 AOB, 크기 ${ang}도, ${KIND_KO[kind]}`}>
        <Ray from={O} to={A} weight={2.5} />
        <Ray from={O} to={B} weight={2.5} tone="geometry" />
        {kind === "straight" ? (
          <>
            <Arc center={O} r={0.5} from={0} to={Math.PI} sector tone="geometry" weight={1.75} />
            <Label x={0} y={0.55} place="n" tone="geometry">{show ? "180°" : "?"}</Label>
          </>
        ) : (
          <AngleMark vertex={O} a={A} b={B} radius={30} tone="geometry" label={show ? `${ang}°` : "?"} />
        )}
        <Point x={0} y={0} />
        <Label x={0} y={0} place="s">O</Label>
        <Point x={A[0]} y={A[1]} />
        <Label x={A[0]} y={A[1]} place="s">A</Label>
        <Label x={B[0]} y={B[1]} place={ang > 100 ? "nw" : "ne"} weight="bold">B</Label>
        <DragPoint
          x={B[0]}
          y={B[1]}
          onChange={(q) => setAng(fix(degOf(q, step)))}
          label="점 B"
          disabled={locked}
          constrain={angleConstraint(step, fix)}
          valueText={() => `각 AOB ${ang}도`}
          tone="geometry"
        />
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 두 직선과 맞꼭지각 ───────── */

/** 두 직선의 방향(0~180)으로 네 각을 구한다. a = 반직선 OA에서 반시계 방향으로 반직선 OC까지 */
function fourAngles(t1: number, t2: number) {
  const d = norm360(t2 - t1) % 180; // OA에서 반시계로 직선 CD까지
  const a = d;
  return { a, b: 180 - a, c: a, d: 180 - a };
}

function VerticalMode({ p, onState }: { p: P; onState?: (s: AngleCrossingState) => void }) {
  const step = p.step > 0 ? p.step : 5;
  const [t1, setT1] = useState(() => norm360(round(p.a ?? 20, step)));
  const [t2, setT2] = useState(() => {
    let v = norm360(round(p.b, step));
    if (norm360(v - norm360(round(p.a ?? 20, step))) % 180 === 0) v = norm360(v + 45);
    return v;
  });
  const [show, setShow] = useState(p.showValues);
  // 두 직선이 겹치지 않게(같은 방향이면 한 칸 밀어 낸다)
  const avoid = (other: number) => (d: number) => {
    const v = norm360(d);
    return norm360(v - other) % 180 === 0 ? norm360(v + step) : v;
  };
  const { a, b, c, d } = fourAngles(t1, t2);
  // 반직선 OC는 OA에서 반시계로 a만큼 돈 쪽
  const tC = t1 + a;
  const A = at(t1), B = at(t1 + 180), C = at(tC), D = at(tC + 180);
  const perpendicular = a === 90;
  useReportState(onState, { mode: "vertical", a, b, c, d, perpendicular });

  const v = (x: number) => (show ? `${x}°` : "?");
  const lockA = isLocked(p.lock, "a"), lockB = isLocked(p.lock, "b");
  // 손잡이: 첫 직선은 t1 쪽 끝(A), 둘째 직선은 t2 쪽 끝(C 또는 D)
  const H1 = at(t1), H2 = at(t2);
  const cIsHandle = norm360(tC) === norm360(t2);

  return (
    <WidgetFrame
      hint={lockA && lockB ? undefined : "두 직선의 끝점을 끌어 돌려 보세요"}
      readout={
        <>
          <Readout label="∠a" tone="geometry">{v(a)}</Readout>
          <Readout label="∠c" tone="geometry">{v(c)}</Readout>
          <Readout label="∠b" tone="gold">{v(b)}</Readout>
          <Readout label="∠d" tone="gold">{v(d)}</Readout>
          {show && <Readout label="∠a + ∠b">180°</Readout>}
          {perpendicular && (
            <Readout tone="good" emphasis>
              수직이에요 · AB ⊥ CD
            </Readout>
          )}
        </>
      }
      controls={!p.showValues && <Toggle label="각의 크기 보이기" checked={show} onChange={setShow} />}
    >
      <Stage
        xMin={-4.4}
        xMax={4.4}
        yMin={-3.2}
        yMax={3.2}
        maxHeight={380}
        label={`두 직선 AB와 CD가 점 O에서 만나요. 각 a ${a}도, 각 b ${b}도, 각 c ${c}도, 각 d ${d}도`}
      >
        <Line from={B} to={A} weight={2.5} />
        <Line from={D} to={C} weight={2.5} tone="soft" />
        <AngleMark vertex={O} a={A} b={C} radius={perpendicular ? 24 : 46} tone={perpendicular ? "good" : "geometry"} label={`a ${v(a)}`} />
        <AngleMark vertex={O} a={C} b={B} radius={perpendicular ? 24 : 34} tone={perpendicular ? "good" : "gold"} label={`b ${v(b)}`} />
        <AngleMark vertex={O} a={B} b={D} radius={perpendicular ? 24 : 46} tone={perpendicular ? "good" : "geometry"} label={`c ${v(c)}`} />
        <AngleMark vertex={O} a={D} b={A} radius={perpendicular ? 24 : 34} tone={perpendicular ? "good" : "gold"} label={`d ${v(d)}`} />
        <Point x={0} y={0} />
        <Label x={0} y={0} place="s" gap={10}>O</Label>
        {[
          [A, "A"],
          [B, "B"],
          [C, "C"],
          [D, "D"],
        ].map(([pt, name]) => {
          const q = pt as Vec2;
          // 선 위가 아니라 선 옆(반시계 쪽 수직 방향)에 이름을 둔다
          const o: Vec2 = [q[0] * 1.04 - (q[1] / R) * 0.3, q[1] * 1.04 + (q[0] / R) * 0.3];
          return (
            <Label key={name as string} x={o[0]} y={o[1]} place="c" weight="bold">
              {name as string}
            </Label>
          );
        })}
        <Point x={B[0]} y={B[1]} tone="ink" />
        <Point x={(cIsHandle ? D : C)[0]} y={(cIsHandle ? D : C)[1]} tone="soft" />
        <DragPoint
          x={H1[0]}
          y={H1[1]}
          onChange={(q) => setT1(avoid(t2)(degOf(q, step)))}
          label="직선 AB의 끝점 A"
          disabled={lockA}
          constrain={angleConstraint(step, avoid(t2))}
          valueText={() => `각 a ${a}도`}
          tone="ink"
        />
        <DragPoint
          x={H2[0]}
          y={H2[1]}
          onChange={(q) => setT2(avoid(t1)(degOf(q, step)))}
          label="직선 CD의 끝점"
          disabled={lockB}
          constrain={angleConstraint(step, avoid(t1))}
          valueText={() => `각 a ${a}도`}
          tone="brand"
        />
      </Stage>
    </WidgetFrame>
  );
}
