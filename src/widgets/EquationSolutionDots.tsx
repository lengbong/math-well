"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Line,
  Point,
  Readout,
  Segmented,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtCoord,
  isLocked,
  texFrac,
  texLinear,
  useReportState,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "방정식의 해 점 찍기",
  description: "미지수가 2개인 일차방정식의 해를 좌표평면에서 찾아 점으로 모으면 직선이 드러나요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - equations: [[a, b, c], …] — 방정식 ax + by + c = 0 들. 기본 [[1, 1, -4]]
 * - eq: 처음 고를 방정식 번호(0부터). 기본 0
 * - rhs: true면 ax + by = (−c) 꼴로 보여 준다. 기본 false(ax + by + c = 0)
 * - start: 탐색 점의 처음 자리. 기본 [0, 0]
 * - lineAfter: 해를 이만큼 찾아야 '수 전체로 넓히기'를 켤 수 있다. 기본 3 (0이면 처음부터)
 * - line: false면 직선으로 넓히는 스위치를 아예 감춘다(해 찾기 퍼즐용). 기본 true
 * - lineOn: 처음부터 직선을 보일지. 기본 false
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["eq"]
 *
 * onState: { eq, a, b, c, probe: [x, y], onSolution, found: [x, y][], foundCount, lineOn }
 *   found는 지금 방정식에서 찾은 정수 해(x가 작은 것부터).
 */
