"use client";
/**
 * 벤 다이어그램 칠하기(집합의 연산).
 * 두 원 A, B가 전체 U를 네 칸(A에만, 둘 다, B에만, 바깥)으로 나눈다. 칸을 눌러 노랗게 칠하면
 * 칠한 곳에 든 원소와, 그 영역의 이름(합집합·교집합·여집합·차집합)이 나온다.
 * 같은 칠에 이름이 둘 이상 나오면 두 식이 같은 집합이라는 뜻이다(예: A − B = A ∩ Bᶜ, 드모르간의 법칙).
 * count를 켜면 A에 든 원소에는 보라 테두리, B에 든 원소에는 파란 테두리가 둘러져 n(A) + n(B)가 겹친 곳을 두 번 센다는 것이
 * (테두리 두 겹) 보인다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, Toggle, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";
import { VENN_H, VENN_U, VENN_W, texSet, vennLayout, vennSlots, type VennRegion } from "./SetLogicIncludeMap";

export const meta: WidgetMeta = {
  title: "벤 다이어그램 칠하기",
  description: "네 칸을 눌러 칠해 보세요. 칠한 곳의 이름이 둘 나오면 무슨 뜻일까요?",
  strand: "algebra",
  lab: true,
};

export type SetLogicRegionPainterParams = {
  /** 전체집합의 원소(기본 1~10) */
  U?: (number | string)[];
  A?: (number | string)[];
  B?: (number | string)[];
  /** 집합 이름(기본 ["A", "B"]) */
  names?: string[];
  /** 처음에 칠한 칸(비트: 1 A에만, 2 둘 다, 4 B에만, 8 바깥) */
  mask?: number;
  /** 따로 세기 토글 보이기 */
  count?: boolean;
  /** 처음부터 따로 세기 켜기 */
  countOn?: boolean;
  /** 이름 보이기(기본 true). 끄면 '칠한 곳'만 보인다 */
  showNames?: boolean;
};

export interface SetLogicRegionPainterState {
  /** 칠한 칸 비트(1 A에만, 2 둘 다, 4 B에만, 8 바깥) */
  mask: number;
  painted: string[];
  /** 칠한 영역의 이름들(KaTeX) */
  names: string[];
  countOn: boolean;
}

/** 칠한 칸 → 이름들. a, b = 집합 이름 */
export function regionNames(mask: number, a = "A", b = "B"): string[] {
  const C = (x: string) => `${x}^{C}`;
  const table: Record<number, string[]> = {
    0: ["\\varnothing"],
    1: [`${a} - ${b}`, `${a} \\cap ${C(b)}`],
    2: [`${a} \\cap ${b}`],
    3: [a],
    4: [`${b} - ${a}`, `${b} \\cap ${C(a)}`],
    5: [`(${a} - ${b}) \\cup (${b} - ${a})`],
    6: [b],
    7: [`${a} \\cup ${b}`],
    8: [C(`(${a} \\cup ${b})`), `${C(a)} \\cap ${C(b)}`],
    9: [C(b)],
    10: [C(`\\{(${a} - ${b}) \\cup (${b} - ${a})\\}`)],
    11: [`${a} \\cup ${C(b)}`, C(`(${b} - ${a})`)],
    12: [C(a)],
    13: [C(`(${a} \\cap ${b})`), `${C(a)} \\cup ${C(b)}`],
    14: [`${C(a)} \\cup ${b}`, C(`(${a} - ${b})`)],
    15: ["U"],
  };
  return table[mask & 15];
}

const REGION_LABEL = ["A에만 있는 칸", "A와 B가 겹친 칸", "B에만 있는 칸", "두 원 바깥 칸"];

