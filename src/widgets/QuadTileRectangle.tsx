"use client";
/**
 * 이차식 타일 직사각형(대수 막대): 가로 (ax + p), 세로 (cx + q)인 직사각형을 x² 타일, x 막대, 1 타일로 채운다.
 * - 곱셈(전개): 변을 바꾸면 칸이 바로 바뀌고, 칸을 세면 (ax + p)(cx + q) = acx² + (aq + cp)x + pq.
 * - 인수분해: target으로 만들 식을 주면, 지금 직사각형에 든 타일과 만들 식의 타일을 종류별로 비교한다.
 *   변을 맞춰 타일 수가 모두 같아지면 그 두 변이 곧 인수분해한 결과다.
 * 상수가 음수인 변은 빨간 칸(음수 타일)으로 그린다. 칸의 부호 = 가로 조각의 부호 × 세로 조각의 부호.
 * 양의 x 막대와 음의 x 막대는 서로 지워진다((x + 3)(x − 3)에서 x항이 사라지는 까닭).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Stage, Stepper, Tex, WidgetFrame, clamp, isLocked, texPoly, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이차식 타일 직사각형",
  description: "x² 타일, x 막대, 1 타일로 직사각형을 만들어 다항식의 곱셈과 인수분해를 넓이로 확인해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - a, p: 가로 = ax + p.  c, q: 세로 = cx + q. 기본 (x + 2)(x + 3)
 * - maxX: x의 계수 최댓값(1~3). 기본 1(이때 x의 계수 스테퍼는 숨긴다)
 * - minConst, maxConst: 상수항 범위(−6~6). 기본 −5, 5
 * - square: true면 가로와 세로가 늘 같다(한 변 스테퍼만). (ax + p)²
 * - target: 만들 식 [x²의 계수, x의 계수, 상수항]. 주면 타일 수를 비교해 보여 준다
 * - lock: true | ["a", "p", "c", "q"]
 */
type Params = {
  a?: number;
  p?: number;
  c?: number;
  q?: number;
  maxX?: number;
  minConst?: number;
  maxConst?: number;
  square?: boolean;
  target?: number[];
  lock?: boolean | string[];
};

export interface QuadTileRectangleState {
  /** 가로 ax + p, 세로 cx + q */
  a: number;
  p: number;
  c: number;
  q: number;
  /** 전개식의 계수 [x², x, 상수항] */
  coefs: [number, number, number];
  /** 양의 x 막대 수, 음의 x 막대 수 */
  posX: number;
  negX: number;
  /** target이 있을 때, 타일 수가 만들 식과 모두 같은지 */
  match: boolean;
}

/** x의 길이(1 타일의 몇 배). 정수가 아니어야 x가 1을 몇 개 붙인 것으로 보이지 않는다 */
const X = 2.7;

/** ax + p 를 곱셈 식 안의 인수로: 상수가 0이면 괄호 없이 */
function factorTex(k: number, m: number) {
  if (m === 0) return k === 1 ? "x" : `${k}x`;
  return `(${texPoly([m, k])})`;
}

/** 첫 항이 아니면 부호를 붙인 항 하나 */
function termTex(coef: number, v: string, first: boolean) {
  const mag = Math.abs(coef);
  const body = v && mag === 1 ? v : `${mag}${v}`;
  if (first) return coef < 0 ? `-${body}` : body;
  return coef < 0 ? ` - ${body}` : ` + ${body}`;
}

