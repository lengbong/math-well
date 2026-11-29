"use client";
/**
 * 원의 방정식(고1 공통수학2).
 * - "locus": 점 P를 격자 위에서 끌며 중심까지의 거리의 제곱 (x − a)² + (y − b)²을 잰다.
 *   값이 r²과 같아지는 자리마다 점이 남고, 남은 점들이 원 모양으로 늘어선다.
 * - "build": 중심을 끌고 반지름을 바꿔 원을 만들며 표준형·일반형 식이 어떻게 바뀌는지 본다.
 *
 * params
 * - mode: "locus" | "build". 기본 "locus"
 * - center: 중심 [a, b](정수). 기본 [0, 0]
 * - r: 반지름(정수). 기본 5
 * - P: "locus"에서 점 P의 처음 자리. 기본 [2, 1]
 * - showCircle: "locus"에서 원을 처음부터 그릴지. 기본 false
 * - form: "build"의 식 "standard" | "general" | "both". 기본 "both"
 * - showEquation: "build"에서 식과 중심·반지름을 보일지. 기본 true(퍼즐에서는 false)
 * - marks: "build"에서 원이 지나야 할 점 [[x, y], …](초록 고리)
 * - view: 무대 반 폭(−view ~ view). 기본 8
 * - lock: true | ["center", "r", "circle"]  ("circle" = 원 그리기 스위치)
 *
 * onState: { mode, a, b, r, P, d2, on, found, total, shown, throughMarks }
 *   d2 = (x − a)² + (y − b)², on = P가 원 위에 있는지, found = 찾아서 남긴 점의 수, total = 찾을 수 있는 격자점의 수
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  inBox,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원의 방정식 만들기",
  description: "중심에서 거리가 같은 점을 하나씩 찾아 원을 만들고, 중심과 반지름이 식의 어디에 들어가는지 봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "locus" | "build";
type Params = {
  mode?: Mode;
  center?: number[];
  r?: number;
  P?: number[];
  showCircle?: boolean;
  form?: "standard" | "general" | "both";
  showEquation?: boolean;
  marks?: number[][];
  view?: number;
  lock?: boolean | string[];
};

export interface CircleLocusEquationState {
  mode: Mode;
  a: number;
  b: number;
  r: number;
  P: Vec2;
  d2: number;
  on: boolean;
  found: number;
  total: number;
  shown: boolean;
  throughMarks: boolean;
}

/** (x - a) 꼴. a = 0이면 x */
const shiftTex = (v: string, a: number) => (a === 0 ? v : `(${v} ${a > 0 ? "-" : "+"} ${Math.abs(a)})`);
const sqTex = (v: string, a: number) => `${shiftTex(v, a)}^2`;
const standardTex = (a: number, b: number, r2: number) => `${sqTex("x", a)} + ${sqTex("y", b)} = ${r2}`;
const term = (c: number, v: string) => (c === 0 ? "" : ` ${c > 0 ? "+" : "-"} ${Math.abs(c) === 1 && v ? "" : Math.abs(c)}${v}`);
const generalTex = (a: number, b: number, r2: number) => `x^2 + y^2${term(-2 * a, "x")}${term(-2 * b, "y")}${term(a * a + b * b - r2, "")} = 0`;
/** 수를 식에 넣을 때: 음수는 괄호 */
const sub = (x: number, a: number) => (a === 0 ? `${x < 0 ? `(${x})` : x}` : `(${x} ${a > 0 ? "-" : "+"} ${Math.abs(a)})`);

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function CircleLocusEquation({ params, onState }: WidgetProps<Params, CircleLocusEquationState>) {
  const p = withDefaults(params, {
    mode: "locus" as string,
    center: [0, 0] as number[],
    r: 5,
    P: [2, 1] as number[],
    showCircle: false,
    form: "both" as string,
    showEquation: true,
    marks: [] as number[][],
    view: 8,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "build" ? "build" : "locus";
  const V = clamp(Math.round(p.view), 5, 12);
  const pair = (v: number[], d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number") ? [Math.round(v[0]), Math.round(v[1])] : d);
  const [C, setC] = useState<Vec2>(() => pair(p.center, [0, 0]));
  const [r, setR] = useState(() => clamp(Math.round(p.r), 1, V - 1));
  const [P, setP] = useState<Vec2>(() => pair(p.P, [2, 1]));
  const [shown, setShown] = useState(p.showCircle || mode === "build");
  const [found, setFound] = useState<string[]>([]);

  const [a, b] = C;
  const r2 = r * r;
  const dx = P[0] - a, dy = P[1] - b;
  const d2 = dx * dx + dy * dy;
  const on = d2 === r2;
  const lim = V - 1;
  let total = 0;
  for (let x = -lim; x <= lim; x++) for (let y = -lim; y <= lim; y++) if ((x - a) ** 2 + (y - b) ** 2 === r2) total++;
  const marks = p.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => (m[0] - a) ** 2 + (m[1] - b) ** 2 === r2;
  const throughMarks = marks.length > 0 && marks.every(hit);

  useReportState(onState, { mode, a, b, r, P, d2, on, found: found.length, total, shown, throughMarks });

  const moveP = (q: Vec2) => {
    setP(q);
    if ((q[0] - a) ** 2 + (q[1] - b) ** 2 === r2) {
      const k = `${q[0]},${q[1]}`;
      setFound((f) => (f.includes(k) ? f : [...f, k]));
    }
  };

  const stage = { xMin: -V, xMax: V, yMin: -V, yMax: V };

  if (mode === "build") {
    const form = p.form === "standard" || p.form === "general" ? p.form : "both";
    return (
      <WidgetFrame
        hint={isLocked(p.lock, "center") ? "반지름을 바꿔 보세요" : "중심(●)을 끌고 반지름을 바꿔 보세요"}
        readout={
          (p.showEquation || marks.length > 0) && (
          <>
            {p.showEquation && form !== "general" && (
              <Readout tone="geometry" emphasis>
                <Tex>{standardTex(a, b, r2)}</Tex>
              </Readout>
            )}
            {p.showEquation && form !== "standard" && (
              <Readout label={form === "both" ? "펼치면" : undefined} tone="algebra">
                <Tex>{generalTex(a, b, r2)}</Tex>
              </Readout>
            )}
            {p.showEquation && (
              <>
                <Readout label="중심">{`(${fmtNum(a)}, ${fmtNum(b)})`}</Readout>
                <Readout label="반지름">{fmtNum(r)}</Readout>
              </>
            )}
            {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 모두 지나요!</Readout> : <Readout label="초록 점">아직 다 지나지 않아요</Readout>)}
          </>
          )
        }
        controls={!isLocked(p.lock, "r") && <Slider label="반지름" value={r} onChange={setR} min={1} max={V - 2} step={1} tone="geometry" />}
      >
        <Stage {...stage} grid={{ step: 1 }} axes maxHeight={440} label={`좌표평면 위의 원. 중심 (${a}, ${b}), 반지름 ${r}`}>
          <Clip>
            <Circle center={C} r={r} tone="geometry" weight={2.5} fill fillOpacity={0.07} />
          </Clip>
          {marks.map((m, i) => (
            <Point key={i} x={m[0]} y={m[1]} tone="good" radius={6} hollow />
          ))}
          {isLocked(p.lock, "center") ? (
            <Point x={a} y={b} tone="geometry" radius={5} />
          ) : (
            <DragPoint x={a} y={b} label="원의 중심" tone="geometry" radius={7} snap={1} constrain={inBox(-lim, lim, -lim, lim)} onChange={setC} bubble valueText={(q) => `x ${fmtNum(q[0])}, y ${fmtNum(q[1])}`} />
          )}
        </Stage>
      </WidgetFrame>
    );
  }

  const cmp = d2 < r2 ? "작아요. P는 원 안쪽이에요" : "커요. P는 원 바깥이에요";
  const corner: Vec2 = [P[0], b];
  return (
    <WidgetFrame
      hint="점 P(●)를 끌어 중심에서 거리가 꼭 반지름만큼인 자리를 찾아보세요"
      readout={
        <>
          <Readout label="P" tone="brand">{`(${fmtNum(P[0])}, ${fmtNum(P[1])})`}</Readout>
          <Readout label="거리의 제곱" tone={on ? "good" : "algebra"} emphasis={on}>
            <Tex>{`${sub(P[0], a)}^2 + ${sub(P[1], b)}^2 = ${d2}`}</Tex>
          </Readout>
          <Readout label="반지름의 제곱">
            <Tex>{`${r}^2 = ${r2}`}</Tex>
          </Readout>
          <Readout tone={on ? "good" : "soft"}>{on ? `같아요! P는 중심에서 꼭 ${r}만큼 떨어져 있어요` : `${r2}보다 ${cmp}`}</Readout>
          <Readout label="찾은 점" tone="good">{`${found.length}개`}</Readout>
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "r") && (
            <Slider
              label="반지름"
              value={r}
              onChange={(v) => {
                setR(v);
                setFound([]);
              }}
              min={1}
              max={V - 2}
              step={1}
              tone="geometry"
            />
          )}
          {!isLocked(p.lock, "circle") && <Toggle label="원 그리기" checked={shown} onChange={setShown} tone="geometry" />}
        </>
      }
    >
      <Stage {...stage} grid={{ step: 1 }} axes maxHeight={440} label={`좌표평면. 중심 (${a}, ${b}), 점 P (${P[0]}, ${P[1]}), 거리의 제곱 ${d2}, 반지름의 제곱 ${r2}`}>
        {shown && (
          <Clip>
            <Circle center={C} r={r} tone="geometry" weight={2} opacity={0.8} />
          </Clip>
        )}
        {(dx !== 0 || dy !== 0) && (
          <>
            {dx !== 0 && <Segment from={C} to={corner} tone="algebra" weight={2} dashed />}
            {dy !== 0 && <Segment from={corner} to={P} tone="algebra" weight={2} dashed />}
            <Segment from={C} to={P} tone={on ? "good" : "brand"} weight={2.5} />
          </>
        )}
        {found.map((k) => {
          const [x, y] = k.split(",").map(Number);
          return <Point key={k} x={x} y={y} tone="good" radius={5} />;
        })}
        <Point x={a} y={b} tone="geometry" radius={5} />
        {(a !== 0 || b !== 0) && (
          <Label x={a} y={b} place={dx >= 0 ? "sw" : "se"} gap={9} tone="geometry" weight="bold">
            C
          </Label>
        )}
        <DragPoint x={P[0]} y={P[1]} label="점 P" tone={on ? "good" : "brand"} radius={7} snap={1} constrain={inBox(-lim, lim, -lim, lim)} onChange={moveP} bubble />
      </Stage>
    </WidgetFrame>
  );
}
