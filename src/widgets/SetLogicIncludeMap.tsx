"use client";
/**
 * 포함 관계 그림(집합·명제 공용).
 * 1부터 N까지의 자연수 구슬을 두 조건(A, B 또는 p, q)에 따라 벤 다이어그램에 넣는다.
 * 두 집합의 관계에 따라 그림 모양이 저절로 바뀐다:
 *   겹침 → 두 원이 엇갈림, A ⊂ B → 작은 원이 큰 원 안으로, A = B → 원 하나, 겹치는 원소 없음 → 떨어진 두 원.
 * mode="prop"이면 P, Q(진리집합)로 읽고, P에는 있는데 Q 밖에 있는 구슬을 '반례'로 빨갛게 칠한다.
 * notView(아니다로 보기)를 켜면 P 바깥(~p)과 Q 바깥(~q)을 칠해 대우를 보여 준다.
 * single이면 조건 하나(P)만 그린다('모든', '어떤', 부정).
 *
 * 다른 집합 위젯(SetLogicRegionPainter)이 같은 구슬 자리 계산을 쓰도록 도우미를 내보낸다.
 */
import { useId, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Tex, Toggle, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포함 관계 그림",
  description: "두 조건을 고르면 구슬이 벤 다이어그램에 들어가요. 한 원이 다른 원 안에 쏙 들어가는 때는 언제일까요?",
  strand: "algebra",
  lab: true,
};

/* ───────── 조건 목록(자연수) ───────── */

export const SET_LOGIC_CONDS: Record<string, { label: string; test: (n: number) => boolean }> = {
  div12: { label: "12의 약수", test: (n) => 12 % n === 0 },
  div6: { label: "6의 약수", test: (n) => 6 % n === 0 },
  div4: { label: "4의 약수", test: (n) => 4 % n === 0 },
  div8: { label: "8의 약수", test: (n) => 8 % n === 0 },
  mul2: { label: "2의 배수", test: (n) => n % 2 === 0 },
  even: { label: "짝수", test: (n) => n % 2 === 0 },
  odd: { label: "홀수", test: (n) => n % 2 === 1 },
  mul3: { label: "3의 배수", test: (n) => n % 3 === 0 },
  mul4: { label: "4의 배수", test: (n) => n % 4 === 0 },
  mul6: { label: "6의 배수", test: (n) => n % 6 === 0 },
  prime: { label: "소수", test: (n) => n > 1 && [2, 3, 5, 7, 11, 13, 17, 19].includes(n) },
  square: { label: "제곱수", test: (n) => Number.isInteger(Math.sqrt(n)) },
  le3: { label: "3 이하인 수", test: (n) => n <= 3 },
  le6: { label: "6 이하인 수", test: (n) => n <= 6 },
  gt8: { label: "8보다 큰 수", test: (n) => n > 8 },
  all: { label: "자연수", test: () => true },
};

/* ───────── 벤 다이어그램 자리 계산(공용) ───────── */

export type VennRel = "overlap" | "aInB" | "bInA" | "equal" | "disjoint" | "single";
export interface Circ {
  cx: number;
  cy: number;
  r: number;
}
export const VENN_W = 420;
export const VENN_H = 300;
/** 전체를 나타내는 직사각형 */
export const VENN_U = { x: 6, y: 30, w: 408, h: 264 };
export const VENN_TOKEN_R = 14;
const TOKEN_R = VENN_TOKEN_R;
const MARGIN = TOKEN_R + 2;

export function vennLayout(rel: VennRel): { A: Circ; B: Circ } {
  switch (rel) {
    case "aInB":
      return { A: { cx: 242, cy: 134, r: 56 }, B: { cx: 198, cy: 134, r: 104 } };
    case "bInA":
      return { A: { cx: 222, cy: 134, r: 104 }, B: { cx: 178, cy: 134, r: 56 } };
    case "equal":
    case "single":
      return { A: { cx: 210, cy: 134, r: 100 }, B: { cx: 210, cy: 134, r: 100 } };
    case "disjoint":
      return { A: { cx: 110, cy: 134, r: 82 }, B: { cx: 310, cy: 134, r: 82 } };
    default:
      return { A: { cx: 165, cy: 134, r: 96 }, B: { cx: 255, cy: 134, r: 96 } };
  }
}

/** 영역: 0 = A에만, 1 = 둘 다, 2 = B에만, 3 = 바깥 */
export type VennRegion = 0 | 1 | 2 | 3;
const d = (x: number, y: number, c: Circ) => Math.hypot(x - c.cx, y - c.cy);