export default function QuadTileRectangle({ params, onState }: WidgetProps<Params, QuadTileRectangleState>) {
  const P = withDefaults(params, {
    a: 1,
    p: 2,
    c: 1,
    q: 3,
    maxX: 1,
    minConst: -5,
    maxConst: 5,
    square: false,
    target: undefined as number[] | undefined,
    lock: false as boolean | string[],
  });
  const maxX = clamp(Math.round(P.maxX), 1, 3);
  const minC = clamp(Math.round(P.minConst), -6, 0);
  const maxC = clamp(Math.round(P.maxConst), 0, 6);
  const sq = P.square;
  const fitX = (v: number) => clamp(Math.round(v), 1, maxX);
  const fitC = (v: number) => clamp(Math.round(v), minC, maxC);

  const [a, setA] = useState(() => fitX(P.a));
  const [p, setP] = useState(() => fitC(P.p));
  const [c0, setC] = useState(() => fitX(P.c));
  const [q0, setQ] = useState(() => fitC(P.q));
  const c = sq ? a : c0;
  const q = sq ? p : q0;

  const A2 = a * c;
  const xH = a * q; // 가로의 x 조각 × 세로의 상수 조각: 가로로 누운 막대
  const xV = c * p; // 가로의 상수 조각 × 세로의 x 조각: 세로로 선 막대
  const B1 = xH + xV;
  const C0 = p * q;
  const posX = (xH > 0 ? xH : 0) + (xV > 0 ? xV : 0);
  const negX = (xH < 0 ? -xH : 0) + (xV < 0 ? -xV : 0);

  const target = Array.isArray(P.target) && P.target.length === 3 && P.target.every((v) => typeof v === "number") ? (P.target as number[]) : null;
  const match = !!target && target[0] === A2 && target[1] === B1 && target[2] === C0;
  useReportState(onState, { a, p, c, q, coefs: [A2, B1, C0] as [number, number, number], posX, negX, match });

  // 그림: 왼쪽 위 꼭짓점 (0, H). 가로는 x 조각 a개 → 상수 조각 |p|개, 세로는 위에서부터 x 조각 c개 → 상수 조각 |q|개
  const W = a * X + Math.abs(p);
  const H = c * X + Math.abs(q);
  const span = maxX * X + Math.max(Math.abs(minC), maxC);
  type Piece = { from: number; len: number; isX: boolean; sign: number };
  const cols: Piece[] = [];
  for (let j = 0; j < a; j++) cols.push({ from: j * X, len: X, isX: true, sign: 1 });
  for (let j = 0; j < Math.abs(p); j++) cols.push({ from: a * X + j, len: 1, isX: false, sign: Math.sign(p) });
  const rows: Piece[] = [];
  for (let i = 0; i < c; i++) rows.push({ from: i * X, len: X, isX: true, sign: 1 });
  for (let i = 0; i < Math.abs(q); i++) rows.push({ from: c * X + i, len: 1, isX: false, sign: Math.sign(q) });

  const cellTone = (col: Piece, row: Piece): Tone => {
    if (col.sign * row.sign < 0) return "bad";
    if (col.isX && row.isX) return "algebra";
    if (col.isX || row.isX) return "function";
    return "gold";
  };
  const cellText = (col: Piece, row: Piece) => {
    const neg = col.sign * row.sign < 0 ? "−" : "";
    if (col.isX && row.isX) return "x²";
    if (col.isX || row.isX) return `${neg}x`;
    return `${neg}1`;
  };
  const sideText = (pc: Piece) => (pc.isX ? "x" : pc.sign < 0 ? "−1" : "1");
  const sideTone = (pc: Piece): Tone => (pc.isX ? "ink" : pc.sign < 0 ? "bad" : "gold");

  const left = factorTex(a, p);
  const right = factorTex(c, q);
  const productTex = sq || (a === c && p === q) ? `${left.startsWith("(") ? left : `(${left})`}^{2}` : `${left}${right}`;
  // 네 조각을 그대로 늘어놓은 식 → 동류항 정리
  const parts: [number, string][] = [
    [A2, "x^{2}"],
    [xH, "x"],
    [xV, "x"],
    [C0, ""],
  ].filter(([k]) => k !== 0) as [number, string][];
  const rawTex = parts.map(([k, v], i) => termTex(k, v, i === 0)).join("");
  const simpleTex = texPoly([C0, B1, A2]);
  const expandTex = xH !== 0 && xV !== 0 ? `${productTex} = ${rawTex} = ${simpleTex}` : `${productTex} = ${simpleTex}`;

  const cmp = (have: number, need: number) => (have === need ? "good" : "bad") as Tone;

  return (
    <WidgetFrame
      hint={target ? "변을 바꿔서 만들 식과 타일 수를 맞춰 보세요" : "변의 상수항을 바꾸면 칸이 바로 바뀌어요"}
      readout={
        <>
          <Readout tone="algebra" emphasis>
            <Tex>{expandTex}</Tex>
          </Readout>
          {negX > 0 && posX > 0 && (
            <Readout label="x 막대" tone="function">
              <Tex>{`${posX} - ${negX} = ${posX - negX}`}</Tex>
            </Readout>
          )}
          {target && (
            <>
              <Readout label="만들 식" tone="ink">
                <Tex>{texPoly([target[2], target[1], target[0]])}</Tex>
              </Readout>
              <Readout label="x² 타일" tone={cmp(A2, target[0])}>
                {`${A2} / ${target[0]}`}
              </Readout>
              <Readout label="x 막대(합)" tone={cmp(B1, target[1])}>
                {`${B1} / ${target[1]}`.replace(/-/g, "−")}
              </Readout>
              <Readout label="1 타일(합)" tone={cmp(C0, target[2])}>
                {`${C0} / ${target[2]}`.replace(/-/g, "−")}
              </Readout>
              {match && (
                <Readout tone="good" emphasis>
                  직사각형 완성!
                </Readout>
              )}
            </>
          )}
        </>
      }
      controls={
        sq ? (
          <>
            {maxX > 1 && !isLocked(P.lock, "a") && (
              <Stepper label={<Tex>{"\\text{한 변: }x\\text{의 계수}"}</Tex>} ariaLabel="한 변 x의 계수" value={a} onChange={setA} min={1} max={maxX} tone="algebra" />
            )}
            {!isLocked(P.lock, "p") && (
              <Stepper label={<Tex>{"\\text{한 변: 상수항}"}</Tex>} ariaLabel="한 변 상수항" value={p} onChange={setP} min={minC} max={maxC} tone="gold" format={(v) => String(v).replace("-", "−")} />
            )}
          </>
        ) : (
          <>
            {maxX > 1 && !isLocked(P.lock, "a") && (
              <Stepper label={<Tex>{"\\text{가로: }x\\text{의 계수}"}</Tex>} ariaLabel="가로 x의 계수" value={a} onChange={setA} min={1} max={maxX} tone="algebra" />
            )}
            {!isLocked(P.lock, "p") && (
              <Stepper label={<Tex>{"\\text{가로: 상수항}"}</Tex>} ariaLabel="가로 상수항" value={p} onChange={setP} min={minC} max={maxC} tone="gold" format={(v) => String(v).replace("-", "−")} />
            )}
            {maxX > 1 && !isLocked(P.lock, "c") && (
              <Stepper label={<Tex>{"\\text{세로: }x\\text{의 계수}"}</Tex>} ariaLabel="세로 x의 계수" value={c0} onChange={setC} min={1} max={maxX} tone="algebra" />
            )}
            {!isLocked(P.lock, "q") && (
              <Stepper label={<Tex>{"\\text{세로: 상수항}"}</Tex>} ariaLabel="세로 상수항" value={q0} onChange={setQ} min={minC} max={maxC} tone="gold" format={(v) => String(v).replace("-", "−")} />
            )}
          </>
        )
      }
    >
      <Stage
        xMin={-1.1}
        xMax={span + 0.3}
        yMin={-0.3}
        yMax={span + 0.9}
        maxHeight={420}
        label={`가로 ${left.replace(/[()]/g, "")}, 세로 ${right.replace(/[()]/g, "")}인 직사각형을 타일로 채운 그림`}
      >
        <g>
          {cols.map((col, j) =>
            rows.map((row, i) => {
              const y0 = span - row.from - row.len;
              const t = cellTone(col, row);
              const small = !col.isX && !row.isX;
              return (
                <g key={`${j}-${i}`}>
                  <Rect x={col.from} y={y0} width={col.len} height={row.len} tone={t} fillOpacity={t === "bad" ? 0.26 : 0.2} weight={1.1} />
                  <Label x={col.from + col.len / 2} y={y0 + row.len / 2} place="c" gap={0} tone={t} size={small ? 10 : col.isX && row.isX ? 14 : 11}>
                    {cellText(col, row)}
                  </Label>
                </g>
              );
            }),
          )}
        </g>
        {W > 0 && H > 0 && <Rect x={0} y={span - H} width={W} height={H} tone="ink" fillOpacity={0} weight={2} />}
        {cols.map((col, j) => (
          <Label key={`t${j}`} x={col.from + col.len / 2} y={span} place="n" gap={5} tone={sideTone(col)} weight="bold" size={col.isX ? 14 : 11}>
            {sideText(col)}
          </Label>
        ))}
        {rows.map((row, i) => (
          <Label key={`l${i}`} x={0} y={span - row.from - row.len / 2} place="w" gap={5} tone={sideTone(row)} weight="bold" size={row.isX ? 14 : 11}>
            {sideText(row)}
          </Label>
        ))}
      </Stage>
    </WidgetFrame>
  );
}
