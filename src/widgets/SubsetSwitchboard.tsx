"use client";
/**
 * 부분집합 스위치판 — 고1 집합.
 * 원소마다 "넣는다 / 뺀다" 스위치가 하나씩 있다. 스위치를 맞춰 부분집합을 만들고 바구니에 담는다.
 * 서로 다른 부분집합을 모두 모으다 보면 원소마다 두 가지씩 고르는 것임을 알게 된다(2 × 2 × … 개).
 *
 * params
 * - elements: 원소 이름. 기본 ["a", "b", "c"]. 2~4개
 * - name: 집합 이름. 기본 "A"
 * - lock: true면 원소 수를 바꿀 수 없다(기본 false — 원소 수 2~4를 바꿀 수 있다)
 *
 * onState: { elements, current, found, foundCount, total, complete, hasEmpty, hasWhole }
 *  - current: 지금 스위치가 켜진 원소, found: 담은 부분집합(원소를 이어 쓴 열쇠, 공집합은 "")
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "부분집합 스위치판",
  description: "원소마다 넣을지 뺄지 정해 부분집합을 만들어 모아요. 모두 몇 개나 나올까요?",
  strand: "algebra",
  lab: true,
};

export type SubsetSwitchboardParams = { elements?: string[]; name?: string; lock?: boolean | string[] };

export interface SubsetSwitchboardState {
  elements: string[];
  current: string[];
  found: string[];
  foundCount: number;
  total: number;
  complete: boolean;
  hasEmpty: boolean;
  hasWhole: boolean;
}

const POOL = ["a", "b", "c", "d"];
const texOf = (xs: string[]) => (xs.length ? `\\{${xs.join(",\\, ")}\\}` : "\\varnothing");

export default function SubsetSwitchboard({ params, onState }: WidgetProps<SubsetSwitchboardParams, SubsetSwitchboardState>) {
  const p = withDefaults(params, { elements: ["a", "b", "c"] as string[], name: "A", lock: false as boolean | string[] });
  const base = p.elements.map(String).slice(0, 4);
  const [n, setN] = useState(Math.max(2, base.length));
  const elements = Array.from({ length: n }, (_, i) => base[i] ?? POOL.find((x, k) => k >= i && !base.includes(x)) ?? `e${i + 1}`);
  const [inSet, setInSet] = useState<boolean[]>([false, false, false, false]);
  const [found, setFound] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);

  const current = elements.filter((_, i) => inSet[i]);
  const key = (xs: string[]) => xs.join("|");
  const total = 2 ** n;
  const complete = found.length === total;
  const curKey = key(current);
  const already = found.includes(curKey);

  useReportState(onState, {
    elements,
    current,
    found: found.map((k) => k.split("|").join("")),
    foundCount: found.length,
    total,
    complete,
    hasEmpty: found.includes(""),
    hasWhole: found.includes(key(elements)),
  });

  const collect = () => {
    if (already) return setNote("이미 담은 부분집합이에요. 스위치를 다르게 맞춰 보세요.");
    setFound([...found, curKey]);
    setNote(null);
  };
  const changeN = (v: number) => {
    setN(v);
    setFound([]);
    setInSet([false, false, false, false]);
    setNote(null);
  };
  const sorted = [...found].sort((x, y) => (x ? x.split("|").length : 0) - (y ? y.split("|").length : 0) || x.localeCompare(y));

  return (
    <WidgetFrame
      hint="스위치로 원소를 넣거나 빼고, 만든 부분집합을 담아요"
      readout={
        <>
          <Readout label="담은 부분집합" tone="brand">
            {found.length}개
          </Readout>
          {complete ? (
            <Readout tone="good" emphasis>
              <Tex>{`\\text{모두 찾았어요: }${Array(n).fill("2").join(" \\times ")} = ${total}\\text{(개)}`}</Tex>
            </Readout>
          ) : (
            <Readout tone="faint">{found.length === 0 ? "아직 담은 것이 없어요" : "아직 더 있어요"}</Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "n") && <Stepper label="원소의 개수" value={n} onChange={changeN} min={2} max={4} />}
          <KitButton
            variant="ghost"
            onClick={() => {
              setFound([]);
              setNote(null);
            }}
            disabled={!found.length}
          >
            바구니 비우기
          </KitButton>
        </>
      }
    >
      <div className="flex flex-col items-center gap-3 px-2 py-2">
        <p className="text-sm text-ink">
          <Tex>{`${p.name} = ${texOf(elements)}`}</Tex>
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {elements.map((el, i) => (
            <button
              key={el}
              type="button"
              role="switch"
              aria-checked={inSet[i]}
              aria-label={`원소 ${el}`}
              onClick={() => {
                setInSet((arr) => arr.map((v, k) => (k === i ? !v : v)));
                setNote(null);
              }}
              className={`flex min-h-16 w-[4.5rem] min-w-0 flex-col items-center justify-center rounded-2xl border-2 px-2 py-1.5 outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/30 ${
                inSet[i] ? "border-strand-algebra bg-strand-algebra-soft" : "border-line bg-surface"
              }`}
            >
              <span className="text-lg font-semibold italic text-ink">{el}</span>
              <span className={`text-xs ${inSet[i] ? "text-strand-algebra" : "text-ink-faint"}`}>{inSet[i] ? "넣는다" : "뺀다"}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="rounded-xl bg-sunken px-4 py-2 text-base text-ink">
            <span className="mr-2 text-xs text-ink-faint">지금 만든 것</span>
            <Tex>{texOf(current)}</Tex>
          </span>
          <KitButton variant="primary" onClick={collect}>
            바구니에 담기
          </KitButton>
        </div>
        {note && (
          <p role="status" className="rounded-xl bg-sunken px-3 py-1.5 text-sm text-ink">
            {note}
          </p>
        )}
        <div className="w-full rounded-2xl border border-dashed border-line px-3 py-2.5">
          <p className="pb-1.5 text-xs text-ink-faint">바구니: {p.name}의 부분집합</p>
          <ul className="flex min-h-9 flex-wrap gap-1.5">
            {sorted.map((k) => (
              <li key={k || "∅"} className={`rounded-full border px-2.5 py-1 text-sm ${k === curKey ? "border-strand-algebra bg-strand-algebra-soft" : "border-line bg-surface"}`}>
                <Tex>{texOf(k ? k.split("|") : [])}</Tex>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </WidgetFrame>
  );
}