type Params = {
  equations?: number[][];
  eq?: number;
  rhs?: boolean;
  start?: Vec2;
  lineAfter?: number;
  line?: boolean;
  lineOn?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface EquationSolutionDotsState {
  eq: number;
  a: number;
  b: number;
  c: number;
  probe: Vec2;
  onSolution: boolean;
  found: Vec2[];
  foundCount: number;
  lineOn: boolean;
}

type Eq = [number, number, number];
const paren = (v: number) => (v < 0 ? `(${v})` : `${v}`);

/** 문자식의 좌변 ax + by (+ c) */
function lhsTex([a, b, c]: Eq, withC: boolean): string {
  let out = "";
  const add = (coef: number, sym: string) => {
    if (coef === 0) return;
    const mag = Math.abs(coef);
    const body = sym ? (mag === 1 ? sym : `${mag}${sym}`) : `${mag}`;
    out += out ? ` ${coef < 0 ? "-" : "+"} ${body}` : `${coef < 0 ? "-" : ""}${body}`;
  };
  add(a, "x");
  add(b, "y");
  if (withC) add(c, "");
  return out || "0";
}
const eqTex = (e: Eq, rhs: boolean) => (rhs ? `${lhsTex(e, false)} = ${-e[2] === 0 ? 0 : -e[2]}` : `${lhsTex(e, true)} = 0`);

/** 점을 넣어 계산한 좌변 */
function substTex([a, b, c]: Eq, [x, y]: Vec2, withC: boolean): string {
  let out = "";
  const add = (coef: number, val: number | null) => {
    if (coef === 0) return;
    const mag = Math.abs(coef);
    const body = val == null ? `${mag}` : mag === 1 ? (out || coef < 0 ? paren(val) : `${val}`) : `${mag} \\times ${paren(val)}`;
    out += out ? ` ${coef < 0 ? "-" : "+"} ${body}` : `${coef < 0 ? "-" : ""}${body}`;
  };
  add(a, x);
  add(b, y);
  if (withC) add(c, null);
  return out || "0";
}

export default function EquationSolutionDots({ params, onState }: WidgetProps<Params, EquationSolutionDotsState>) {
  const p = withDefaults(params, {
    equations: [[1, 1, -4]] as number[][],
    eq: 0,
    rhs: false,
    start: [0, 0] as number[],
    lineAfter: 3,
    line: true,
    lineOn: false,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const eqs = p.equations.filter((e): e is Eq => Array.isArray(e) && e.length === 3 && e.every((n) => Number.isInteger(n)) && (e[0] !== 0 || e[1] !== 0));
  const list: Eq[] = eqs.length ? eqs : [[1, 1, -4]];
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-6, 6, -6, 6];
  const snap = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const valueOf = (e: Eq, v: Vec2) => e[0] * v[0] + e[1] * v[1] + e[2];
  const i0 = clamp(Math.round(p.eq), 0, list.length - 1);
  const start = snap([Number(p.start[0]) || 0, Number(p.start[1]) || 0]);

  const [ei, setEi] = useState(i0);
  const [probe, setProbe] = useState<Vec2>(start);
  const [foundBy, setFoundBy] = useState<Record<number, Vec2[]>>(() => (valueOf(list[i0], start) === 0 ? { [i0]: [start] } : {}));
  const [lineBy, setLineBy] = useState<Record<number, boolean>>(() => ({ [i0]: p.lineOn }));

  const e = list[ei];
  const [a, b, c] = e;
  const value = valueOf(e, probe);
  const onSolution = value === 0;
  const found = [...(foundBy[ei] ?? [])].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const canLine = found.length >= p.lineAfter;
  const lineOn = p.line && !!lineBy[ei] && (canLine || p.lineOn);

  const collect = (idx: number, v: Vec2) => {
    if (valueOf(list[idx], v) !== 0) return;
    setFoundBy((f) => ((f[idx] ?? []).some((u) => u[0] === v[0] && u[1] === v[1]) ? f : { ...f, [idx]: [...(f[idx] ?? []), v] }));
  };
  const move = (v: Vec2) => {
    const s = snap(v);
    setProbe(s);
    collect(ei, s);
  };
  const changeEq = (idx: number) => {
    setEi(idx);
    collect(idx, probe);
  };

  useReportState(onState, { eq: ei, a, b, c, probe, onSolution, found, foundCount: found.length, lineOn });

  const target = p.rhs ? -c : 0;
  const lhsValue = p.rhs ? value - c : value;
  const expr = substTex(e, probe, !p.rhs);
  // x = 3처럼 넣은 식이 수 하나뿐이면 "2 ≠ 3"으로 짧게
  const subst = expr === String(lhsValue) ? `${expr} ${lhsValue === target ? "=" : "\\neq"} ${target}` : `${expr} = ${lhsValue}${lhsValue === target ? "" : ` \\neq ${target}`}`;
  const solved =
    b === 0 ? `x = ${texFrac(cleanFloat(-c / a))}` : a === 0 ? `y = ${texFrac(cleanFloat(-c / b))}` : texLinear(cleanFloat(-a / b), cleanFloat(-c / b), { frac: true });
  const kind = b === 0 ? "y축에 평행한 직선" : a === 0 ? "x축에 평행한 직선" : "y에 대하여 풀면";

  return (
    <WidgetFrame
      hint="점(●)을 끌거나 격자를 눌러 방정식이 참이 되는 자리를 찾아보세요"
      readout={
        <>
          <Readout label="방정식" tone="algebra">
            <Tex>{eqTex(e, p.rhs)}</Tex>
          </Readout>
          <Readout label={`${josa(fmtCoord(probe), "을/를")} 넣으면`} tone={onSolution ? "good" : "bad"} emphasis>
            <Tex>{subst}</Tex>
            {onSolution ? " 해예요!" : ""}
          </Readout>
          <Readout label="찾은 해">{found.length}개</Readout>
          {lineOn && (
            <Readout label={kind} tone="function" emphasis>
              <Tex>{solved}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {list.length > 1 && !isLocked(p.lock, "eq") && (
            <Segmented label="방정식 고르기" value={ei} onChange={changeEq} tone="algebra" options={list.map((q, i) => ({ value: i, label: <Tex>{eqTex(q, p.rhs)}</Tex>, ariaLabel: `방정식 ${i + 1}` }))} />
          )}
          {p.line && (
          <Toggle
            label={canLine || p.lineOn ? "x, y의 값의 범위를 수 전체로 넓히기" : `해를 ${p.lineAfter}개 찾으면 수 전체로 넓힐 수 있어요`}
            checked={lineOn}
            onChange={(v) => setLineBy((l) => ({ ...l, [ei]: v }))}
            disabled={!(canLine || p.lineOn)}
            tone="function"
          />
          )}
        </>
      }
      footer={found.length > 0 ? <span>찾은 해: {found.map((v) => fmtCoord(v)).join(", ")}</span> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label="좌표평면. 방정식의 해를 점으로 찍어요" onBackgroundPointerDown={(pt) => move(pt)}>
        {lineOn && (b === 0 ? <Line from={[-c / a, 0]} to={[-c / a, 1]} tone="function" weight={2.5} /> : <Line from={[0, -c / b]} to={[1, (-c - a) / b]} tone="function" weight={2.5} />)}
        {found.map((v) => (
          <Point key={`${v[0]},${v[1]}`} x={v[0]} y={v[1]} tone="good" radius={5.5} />
        ))}
        <DragPoint
          x={probe[0]}
          y={probe[1]}
          label="탐색 점"
          tone={onSolution ? "good" : "gold"}
          snap={snap}
          keyStep={1}
          valueText={(v) => `${fmtCoord(v)}, ${onSolution ? "해예요" : "해가 아니에요"}`}
          bubble={(v) => fmtCoord(v)}
          onChange={move}
        />
      </Stage>
    </WidgetFrame>
  );
}
