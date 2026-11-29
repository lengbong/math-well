"use client";
/**
 * 집합 주머니: 구슬을 눌러 주머니(원) 안에 넣고 빼며 집합을 만든다.
 * - 주머니 안의 구슬이 곧 원소. 아래에 원소나열법 {…}과 원소의 개수 n(A)가 바로 쓰인다.
 * - 마지막으로 누른 구슬이 원소인지(∈) 아닌지(∉)도 알려 준다.
 * - collect를 켜면 주머니로 만든 모든 모양(부분집합)을 모음판에 모은다. 원소가 k개면 칸은 2^k개.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "집합 주머니",
  description: "구슬을 눌러 주머니에 넣고 빼며 집합을 만들어요. 원소가 3개인 집합으로는 주머니 모양을 몇 가지 만들 수 있을까요?",
  strand: "algebra",
  lab: true,
};

export type SetLogicBagBuilderParams = {
  /** 고를 수 있는 구슬(기본 1~12) */
  items?: (number | string)[];
  /** 처음에 주머니에 든 것 */
  initial?: (number | string)[];
  /** 주머니(집합) 이름 */
  name?: string;
  /** 주머니에 붙일 설명. 예: "12의 약수" */
  rule?: string;
  /** 부분집합 모음판 */
  collect?: boolean;
};

export interface SetLogicBagBuilderState {
  /** 주머니 안(구슬 순서대로) */
  members: string[];
  n: number;
  /** 마지막으로 누른 구슬과 그때 원소였는지 */
  last: string | null;
  lastIn: boolean;
  /** collect: 찾은 부분집합 수 / 모두 */
  found: number;
  total: number;
}

const SP = 42;

/** 가운데 (cx, cy)에 n개를 cols열로 놓을 자리(i번째) */
const gridAt = (n: number, cols: number, cx: number, cy: number, i: number): [number, number] => {
  const rows = Math.ceil(n / cols);
  const c = i % cols;
  const r = Math.floor(i / cols);
  return [cx + (c - (cols - 1) / 2) * SP, cy + (r - (rows - 1) / 2) * SP];
};
const texSetOf = (xs: string[]) => (xs.length ? `\\{${xs.join(", ")}\\}` : "\\varnothing");