export default function SetLogicRegionPainter({ params, onState }: WidgetProps<SetLogicRegionPainterParams, SetLogicRegionPainterState>) {
  const P = withDefaults(params, {
    U: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as (number | string)[],
    A: [2, 4, 6, 8, 10] as (number | string)[],
    B: [3, 6, 9] as (number | string)[],
    names: ["A", "B"] as string[],
    mask: 0,
    count: false,
    countOn: false,
    showNames: true,
  });
  const [mask, setMask] = useState(P.mask & 15);
  const [countOn, setCountOn] = useState(P.countOn);
  const [na, nb] = [P.names[0] ?? "A", P.names[1] ?? "B"];

  const U = P.U.map(String);
  const sa = new Set(P.A.map(String));
  const sb = new Set(P.B.map(String));
  const regionOf = (x: string): VennRegion => {
    const ia = sa.has(x), ib = sb.has(x);
    return ia && !ib ? 0 : ia && ib ? 1 : ib ? 2 : 3;
  };
  const groups: string[][] = [[], [], [], []];
  for (const x of U) groups[regionOf(x)].push(x);
  const slots = vennSlots("overlap", [groups[0].length, groups[1].length, groups[2].length, groups[3].length]);
  const { A: cA, B: cB } = vennLayout("overlap");

  const painted = U.filter((x) => mask & (1 << regionOf(x)));
  const names = regionNames(mask, na, nb);
  useReportState(onState, { mask, painted, names, countOn });

  const toggle = (k: number) => setMask((m) => m ^ (1 << k));

  // 두 원(반지름 같음)의 교점
  const r = cA.r;
  const xm = (cA.cx + cB.cx) / 2;
  const h = Math.sqrt(r * r - ((cB.cx - cA.cx) / 2) ** 2);
  const T = `${xm} ${cA.cy - h}`;
  const Bt = `${xm} ${cA.cy + h}`;
  const U0 = VENN_U;
  const rectPath = `M ${U0.x + 10} ${U0.y} H ${U0.x + U0.w - 10} A 10 10 0 0 1 ${U0.x + U0.w} ${U0.y + 10} V ${U0.y + U0.h - 10} A 10 10 0 0 1 ${U0.x + U0.w - 10} ${U0.y + U0.h} H ${U0.x + 10} A 10 10 0 0 1 ${U0.x} ${U0.y + U0.h - 10} V ${U0.y + 10} A 10 10 0 0 1 ${U0.x + 10} ${U0.y} Z`;
  const paths = [
    `M ${T} A ${r} ${r} 0 1 0 ${Bt} A ${r} ${r} 0 0 1 ${T} Z`, // A에만
    `M ${T} A ${r} ${r} 0 0 1 ${Bt} A ${r} ${r} 0 0 1 ${T} Z`, // 둘 다
    `M ${T} A ${r} ${r} 0 1 1 ${Bt} A ${r} ${r} 0 0 0 ${T} Z`, // B에만
    `${rectPath} M ${T} A ${r} ${r} 0 1 0 ${Bt} A ${r} ${r} 0 1 0 ${T} Z`, // 바깥
  ];
  const baseFill = ["fill-strand-algebra-soft", "fill-sunken", "fill-strand-function-soft", "fill-surface"];

  const nA = U.filter((x) => sa.has(x)).length;
  const nB = U.filter((x) => sb.has(x)).length;
  const nAB = groups[1].length;

  return (
    <WidgetFrame
      hint="칸을 눌러 칠하고, 다시 누르면 지워요"
      readout={
        <>
          <Readout label="칠한 곳" tone={mask ? "gold" : undefined} emphasis={!!mask}>
            {mask ? <Tex>{texSet(painted)}</Tex> : "아직 없어요"}
          </Readout>
          {mask > 0 && <Readout label="원소 수">{painted.length}개</Readout>}
          {P.showNames && mask > 0 && (
            <Readout label={names.length > 1 ? "이름(둘 다 같은 곳)" : "이름"} tone="algebra" emphasis>
              <Tex>{names.join(" \\;=\\; ")}</Tex>
            </Readout>
          )}
          {countOn && (
            <Readout label="따로 센 수">
              <Tex>{`n(${na}) + n(${nb}) = ${nA} + ${nB} = ${nA + nB}`}</Tex>
            </Readout>
          )}
          {countOn && (
            <Readout label="실제로 든 수" tone="good" emphasis>
              <Tex>{`n(${na} \\cup ${nb}) = ${nA + nB - nAB}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full min-w-0 flex-col gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="칸 칠하기 단추">
            {REGION_LABEL.map((lab, k) => (
              <button
                key={k}
                type="button"
                aria-pressed={!!(mask & (1 << k))}
                onClick={() => toggle(k)}
                className={`min-h-11 rounded-full border px-3 text-sm outline-none focus-visible:ring-4 focus-visible:ring-brand/30 ${
                  mask & (1 << k) ? "border-gold bg-gold-soft font-semibold text-ink" : "border-line bg-surface text-ink-soft hover:bg-sunken"
                }`}
                style={{ touchAction: "manipulation" }}
              >
                {lab.replace("A", na).replace("B", nb)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <KitButton variant="ghost" onClick={() => setMask(0)} disabled={!mask}>
              모두 지우기
            </KitButton>
            {P.count && <Toggle label={`${na}, ${nb}를 따로 세기`} checked={countOn} onChange={setCountOn} />}
          </div>
        </div>
      }
    >
      <svg viewBox={`0 0 ${VENN_W} ${VENN_H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 560 }} aria-label={`벤 다이어그램. 전체 U = {${U.join(", ")}}, ${na} = {${[...sa].join(", ")}}, ${nb} = {${[...sb].join(", ")}}`}>
        <text x={U0.x} y={20} fontSize={14} fontWeight={700} className="fill-ink-soft">
          U
        </text>
        {paths.map((dPath, k) => {
          const on = !!(mask & (1 << k));
          return (
            <path
              key={k}
              d={dPath}
              fillRule="evenodd"
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`${REGION_LABEL[k].replace("A", na).replace("B", nb)}${on ? ", 칠함" : ""}`}
              onClick={() => toggle(k)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(k);
                }
              }}
              className={`cursor-pointer outline-none ${on ? "fill-gold-soft" : baseFill[k]} stroke-transparent focus-visible:stroke-brand`}
              fillOpacity={on ? 1 : 0.7}
              strokeWidth={4}
              style={{ touchAction: "manipulation" }}
            />
          );
        })}
        {/* 칠한 곳 위에 빗금 대신 진한 노랑 테두리를 얹어 '칠함'이 색맹에게도 보이게 */}
        {paths.map((dPath, k) =>
          mask & (1 << k) ? <path key={`o${k}`} d={dPath} fillRule="evenodd" className="fill-gold" fillOpacity={0.28} pointerEvents="none" /> : null,
        )}
        <rect x={U0.x} y={U0.y} width={U0.w} height={U0.h} rx={10} className="fill-none stroke-line" strokeWidth={1.5} pointerEvents="none" />
        <circle cx={cA.cx} cy={cA.cy} r={cA.r} className="fill-none stroke-strand-algebra" strokeWidth={2.5} pointerEvents="none" />
        <circle cx={cB.cx} cy={cB.cy} r={cB.r} className="fill-none stroke-strand-function" strokeWidth={2.5} pointerEvents="none" />
        <text x={cA.cx - cA.r * 0.72 - 6} y={cA.cy - cA.r * 0.72 - 4} textAnchor="middle" fontSize={18} fontWeight={700} className="fill-strand-algebra" pointerEvents="none">
          {na}
        </text>
        <text x={cB.cx + cB.r * 0.72 + 6} y={cB.cy - cB.r * 0.72 - 4} textAnchor="middle" fontSize={18} fontWeight={700} className="fill-strand-function" pointerEvents="none">
          {nb}
        </text>
        {groups.map((g, k) =>
          g.map((x, i) => {
            const [px, py] = slots[k][i] ?? [210, 254];
            const on = !!(mask & (1 << k));
            return (
              <g key={x} transform={`translate(${px} ${py})`} pointerEvents="none">
                <circle r={14} className={on ? "fill-surface stroke-gold" : "fill-surface stroke-line"} strokeWidth={on ? 2.5 : 1.5} />
                <text y={5} textAnchor="middle" fontSize={15} fontWeight={700} className="fill-ink">
                  {x}
                </text>
                {countOn && sa.has(x) && <circle r={14} className="fill-none stroke-strand-algebra" strokeWidth={3} />}
                {countOn && sb.has(x) && <circle r={sa.has(x) ? 18 : 14} className="fill-none stroke-strand-function" strokeWidth={3} />}
              </g>
            );
          }),
        )}
      </svg>
    </WidgetFrame>
  );
}
