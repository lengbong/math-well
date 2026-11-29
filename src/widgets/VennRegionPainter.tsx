"use client";
/**
 * 벤 다이어그램 칠하기 — 고1 집합의 연산.
 * 전체집합 U 안의 두(또는 세) 집합이 만드는 조각을 눌러 칠한다. 칠한 곳이 어떤 집합인지,
 * 원소가 무엇이고 몇 개인지 바로 보인다. 빗금 겹쳐 보기로 드모르간의 법칙을 눈으로 확인한다.
 *
 * 조각 번호: A에 속하면 1, B에 속하면 2, C에 속하면 4를 더한 값. (0 = 어느 집합에도 속하지 않는 바깥)
 *   두 집합: 0 바깥, 1 A에만, 2 B에만, 3 A와 B 모두
 *
 * params
 * - sets: 2 | 3. 기본 2
 * - U, A, B, C: 원소(수). 주면 조각마다 원소를 적는다. U를 안 주면 A, B, C를 모은 것
 * - counts: 조각 번호 순서의 원소 개수(원소 대신 개수만 보일 때). 예: [5, 8, 5, 4]
 * - painted: 처음에 칠해 둘 조각 번호
 * - target: 위에 적어 둘 "칠할 집합"의 KaTeX 식. 예: "A \\cap B^{C}"
 * - names: 칠한 곳의 이름(식)을 보일지(두 집합일 때만). 기본 true
 * - hatch: 빗금 겹쳐 보기 단추로 둘 것. "A" "B" "C" "Ac" "Bc" "Cc" 가운데. 예: ["Ac", "Bc"]
 *
 * onState: { regions, elements, count, hatch }
 */
import { useId, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, Toggle, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "벤 다이어그램 칠하기",
  description: "벤 다이어그램의 조각을 칠해 합집합, 교집합, 여집합, 차집합을 만들어요. 다르게 쓴 두 식이 같은 그림이 될 때도 있어요.",
  strand: "algebra",
  lab: true,
};

export type VennRegionPainterParams = {
  sets?: number;
  U?: number[];
  A?: number[];
  B?: number[];
  C?: number[];
  counts?: number[];
  painted?: number[];
  target?: string;
  names?: boolean;
  hatch?: string[];
};

export interface VennRegionPainterState {
  /** 칠한 조각 번호(오름차순) */
  regions: number[];
  /** 칠한 곳의 원소(오름차순). 원소를 주지 않았으면 빈 배열 */
  elements: number[];
  /** 칠한 곳의 원소 개수(원소나 counts를 주었을 때. 아니면 0) */
  count: number;
  /** 켜 둔 빗금 */
  hatch: string[];
}

const W = 400;
const H = 280;
type Circ = { cx: number; cy: number; r: number };
const GEO: Record<number, { circles: Circ[]; labels: [number, number][]; anchors: [number, number][] }> = {
  2: {
    circles: [
      { cx: 152, cy: 132, r: 98 },
      { cx: 248, cy: 132, r: 98 },
    ],
    labels: [
      [66, 44],
      [334, 44],
    ],
    anchors: [
      [200, 258],
      [100, 132],
      [300, 132],
      [200, 132],
    ],
  },
  3: {
    circles: [
      { cx: 160, cy: 108, r: 80 },
      { cx: 240, cy: 108, r: 80 },
      { cx: 200, cy: 176, r: 80 },
    ],
    labels: [
      [84, 44],
      [316, 44],
      [282, 252],
    ],
    anchors: [
      [56, 250],
      [120, 92],
      [280, 92],
      [200, 76],
      [200, 222],
      [148, 160],
      [252, 160],
      [200, 130],
    ],
  },
};
const SET_NAMES = ["A", "B", "C"];
const HATCH_TONE = ["stroke-strand-algebra", "stroke-strand-function", "stroke-strand-geometry"];
const SET_TONE = ["stroke-strand-algebra", "stroke-strand-function", "stroke-strand-geometry"];
const SET_TEXT = ["fill-strand-algebra", "fill-strand-function", "fill-strand-geometry"];

