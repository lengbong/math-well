"use client";
/**
 * 화살표 대응 그림(고1 함수). 집합 X의 원소에서 집합 Y의 원소로 화살표를 이어 보며
 * - 함수: X의 원소마다 화살이 딱 하나씩 나간다
 * - 치역: 화살이 꽂힌 Y의 원소(파랗게 칠해진다)
 * - 일대일함수: 한 원소에 화살이 두 개 이상 꽂히지 않는다
 * - 일대일대응: 일대일함수 + Y의 모든 원소에 화살이 꽂힌다
 * 를 눈으로 가려낸다. '화살표 뒤집기'로 역함수가 생기는지, 세 집합이면 합성 화살표(X → Z)도 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Tex, Toggle, WidgetFrame, arrowHead, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "화살표 대응 그림",
  description: "X의 원소에서 Y의 원소로 화살표를 이어 함수, 치역, 일대일함수, 일대일대응을 눈으로 가려내요. 화살표를 뒤집거나 두 번 이어 볼 수도 있어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - columns: [{ name, items }] 2개 또는 3개. 기본 X = {1, 2, 3}, Y = {4, 5, 6}
 * - arrows: 첫째 → 둘째 집합 화살표 [[i, j], …] (원소 번호, 0부터). 기본 []
 * - arrows2: 둘째 → 셋째 집합 화살표(세 집합일 때). 기본 []
 * - names: 화살표 묶음의 이름. 기본 ["f", "g"]
 * - edit: 첫째 → 둘째 화살표를 직접 잇고 지울 수 있는지. 기본 true (세 집합이면 false)
 * - roles: 정의역·공역·치역 이름표를 붙일지. 기본 false
 * - checks: 판정 칩 ["function", "oneToOne", "onto", "bijection"] 중 보일 것. 기본 ["function"]
 * - values: f(1) = 5처럼 함숫값 목록을 보일지(함수일 때). 기본 false
 * - flip: '화살표 뒤집기' 스위치를 둘지. 기본 false
 * - composite: 세 집합일 때 '바로 가는 화살표(합성)' 스위치를 둘지. 기본 false
 * - presets: [{ label, arrows }] — 고르면 그 화살표로 바뀐다(이때 edit은 꺼진다). label은 KaTeX
 *
 * onState: { arrows, isFunction, oneToOne, onto, bijection, rangeSize, range, flipped, flipIsFunction, composite, preset }
 *   arrows는 [i, j] 목록(정렬), range는 화살이 꽂힌 둘째 집합 원소 번호들, composite는 합성 화살표 [i, k] 목록.
 */
type Item = string | number;
type Column = { name: string; items: Item[] };
type Preset = { label: string; arrows: number[][] };
type Params = {
  columns?: Column[];
  arrows?: number[][];
  arrows2?: number[][];
  names?: string[];
  edit?: boolean;
  roles?: boolean;
  checks?: string[];
  values?: boolean;
  flip?: boolean;
  composite?: boolean;
  presets?: Preset[];
  lock?: boolean | string[];
};

export interface FuncArrowMapperState {
  arrows: number[][];
  isFunction: boolean;
  oneToOne: boolean;
  onto: boolean;
  bijection: boolean;
  rangeSize: number;
  range: number[];
  flipped: boolean;
  flipIsFunction: boolean;
  composite: number[][];
  preset: number;
}

const DEFAULT_COLS: Column[] = [
  { name: "X", items: [1, 2, 3] },
  { name: "Y", items: [4, 5, 6] },
];

const W = 360;
const R = 19;
const ROW = 50;
const TOP = 50;

const okPairs = (v: unknown, n: number, m: number): number[][] =>
  Array.isArray(v)
    ? v.filter((p): p is number[] => Array.isArray(p) && p.length === 2 && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < m)
    : [];
