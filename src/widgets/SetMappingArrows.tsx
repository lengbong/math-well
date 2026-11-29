"use client";
/**
 * 두 집합 사이의 대응을 화살표로 직접 잇는다. X의 원소를 누른 뒤 Y의 원소를 누르면 화살표가 생기고,
 * 같은 짝을 다시 누르면 지워진다. 이어 놓은 대응이 함수인지, 일대일함수·일대일대응인지 바로 읽어 준다.
 * flip을 켜면 화살표를 거꾸로 돌려(Y → X) 거꾸로 된 대응도 함수인지 본다(역함수).
 *
 * params
 * - xs, ys: 두 집합의 원소(수 또는 글자). 기본 [1, 2, 3], ["a", "b", "c"] (각 2~5개)
 * - names: 두 집합의 이름. 기본 ["X", "Y"]
 * - pairs: 처음 화살표 [[x 번호, y 번호], …] (0부터)
 * - verdict: "function"(함수인지와 치역까지만) | "full"(일대일함수·일대일대응·항등함수·상수함수까지, 기본)
 * - flip: 화살표 거꾸로 돌리기 스위치를 보인다. 기본 false. flipped: 처음부터 거꾸로. 기본 false
 * - lock: true면 화살표를 고칠 수 없다(거꾸로 돌리기만)
 *
 * onState: { pairs, arrows, isFunction, oneToOne, onto, bijection, constant, identity, range, flipped, inverseIsFunction }
 *   pairs는 [x 번호, y 번호]를 정렬한 것. oneToOne·onto·bijection·constant·identity는 함수일 때만 true가 된다.
 *   inverseIsFunction: 거꾸로 돌린 대응(Y → X)이 함수인가(= 일대일대응).
 */
import { useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Toggle, WidgetFrame, arrowHead, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "화살표로 잇는 대응",
  description: "두 집합의 원소를 화살표로 이어 함수, 일대일함수, 일대일대응을 만들고, 화살표를 거꾸로 돌려 역함수가 있는지 봐요.",
  strand: "function",
  lab: true,
};

type Elem = string | number;
type Params = {
  xs?: Elem[];
  ys?: Elem[];
  names?: string[];
  pairs?: number[][];
  verdict?: "function" | "full";
  flip?: boolean;
  flipped?: boolean;
  lock?: boolean;
};

export interface SetMappingArrowsState {
  pairs: number[][];
  arrows: number;
  isFunction: boolean;
  oneToOne: boolean;
  onto: boolean;
  bijection: boolean;
  constant: boolean;
  identity: boolean;
  range: string[];
  flipped: boolean;
  inverseIsFunction: boolean;
}

const show = (e: Elem) => (typeof e === "number" ? String(e).replace("-", "−") : e);
const cleanList = (v: unknown, d: Elem[]): Elem[] => {
  const l = Array.isArray(v) ? v.filter((e) => typeof e === "number" || (typeof e === "string" && e.length > 0)) : [];
  return l.length >= 2 ? l.slice(0, 5) : d;
};

const W = 360;
const XC = 84;
const YC = 276;
const R = 19;
const GAP = 50;
const TOP = 62;