/** 두 집합일 때 칠한 조각들의 이름 */
const NAMES2: Record<string, string> = {
  "": "\\varnothing",
  "0": "(A \\cup B)^{C} = A^{C} \\cap B^{C}",
  "1": "A - B = A \\cap B^{C}",
  "2": "B - A = B \\cap A^{C}",
  "3": "A \\cap B",
  "0,1": "B^{C}",
  "0,2": "A^{C}",
  "0,3": "(A \\cap B) \\cup (A \\cup B)^{C}",
  "1,2": "(A - B) \\cup (B - A)",
  "1,3": "A",
  "2,3": "B",
  "0,1,2": "(A \\cap B)^{C} = A^{C} \\cup B^{C}",
  "0,1,3": "A \\cup B^{C}",
  "0,2,3": "A^{C} \\cup B",
  "1,2,3": "A \\cup B",
  "0,1,2,3": "U",
};
const regionWords = (id: number, n: number) => {
  if (id === 0) return "어느 집합에도 속하지 않는 바깥";
  const inn = SET_NAMES.slice(0, n).filter((_, i) => id & (1 << i));
  return inn.length === n ? `${inn.join(", ")} 모두에 속하는 곳` : `${inn.join(", ")}에만 속하는 곳`;
};
const HATCH_LABEL: Record<string, string> = {
  A: "A에 빗금",
  B: "B에 빗금",
  C: "C에 빗금",
  Ac: "A의 여집합에 빗금",
  Bc: "B의 여집합에 빗금",
  Cc: "C의 여집합에 빗금",
};
const lines = (xs: number[], per: number) => {
  const out: string[] = [];
  for (let i = 0; i < xs.length; i += per) out.push(xs.slice(i, i + per).join(", "));
  return out;
};

