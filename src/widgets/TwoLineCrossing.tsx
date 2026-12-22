"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtCoord,
  fmtFrac,
  isLocked,
  onVertical,
  roundTo,
  texFrac,
  texLinear,
  useReportState,
  withDefaults,
  type Tone,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "두 직선의 교점",
  description: "두 일차방정식의 그래프를 함께 그려, 두 식을 모두 만족하는 점이 어디인지, 평행하거나 겹치면 어떻게 되는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - l1, l2: 직선. [a, b]는 y = ax + b, [A, B, C]는 Ax + By = C (B ≠ 0).
 *           잠긴 직선은 준 꼴 그대로 식을 보여 준다. 기본 [1, 1], [-1, 3]
 * - lock: true | ["l1", "l2"] — 잠기지 않은 직선은 슬라이더와 y축 위 손잡이로 바꾼다
 * - aRange, bRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5], [-5, 5, 1]
 * - probe: 탐색 점(끌어서 두 식에 넣어 보는 점)을 둘지. 기본 true.  probeStart: 처음 자리. 기본 [0, 0]
 * - showIntersection: 교점과 해의 개수를 바로 보여 줄지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - names: { x, y } 축 이름
 *
 * onState: { a1, b1, a2, b2, kind: "one"|"none"|"many", ix: number|null, iy: number|null,
 *            probe: [x, y]|null, on1, on2, onBoth }
 */
type Params = {
  l1?: number[];
  l2?: number[];
  lock?: boolean | string[];
  aRange?: [number, number, number];
  bRange?: [number, number, number];
  probe?: boolean;
  probeStart?: Vec2;
  showIntersection?: boolean;
  view?: [number, number, number, number];
  names?: { x?: string; y?: string };
};

export interface TwoLineCrossingState {
  a1: number;
  b1: number;
  a2: number;
  b2: number;
  kind: "one" | "none" | "many";
  ix: number | null;
  iy: number | null;
  probe: Vec2 | null;
  on1: boolean;
  on2: boolean;
  onBoth: boolean;
}

type Spec = { a: number; b: number; std: [number, number, number] | null };
const parse = (v: number[], d: [number, number]): Spec => {
  const ok = Array.isArray(v) && v.every((n) => typeof n === "number" && Number.isFinite(n));
  if (ok && v.length === 3 && v[1] !== 0) return { a: cleanFloat(-v[0] / v[1]), b: cleanFloat(v[2] / v[1]), std: [v[0], v[1], v[2]] };
  if (ok && v.length === 2) return { a: v[0], b: v[1], std: null };
  return { a: d[0], b: d[1], std: null };
};
const range3 = (v: number[], d: [number, number, number]): [number, number, number] => (v.length === 3 && v[1] > v[0] && v[2] > 0 ? [v[0], v[1], v[2]] : d);
const paren = (v: number) => (v < 0 ? `(${texFrac(v)})` : texFrac(v));

/** Ax + By 꼴 좌변. vals를 주면 숫자를 넣은 식 */
function stdLhs([A, B]: [number, number, number], vals?: Vec2): string {
  let out = "";
  const add = (coef: number, sym: string, val?: number) => {
    if (coef === 0) return;
    const mag = Math.abs(coef);
    const body = val === undefined ? (mag === 1 ? sym : `${mag}${sym}`) : mag === 1 ? (out || coef < 0 ? paren(val) : texFrac(val)) : `${mag} \\times ${paren(val)}`;
    out += out ? ` ${coef < 0 ? "-" : "+"} ${body}` : `${coef < 0 ? "-" : ""}${body}`;
  };
  add(A, "x", vals?.[0]);
  add(B, "y", vals?.[1]);
  return out || "0";
}