/** 영역마다 구슬 자리(읽는 순서: 위→아래, 왼→오). counts[k]개씩 */
export function vennSlots(rel: VennRel, counts: [number, number, number, number]): [number, number][][] {
  const { A, B } = vennLayout(rel);
  const one = rel === "equal" || rel === "single";
  const inside = (x: number, y: number, c: Circ) => d(x, y, c) <= c.r - MARGIN;
  const outside = (x: number, y: number, c: Circ) => d(x, y, c) >= c.r + MARGIN;
  const regionOf = (x: number, y: number): VennRegion | -1 => {
    if (one) return inside(x, y, A) ? 1 : outside(x, y, A) ? 3 : -1;
    const ia = inside(x, y, A), oa = outside(x, y, A), ib = inside(x, y, B), ob = outside(x, y, B);
    if (ia && ob) return 0;
    if (ia && ib) return 1;
    if (oa && ib) return 2;
    if (oa && ob) return 3;
    return -1;
  };
  const anchors: [number, number][] = (() => {
    const mid: [number, number] = [(A.cx + B.cx) / 2, (A.cy + B.cy) / 2];
    const bottom: [number, number] = [210, 254];
    if (one) return [[A.cx, A.cy], [A.cx, A.cy], [A.cx, A.cy], bottom];
    if (rel === "disjoint") return [[A.cx, A.cy], mid, [B.cx, B.cy], bottom];
    if (rel === "aInB") return [[A.cx, A.cy], [A.cx, A.cy], [B.cx - B.r * 0.5, B.cy], bottom];
    if (rel === "bInA") return [[A.cx + A.r * 0.5, A.cy], [B.cx, B.cy], [B.cx, B.cy], bottom];
    return [[A.cx - A.r * 0.48, A.cy], mid, [B.cx + B.r * 0.48, B.cy], bottom];
  })();
  const pools: [number, number][][] = [[], [], [], []];
  // 30 간격 격자(가운데 x = 210, y = 134를 지나게)
  for (let j = -2; j <= 4; j++)
    for (let i = -6; i <= 6; i++) {
      const x = 210 + 30 * i, y = 134 + 30 * j;
      const r = regionOf(x, y);
      if (r >= 0) pools[r].push([x, y]);
    }
  return pools.map((pool, k) => {
    const [ax, ay] = anchors[k];
    // 바깥은 아래 줄부터 채운다(세로 거리에 무게)
    const w = k === 3 ? 6 : 1;
    const chosen = [...pool].sort((p, q) => Math.hypot(p[0] - ax, (p[1] - ay) * w) - Math.hypot(q[0] - ax, (q[1] - ay) * w)).slice(0, counts[k]);
    return chosen.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  });
}

/** 원을 transform으로 그려서 모양이 바뀔 때 부드럽게 옮겨 가게 한다 */
export const circStyle = (c: Circ) => ({
  transform: `translate(${c.cx}px, ${c.cy}px) scale(${c.r})`,
  transition: "transform 0.5s ease",
});
export const moveStyle = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)`, transition: "transform 0.5s ease" });

/** "\{1, 2, 3\}" (비면 ∅) */
export const texSet = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join(", ")}\\}` : "\\varnothing");

/* ───────── 위젯 ───────── */

export type SetLogicIncludeMapParams = {
  /** 1부터 n까지(기본 12, 최대 20) */
  n?: number;
  a?: string;
  b?: string;
  /** 고를 수 있는 조건 키(기본: 몇 가지) */
  options?: string[];
  /** "set"(A, B) | "prop"(p, q와 진리집합 P, Q) */
  mode?: string;
  /** 조건 하나만 */
  single?: boolean;
  /** '아니다로 보기' 토글을 보일지 */
  notToggle?: boolean;
  /** 처음부터 '아니다로 보기' */
  notView?: boolean;
  /** '역으로 바꾸기' 버튼 */
  swap?: boolean;
  /** single + prop: '모든', '어떤' 참·거짓을 보일지(기본 true) */
  quant?: boolean;
  lock?: boolean | string[];
};

export interface SetLogicIncludeMapState {
  a: string;
  b: string;
  A: number[];
  B: number[];
  rel: VennRel;
  /** A ⊂ B (명제 p → q 참) */
  aSubB: boolean;
  bSubA: boolean;
  /** A − B (명제 p → q의 반례) */
  counter: number[];
  notView: boolean;
  /** single: 모든 x가 조건을 만족하는지 / 만족하는 x가 있는지 */
  all: boolean;
  some: boolean;
}

const DEFAULT_OPTIONS = ["div12", "div6", "mul2", "mul3", "mul4", "mul6", "odd", "prime"];

