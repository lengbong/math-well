"use client";
/**
 * 다항식 넓이 타일 판(고1 다항식의 연산).
 * 보라 정사각형 = x², 파란 막대 = x, 주황 작은 네모 = 1. 음수 타일은 같은 색의 점선 테두리.
 * - add: 식 두 개(또는 하나)를 타일로 늘어놓고, 빼는 식 뒤집기 → 같은 모양끼리 모으기(큰 것부터 = 내림차순) → 0 쌍 지우기
 * - multiply: 가로 (px + a), 세로 (qx + b)인 직사각형을 타일로 채워 넓이 = 곱을 본다
 * - divide: 나눌 식의 타일로 세로 (x + a)인 직사각형을 쌓는다. 가로(몫)를 정하면 남는 타일 = 나머지
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, isLocked, josa, tone, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다항식 넓이 타일",
  description: "x², x, 1 타일로 다항식을 늘어놓고 더하고 빼고, 직사각형 넓이로 곱하고, 직사각형을 쌓아 나누며 몫과 나머지를 봐요.",
  strand: "algebra",
  lab: true,
};

type Mode = "add" | "multiply" | "divide";
/** [계수, 차수] — 식에 쓰인 순서대로 */
type Term = [number, number];

/**
 * params
 * - mode: "add" | "multiply"(기본) | "divide"
 * add
 *   - a: 첫째 식의 항 목록 [[계수, 차수], …](쓴 순서). 기본 [[2,2],[3,1],[1,0]]
 *   - b: 둘째 식의 항 목록. 없으면 식 하나만 놓고 "큰 타일부터 줄 세우기"만 한다
 *   - op: "+" | "-". 기본 "+"
 * multiply: 가로 (p·x + a) × 세로 (q·x + b)
 *   - p, q: 1 또는 2(기본 1),  a, b: 0~5(기본 2, 1)
 * divide: (lead·x² + bx + c) ÷ (x + a), 몫 = lead·x + quot
 *   - lead: 1 또는 2(기본 1), b, c: 나눌 식의 계수, a: 나누는 식의 상수(1~4), quot: 처음 몫의 상수(기본 0)
 * - lock: true | ["p","q","a","b","quot"]
 *
 * onState
 *   add:      { mode, stage, stages, done, result(오름차순 계수) }
 *   multiply: { mode, p, q, a, b, x2, x1, x0 }  (타일 장수 = 곱의 계수)
 *   divide:   { mode, quot, xLeft, unitLeft, done, remainder }  done = x 타일을 남김도 모자람도 없이 썼다
 */
type Params = {
  mode?: Mode;
  a?: number | Term[];
  b?: number | Term[];
  op?: string;
  p?: number;
  q?: number;
  lead?: number;
  c?: number;
  quot?: number;
  lock?: boolean | string[];
};

export type PolyTileAreaBoardState =
  | { mode: "add"; stage: number; stages: number; done: boolean; result: number[] }
  | { mode: "multiply"; p: number; q: number; a: number; b: number; x2: number; x1: number; x0: number }
  | { mode: "divide"; quot: number; xLeft: number; unitLeft: number; done: boolean; remainder: number | null };

/* ───────── 색과 모양 ───────── */

/** 차수 → 색. 레슨 전체에서 같게: 1 = 주황, x = 파랑, x² = 보라 */
const DEG_TONE: Tone[] = ["gold", "function", "algebra", "data", "geometry"];
const U = 26; // 1의 길이
const X = 70; // x의 길이(1의 정수배가 아니다: x는 아직 모르는 길이)
const tileSize = (deg: number): [number, number] => (deg === 2 ? [X, X] : deg === 1 ? [U, X] : [U, U]);
const tileName = (deg: number) => (deg === 2 ? "x²" : deg === 1 ? "x" : "1");

