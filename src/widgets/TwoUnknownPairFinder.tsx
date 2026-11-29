"use client";
/**
 * 미지수가 2개인 일차방정식 ax + by = c 의 해 찾기.
 * x와 y를 따로 바꾸면 ax 조각과 by 조각이 이어 붙은 막대가 목표 길이 c에 맞는지 보인다.
 * 딱 맞는 (x, y)는 표에 차곡차곡 모인다 — 해가 하나가 아니라 여러 쌍이고,
 * x가 1 늘 때 y가 일정하게 줄어든다는 것을 스스로 보게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stage, Stepper, Tex, WidgetFrame, clamp, isLocked, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "해 순서쌍 찾기",
  description: "x와 y를 바꿔 가며 ax + by = c가 참이 되는 순서쌍을 모아요. 해는 몇 쌍일까요?",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - a, b, c: 방정식 ax + by = c (a, b, c는 자연수). 기본 2, 1, 9
 * - min: x, y의 가장 작은 값(자연수 해만 보려면 1, 0도 넣으려면 0). 기본 1
 * - xMax, yMax: x, y의 가장 큰 값. 기본은 c를 넘지 않는 데까지
 * - x, y: 처음 값. 기본 min
 * - xName, yName: 막대 조각에 붙일 이름(예 "2점 슛", "3점 슛"). 기본 없음
 * - lock: true | ["x", "y"]
 *
 * onState: { x, y, value, isSolution, found: [x, y][] }  (found는 x가 작은 순)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  min?: number;
  xMax?: number;
  yMax?: number;
  x?: number;
  y?: number;
  xName?: string;
  yName?: string;
  lock?: boolean | string[];
};
export interface PairFinderState {
  x: number;
  y: number;
  value: number;
  isSolution: boolean;
  found: [number, number][];
}

const coef = (k: number, v: string) => (k === 1 ? v : `${k}${v}`);

export default function TwoUnknownPairFinder({ params, onState }: WidgetProps<Params, PairFinderState>) {
  const p = withDefaults(params, {
    a: 2,
    b: 1,
    c: 9,
    min: 1,
    xMax: undefined as number | undefined,
    yMax: undefined as number | undefined,
    x: undefined as number | undefined,
    y: undefined as number | undefined,
    xName: "",
    yName: "",
    lock: false as boolean | string[],
  });
  const nat = (v: number, d: number) => (Number.isInteger(v) && v >= 1 ? v : d);
  const a = nat(p.a, 2), b = nat(p.b, 1), c = nat(p.c, 9);
  const min = p.min <= 0 ? 0 : 1;
  const xMax = Math.max(min + 1, Math.round(p.xMax ?? Math.floor(c / a)));
  const yMax = Math.max(min + 1, Math.round(p.yMax ?? Math.floor(c / b)));

  const [x, setXRaw] = useState(() => clamp(Math.round(p.x ?? min), min, xMax));
  const [y, setYRaw] = useState(() => clamp(Math.round(p.y ?? min), min, yMax));
  const [found, setFound] = useState<[number, number][]>(() => (a * x + b * y === c ? [[x, y]] : []));
  const locked = (k: string) => isLocked(p.lock, k);

  const value = a * x + b * y;
  const isSolution = value === c;
  useReportState(onState, { x, y, value, isSolution, found });

  const note = (nx: number, ny: number) => {
    if (a * nx + b * ny !== c) return;
    setFound((f) => (f.some(([fx, fy]) => fx === nx && fy === ny) ? f : ([...f, [nx, ny]] as [number, number][]).sort((m, n) => m[0] - n[0])));
  };
  const setX = (v: number) => {
    const nx = clamp(Math.round(v), min, xMax);
    setXRaw(nx);
    note(nx, y);
  };
  const setY = (v: number) => {
    const ny = clamp(Math.round(v), min, yMax);
    setYRaw(ny);
    note(x, ny);
  };

  const eqTex = `${coef(a, "x")} + ${coef(b, "y")} = ${c}`;
  const subTex = `${a === 1 ? "" : `${a} \\times `}${x} + ${b === 1 ? "" : `${b} \\times `}${y} = ${value}`;
  const full = Math.max(a * xMax + b * yMax, c) * 1.02;

  return (
    <WidgetFrame
      title={<Tex>{eqTex}</Tex>}
      hint="x와 y를 바꿔 두 막대의 끝을 맞춰 보세요"
      readout={
        <>
          <Readout label="좌변" tone="algebra">
            <Tex>{subTex}</Tex>
          </Readout>
          {isSolution ? (
            <Readout tone="good" emphasis>
              참! 해 <Tex>{`(${x},\\ ${y})`}</Tex>
            </Readout>
          ) : (
            <Readout tone="bad">
              {c}보다 {Math.abs(value - c)}만큼 {value > c ? "커요" : "작아요"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!locked("x") && <Stepper label={<Tex>x</Tex>} ariaLabel="x" value={x} onChange={setX} min={min} max={xMax} tone="algebra" />}
          {!locked("y") && <Stepper label={<Tex>y</Tex>} ariaLabel="y" value={y} onChange={setY} min={min} max={yMax} tone="function" />}
          {found.length > 0 && (
            <KitButton variant="ghost" onClick={() => setFound(isSolution ? [[x, y]] : [])}>
              표 비우기
            </KitButton>
          )}
        </>
      }
      footer={
        <div className="overflow-x-auto">
          <table className="border-collapse text-center text-sm text-ink" aria-label="찾은 해">
            <tbody>
              {(["x", "y"] as const).map((v, r) => (
                <tr key={v}>
                  <th scope="row" className="border border-line bg-sunken px-3 py-1.5 font-semibold">
                    <Tex>{v}</Tex>
                  </th>
                  {found.map((f) => (
                    <td
                      key={`${f[0]},${f[1]}`}
                      className={`min-w-10 border border-line px-3 py-1.5 font-semibold ${f[0] === x && f[1] === y ? "bg-good-soft text-good" : ""}`}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {f[r]}
                    </td>
                  ))}
                  {found.length === 0 && r === 0 && (
                    <td rowSpan={2} className="border border-line px-3 py-1.5 text-ink-faint">
                      찾은 해가 여기에 모여요
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    >
      <Stage xMin={0} xMax={full} yMin={0} yMax={10} height={150} padding={{ left: 6, right: 6, top: 0, bottom: 0 }} label={`좌변의 값 ${value}, 우변의 값 ${c}`}>
        <Bars a={a} b={b} c={c} x={x} y={y} xName={p.xName} yName={p.yName} />
      </Stage>
    </WidgetFrame>
  );
}

function Bars({ a, b, c, x, y, xName, yName }: { a: number; b: number; c: number; x: number; y: number; xName: string; yName: string }) {
  const s = useStage();
  const h = 34;
  const yTop = s.plot.top + 34;
  const yBot = yTop + h + 22;
  const ok = a * x + b * y === c;
  const piece = (from: number, len: number, cls: string, key: string) => (
    <rect key={key} x={s.sx(from) + 1} y={yTop} width={Math.max(len * s.unitX - 2, 1)} height={h} rx={4} className={cls} />
  );
  const xEnd = a * x;
  const end = xEnd + b * y;
  // 글자 폭 어림(12px 글꼴): 한글 12px, 그 밖 7px
  const textW = (t: string) => [...t].reduce((w, ch) => w + (/[가-힣]/.test(ch) ? 12 : 7), 0);
  const xText = `${xName ? `${xName} ` : ""}${a}×${x}`;
  const yText = `${yName ? `${yName} ` : ""}${b}×${y}`;
  const fits = (from: number, to: number, t: string) => (s.sx(to) - s.sx(from)) >= textW(t) + 4;
  // 조각이 좁아 글자가 넘치면 왼쪽 끝에 맞춰 쓰고, 두 글자가 겹치면 y 쪽을 한 줄 위로
  const xFits = fits(0, xEnd, xText);
  const xRight = xFits ? s.sx(xEnd) : s.sx(0) + textW(xText);
  const yFits = fits(xEnd, end, yText);
  const yLeft = yFits ? (s.sx(xEnd) + s.sx(end)) / 2 - textW(yText) / 2 : s.sx(xEnd);
  const yRaised = x > 0 && yLeft < xRight + 6;
  const cap = (from: number, to: number, text: string, cls: string, ok: boolean, row: number) =>
    to > from && (
      <text
        x={ok ? (s.sx(from) + s.sx(to)) / 2 : Math.min(s.sx(from), s.plot.right - textW(text))}
        y={yTop - 8 - row * 16}
        textAnchor={ok ? "middle" : "start"}
        fontSize={12}
        fontWeight={600}
        className={cls}
      >
        {text}
      </text>
    );
  return (
    <g aria-hidden="true">
      {Array.from({ length: x }, (_, i) => piece(i * a, a, "fill-strand-algebra", `x${i}`))}
      {Array.from({ length: y }, (_, i) => piece(xEnd + i * b, b, "fill-strand-function", `y${i}`))}
      {cap(0, xEnd, xText, "fill-strand-algebra", xFits, 0)}
      {cap(xEnd, end, yText, "fill-strand-function", yFits, yRaised ? 1 : 0)}
      <rect x={s.sx(0) + 1} y={yBot} width={c * s.unitX - 2} height={h} rx={4} className={ok ? "fill-good-soft stroke-good" : "fill-sunken stroke-ink-faint"} strokeWidth={1.5} />
      <text x={s.sx(c / 2)} y={yBot + h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} className={ok ? "fill-good" : "fill-ink-soft"}>
        {c}
      </text>
      <path d={`M${s.sx(c)} ${yTop - 4}V${yBot + h + 4}`} className={ok ? "stroke-good" : "stroke-ink-faint"} strokeWidth={1.5} strokeDasharray="4 4" />
    </g>
  );
}
