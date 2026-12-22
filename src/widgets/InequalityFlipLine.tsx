"use client";
/**
 * 부등호 뒤집기 수직선: 두 수 a, b의 양쪽에 같은 수를 더하고·빼고·곱하고·나눈다.
 * 위 수직선(처음)과 아래 수직선(결과)을 선으로 이어, 음수를 곱하거나 나눌 때만
 * 두 선이 엇갈리며 좌우가 뒤바뀌는 것(= 부등호 방향이 바뀜)을 보게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Readout,
  Segmented,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  isLocked,
  onHorizontal,
  texFrac,
  texParen,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "부등호 뒤집기 수직선",
  description: "두 수의 양쪽에 같은 수를 더하고 빼고 곱하고 나누면서, 언제 부등호 방향이 바뀌는지 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - a, b: 처음 두 수(−4 ~ 4의 정수). 기본 2, 4
 * - op: "add" | "sub" | "mul" | "div". 기본 "add"
 * - k: 양쪽에 똑같이 쓸 수(−3 ~ 3의 정수). 기본 2
 * - lock: true | ["a", "b", "op", "k"]
 *
 * onState: { a, b, op, k, ra, rb, before, after, flipped }
 *   ra, rb = 결과(0으로 나누면 null), before/after = "<" | ">" | "=", flipped = 방향이 반대로 바뀜
 */
export type FlipOp = "add" | "sub" | "mul" | "div";
type Rel = "<" | ">" | "=";
type Params = { a?: number; b?: number; op?: FlipOp; k?: number; lock?: boolean | string[] };
export interface InequalityFlipState {
  a: number;
  b: number;
  op: FlipOp;
  k: number;
  ra: number | null;
  rb: number | null;
  before: Rel;
  after: Rel | null;
  flipped: boolean;
}

const LIM = 4;
const KLIM = 3;
const RANGE = 12.8;
const OPS: FlipOp[] = ["add", "sub", "mul", "div"];
const OP_TEX: Record<FlipOp, string> = { add: "+", sub: "-", mul: "\\times", div: "\\div" };
const rel = (x: number, y: number): Rel => (x < y ? "<" : x > y ? ">" : "=");
const apply = (v: number, op: FlipOp, k: number) =>
  op === "add" ? v + k : op === "sub" ? v - k : op === "mul" ? v * k : k === 0 ? null : cleanFloat(v / k);

export default function InequalityFlipLine({ params, onState }: WidgetProps<Params, InequalityFlipState>) {
  const p = withDefaults(params, { a: 2, b: 4, op: "add" as string, k: 2, lock: false as boolean | string[] });
  const int = (v: number, lim: number) => clamp(Math.round(v), -lim, lim);
  const [a, setA] = useState(() => int(p.a, LIM));
  const [b, setB] = useState(() => int(p.b, LIM));
  const [op, setOp] = useState<FlipOp>(OPS.includes(p.op as FlipOp) ? (p.op as FlipOp) : "add");
  const [k, setK] = useState(() => int(p.k, KLIM));
  const locked = (key: string) => isLocked(p.lock, key);

  const ra = apply(a, op, k);
  const rb = apply(b, op, k);
  const before = rel(a, b);
  const after = ra == null || rb == null ? null : rel(ra, rb);
  const flipped = after != null && before !== "=" && after !== "=" && before !== after;

  useReportState(onState, { a, b, op, k, ra, rb, before, after, flipped });

  const kTex = texParen(k);
  const beforeTex = `${texFrac(a)} ${before} ${texFrac(b)}`;
  const afterTex =
    after == null
      ? ""
      : `${texParen(a)} ${OP_TEX[op]} ${kTex} \\;${after}\\; ${texParen(b)} ${OP_TEX[op]} ${kTex}`;
  const valueTex = after == null ? "" : `${texFrac(ra!)} ${after} ${texFrac(rb!)}`;

  return (
    <WidgetFrame
      hint="위 수직선의 두 점을 끌고, 양쪽에 똑같이 할 계산을 골라 보세요"
      readout={
        <>
          <Readout label="처음">
            <Tex>{beforeTex}</Tex>
          </Readout>
          {after == null ? (
            <Readout tone="bad" emphasis>
              0으로는 나눌 수 없어요
            </Readout>
          ) : (
            <>
              <Readout label="결과" tone="algebra">
                <Tex>{afterTex}</Tex>
              </Readout>
              <Readout>
                <Tex>{valueTex}</Tex>
              </Readout>
              {before === "=" ? (
                <Readout>두 수가 같아요</Readout>
              ) : after === "=" ? (
                <Readout tone="gold" emphasis>
                  둘 다 0이 되어 같아졌어요
                </Readout>
              ) : flipped ? (
                <Readout tone="bad" emphasis>
                  부등호 방향이 바뀌었어요
                </Readout>
              ) : (
                <Readout tone="good" emphasis>
                  부등호 방향 그대로
                </Readout>
              )}
            </>
          )}
        </>
      }
      controls={
        <>
          {!locked("op") && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">양쪽에 똑같이</span>
              <Segmented
                label="양쪽에 똑같이 할 계산"
                value={op}
                onChange={setOp}
                tone="algebra"
                options={[
                  { value: "add", label: "더하기", ariaLabel: "더하기" },
                  { value: "sub", label: "빼기", ariaLabel: "빼기" },
                  { value: "mul", label: "곱하기", ariaLabel: "곱하기" },
                  { value: "div", label: "나누기", ariaLabel: "나누기" },
                ]}
              />
            </div>
          )}
          {!locked("k") && <Stepper label="계산할 수" value={k} onChange={(v) => setK(int(v, KLIM))} min={-KLIM} max={KLIM} format={(v) => fmtNum(v)} tone="algebra" />}
        </>
      }
    >
      <Stage
        xMin={-RANGE}
        xMax={RANGE}
        yMin={0}
        yMax={10}
        height={236}
        padding={{ left: 8, right: 8, top: 0, bottom: 0 }}
        label={`위 수직선에 ${josa(fmtNum(a), "과/와")} ${fmtNum(b)}, 아래 수직선에 계산한 결과`}
      >
        <Lines a={a} b={b} ra={ra} rb={rb} />
        <DragPoint
          x={b}
          y={TOP}
          label="수 b"
          tone="function"
          snap={1}
          disabled={locked("b")}
          constrain={onHorizontal(TOP, -LIM, LIM)}
          aria={{ now: b, min: -LIM, max: LIM }}
          valueText={(q: Vec2) => fmtNum(q[0])}
          onChange={(q) => setB(int(q[0], LIM))}
        />
        <DragPoint
          x={a}
          y={TOP}
          label="수 a"
          tone="number"
          snap={1}
          disabled={locked("a")}
          constrain={onHorizontal(TOP, -LIM, LIM)}
          aria={{ now: a, min: -LIM, max: LIM }}
          valueText={(q: Vec2) => fmtNum(q[0])}
          onChange={(q) => setA(int(q[0], LIM))}
        />
      </Stage>
    </WidgetFrame>
  );
}