const sortPairs = (ps: number[][]) => [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const keyOf = (p: number[]) => `${p[0]}-${p[1]}`;

/** 화살 묶음 판정 */
function judge(pairs: number[][], n: number, m: number) {
  const out = Array.from({ length: n }, () => 0);
  const inn = Array.from({ length: m }, () => 0);
  for (const [i, j] of pairs) {
    out[i]++;
    inn[j]++;
  }
  const isFunction = out.every((c) => c === 1);
  const oneToOne = isFunction && inn.every((c) => c <= 1);
  const onto = isFunction && inn.every((c) => c >= 1);
  const range = inn.map((c, j) => (c > 0 ? j : -1)).filter((j) => j >= 0);
  return { out, inn, isFunction, oneToOne, onto, bijection: oneToOne && onto, range };
}

export default function FuncArrowMapper({ params, onState }: WidgetProps<Params, FuncArrowMapperState>) {
  const p = withDefaults(params, {
    columns: DEFAULT_COLS as Column[],
    arrows: [] as number[][],
    arrows2: [] as number[][],
    names: ["f", "g"] as string[],
    edit: undefined as boolean | undefined,
    roles: false,
    checks: ["function"] as string[],
    values: false,
    flip: false,
    composite: false,
    presets: [] as Preset[],
    lock: false as boolean | string[],
  });
  const cols = (p.columns.length >= 2 && p.columns.length <= 3 && p.columns.every((c) => c && Array.isArray(c.items) && c.items.length > 0) ? p.columns : DEFAULT_COLS).map((c) => ({
    name: String(c.name ?? ""),
    items: c.items.slice(0, 6),
  }));
  const three = cols.length === 3;
  const n = cols[0].items.length;
  const m = cols[1].items.length;
  const presets = p.presets.filter((q) => q && typeof q.label === "string" && Array.isArray(q.arrows));
  const canEdit = (p.edit ?? !three) && !presets.length && !isLocked(p.lock, "arrows");
  const fName = p.names[0] ?? "f";
  const gName = p.names[1] ?? "g";

  const [preset, setPreset] = useState(0);
  const [mine, setMine] = useState<number[][]>(() => sortPairs(okPairs(p.arrows, n, m)));
  const [sel, setSel] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [showComp, setShowComp] = useState(false);

  const pairs = presets.length ? sortPairs(okPairs(presets[preset]?.arrows, n, m)) : mine;
  const pairs2 = three ? sortPairs(okPairs(p.arrows2, m, cols[2].items.length)) : [];
  const J = judge(pairs, n, m);
  // 뒤집은 화살표(Y → X)가 함수인지 = 원래가 일대일대응인지
  const flipIsFunction = J.inn.every((c) => c === 1);
  const composite = three
    ? sortPairs(
        pairs.flatMap(([i, j]) => pairs2.filter(([j2]) => j2 === j).map(([, k]) => [i, k])).filter((q, idx, all) => all.findIndex((r) => keyOf(r) === keyOf(q)) === idx),
      )
    : [];

  useReportState(onState, {
    arrows: pairs,
    isFunction: J.isFunction,
    oneToOne: J.oneToOne,
    onto: J.onto,
    bijection: J.bijection,
    rangeSize: J.range.length,
    range: J.range,
    flipped,
    flipIsFunction,
    composite,
    preset,
  });

  const editing = canEdit && !flipped;
  const toggleArrow = (i: number, j: number) => {
    const k = keyOf([i, j]);
    setMine((cur) => (cur.some((q) => keyOf(q) === k) ? cur.filter((q) => keyOf(q) !== k) : sortPairs([...cur, [i, j]])));
  };
  const pressX = (i: number) => {
    if (!editing) return;
    setSel((s) => (s === i ? null : i));
  };
  const pressY = (j: number) => {
    if (!editing) return;
    if (sel == null) return;
    toggleArrow(sel, j);
  };

  /* ── 그림 배치 ── */
  const rows = Math.max(...cols.map((c) => c.items.length));
  const H = TOP + rows * ROW + 14;
  const cx = three ? [62, 180, 298] : [92, 268];
  const rx = three ? 36 : 42;
  const yOf = (c: number, i: number) => TOP + ((rows - cols[c].items.length) / 2) * ROW + i * ROW + ROW / 2;
  const roleOf = (c: number) => (!p.roles || three ? "" : c === 0 ? "정의역" : "공역");

  const arrowPath = (a: [number, number], b: [number, number], gap0 = R + 3, gap1 = R + 5) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    const s: [number, number] = [a[0] + ux * gap0, a[1] + uy * gap0];
    const t: [number, number] = [b[0] - ux * gap1, b[1] - uy * gap1];
    return { s, t, ux, uy };
  };

  const label = (it: Item) => String(it);
  const xName = cols[0].name, yName = cols[1].name;

  // 판정 칩
  const reasonNotFunction = () => {
    if (flipped) {
      const empty = J.inn.findIndex((c) => c === 0);
      const many = J.inn.findIndex((c) => c > 1);
      if (many >= 0) return `${label(cols[1].items[many])}에서 화살이 ${J.inn[many]}개 나가요`;
      if (empty >= 0) return `${josa(label(cols[1].items[empty]), "은/는")} 나가는 화살이 없어요`;
      return "";
    }
    const empty = J.out.findIndex((c) => c === 0);
    const many = J.out.findIndex((c) => c > 1);
    if (many >= 0) return `${label(cols[0].items[many])}에서 화살이 ${J.out[many]}개 나가요`;
    if (empty >= 0) return `${josa(label(cols[0].items[empty]), "은/는")} 아직 화살이 없어요`;
    return "";
  };

  const checks = new Set(p.checks);
  const sameTarget = J.inn.findIndex((c) => c > 1);
  const missed = J.inn.findIndex((c) => c === 0);

  const verdicts = (
    <>
      {checks.has("function") && !flipped && (
        <Readout label={`${xName}에서 ${josa(yName, "으로/로")}의`} tone={J.isFunction ? "good" : "bad"} emphasis>
          {J.isFunction ? "함수예요" : `함수가 아니에요 · ${reasonNotFunction()}`}
        </Readout>
      )}
      {flipped && (
        <Readout label={`뒤집은 화살표(${yName} → ${xName})는`} tone={flipIsFunction ? "good" : "bad"} emphasis>
          {flipIsFunction ? "함수예요 = 역함수" : `함수가 아니에요 · ${reasonNotFunction()}`}
        </Readout>
      )}
      {checks.has("oneToOne") && !flipped && J.isFunction && (
        <Readout label="일대일함수" tone={J.oneToOne ? "good" : "bad"}>
          {J.oneToOne ? "맞아요(겹쳐 꽂힌 곳 없음)" : `아니에요 · ${label(cols[1].items[sameTarget])}에 화살 ${J.inn[sameTarget]}개`}
        </Readout>
      )}
      {checks.has("onto") && !flipped && J.isFunction && (
        <Readout label="치역 = 공역" tone={J.onto ? "good" : "bad"}>
          {J.onto ? "맞아요(빈 원소 없음)" : `아니에요 · ${josa(label(cols[1].items[missed]), "이/가")} 비었어요`}
        </Readout>
      )}
      {checks.has("bijection") && !flipped && J.isFunction && (
        <Readout label="일대일대응" tone={J.bijection ? "good" : "soft"} emphasis={J.bijection}>
          {J.bijection ? "맞아요" : "아니에요"}
        </Readout>
      )}
      {p.roles && !three && J.isFunction && !flipped && (
        <Readout label="치역" tone="function">
          <Tex>{`\\{${J.range.map((j) => label(cols[1].items[j])).join(", ")}\\}`}</Tex>
        </Readout>
      )}
      {p.values && J.isFunction && !flipped && (
        <Readout tone="function">
          <Tex>{pairs.map(([i, j]) => `${fName}(${label(cols[0].items[i])}) = ${label(cols[1].items[j])}`).join(",\\ ")}</Tex>
        </Readout>
      )}
      {three && showComp && (
        <Readout label={`바로 가는 화살표`} tone="data" emphasis>
          <Tex>{`(${gName}\\circ ${fName})`}</Tex>
        </Readout>
      )}
    </>
  );

  const hint = editing
    ? sel == null
      ? `${xName} 쪽 칸을 누르고, 이어서 ${yName} 쪽 칸을 눌러 화살표를 이어 보세요`
      : `${label(cols[0].items[sel])}에서 갈 ${yName} 쪽 칸을 누르세요(같은 곳을 또 누르면 지워져요)`
    : flipped
      ? "화살표 방향이 모두 바뀌었어요"
      : presets.length
        ? "함수를 바꿔 가며 화살표를 비교해 보세요"
        : three
          ? "화살표를 따라 두 번 가 보세요"
          : "화살표를 살펴보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        checks.size > 0 || flipped || (p.roles && !three && J.isFunction) || (p.values && J.isFunction) || (three && showComp) ? verdicts : undefined
      }
      controls={
        (presets.length > 1 || p.flip || (three && p.composite) || (canEdit && mine.length > 0)) && (
          <>
            {presets.length > 1 && (
              <Segmented
                label="함수 고르기"
                value={preset}
                onChange={setPreset}
                tone="function"
                options={presets.map((q, i) => ({ value: i, label: <Tex>{q.label}</Tex>, ariaLabel: `함수 ${i + 1}` }))}
              />
            )}
            {p.flip && (
              <Toggle
                label="화살표 뒤집기"
                checked={flipped}
                onChange={(v) => {
                  setFlipped(v);
                  setSel(null);
                }}
                tone="geometry"
              />
            )}
            {three && p.composite && <Toggle label="바로 가는 화살표 보기" checked={showComp} onChange={setShowComp} tone="data" />}
            {canEdit && mine.length > 0 && (
              <KitButton
                variant="ghost"
                onClick={() => {
                  setMine([]);
                  setSel(null);
                }}
                disabled={flipped}
              >
                화살표 모두 지우기
              </KitButton>
            )}
          </>
        )
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="mx-auto block max-w-[520px] select-none" role="group" aria-label={`${cols.map((c) => c.name).join(", ")} 집합 사이의 화살표 그림`}>
        {/* 집합 테두리 */}
        {cols.map((c, ci) => {
          const top = yOf(ci, 0) - ROW / 2 - 4;
          const bottom = yOf(ci, c.items.length - 1) + ROW / 2 + 4;
          const t = ci === 0 ? "fill-strand-geometry-soft stroke-strand-geometry" : ci === 1 && !three ? "fill-gold-soft stroke-gold" : "fill-sunken stroke-ink-faint";
          return (
            <g key={ci}>
              <ellipse cx={cx[ci]} cy={(top + bottom) / 2} rx={rx} ry={(bottom - top) / 2} className={t} strokeWidth={2} opacity={0.9} />
              <text x={cx[ci]} y={roleOf(ci) ? 18 : 26} textAnchor="middle" className="fill-ink" fontSize={16} fontWeight={700}>
                {c.name}
              </text>
              {roleOf(ci) && (
                <text x={cx[ci]} y={36} textAnchor="middle" className={ci === 0 ? "fill-strand-geometry" : "fill-gold"} fontSize={12} fontWeight={600}>
                  {roleOf(ci)}
                </text>
              )}
            </g>
          );
        })}

        {/* 세 집합이면 화살표 묶음 이름(f 파랑, g 보라)을 집합 사이에 */}
        {three && (
          <g pointerEvents="none">
            <text x={(cx[0] + cx[1]) / 2} y={26} textAnchor="middle" className="fill-strand-function" fontSize={16} fontWeight={700} fontStyle="italic">
              {fName}
            </text>
            <text x={(cx[1] + cx[2]) / 2} y={26} textAnchor="middle" className="fill-strand-algebra" fontSize={16} fontWeight={700} fontStyle="italic">
              {gName}
            </text>
          </g>
        )}

        {/* 화살표: 첫째 → 둘째 */}
        {pairs.map(([i, j]) => {
          const a: [number, number] = [cx[0], yOf(0, i)];
          const b: [number, number] = [cx[1], yOf(1, j)];
          const bad = flipped ? J.inn[j] > 1 : J.out[i] > 1;
          const { s, t, ux, uy } = flipped ? arrowPath(b, a) : arrowPath(a, b);
          const cls = bad ? "stroke-bad" : flipped ? "stroke-strand-geometry" : "stroke-strand-function";
          const fcls = bad ? "fill-bad" : flipped ? "fill-strand-geometry" : "fill-strand-function";
          return (
            <g key={keyOf([i, j])} pointerEvents="none">
              <line x1={s[0]} y1={s[1]} x2={t[0] - ux * 6} y2={t[1] - uy * 6} className={cls} strokeWidth={2.5} strokeLinecap="round" />
              <path d={arrowHead(t, ux, uy, 10)} className={fcls} />
            </g>
          );
        })}
        {/* 둘째 → 셋째 */}
        {pairs2.map(([j, k]) => {
          const { s, t, ux, uy } = arrowPath([cx[1], yOf(1, j)], [cx[2], yOf(2, k)]);
          return (
            <g key={`g${keyOf([j, k])}`} pointerEvents="none">
              <line x1={s[0]} y1={s[1]} x2={t[0] - ux * 6} y2={t[1] - uy * 6} className="stroke-strand-algebra" strokeWidth={2.5} strokeLinecap="round" />
              <path d={arrowHead(t, ux, uy, 10)} className="fill-strand-algebra" />
            </g>
          );
        })}
        {/* 합성: 첫째 → 셋째 (위로 휘어 간다) */}
        {three &&
          showComp &&
          composite.map(([i, k]) => {
            const a: [number, number] = [cx[0], yOf(0, i)];
            const b: [number, number] = [cx[2], yOf(2, k)];
            const mid: [number, number] = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 26 - Math.abs(a[1] - b[1]) * 0.15];
            const L0 = Math.hypot(mid[0] - a[0], mid[1] - a[1]);
            const s: [number, number] = [a[0] + ((mid[0] - a[0]) / L0) * (R + 3), a[1] + ((mid[1] - a[1]) / L0) * (R + 3)];
            const L1 = Math.hypot(b[0] - mid[0], b[1] - mid[1]);
            const ux = (b[0] - mid[0]) / L1, uy = (b[1] - mid[1]) / L1;
            const t: [number, number] = [b[0] - ux * (R + 4), b[1] - uy * (R + 4)];
            return (
              <g key={`c${keyOf([i, k])}`} pointerEvents="none">
                <path d={`M${s[0]} ${s[1]}Q${mid[0]} ${mid[1]} ${t[0] - ux * 6} ${t[1] - uy * 6}`} className="stroke-strand-data" strokeWidth={2.5} strokeDasharray="7 5" fill="none" strokeLinecap="round" />
                <path d={arrowHead(t, ux, uy, 10)} className="fill-strand-data" />
              </g>
            );
          })}

        {/* 원소 */}
        {cols.map((c, ci) =>
          c.items.map((it, i) => {
            const x = cx[ci], y = yOf(ci, i);
            const isX = ci === 0;
            const isY = ci === 1 && !three;
            const hit = ci === 1 && J.inn[i] > 0;
            const selected = isX && sel === i && editing;
            const fill = selected ? "fill-strand-geometry" : ci === 1 && hit && !three ? "fill-strand-function" : "fill-surface";
            const textCls = selected || (ci === 1 && hit && !three) ? "fill-surface" : "fill-ink";
            const ring = flipped && ci === 1 && J.inn[i] === 0 ? "stroke-bad" : isX ? "stroke-strand-geometry" : isY ? (hit ? "stroke-strand-function" : "stroke-gold") : "stroke-ink-faint";
            const pressable = editing && (isX || (isY && sel != null));
            const name = isX
              ? `${xName}의 원소 ${label(it)}${selected ? ", 고름" : ""}`
              : `${c.name}의 원소 ${label(it)}${pressable && sel != null ? `, ${label(cols[0].items[sel])}에서 화살표 잇기 또는 지우기` : ""}`;
            return (
              <g
                key={`${ci}-${i}`}
                role={pressable ? "button" : undefined}
                tabIndex={pressable ? 0 : undefined}
                aria-label={pressable ? name : undefined}
                aria-pressed={pressable && isX ? selected : undefined}
                onClick={pressable ? () => (isX ? pressX(i) : pressY(i)) : undefined}
                onKeyDown={
                  pressable
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (isX) pressX(i);
                          else pressY(i);
                        }
                      }
                    : undefined
                }
                className={pressable ? "cursor-pointer outline-none [&:focus-visible>circle.mw-ring]:opacity-100" : undefined}
                style={pressable ? { touchAction: "manipulation" } : undefined}
              >
                {pressable && <circle cx={x} cy={y} r={R + 6} className="fill-transparent" />}
                <circle cx={x} cy={y} r={R + 5} className="mw-ring fill-none stroke-brand opacity-0" strokeWidth={3} />
                <circle cx={x} cy={y} r={R} className={`${fill} ${ring}`} strokeWidth={2.5} strokeDasharray={flipped && ci === 1 && J.inn[i] === 0 ? "4 3" : undefined} />
                <text x={x} y={y + 5.5} textAnchor="middle" fontSize={16} fontWeight={600} className={textCls} pointerEvents="none">
                  {label(it)}
                </text>
              </g>
            );
          }),
        )}
      </svg>
    </WidgetFrame>
  );
}