function Tile({ x, y, deg, neg = false, w, h, ghost = false, dim = false }: { x: number; y: number; deg: number; neg?: boolean; w?: number; h?: number; ghost?: boolean; dim?: boolean }) {
  const [tw, th] = tileSize(deg);
  const W = w ?? tw,
    H = h ?? th;
  const t = tone(DEG_TONE[deg]);
  if (ghost)
    return (
      <g>
        <rect x={x + 1} y={y + 1} width={W - 2} height={H - 2} rx={3} className="fill-bad-soft stroke-bad" strokeWidth={1.6} strokeDasharray="4 3" />
        <text x={x + W / 2} y={y + H / 2} textAnchor="middle" dominantBaseline="central" fontSize={Math.min(14, W * 0.5)} fontWeight={700} className="fill-bad">
          ?
        </text>
      </g>
    );
  return (
    <g opacity={dim ? 0.3 : 1}>
      <rect
        x={x + 1}
        y={y + 1}
        width={W - 2}
        height={H - 2}
        rx={3}
        className={`${neg ? t.fillSoft : t.fill} ${t.stroke}`}
        fillOpacity={neg ? 1 : 0.88}
        strokeWidth={1.6}
        strokeDasharray={neg ? "5 3" : undefined}
      />
      <text
        x={x + W / 2}
        y={y + H / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={deg === 2 ? 17 : 13}
        fontWeight={700}
        fontStyle={deg > 0 ? "italic" : undefined}
        className={neg ? t.text : "fill-surface"}
        style={neg ? { fill: "currentColor" } : undefined}
      >
        {neg ? "−" : ""}
        {tileName(deg)}
      </text>
    </g>
  );
}

/** 차수마다 색을 입힌 다항식(내림차순). coeffs는 오름차순 */
function ColorPoly({ coeffs, empty = "0" }: { coeffs: number[]; empty?: string }) {
  const parts: ReactNode[] = [];
  for (let d = coeffs.length - 1; d >= 0; d--) {
    const c = coeffs[d];
    if (!c) continue;
    const mag = Math.abs(c);
    const body = d === 0 ? `${mag}` : `${mag === 1 ? "" : mag}${d === 1 ? "x" : `x^{${d}}`}`;
    const sign = parts.length ? (c < 0 ? "-" : "+") : c < 0 ? "-" : "";
    parts.push(
      <span key={d} className={tone(DEG_TONE[d] ?? "ink").text}>
        <Tex>{`${sign}${parts.length ? "\\," : ""}${body}`}</Tex>
      </span>,
    );
  }
  if (!parts.length) return <Tex>{empty}</Tex>;
  return <span className="inline-flex flex-wrap items-baseline gap-x-1">{parts}</span>;
}

/** 항을 쓴 순서 그대로, 차수마다 색을 입혀 보여 준다(타일 색과 같게) */
function TermsInOrder({ terms }: { terms: Term[] }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      {terms.map(([c, d], i) => {
        const mag = Math.abs(c);
        const body = d === 0 ? `${mag}` : `${mag === 1 ? "" : mag}${d === 1 ? "x" : `x^{${d}}`}`;
        const sign = i ? (c < 0 ? "-\\," : "+\\,") : c < 0 ? "-" : "";
        return (
          <span key={i} className={tone(DEG_TONE[d] ?? "ink").text}>
            <Tex>{`${sign}${body}`}</Tex>
          </span>
        );
      })}
    </span>
  );
}