const TOP = 7.3;
const BOT = 2.3;

function Lines({ a, b, ra, rb }: { a: number; b: number; ra: number | null; rb: number | null }) {
  const s = useStage();
  const yT = s.sy(TOP);
  const yB = s.sy(BOT);
  const left = s.sx(-12.5);
  const right = s.sx(12.5);
  const every = s.unitX >= 22 ? 1 : s.unitX >= 11 ? 2 : 4;
  const ticks = Array.from({ length: 25 }, (_, i) => i - 12);
  const axis = (y: number, name: string) => (
    <g>
      <path d={`M${left} ${y}H${right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {ticks.map((v) => (
        <g key={v}>
          <path d={`M${s.sx(v)} ${y - (v === 0 ? 8 : 5)}V${y + (v === 0 ? 8 : 5)}`} className={v === 0 ? "stroke-ink" : "stroke-ink-faint"} strokeWidth={v === 0 ? 2 : 1} />
          {v % every === 0 && (
            <text x={s.sx(v)} y={y + 22} textAnchor="middle" fontSize={12} fontWeight={v === 0 ? 700 : undefined} className={v === 0 ? "fill-ink" : "fill-ink-soft"}>
              {fmtNum(v)}
            </text>
          )}
        </g>
      ))}
      <text x={left} y={y - 26} fontSize={12} fontWeight={600} className="fill-ink-faint">
        {name}
      </text>
    </g>
  );
  const tag = (x: number, y: number, text: string, cls: string) => (
    <text x={x} y={y} textAnchor="middle" fontSize={14} fontWeight={700} className={`${cls} stroke-surface`} strokeWidth={3} paintOrder="stroke">
      {text}
    </text>
  );
  const same = a === b;
  const rSame = ra != null && rb != null && Math.abs(ra - rb) < 1e-9;
  return (
    <g aria-hidden="true" pointerEvents="none">
      {axis(yT, "처음")}
      {axis(yB, "결과")}
      {ra != null && rb != null && (
        <>
          <path d={`M${s.sx(a)} ${yT}L${s.sx(ra)} ${yB}`} className="stroke-strand-number" strokeWidth={2.5} opacity={0.75} />
          <path d={`M${s.sx(b)} ${yT}L${s.sx(rb)} ${yB}`} className="stroke-strand-function" strokeWidth={2.5} opacity={0.75} />
          <circle cx={s.sx(ra)} cy={yB} r={7} className="fill-strand-number stroke-surface" strokeWidth={2} />
          <circle cx={s.sx(rb)} cy={yB} r={7} className="fill-strand-function stroke-surface" strokeWidth={2} />
          {tag(s.sx(ra), yB + 42, fmtFrac(ra), "fill-strand-number")}
          {!rSame && tag(s.sx(rb), yB + (Math.abs(s.sx(ra) - s.sx(rb)) < 30 ? 58 : 42), fmtFrac(rb), "fill-strand-function")}
        </>
      )}
      {tag(s.sx(a), yT - 16, `a = ${fmtNum(a)}`, "fill-strand-number")}
      {!same && tag(s.sx(b), yT - (Math.abs(s.sx(a) - s.sx(b)) < 62 ? 34 : 16), `b = ${fmtNum(b)}`, "fill-strand-function")}
    </g>
  );
}