export default function SetMappingArrows({ params, onState }: WidgetProps<Params, SetMappingArrowsState>) {
  const p = withDefaults(params, {
    xs: [1, 2, 3] as Elem[],
    ys: ["a", "b", "c"] as Elem[],
    names: ["X", "Y"] as string[],
    pairs: [] as number[][],
    verdict: "full" as string,
    flip: false,
    flipped: false,
    lock: false,
  });
  const xs = cleanList(p.xs, [1, 2, 3]);
  const ys = cleanList(p.ys, ["a", "b", "c"]);
  const nameX = typeof p.names[0] === "string" ? p.names[0] : "X";
  const nameY = typeof p.names[1] === "string" ? p.names[1] : "Y";
  const full = p.verdict !== "function";

  const [pairs, setPairs] = useState<number[][]>(() => {
    const seen = new Set<string>();
    return p.pairs.filter((q) => {
      const ok = Array.isArray(q) && q.length === 2 && Number.isInteger(q[0]) && Number.isInteger(q[1]) && q[0] >= 0 && q[0] < xs.length && q[1] >= 0 && q[1] < ys.length && !seen.has(q.join());
      if (ok) seen.add(q.join());
      return ok;
    });
  });
  const [sel, setSel] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(p.flip && p.flipped);

  const outOf = xs.map((_, i) => pairs.filter((q) => q[0] === i).map((q) => q[1]));
  const intoOf = ys.map((_, j) => pairs.filter((q) => q[1] === j).map((q) => q[0]));
  const isFunction = outOf.every((o) => o.length === 1);
  const oneToOne = isFunction && intoOf.every((o) => o.length <= 1);
  const onto = isFunction && intoOf.every((o) => o.length >= 1);
  const bijection = oneToOne && onto;
  const constant = isFunction && intoOf.filter((o) => o.length > 0).length === 1;
  const identity = isFunction && xs.length === ys.length && pairs.every((q) => show(xs[q[0]]) === show(ys[q[1]]));
  const range = ys.filter((_, j) => intoOf[j].length > 0).map(show);
  const inverseIsFunction = intoOf.every((o) => o.length === 1) && pairs.length > 0;
  const sorted = [...pairs].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  useReportState(onState, { pairs: sorted, arrows: pairs.length, isFunction, oneToOne, onto, bijection, constant, identity, range, flipped, inverseIsFunction });

  const rows = Math.max(xs.length, ys.length);
  const H = TOP + rows * GAP + 14;
  const yOf = (i: number, n: number) => TOP + ((rows - n) * GAP) / 2 + i * GAP + GAP / 2 - 6;
  const toggle = (i: number, j: number) => setPairs((cur) => (cur.some((q) => q[0] === i && q[1] === j) ? cur.filter((q) => !(q[0] === i && q[1] === j)) : [...cur, [i, j]]));
  const tapX = (i: number) => !p.lock && setSel((s) => (s === i ? null : i));
  const tapY = (j: number) => {
    if (p.lock || sel == null) return;
    toggle(sel, j);
  };
  const key = (fn: () => void) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };

  // 어느 원소가 말썽인지: 바로 볼 때는 X 쪽(화살표가 0개 또는 2개 이상), 거꾸로 볼 때는 Y 쪽
  const badX = (i: number) => !flipped && pairs.length > 0 && outOf[i].length !== 1;
  const badY = (j: number) => flipped && intoOf[j].length !== 1;

  const firstBadX = outOf.findIndex((o) => o.length !== 1);
  const firstBadY = intoOf.findIndex((o) => o.length !== 1);
  const why = (name: string, other: string, e: Elem, n: number) =>
    n === 0 ? `${name}의 원소 ${josa(show(e), "이/가")} 갈 곳이 없어요` : `${name}의 원소 ${show(e)}에 ${other}의 원소가 ${n}개 대응해요`;

  let verdict;
  if (pairs.length === 0) verdict = <Readout label="대응">화살표를 이어 보세요</Readout>;
  else if (flipped) {
    verdict = inverseIsFunction ? (
      <Readout label={`거꾸로 돌린 대응 ${nameY} → ${nameX}`} tone="good" emphasis>
        함수예요
      </Readout>
    ) : (
      <>
        <Readout label={`거꾸로 돌린 대응 ${nameY} → ${nameX}`} tone="bad" emphasis>
          함수가 아니에요
        </Readout>
        <Readout tone="bad">{why(nameY, nameX, ys[firstBadY], intoOf[firstBadY].length)}</Readout>
      </>
    );
  } else if (!isFunction) {
    verdict = (
      <>
        <Readout label={`대응 ${nameX} → ${nameY}`} tone="bad" emphasis>
          함수가 아니에요
        </Readout>
        <Readout tone="bad">{why(nameX, nameY, xs[firstBadX], outOf[firstBadX].length)}</Readout>
      </>
    );
  } else {
    verdict = (
      <>
        <Readout label={`대응 ${nameX} → ${nameY}`} tone="good" emphasis>
          함수예요
        </Readout>
        <Readout label="치역">{`{${range.join(", ")}}`}</Readout>
        {full && <Readout tone={oneToOne ? "good" : undefined}>{oneToOne ? "일대일함수예요" : "일대일함수가 아니에요"}</Readout>}
        {full && <Readout tone={bijection ? "good" : undefined}>{bijection ? "일대일대응이에요" : "일대일대응이 아니에요"}</Readout>}
        {full && identity && <Readout tone="function">항등함수</Readout>}
        {full && constant && <Readout tone="function">상수함수</Readout>}
      </>
    );
  }

  const elem = (side: "x" | "y", idx: number, e: Elem, cy: number) => {
    const cx = side === "x" ? XC : YC;
    const selected = side === "x" && sel === idx;
    const linked = side === "y" && sel != null && pairs.some((q) => q[0] === sel && q[1] === idx);
    const bad = side === "x" ? badX(idx) : badY(idx);
    const ready = side === "y" && sel != null;
    const name = side === "x" ? nameX : nameY;
    const label =
      side === "x"
        ? `${name}의 원소 ${show(e)}`
        : sel == null
          ? `${name}의 원소 ${show(e)}`
          : `${name}의 원소 ${show(e)}, ${nameX}의 원소 ${show(xs[sel])}에서 오는 화살표 ${linked ? "지우기" : "잇기"}`;
    const interactive = !p.lock;
    return (
      <g
        key={`${side}${idx}`}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? label : undefined}
        aria-pressed={interactive && side === "x" ? selected : undefined}
        aria-disabled={interactive && side === "y" && sel == null ? true : undefined}
        onClick={interactive ? () => (side === "x" ? tapX(idx) : tapY(idx)) : undefined}
        onKeyDown={interactive ? key(() => (side === "x" ? tapX(idx) : tapY(idx))) : undefined}
        className={interactive ? "group cursor-pointer outline-none" : undefined}
        style={{ touchAction: "manipulation" }}
      >
        <circle cx={cx} cy={cy} r={24} fill="transparent" />
        <circle cx={cx} cy={cy} r={R + 4} className="fill-none stroke-brand opacity-0 group-focus-visible:opacity-100" strokeWidth={2.5} />
        <circle
          cx={cx}
          cy={cy}
          r={R}
          strokeWidth={selected || bad ? 3 : 1.5}
          className={
            selected
              ? "fill-gold-soft stroke-gold"
              : bad
                ? "fill-bad-soft stroke-bad"
                : ready
                  ? "fill-surface stroke-strand-function"
                  : "fill-surface stroke-ink-faint"
          }
          strokeDasharray={ready && !linked && !bad ? "4 3" : undefined}
        />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} className="pointer-events-none select-none fill-ink">
          {show(e)}
        </text>
      </g>
    );
  };

  const hint = p.lock
    ? "스위치로 화살표를 거꾸로 돌려 보세요"
    : sel == null
      ? `${nameX}의 원소를 누른 다음 ${nameY}의 원소를 눌러 화살표를 이어요`
      : `${show(xs[sel])}에서 보낼 ${nameY}의 원소를 누르세요(다시 누르면 지워져요)`;

  return (
    <WidgetFrame
      hint={hint}
      readout={verdict}
      controls={
        (p.flip || !p.lock) && (
          <>
            {p.flip && <Toggle label="화살표 거꾸로 돌리기" checked={flipped} onChange={setFlipped} />}
            {!p.lock && (
              <KitButton
                variant="ghost"
                onClick={() => {
                  setPairs([]);
                  setSel(null);
                }}
                disabled={pairs.length === 0}
              >
                화살표 모두 지우기
              </KitButton>
            )}
          </>
        )
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="mx-auto block max-w-[30rem]" role="group" aria-label={`집합 ${nameX}에서 집합 ${nameY}로 가는 대응. 화살표 ${pairs.length}개`}>
        {[
          { cx: XC, name: nameX },
          { cx: YC, name: nameY },
        ].map((o) => (
          <g key={o.name + o.cx}>
            <rect x={o.cx - 48} y={TOP - 16} width={96} height={rows * GAP + 22} rx={48} className="fill-sunken stroke-line" strokeWidth={1.5} />
            <text x={o.cx} y={30} textAnchor="middle" fontSize={19} fontStyle="italic" fontFamily="KaTeX_Math, 'Times New Roman', serif" className="fill-ink">
              {o.name}
            </text>
          </g>
        ))}
        <g aria-hidden="true">
          <text x={W / 2} y={26} textAnchor="middle" fontSize={13} className="fill-ink-faint">
            {flipped ? "거꾸로" : ""}
          </text>
          <path d={flipped ? `M${W / 2 + 26} 36H${W / 2 - 20}` : `M${W / 2 - 26} 36H${W / 2 + 20}`} className="stroke-ink-faint" strokeWidth={1.5} fill="none" />
          <path d={flipped ? arrowHead([W / 2 - 28, 36], -1, 0, 9) : arrowHead([W / 2 + 28, 36], 1, 0, 9)} className="fill-ink-faint" />
        </g>
        {sorted.map(([i, j]) => {
          const y1 = yOf(i, xs.length);
          const y2 = yOf(j, ys.length);
          const L = Math.hypot(YC - XC, y2 - y1);
          const ux = (YC - XC) / L;
          const uy = (y2 - y1) / L;
          const a: [number, number] = [XC + ux * (R + 3), y1 + uy * (R + 3)];
          const b: [number, number] = [YC - ux * (R + 3), y2 - uy * (R + 3)];
          const [tail, tip, dx, dy] = flipped ? [b, a, -ux, -uy] : [a, b, ux, uy];
          const bad = flipped ? intoOf[j].length !== 1 : outOf[i].length !== 1;
          const hot = sel === i && !flipped;
          return (
            <g key={`${i}-${j}`} pointerEvents="none">
              <line
                x1={tail[0]}
                y1={tail[1]}
                x2={tip[0] - dx * 8}
                y2={tip[1] - dy * 8}
                strokeWidth={hot ? 3 : 2.25}
                strokeLinecap="round"
                className={bad ? "stroke-bad" : flipped ? "stroke-gold" : "stroke-strand-function"}
              />
              <path d={arrowHead(tip, dx, dy, 11)} className={bad ? "fill-bad" : flipped ? "fill-gold" : "fill-strand-function"} />
            </g>
          );
        })}
        {xs.map((e, i) => elem("x", i, e, yOf(i, xs.length)))}
        {ys.map((e, j) => elem("y", j, e, yOf(j, ys.length)))}
      </svg>
    </WidgetFrame>
  );
}