const clampInt = (v: unknown, lo: number, hi: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
const asTerms = (v: unknown, d: Term[] | null): Term[] | null =>
  Array.isArray(v) && v.every((t) => Array.isArray(t) && t.length === 2 && t.every((n) => typeof n === "number") && t[1] >= 0 && t[1] <= 2)
    ? (v as Term[])
    : d;
const coeffsOf = (terms: Term[], sign = 1) => {
  const c = [0, 0, 0];
  for (const [k, d] of terms) c[d] += sign * k;
  return c;
};

/* ───────── 위젯 ───────── */

export default function PolyTileAreaBoard({ params, onState }: WidgetProps<Params, PolyTileAreaBoardState>) {
  const raw = withDefaults(params, {
    mode: "multiply" as string,
    a: undefined as unknown,
    b: undefined as unknown,
    op: "+",
    p: 1,
    q: 1,
    lead: 1,
    c: 0,
    quot: 0,
    lock: false as boolean | string[],
  });
  const mode: Mode = raw.mode === "add" || raw.mode === "divide" ? raw.mode : "multiply";
  if (mode === "add") return <AddBoard raw={raw} onState={onState} />;
  if (mode === "divide") return <DivideBoard raw={raw} onState={onState} />;
  return <MultiplyBoard raw={raw} onState={onState} />;
}

type Raw = { a: unknown; b: unknown; op: string; p: number; q: number; lead: number; c: number; quot: number; lock: boolean | string[] };
type Sub = { raw: Raw; onState?: (s: PolyTileAreaBoardState) => void };

/* ───────── 곱하기 ───────── */

function MultiplyBoard({ raw, onState }: Sub) {
  const lk = (k: string) => isLocked(raw.lock, k);
  const [p, setP] = useState(clampInt(raw.p, 1, 2, 1));
  const [q, setQ] = useState(clampInt(raw.q, 1, 2, 1));
  const [a, setA] = useState(clampInt(raw.a, 0, 5, 2));
  const [b, setB] = useState(clampInt(raw.b, 0, 5, 1));
  const x2 = p * q,
    x1 = p * b + q * a,
    x0 = a * b;
  useReportState(onState, { mode: "multiply", p, q, a, b, x2, x1, x0 });

  const L = 46,
    T = 40;
  const cols = [...Array(p).fill(1), ...Array(a).fill(0)] as number[]; // 1 = x 칸, 0 = 1 칸
  const rows = [...Array(q).fill(1), ...Array(b).fill(0)] as number[];
  const cw = (k: number) => (k ? X : U);
  // 그림 크기는 가장 큰 직사각형에 맞춰 고정(스테퍼를 누르는 동안 그림이 커졌다 작아졌다 하지 않게)
  const maxW = (lk("p") ? p : 2) * X + (lk("a") ? a : 5) * U;
  const maxH = (lk("q") ? q : 2) * X + (lk("b") ? b : 5) * U;
  const W = Math.max(L + maxW + 10, 320);
  const legendY = T + maxH + 18;
  const H = legendY + 56;
  let cx = L;
  const colX = cols.map((k) => {
    const v = cx;
    cx += cw(k);
    return v;
  });
  let cy = T;
  const rowY = rows.map((k) => {
    const v = cy;
    cy += cw(k);
    return v;
  });
  const sideTex = (n: number, c: number) => `${n === 1 ? "" : n}x${c ? ` + ${c}` : ""}`;

  return (
    <WidgetFrame
      hint="가로와 세로를 바꾸며 어떤 타일이 몇 장 드는지 보세요"
      readout={
        <>
          <Readout label="넓이">
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <Tex>{`(${sideTex(p, a)})(${sideTex(q, b)}) =`}</Tex>
              <ColorPoly coeffs={[x0, x1, x2]} />
            </span>
          </Readout>
        </>
      }
      controls={
        <>
          {!lk("p") && <Stepper label="가로의 x 개수" value={p} onChange={setP} min={1} max={2} tone="function" />}
          {!lk("a") && <Stepper label="가로의 1 개수" value={a} onChange={setA} min={0} max={5} tone="gold" />}
          {!lk("q") && <Stepper label="세로의 x 개수" value={q} onChange={setQ} min={1} max={2} tone="function" />}
          {!lk("b") && <Stepper label="세로의 1 개수" value={b} onChange={setB} min={0} max={5} tone="gold" />}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full select-none" style={{ maxWidth: W * 1.45 }} role="img" aria-label={`가로 ${sideTex(p, a)}, 세로 ${sideTex(q, b)}인 직사각형: x² 타일 ${x2}장, x 타일 ${x1}장, 1 타일 ${x0}장`}>
        {/* 가로 눈금 */}
        {cols.map((k, i) => (
          <g key={`c${i}`}>
            <rect x={colX[i] + 2} y={T - 14} width={cw(k) - 4} height={6} rx={3} className={k ? "fill-strand-function" : "fill-gold"} />
            <text x={colX[i] + cw(k) / 2} y={T - 22} textAnchor="middle" fontSize={14} fontWeight={700} fontStyle={k ? "italic" : undefined} className={k ? "fill-strand-function" : "fill-gold"}>
              {k ? "x" : "1"}
            </text>
          </g>
        ))}
        {rows.map((k, i) => (
          <g key={`r${i}`}>
            <rect x={L - 14} y={rowY[i] + 2} width={6} height={cw(k) - 4} rx={3} className={k ? "fill-strand-function" : "fill-gold"} />
            <text x={L - 22} y={rowY[i] + cw(k) / 2} textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700} fontStyle={k ? "italic" : undefined} className={k ? "fill-strand-function" : "fill-gold"}>
              {k ? "x" : "1"}
            </text>
          </g>
        ))}
        {rows.map((rk, i) =>
          cols.map((ck, j) => {
            const deg = rk + ck;
            return <Tile key={`${i}-${j}`} x={colX[j]} y={rowY[i]} deg={deg} w={cw(ck)} h={cw(rk)} />;
          }),
        )}
        <rect x={L} y={T} width={cx - L} height={cy - T} fill="none" className="stroke-ink" strokeWidth={2} rx={2} />
        {/* 아래: 타일 세기 */}
        <g>
          <line x1={8} x2={W - 8} y1={legendY - 8} y2={legendY - 8} className="stroke-line" strokeWidth={1} />
          {[
            { deg: 2, n: x2 },
            { deg: 1, n: x1 },
            { deg: 0, n: x0 },
          ].map(({ deg, n }, i) => {
            const x = 12 + i * ((W - 24) / 3);
            const [tw, th] = deg === 2 ? [40, 40] : deg === 1 ? [15, 40] : [15, 15];
            return (
              <g key={deg}>
                <Tile x={x} y={legendY + (40 - th) / 2} deg={deg} w={tw} h={th} />
                <text x={x + tw + 8} y={legendY + 20} dominantBaseline="central" fontSize={20} fontWeight={700} className={tone(DEG_TONE[deg]).fill}>
                  × {n}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </WidgetFrame>
  );
}

/* ───────── 나누기 ───────── */

function DivideBoard({ raw, onState }: Sub) {
  const lead = clampInt(raw.lead, 1, 2, 1);
  const bx = clampInt(raw.b, 0, 14, 5);
  const c0 = clampInt(raw.c, 0, 30, 7);
  const a = clampInt(raw.a, 1, 4, 2);
  const maxQ = Math.max(2, Math.min(8, bx - lead * a + 2));
  const [quot, setQuot] = useState(clampInt(raw.quot, 0, maxQ, 0));
  const lockQ = isLocked(raw.lock, "quot");

  const needX = lead * a + quot;
  const needU = a * quot;
  const xLeft = bx - needX;
  const unitLeft = c0 - needU;
  const done = xLeft === 0;
  useReportState(onState, { mode: "divide", quot, xLeft, unitLeft, done, remainder: done ? unitLeft : null });

  const L = 46,
    T = 40;
  const cols = [...Array(lead).fill(1), ...Array(quot).fill(0)] as number[];
  const rows = [1, ...Array(a).fill(0)] as number[];
  const cw = (k: number) => (k ? X : U);
  const rectW = cols.reduce((s, k) => s + cw(k), 0);
  const rectH = rows.reduce((s, k) => s + cw(k), 0);
  // 쌓는 순서대로 쓴 타일 번호: 가진 것보다 많이 쓰면 "모자란" 타일로 그린다
  let usedX = 0,
    usedU = 0;
  let cy = T;
  const cells: ReactNode[] = [];
  rows.forEach((rk, i) => {
    let cx = L;
    cols.forEach((ck, j) => {
      const deg = rk + ck;
      let ghost = false;
      if (deg === 1) ghost = ++usedX > bx;
      if (deg === 0) ghost = ++usedU > c0;
      cells.push(<Tile key={`${i}-${j}`} x={cx} y={cy} deg={deg} w={cw(ck)} h={cw(rk)} ghost={ghost} />);
      cx += cw(ck);
    });
    cy += cw(rk);
  });

  // 남은 타일: 직사각형 아래 상자. 크기는 가장 많이 남는 처음(몫 0) 상태에 맞춰 고정
  const W = Math.max(L + lead * X + maxQ * U + 12, 300);
  const boxY = T + X + a * U + 30;
  const perRow = Math.floor((W - 28) / (U + 3));
  const rowsOf = (deg: number, n: number) => (n > 0 ? Math.ceil(n / perRow) * (tileSize(deg)[1] + 4) : 0);
  const boxH = Math.max(44, rowsOf(1, bx - lead * a) + rowsOf(0, c0) + 16);
  const leftTiles: ReactNode[] = [];
  const putSmall = (deg: number, n: number, y0: number) => {
    for (let i = 0; i < n; i++) {
      const col = i % perRow,
        row = Math.floor(i / perRow);
      const [tw, th] = tileSize(deg);
      leftTiles.push(<Tile key={`l${deg}-${i}`} x={14 + col * (tw + 3)} y={y0 + row * (th + 4)} deg={deg} />);
    }
    return rowsOf(deg, n);
  };
  let ly = boxY + 8;
  ly += putSmall(1, Math.max(0, xLeft), ly);
  putSmall(0, Math.max(0, unitLeft), ly);
  const H = boxY + boxH + 6;
  const sideTex = (n: number, c: number) => `${n === 1 ? "" : n}x${c ? ` + ${c}` : ""}`;

  const msg = done ? (
    unitLeft >= 0 ? (
      <Readout tone="good" emphasis>
        x 타일을 딱 맞게 다 썼어요. 남은 1 타일 {unitLeft}장이 나머지예요
      </Readout>
    ) : (
      <Readout tone="bad" emphasis>
        x 타일은 딱 맞아요. 1 타일이 {-unitLeft}장 모자라서 나머지는 {josa(`−${-unitLeft}`, "이에요/예요")}
      </Readout>
    )
  ) : xLeft > 0 ? (
    <Readout tone="soft">x 타일이 {xLeft}장 남았어요. 가로를 더 늘릴 수 있어요</Readout>
  ) : (
    <Readout tone="bad">x 타일이 {-xLeft}장 모자라요. 가로를 줄여 보세요</Readout>
  );

  return (
    <WidgetFrame
      hint="가로(몫)를 늘려 가진 타일로 직사각형을 쌓아 보세요"
      readout={
        <>
          <Readout label="나눌 식">
            <ColorPoly coeffs={[c0, bx, lead]} />
          </Readout>
          <Readout label="세로(나누는 식)">
            <Tex>{`x + ${a}`}</Tex>
          </Readout>
          <Readout label="가로(몫)">
            <Tex>{sideTex(lead, quot)}</Tex>
          </Readout>
          {msg}
          {done && (
            <Readout tone="algebra">
              <span className="inline-flex flex-wrap items-baseline gap-x-1">
                <ColorPoly coeffs={[c0, bx, lead]} />
                <Tex>{`= (x + ${a})(${sideTex(lead, quot)})`}</Tex>
                <span className={tone("gold").text}>
                  <Tex>{unitLeft >= 0 ? `+\\,${unitLeft}` : `-\\,${-unitLeft}`}</Tex>
                </span>
              </span>
            </Readout>
          )}
        </>
      }
      controls={!lockQ && <Stepper label="가로의 1 개수(몫의 상수)" value={quot} onChange={setQuot} min={0} max={maxQ} tone="gold" />}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full select-none" style={{ maxWidth: W * 1.45 }} role="img" aria-label={`세로 x + ${a}, 가로 ${sideTex(lead, quot)}인 직사각형. x 타일 ${xLeft >= 0 ? `${xLeft}장 남음` : `${-xLeft}장 모자람`}, 1 타일 ${unitLeft >= 0 ? `${unitLeft}장 남음` : `${-unitLeft}장 모자람`}`}>
        {cols.map((k, i) => {
          const x0 = L + cols.slice(0, i).reduce((s, kk) => s + cw(kk), 0);
          return (
            <g key={`c${i}`}>
              <rect x={x0 + 2} y={T - 14} width={cw(k) - 4} height={6} rx={3} className={k ? "fill-strand-function" : "fill-gold"} />
              <text x={x0 + cw(k) / 2} y={T - 22} textAnchor="middle" fontSize={14} fontWeight={700} fontStyle={k ? "italic" : undefined} className={k ? "fill-strand-function" : "fill-gold"}>
                {k ? "x" : "1"}
              </text>
            </g>
          );
        })}
        {rows.map((k, i) => {
          const y0 = T + rows.slice(0, i).reduce((s, kk) => s + cw(kk), 0);
          return (
            <g key={`r${i}`}>
              <rect x={L - 14} y={y0 + 2} width={6} height={cw(k) - 4} rx={3} className={k ? "fill-strand-function" : "fill-gold"} />
              <text x={L - 22} y={y0 + cw(k) / 2} textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700} fontStyle={k ? "italic" : undefined} className={k ? "fill-strand-function" : "fill-gold"}>
                {k ? "x" : "1"}
              </text>
            </g>
          );
        })}
        {cells}
        <rect x={L} y={T} width={rectW} height={rectH} fill="none" className="stroke-ink" strokeWidth={2} rx={2} />
        <rect x={4} y={boxY} width={W - 8} height={boxH} rx={8} className="fill-sunken" />
        <text x={W - 10} y={boxY - 8} textAnchor="end" fontSize={13} className="fill-ink-soft">
          쌓고 남은 타일
        </text>
        {leftTiles}
        {xLeft <= 0 && unitLeft <= 0 && (
          <text x={14} y={boxY + 26} fontSize={14} className={xLeft === 0 && unitLeft === 0 ? "fill-good" : "fill-bad"}>
            {xLeft === 0 && unitLeft === 0 ? "하나도 없어요(나머지 0)" : "남은 타일이 없어요. 점선 타일이 모자란 만큼이에요"}
          </text>
        )}
      </svg>
    </WidgetFrame>
  );
}

/* ───────── 더하기·빼기·줄 세우기 ───────── */

type Piece = { id: string; deg: number; neg: boolean; from: "a" | "b" };

function AddBoard({ raw, onState }: Sub) {
  const A = asTerms(raw.a, [
    [2, 2],
    [3, 1],
    [1, 0],
  ])!;
  const B = asTerms(raw.b, null);
  const minus = raw.op === "-" || raw.op === "−";
  const single = !B;
  // 단계 이름
  const names = single ? ["처음", "큰 타일부터 줄 세우기"] : minus ? ["처음", "빼는 식 뒤집기", "같은 모양끼리 모으기", "0 쌍 지우기"] : ["처음", "같은 모양끼리 모으기", "0 쌍 지우기"];
  const [stage, setStage] = useState(0);
  const last = names.length - 1;
  const flipped = minus && stage >= 1;
  const gathered = single ? stage >= 1 : stage >= (minus ? 2 : 1);
  const cleared = !single && stage === last;

  const result = single ? coeffsOf(A) : coeffsOf(A).map((v, i) => v + coeffsOf(B!, minus ? -1 : 1)[i]);
  useReportState(onState, { mode: "add", stage, stages: names.length, done: stage === last, result });

  const piecesOf = (terms: Term[], from: "a" | "b", flip: boolean): Piece[] =>
    terms.flatMap(([k, d], ti) => Array.from({ length: Math.abs(k) }, (_, i) => ({ id: `${from}${ti}-${i}`, deg: d, neg: (k < 0) !== flip, from })));
  const pa = piecesOf(A, "a", false);
  const pb = B ? piecesOf(B, "b", flipped) : [];

  const W = 360;
  const GAP = 4;
  type Placed = Piece & { x: number; y: number };
  const placed: Placed[] = [];
  const labels: ReactNode[] = [];
  const pairInfo: string[] = [];
  let y = 8;

  /** 한 줄에 흘려 놓기 */
  const flowRow = (ps: Piece[], x0: number) => {
    let x = x0,
      rowH = 0;
    for (const pc of ps) {
      const [tw, th] = tileSize(pc.deg);
      if (x + tw > W - 6 && x > x0) {
        y += rowH + GAP + 2;
        x = x0;
        rowH = 0;
      }
      rowH = Math.max(rowH, th);
      placed.push({ ...pc, x, y: 0 });
      (placed[placed.length - 1] as Placed & { rowTop: number }).rowTop = y;
      x += tw + GAP;
    }
    // 같은 줄 안에서 아래 맞춤
    return rowH;
  };

  const rowBoxes: { y: number; h: number; label: string; neg?: boolean }[] = [];
  if (!gathered) {
    // 식마다 한 띠
    const strip = (ps: Piece[], label: string) => {
      const top = y + 18;
      y = top;
      const start = placed.length;
      const h = flowRow(ps, 12);
      // 아래 맞춤: 줄마다 rowTop 기준
      for (let i = start; i < placed.length; i++) {
        const pc = placed[i] as Placed & { rowTop: number };
        const rowItems = placed.slice(start).filter((q) => (q as Placed & { rowTop: number }).rowTop === pc.rowTop);
        const rh = Math.max(...rowItems.map((q) => tileSize(q.deg)[1]));
        pc.y = pc.rowTop + rh - tileSize(pc.deg)[1];
      }
      const bottom = Math.max(top + h, ...placed.slice(start).map((q) => q.y + tileSize(q.deg)[1]));
      rowBoxes.push({ y: top - 18, h: bottom - top + 26, label });
      y = bottom + 14;
    };
    strip(pa, single ? "식" : "첫째 식");
    if (B) strip(pb, minus ? (flipped ? "둘째 식(뒤집음)" : "빼는 식") : "둘째 식");
  } else {
    // 차수별 줄, 큰 것부터. 같은 줄 안에서 + 타일 다음 − 타일
    const all = [...pa, ...pb];
    for (const d of [2, 1, 0]) {
      const pos = all.filter((pc) => pc.deg === d && !pc.neg);
      const neg = all.filter((pc) => pc.deg === d && pc.neg);
      if (!pos.length && !neg.length) continue;
      const pairs = Math.min(pos.length, neg.length);
      const gone = new Set<string>();
      if (!single) {
        pos.slice(0, pairs).forEach((pc) => gone.add(pc.id));
        neg.slice(0, pairs).forEach((pc) => gone.add(pc.id));
      }
      const ordered = [...pos, ...neg].filter((pc) => !(cleared && gone.has(pc.id)));
      const top = y + 4;
      y = top;
      const start = placed.length;
      flowRow(ordered, 12);
      for (let i = start; i < placed.length; i++) {
        const pc = placed[i] as Placed & { rowTop: number };
        pc.y = pc.rowTop;
      }
      const bottom = placed.length > start ? Math.max(...placed.slice(start).map((q) => q.y + tileSize(q.deg)[1])) : top + 20;
      if (!single && pairs > 0) pairInfo.push(`${josa(tileName(d), "과/와")} −${tileName(d)} ${pairs}쌍`);
      if (placed.length === start)
        labels.push(
          <text key={`none${d}`} x={14} y={top + 14} fontSize={13} className="fill-good">
            {tileName(d)} 타일은 모두 0이 되어 사라졌어요
          </text>,
        );
      y = bottom + 10;
    }
  }
  const H = Math.max(y + 6, 60);

  return (
    <WidgetFrame
      hint={single ? "버튼을 눌러 타일을 큰 것부터 줄 세워 보세요" : "버튼을 차례로 눌러 보세요"}
      readout={
        <>
          {stage === 0 && (
            <Readout label={single ? "식" : "첫째 식"}>
              <TermsInOrder terms={A} />
            </Readout>
          )}
          {stage === 0 && B && (
            <Readout label={minus ? "빼는 식" : "둘째 식"}>
              <TermsInOrder terms={B} />
            </Readout>
          )}
          {minus && flipped && !gathered && (
            <Readout label="뒤집은 식">
              <TermsInOrder terms={B!.map(([k, d]) => [-k, d] as Term)} />
            </Readout>
          )}
          {stage === last ? (
            <Readout label={single ? "내림차순" : "결과"} tone="good" emphasis>
              <ColorPoly coeffs={result} />
            </Readout>
          ) : (
            <Readout label="다음 할 일">{names[stage + 1]}</Readout>
          )}
          {gathered && !cleared && pairInfo.length > 0 && <Readout tone="soft">0이 되는 짝: {pairInfo.join(", ")}</Readout>}
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {stage < last && (
            <KitButton variant="primary" tone="algebra" onClick={() => setStage((s) => Math.min(last, s + 1))}>
              {names[stage + 1]}
            </KitButton>
          )}
          <KitButton variant="ghost" onClick={() => setStage(0)} disabled={stage === 0}>
            처음으로
          </KitButton>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full select-none" style={{ maxWidth: W * 1.45 }} role="img" aria-label={`타일: ${names[stage]}`}>
        {rowBoxes.map((r, i) => (
          <g key={i}>
            <rect x={4} y={r.y} width={W - 8} height={r.h} rx={10} className={minus && i === 1 ? "fill-bad-soft" : "fill-sunken"} fillOpacity={minus && i === 1 ? 0.45 : 1} />
            <text x={12} y={r.y + 13} fontSize={12} className="fill-ink-soft">
              {r.label}
            </text>
          </g>
        ))}
        {placed.map((pc) => (
          <Tile key={pc.id} x={pc.x} y={pc.y} deg={pc.deg} neg={pc.neg} />
        ))}
        {labels}
      </svg>
    </WidgetFrame>
  );
}