export function relationOf(A: number[], B: number[]): Exclude<VennRel, "single"> {
  const sa = new Set(A), sb = new Set(B);
  const aInB = A.every((x) => sb.has(x));
  const bInA = B.every((x) => sa.has(x));
  if (aInB && bInA) return "equal";
  if (aInB) return "aInB";
  if (bInA) return "bInA";
  if (!A.some((x) => sb.has(x))) return "disjoint";
  return "overlap";
}

export default function SetLogicIncludeMap({ params, onState }: WidgetProps<SetLogicIncludeMapParams, SetLogicIncludeMapState>) {
  const P = withDefaults(params, {
    n: 12,
    a: "mul4",
    b: "mul2",
    options: DEFAULT_OPTIONS as string[],
    mode: "set",
    single: false,
    notToggle: false,
    notView: false,
    swap: false,
    quant: true,
    lock: false as boolean | string[],
  });
  const uid = useId().replace(/:/g, "");
  const N = Math.max(4, Math.min(20, Math.round(P.n)));
  const opts = P.options.filter((k) => k in SET_LOGIC_CONDS);
  const valid = (k: string, fb: string) => (k in SET_LOGIC_CONDS ? k : fb);
  const [a, setA] = useState(() => valid(P.a, "mul4"));
  const [b, setB] = useState(() => valid(P.b, "mul2"));
  const [notView, setNotView] = useState(P.notView);
  const prop = P.mode === "prop";
  const nA = prop ? "P" : "A";
  const nB = prop ? "Q" : "B";

  const U = Array.from({ length: N }, (_, i) => i + 1);
  const A = U.filter(SET_LOGIC_CONDS[a].test);
  const B = P.single ? [] : U.filter(SET_LOGIC_CONDS[b].test);
  const rel: VennRel = P.single ? "single" : relationOf(A, B);
  const sa = new Set(A), sb = new Set(B);
  const aSubB = A.every((x) => sb.has(x));
  const bSubA = B.every((x) => sa.has(x));
  const counter = P.single ? [] : A.filter((x) => !sb.has(x));
  const all = A.length === N;
  const some = A.length > 0;

  useReportState(onState, { a, b, A, B, rel, aSubB, bSubA, counter, notView, all, some });

  const regionOf = (x: number): VennRegion => {
    if (P.single) return sa.has(x) ? 1 : 3;
    const ia = sa.has(x), ib = sb.has(x);
    return ia && !ib ? 0 : ia && ib ? 1 : ib ? 2 : 3;
  };
  const groups: number[][] = [[], [], [], []];
  for (const x of U) groups[regionOf(x)].push(x);
  const slots = vennSlots(rel, [groups[0].length, groups[1].length, groups[2].length, groups[3].length]);
  const pos = new Map<number, [number, number]>();
  groups.forEach((g, k) => g.forEach((x, i) => pos.set(x, slots[k][i] ?? [210, 254])));
  const { A: cA, B: cB } = vennLayout(rel);

  // 큰 원을 먼저 그려 작은 원이 위에 보이게
  const showB = !P.single && rel !== "equal";
  const bigFirst = cA.r >= cB.r ? ["B", "A"] : ["A", "B"];

  const labelAt = (c: Circ, side: -1 | 1) => [c.cx + side * c.r * 0.72 + side * 6, c.cy - c.r * 0.72 - 4] as const;
  const [lax, lay] = labelAt(cA, rel === "bInA" ? 1 : -1);
  const [lbx, lby] = labelAt(cB, rel === "aInB" ? -1 : 1);

  const condTex = (k: string) => SET_LOGIC_CONDS[k].label;
  const condOptions = opts.map((k) => ({ value: k, label: SET_LOGIC_CONDS[k].label }));

  const tokenCls = (x: number) => {
    const r = regionOf(x);
    if (notView) {
      // ~q 이면서 p (= 반례)는 빨강, ~p는 보라 테두리 굵게
      if (r === 0 && !P.single) return { c: "fill-bad-soft stroke-bad", t: "fill-ink" };
      if (r === 3) return { c: "fill-surface stroke-ink", t: "fill-ink" };
      return { c: "fill-surface stroke-line", t: "fill-ink-faint" };
    }
    if (r === 0) return prop ? { c: "fill-bad-soft stroke-bad", t: "fill-ink" } : { c: "fill-surface stroke-strand-algebra", t: "fill-ink" };
    if (r === 1) return { c: "fill-surface stroke-ink", t: "fill-ink" };
    if (r === 2) return { c: "fill-surface stroke-strand-function", t: "fill-ink" };
    return { c: "fill-surface stroke-line", t: "fill-ink-soft" };
  };

  const relText = (() => {
    if (P.single) return null;
    if (prop) {
      return aSubB ? (
        <Readout label={<Tex>{"p \\to q"}</Tex>} tone="good" emphasis>
          참 <Tex>{`(${nA} \\subset ${nB})`}</Tex>
        </Readout>
      ) : (
        <Readout label={<Tex>{"p \\to q"}</Tex>} tone="bad" emphasis>
          거짓 · 반례 {counter.join(", ")}
        </Readout>
      );
    }
    const t =
      rel === "equal"
        ? `${nA} = ${nB}`
        : rel === "aInB"
          ? `${nA} \\subset ${nB}`
          : rel === "bInA"
            ? `${nB} \\subset ${nA}`
            : rel === "disjoint"
              ? `${nA}, ${nB}\\text{는 겹치지 않아요}`
              : `${nA} \\not\\subset ${nB},\\ ${nB} \\not\\subset ${nA}`;
    return (
      <Readout label="관계" tone={rel === "overlap" || rel === "disjoint" ? "soft" : "good"} emphasis>
        <Tex>{t}</Tex>
      </Readout>
    );
  })();

  const maskId = `mw-slim-${uid}`;
  const hatchId = `mw-slih-${uid}`;
  const U0 = VENN_U;
  const svgLabel = P.single
    ? `${nA}: ${condTex(a)}. 원 안 ${A.join(", ") || "없음"}`
    : `${nA}: ${condTex(a)}, ${nB}: ${condTex(b)}. ${nA} = {${A.join(", ")}}, ${nB} = {${B.join(", ")}}`;

  return (
    <WidgetFrame
      hint={P.single ? "조건을 바꿔 보세요" : "조건을 바꾸면 그림 모양이 어떻게 바뀌나요?"}
      readout={
        <>
          <Readout label={<span className="text-strand-algebra">{nA}</span>}>
            <Tex>{texSet(A)}</Tex>
          </Readout>
          {!P.single && (
            <Readout label={<span className="text-strand-function">{nB}</span>}>
              <Tex>{texSet(B)}</Tex>
            </Readout>
          )}
          {relText}
          {P.single && prop && P.quant && (
            <>
              <Readout label="모든 x에 대하여 p" tone={all ? "good" : "bad"} emphasis>
                {all ? "참" : "거짓"}
              </Readout>
              <Readout label="어떤 x에 대하여 p" tone={some ? "good" : "bad"} emphasis>
                {some ? "참" : "거짓"}
              </Readout>
            </>
          )}
          {notView && !P.single && (
            <Readout label={<Tex>{"\\mathord{\\sim}q \\to \\mathord{\\sim}p"}</Tex>} tone={aSubB ? "good" : "bad"} emphasis>
              {aSubB ? "참" : `거짓 · 반례 ${counter.join(", ")}`}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full min-w-0 flex-col gap-3">
          {!isLocked(P.lock, "a") && (
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xs font-semibold text-strand-algebra">{prop ? "조건 p: x는 …" : "집합 A: … 의 모임"}</span>
              <Segmented label={prop ? "조건 p" : "집합 A의 조건"} value={a} onChange={setA} options={condOptions} tone="algebra" />
            </div>
          )}
          {!P.single && !isLocked(P.lock, "b") && (
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xs font-semibold text-strand-function">{prop ? "조건 q: x는 …" : "집합 B: … 의 모임"}</span>
              <Segmented label={prop ? "조건 q" : "집합 B의 조건"} value={b} onChange={setB} options={condOptions} tone="function" />
            </div>
          )}
          {(P.swap || P.notToggle) && (
            <div className="flex flex-wrap items-center gap-3">
              {P.swap && !P.single && (
                <KitButton
                  onClick={() => {
                    setA(b);
                    setB(a);
                  }}
                >
                  ⇄ {prop ? "역으로 바꾸기(p와 q 맞바꾸기)" : "A와 B 맞바꾸기"}
                </KitButton>
              )}
              {P.notToggle && <Toggle label="‘아니다’로 보기" checked={notView} onChange={setNotView} />}
            </div>
          )}
        </div>
      }
    >
      <svg viewBox={`0 0 ${VENN_W} ${VENN_H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 560 }} role="img" aria-label={svgLabel}>
        <defs>
          <pattern id={hatchId} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={9} height={9} className="fill-strand-function-soft" />
            <line x1={0} y1={0} x2={0} y2={9} className="stroke-strand-function" strokeWidth={3} />
          </pattern>
          <mask id={maskId}>
            <rect x={U0.x} y={U0.y} width={U0.w} height={U0.h} fill="white" />
            <circle cx={0} cy={0} r={1} fill="black" style={circStyle(cB)} />
          </mask>
        </defs>
        <text x={U0.x} y={20} fontSize={13} className="fill-ink-soft">
          1부터 {N}까지의 자연수
        </text>
        {notView && (
          // 원 이름은 그대로 두고, 바깥이 무엇인지는 오른쪽 위에 따로 적는다(원 옆에 ~p를 쓰면 원 안이 ~p로 읽힌다)
          <text x={U0.x + U0.w} y={20} textAnchor="end" fontSize={13} fontWeight={700}>
            <tspan className="fill-strand-algebra">보라 바탕 = {prop ? "~p" : `${nA} 바깥`}</tspan>
            {!P.single && <tspan className="fill-strand-function">{`  ·  빗금 = ${prop ? "~q" : `${nB} 바깥`}`}</tspan>}
          </text>
        )}
        <rect x={U0.x} y={U0.y} width={U0.w} height={U0.h} rx={10} className={notView ? "fill-strand-algebra-soft stroke-line" : "fill-surface stroke-line"} strokeWidth={1.5} />
        {notView ? (
          <>
            {/* P 안은 희게 → 보라 바탕이 ~p. Q 바깥은 파란 빗금 → ~q */}
            <circle cx={0} cy={0} r={1} className="fill-surface" style={circStyle(cA)} />
            {!P.single && <rect x={U0.x} y={U0.y} width={U0.w} height={U0.h} rx={10} fill={`url(#${hatchId})`} mask={`url(#${maskId})`} opacity={0.55} />}
            {!P.single && <circle cx={0} cy={0} r={1} className="fill-none stroke-strand-function" strokeWidth={2.5} vectorEffect="non-scaling-stroke" style={circStyle(cB)} />}
            <circle cx={0} cy={0} r={1} className="fill-none stroke-strand-algebra" strokeWidth={2.5} vectorEffect="non-scaling-stroke" style={circStyle(cA)} />
          </>
        ) : (
          bigFirst.map((k) =>
            k === "A" ? (
              <circle key="A" cx={0} cy={0} r={1} className="fill-strand-algebra-soft stroke-strand-algebra" fillOpacity={0.6} strokeWidth={2.5} vectorEffect="non-scaling-stroke" style={circStyle(cA)} />
            ) : showB ? (
              <circle key="B" cx={0} cy={0} r={1} className="fill-strand-function-soft stroke-strand-function" fillOpacity={0.6} strokeWidth={2.5} vectorEffect="non-scaling-stroke" style={circStyle(cB)} />
            ) : null,
          )
        )}
        {rel === "equal" ? (
          <g style={moveStyle(lax, lay)}>
            <text textAnchor="middle" fontSize={17} fontWeight={700} className="fill-ink">
              {nA} = {nB}
            </text>
          </g>
        ) : (
          <>
            <g style={moveStyle(lax, lay)}>
              <text textAnchor="middle" fontSize={18} fontWeight={700} className="fill-strand-algebra">
                {nA}
              </text>
            </g>
            {showB && (
              <g style={moveStyle(lbx, lby)}>
                <text textAnchor="middle" fontSize={18} fontWeight={700} className="fill-strand-function">
                  {nB}
                </text>
              </g>
            )}
          </>
        )}
        {U.map((x) => {
          const [px, py] = pos.get(x)!;
          const k = tokenCls(x);
          return (
            <g key={x} style={moveStyle(px, py)}>
              <circle r={TOKEN_R} className={k.c} strokeWidth={2} />
              <text y={5} textAnchor="middle" fontSize={15} fontWeight={700} className={k.t}>
                {x}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="px-2 pb-1 text-center text-xs text-ink-soft">
        <span className="font-semibold text-strand-algebra">
          {prop ? `p: x는 ${condTex(a)}` : `A: ${condTex(a)}`}
        </span>
        {!P.single && (
          <>
            <span className="mx-2 text-ink-faint">·</span>
            <span className="font-semibold text-strand-function">
              {prop ? `q: x는 ${condTex(b)}` : `B: ${condTex(b)}`}
            </span>
          </>
        )}
        {notView && <span className="ml-2">(보라 바탕 = {prop ? "p가 아닌 곳" : "A 바깥"}{!P.single && `, 파란 빗금 = ${prop ? "q가 아닌 곳" : "B 바깥"}`})</span>}
        {!notView && prop && !P.single && counter.length > 0 && <span className="ml-2 text-bad">빨간 구슬 = 반례</span>}
      </p>
    </WidgetFrame>
  );
}