export default function TwoLineCrossing({ params, onState }: WidgetProps<Params, TwoLineCrossingState>) {
  const p = withDefaults(params, {
    l1: [1, 1] as number[],
    l2: [-1, 3] as number[],
    lock: false as boolean | string[],
    aRange: [-3, 3, 0.5] as number[],
    bRange: [-5, 5, 1] as number[],
    probe: true,
    probeStart: [0, 0] as number[],
    showIntersection: true,
    view: [-6, 6, -6, 6] as number[],
    names: {} as { x?: string; y?: string },
  });
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-6, 6, -6, 6];
  const aR = range3(p.aRange, [-3, 3, 0.5]);
  const bR = range3(p.bRange, [-5, 5, 1]);
  const s1 = parse(p.l1, [1, 1]);
  const s2 = parse(p.l2, [-1, 3]);
  const lock1 = isLocked(p.lock, "l1");
  const lock2 = isLocked(p.lock, "l2");
  const qa = (v: number) => clamp(roundTo(v, aR[2], aR[0]), aR[0], aR[1]);
  const qb = (v: number) => clamp(roundTo(v, bR[2], bR[0]), bR[0], bR[1]);
  const snapP = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];

  // 잠긴 직선은 준 값 그대로(분수 기울기도 허용), 풀린 직선은 슬라이더 눈금에 맞춘다
  const [a1, setA1] = useState(() => (lock1 ? s1.a : qa(s1.a)));
  const [b1, setB1] = useState(() => (lock1 ? s1.b : qb(s1.b)));
  const [a2, setA2] = useState(() => (lock2 ? s2.a : qa(s2.a)));
  const [b2, setB2] = useState(() => (lock2 ? s2.b : qb(s2.b)));
  const [probe, setProbe] = useState<Vec2>(() => snapP([Number(p.probeStart[0]) || 0, Number(p.probeStart[1]) || 0]));

  const eps = 1e-9;
  const kind: "one" | "none" | "many" = Math.abs(a1 - a2) > eps ? "one" : Math.abs(b1 - b2) > eps ? "none" : "many";
  const ix = kind === "one" ? cleanFloat((b2 - b1) / (a1 - a2)) : null;
  const iy = ix == null ? null : cleanFloat(a1 * ix + b1);
  const on1 = p.probe && Math.abs(a1 * probe[0] + b1 - probe[1]) < eps;
  const on2 = p.probe && Math.abs(a2 * probe[0] + b2 - probe[1]) < eps;
  const onBoth = on1 && on2;

  useReportState(onState, { a1, b1, a2, b2, kind, ix, iy, probe: p.probe ? probe : null, on1, on2, onBoth });

  const lines: { n: string; a: number; b: number; std: Spec["std"]; locked: boolean; tone: Tone; on: boolean; setA: (v: number) => void; setB: (v: number) => void }[] = [
    { n: "①", a: a1, b: b1, std: lock1 ? s1.std : null, locked: lock1, tone: "function", on: on1, setA: setA1, setB: setB1 },
    { n: "②", a: a2, b: b2, std: lock2 ? s2.std : null, locked: lock2, tone: "algebra", on: on2, setA: setA2, setB: setB2 },
  ];
  const eqTex = (l: (typeof lines)[number]) => (l.std ? `${stdLhs(l.std)} = ${texFrac(l.std[2])}` : texLinear(l.a, l.b, { frac: true }));
  /** 탐색 점을 넣어 본 식 */
  const substTex = (l: (typeof lines)[number]) => {
    if (l.std) {
      const v = cleanFloat(l.std[0] * probe[0] + l.std[1] * probe[1]);
      return `${stdLhs(l.std, probe)} = ${texFrac(v)}${l.on ? "" : ` \\neq ${texFrac(l.std[2])}`}`;
    }
    const v = cleanFloat(l.a * probe[0] + l.b);
    const coef = l.a === 1 ? "" : l.a === -1 ? "-" : `${texFrac(l.a)} \\times `;
    const xPart = l.a === 1 ? texFrac(probe[0]) : paren(probe[0]);
    const bPart = l.b === 0 ? "" : ` ${l.b < 0 ? "-" : "+"} ${texFrac(Math.abs(l.b))}`;
    const expr = l.a === 0 ? texFrac(l.b) : `${coef}${xPart}${bPart}`;
    const tail = l.on || expr === texFrac(v) ? "" : ` = ${texFrac(v)}`;
    return `${texFrac(probe[1])} ${l.on ? "=" : "\\neq"} ${expr}${tail}`;
  };
  const ixVisible = ix != null && iy != null && ix >= xMin && ix <= xMax && iy >= yMin && iy <= yMax;
  const xName = p.names.x || "x";
  const yName = p.names.y || "y";

  return (
    <WidgetFrame
      hint={p.probe ? "점(●)을 끌어 두 식을 모두 참이 되게 하는 자리를 찾아보세요" : "슬라이더나 y축 위의 점으로 직선을 움직여 보세요"}
      readout={
        <>
          {lines.map((l) => (
            <Readout key={l.n} label={l.n} tone={l.tone}>
              <Tex>{eqTex(l)}</Tex>
            </Readout>
          ))}
          {p.probe &&
            lines.map((l) => (
              <Readout key={`s${l.n}`} label={`${l.n}에 ${josa(fmtCoord(probe), "을/를")} 넣으면`} tone={l.on ? "good" : "bad"} emphasis>
                <Tex>{substTex(l)}</Tex>
              </Readout>
            ))}
          {p.probe && onBoth && (
            <Readout tone="good" emphasis>
              두 식을 모두 만족해요!
            </Readout>
          )}
          {p.showIntersection &&
            (kind === "one" && ix != null && iy != null ? (
              <Readout label="교점 = 연립방정식의 해" tone="good" emphasis>
                <Tex>{`x = ${texFrac(ix)},\\ y = ${texFrac(iy)}`}</Tex>
              </Readout>
            ) : kind === "none" ? (
              <Readout label="평행" tone="bad" emphasis>
                만나지 않아요 → 해가 없어요
              </Readout>
            ) : (
              <Readout label="일치" tone="gold" emphasis>
                완전히 겹쳐요 → 해가 무수히 많아요
              </Readout>
            ))}
        </>
      }
      controls={
        lock1 && lock2 ? undefined : (
          <>
            {lines
              .filter((l) => !l.locked)
              .map((l) => (
                <div key={l.n} className="flex flex-wrap items-end gap-x-6 gap-y-3">
                  <Slider label={`${l.n} 기울기`} value={l.a} onChange={l.setA} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} tone={l.tone} />
                  <Slider label={`${l.n} y절편`} value={l.b} onChange={l.setB} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone={l.tone} />
                </div>
              ))}
          </>
        )
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes={{ xLabel: xName, yLabel: yName }} label="좌표평면 위의 두 직선" onBackgroundPointerDown={p.probe ? (pt) => setProbe(snapP(pt)) : undefined}>
        {lines.map((l) => (
          <Line key={l.n} from={[0, l.b]} to={[1, l.a + l.b]} tone={l.tone} weight={kind === "many" && l.n === "②" ? 5 : 2.5} opacity={kind === "many" && l.n === "②" ? 0.35 : 1} dashed={false} />
        ))}
        {lines.map((l) => {
          // 직선 이름표: 화면 안에 보이는 오른쪽 끝 근처
          const xs = [xMax - 0.8, xMax - 2, xMin + 0.8, xMin + 2, 0];
          const x = xs.find((v) => l.a * v + l.b > yMin + 0.6 && l.a * v + l.b < yMax - 0.6);
          if (x === undefined) return null;
          return (
            <Label key={`n${l.n}`} x={x} y={l.a * x + l.b} place={l.n === "①" ? "n" : "s"} gap={8} tone={l.tone} size={14} weight="bold">
              {l.n}
            </Label>
          );
        })}
        {p.showIntersection && ixVisible && ix != null && iy != null && (
          <>
            <Point x={ix} y={iy} tone="good" radius={6} />
            <Label x={ix} y={iy} place="e" gap={12} tone="good" size={13} weight="bold">
              {`(${fmtFrac(ix)}, ${fmtFrac(iy)})`}
            </Label>
          </>
        )}
        {lines
          .filter((l) => !l.locked)
          .map((l) => (
            <DragPoint
              key={`h${l.n}`}
              x={0}
              y={l.b}
              label={`${l.n} y절편 손잡이`}
              tone={l.tone}
              constrain={onVertical(0, bR[0], bR[1])}
              snap={(pt) => [0, qb(pt[1])]}
              keyStep={bR[2]}
              valueText={() => `y절편 ${fmtFrac(l.b)}`}
              bubble={() => `(0, ${fmtFrac(l.b)})`}
              onChange={(pt) => l.setB(qb(pt[1]))}
            />
          ))}
        {p.probe && (
          <DragPoint
            x={probe[0]}
            y={probe[1]}
            label="탐색 점"
            tone={onBoth ? "good" : "gold"}
            snap={snapP}
            keyStep={1}
            valueText={(v) => `${fmtCoord(v)}${onBoth ? ", 두 식을 모두 만족해요" : ""}`}
            bubble={(v) => fmtCoord(v)}
            onChange={(v) => setProbe(snapP(v))}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}