export default function VennRegionPainter({ params, onState }: WidgetProps<VennRegionPainterParams, VennRegionPainterState>) {
  const p = withDefaults(params, {
    sets: 2,
    U: undefined as number[] | undefined,
    A: undefined as number[] | undefined,
    B: undefined as number[] | undefined,
    C: undefined as number[] | undefined,
    counts: undefined as number[] | undefined,
    painted: [] as number[],
    target: "",
    names: true,
    hatch: [] as string[],
  });
  const n = p.sets === 3 ? 3 : 2;
  const R = 1 << n;
  const geo = GEO[n];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const sets = [p.A, p.B, p.C].slice(0, n).map((s) => (Array.isArray(s) ? s : []));
  const hasElements = sets.some((s) => s.length > 0) || (Array.isArray(p.U) && p.U.length > 0);
  const universe = [...new Set([...(Array.isArray(p.U) ? p.U : []), ...sets.flat()])].sort((a, b) => a - b);
  const regionOf = (x: number) => sets.reduce((m, s, i) => m | (s.includes(x) ? 1 << i : 0), 0);
  const byRegion = Array.from({ length: R }, (_, id) => universe.filter((x) => regionOf(x) === id));
  const counts = hasElements ? byRegion.map((xs) => xs.length) : Array.isArray(p.counts) && p.counts.length >= R ? p.counts.slice(0, R) : null;

  const [on, setOn] = useState<boolean[]>(() => Array.from({ length: R }, (_, i) => p.painted.includes(i)));
  const hatchChoices = p.hatch.filter((h) => h in HATCH_LABEL && SET_NAMES.indexOf(h[0]) < n);
  const [hatch, setHatch] = useState<string[]>([]);

  const regions = on.flatMap((v, i) => (v ? [i] : []));
  const elements = hasElements ? regions.flatMap((i) => byRegion[i]).sort((a, b) => a - b) : [];
  const count = counts ? regions.reduce((s, i) => s + counts[i], 0) : 0;
  useReportState(onState, { regions, elements, count, hatch });

  const toggle = (i: number) => setOn((arr) => arr.map((v, k) => (k === i ? !v : v)));
  const uRect = `M4 4H${W - 4}V${H - 4}H4Z`;
  const circPath = (c: Circ) => `M${c.cx - c.r} ${c.cy}a${c.r} ${c.r} 0 1 0 ${2 * c.r} 0a${c.r} ${c.r} 0 1 0 ${-2 * c.r} 0Z`;
  const clip = (i: number, inside: boolean) => `url(#${uid}${inside ? "i" : "o"}${i})`;
  /** 조각 id 모양으로 자른 children */
  const clipped = (id: number, child: React.ReactNode) => geo.circles.reduce<React.ReactNode>((acc, _, i) => <g clipPath={clip(i, !!(id & (1 << i)))}>{acc}</g>, child);
  const per = n === 2 ? 3 : 2;

  return (
    <WidgetFrame
      hint="조각을 눌러 칠하거나 지워요"
      readout={
        <>
          {p.names && n === 2 && (
            <Readout label="칠한 곳" tone="gold" emphasis>
              <Tex>{NAMES2[regions.join(",")] ?? ""}</Tex>
            </Readout>
          )}
          {hasElements && (
            <Readout label="원소">
              <Tex>{elements.length ? `\\{${elements.join(",\\, ")}\\}` : "\\varnothing"}</Tex>
            </Readout>
          )}
          {counts && (
            <Readout label="칠한 곳의 원소 개수" tone="brand">
              {count}
            </Readout>
          )}
          {!counts && !(p.names && n === 2) && <Readout label="칠한 조각">{regions.length}개</Readout>}
        </>
      }
      controls={
        <>
          {hatchChoices.map((h) => (
            <Toggle
              key={h}
              label={HATCH_LABEL[h]}
              checked={hatch.includes(h)}
              onChange={(v) => setHatch((cur) => (v ? [...cur.filter((x) => x !== h), h].sort() : cur.filter((x) => x !== h)))}
              tone={(["algebra", "function", "geometry"] as const)[SET_NAMES.indexOf(h[0])]}
            />
          ))}
          <KitButton variant="ghost" onClick={() => setOn((arr) => arr.map(() => false))} disabled={!regions.length}>
            모두 지우기
          </KitButton>
        </>
      }
    >
      {p.target && (
        <p className="pb-1.5 text-center text-sm text-ink">
          <span className="mr-2 text-xs text-ink-faint">칠할 집합</span>
          <Tex>{p.target}</Tex>
        </p>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 560 }} role="group" aria-label={`집합 ${SET_NAMES.slice(0, n).join(", ")}의 벤 다이어그램`}>
        <defs>
          {geo.circles.map((c, i) => (
            <g key={i}>
              <clipPath id={`${uid}i${i}`}>
                <circle cx={c.cx} cy={c.cy} r={c.r} />
              </clipPath>
              <clipPath id={`${uid}o${i}`}>
                <path d={`${uRect}${circPath(c)}`} clipRule="evenodd" />
              </clipPath>
              <pattern id={`${uid}h${i}`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform={`rotate(${[45, -45, 0][i]})`}>
                <line x1={0} y1={4.5} x2={9} y2={4.5} className={HATCH_TONE[i]} strokeWidth={1.6} />
              </pattern>
            </g>
          ))}
        </defs>
        {Array.from({ length: R }, (_, id) => {
          const [ax, ay] = geo.anchors[id];
          const els = hasElements ? lines(byRegion[id], id === 0 ? 12 : per) : [];
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-pressed={on[id]}
              aria-label={`${regionWords(id, n)}${on[id] ? ", 칠함" : ""}`}
              onClick={() => toggle(id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(id);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
              style={{ touchAction: "manipulation", outline: "none" }}
            >
              {clipped(id, <path d={uRect} className={on[id] ? "fill-gold" : "fill-surface"} fillOpacity={on[id] ? 0.5 : 1} />)}
              <circle cx={ax} cy={ay - 4} r={22} className="ring pointer-events-none fill-none stroke-brand opacity-0" strokeWidth={3} />
              {els.length > 0 ? (
                <text textAnchor="middle" fontSize={15} fontWeight={600} className="fill-ink" pointerEvents="none">
                  {els.map((t, k) => (
                    <tspan key={k} x={ax} y={ay + 5 - (els.length - 1) * 9 + k * 18}>
                      {t}
                    </tspan>
                  ))}
                </text>
              ) : (
                !hasElements &&
                counts && (
                  <text x={ax} y={ay} textAnchor="middle" fontSize={17} fontWeight={700} className="fill-ink" pointerEvents="none">
                    {counts[id]}
                  </text>
                )
              )}
            </g>
          );
        })}
        <g pointerEvents="none">
          {hatch.map((h) => {
            const i = SET_NAMES.indexOf(h[0]);
            return (
              <g key={h} clipPath={clip(i, h.length === 1)}>
                <path d={uRect} fill={`url(#${uid}h${i})`} />
              </g>
            );
          })}
          <path d={uRect} className="fill-none stroke-ink-faint" strokeWidth={1.5} />
          {geo.circles.map((c, i) => (
            <circle key={i} cx={c.cx} cy={c.cy} r={c.r} className={`fill-none ${SET_TONE[i]}`} strokeWidth={2.2} />
          ))}
          <text x={14} y={24} fontSize={15} fontStyle="italic" className="fill-ink-soft">
            U
          </text>
          {geo.labels.map(([x, y], i) => (
            <text key={i} x={x} y={y} textAnchor="middle" fontSize={18} fontWeight={700} fontStyle="italic" className={SET_TEXT[i]}>
              {SET_NAMES[i]}
            </text>
          ))}
        </g>
      </svg>
    </WidgetFrame>
  );
}