export default function SetLogicBagBuilder({ params, onState }: WidgetProps<SetLogicBagBuilderParams, SetLogicBagBuilderState>) {
  const P = withDefaults(params, {
    items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as (number | string)[],
    initial: [] as (number | string)[],
    name: "A",
    rule: "",
    collect: false,
  });
  const items = [...new Set(P.items.map(String))].slice(0, 12);
  const [inBag, setInBag] = useState<Set<string>>(() => new Set(P.initial.map(String).filter((x) => items.includes(x))));
  const [last, setLast] = useState<string | null>(null);
  const keyOf = (s: Set<string>) => items.filter((x) => s.has(x)).join(",");
  const [found, setFound] = useState<string[]>(() => (P.collect ? [keyOf(new Set(P.initial.map(String)))] : []));
  // 폭을 재서 좁으면(휴대폰) 위아래로 놓는다
  const boxRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 460));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const members = items.filter((x) => inBag.has(x));
  const total = 2 ** items.length;
  useReportState(onState, { members, n: members.length, last, lastIn: last !== null && inBag.has(last), found: found.length, total });

  const tap = (x: string) => {
    const next = new Set(inBag);
    if (next.has(x)) next.delete(x);
    else next.add(x);
    setInBag(next);
    setLast(x);
    if (P.collect) {
      const k = keyOf(next);
      setFound((f) => (f.includes(k) ? f : [...f, k]));
    }
  };
  const empty = () => {
    setInBag(new Set());
    setLast(null);
    if (P.collect) setFound((f) => (f.includes("") ? f : [...f, ""]));
  };

  const n = items.length;
  const cols = n <= 3 ? n : n <= 6 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  // 주머니 반지름: 격자 대각선 반 + 여유
  const halfW = ((cols - 1) * SP) / 2 + 22;
  const halfH = ((rows - 1) * SP) / 2 + 22;
  const R = Math.max(68, Math.hypot(halfW, halfH) + 4);
  // 넓은 화면: 왼쪽 '주머니 밖', 오른쪽 주머니. 좁은 화면: 위에 '주머니 밖'(한 줄에 6개까지), 아래에 주머니
  // 옆으로 놓아도 폭이 400을 넘지 않으면(구슬이 적으면) 좁은 화면에서도 옆으로 둔다
  const vertical = narrow && Math.max(380, 2 * halfW + 2 * R + 30) > 400;
  const outCols = vertical ? Math.min(n, 6) : cols;
  const outRows = Math.ceil(n / outCols);
  const outHalfW = ((outCols - 1) * SP) / 2 + 22;
  const outHalfH = ((outRows - 1) * SP) / 2 + 22;
  let W: number, H: number, bagCx: number, bagCy: number, outCx: number, outCy: number;
  if (vertical) {
    W = Math.max(300, Math.max(2 * outHalfW, 2 * R) + 24);
    outCx = W / 2;
    outCy = 30 + outHalfH;
    bagCx = W / 2;
    bagCy = outCy + outHalfH + 34 + R;
    H = bagCy + R + 8;
  } else {
    H = Math.max(190, rows * SP + 90, 2 * R + 32);
    W = Math.max(380, 2 * halfW + 2 * R + 30);
    bagCx = W - R - 8;
    bagCy = H / 2 + 10;
    outCx = 8 + halfW;
    outCy = bagCy;
  }
  const name = P.name;
  const lastIn = last !== null && inBag.has(last);

  return (
    <WidgetFrame
      hint="구슬을 누르면 주머니에 들어가고, 다시 누르면 나와요"
      readout={
        <>
          <Readout label={name} tone="algebra" emphasis>
            <Tex>{`${name} = ${texSetOf(members)}`}</Tex>
          </Readout>
          <Readout label="원소의 개수">
            <Tex>{`n(${name}) = ${members.length}`}</Tex>
          </Readout>
          {last !== null && (
            <Readout tone={lastIn ? "algebra" : "soft"}>
              <Tex>{`${/^[0-9]+$/.test(last) ? last : `\\text{${last}}`} ${lastIn ? "\\in" : "\\notin"} ${name}`}</Tex>
            </Readout>
          )}
          {P.collect && (
            <Readout label="찾은 모양" tone={found.length === total ? "good" : undefined} emphasis={found.length === total}>
              {found.length} / {total}
            </Readout>
          )}
        </>
      }
      controls={
        <KitButton variant="ghost" onClick={empty} disabled={!members.length}>
          주머니 비우기
        </KitButton>
      }
      footer={
        P.collect ? (
          <div className="flex flex-col gap-2">
            <span className="text-xs text-ink-faint">지금까지 만든 주머니 모양(부분집합)</span>
            <ul className="flex flex-wrap gap-1.5" aria-label="찾은 부분집합">
              {Array.from({ length: total }, (_, i) => {
                const k = found[i];
                return (
                  <li
                    key={i}
                    className={`min-w-14 rounded-lg border px-2 py-1 text-center text-sm ${k !== undefined ? "border-strand-algebra bg-strand-algebra-soft text-ink" : "border-dashed border-line text-ink-faint"}`}
                  >
                    {k !== undefined ? <Tex>{texSetOf(k ? k.split(",") : [])}</Tex> : "?"}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : undefined
      }
    >
      <div ref={boxRef}>
        <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: vertical ? 360 : 520 }} aria-label={`주머니 ${name}${P.rule ? `(${P.rule})` : ""}. 안에 ${members.join(", ") || "아무것도 없음"}`}>
          <circle cx={bagCx} cy={bagCy} r={R} className="fill-strand-algebra-soft stroke-strand-algebra" fillOpacity={0.6} strokeWidth={2.5} />
          <text x={bagCx} y={bagCy - R - 10} textAnchor="middle" fontSize={15} fontWeight={700} className="fill-strand-algebra">
            주머니 {name}
            {P.rule ? ` : ${P.rule}` : ""}
          </text>
          <text x={outCx} y={outCy - outHalfH - 10} textAnchor="middle" fontSize={13} className="fill-ink-soft">
            주머니 밖
          </text>
          {items.map((x, i) => {
            const inside = inBag.has(x);
            const [px, py] = inside ? gridAt(n, cols, bagCx, bagCy, i) : gridAt(n, outCols, outCx, outCy, i);
            const isLast = last === x;
            return (
              <g
                key={x}
                role="button"
                tabIndex={0}
                aria-pressed={inside}
                aria-label={`구슬 ${x}${inside ? ", 주머니 안" : ", 주머니 밖"}`}
                onClick={() => tap(x)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    tap(x);
                  }
                }}
                className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
                style={{ transform: `translate(${px}px, ${py}px)`, transition: "transform 0.35s ease", touchAction: "manipulation" }}
              >
                <circle r={21} className="fill-transparent" />
                <circle r={20.5} className="ring fill-none stroke-brand opacity-0" strokeWidth={3} />
                <circle r={17} className={inside ? "fill-surface stroke-strand-algebra" : "fill-surface stroke-line"} strokeWidth={isLast ? 3.5 : 2} />
                <text y={6} textAnchor="middle" fontSize={x.length > 2 ? 12 : x.length > 1 ? 15 : 17} fontWeight={700} className="fill-ink" pointerEvents="none">
                  {x}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </WidgetFrame>
  );
}
