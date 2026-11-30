"use client";
/**
 * 소인수 벤 다이어그램: 두 수를 소인수 구슬로 쪼개 각자의 원에 넣는다.
 * 양쪽에 똑같이 있는 소인수를 눌러 가운데(겹친 곳)로 짝지어 모으면
 *   가운데 구슬의 곱 = 공약수(다 모으면 최대공약수), 모든 구슬의 곱 = 공배수(다 모으면 최소공배수).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { useSvgFit } from "@/widgets/M1SvgFit";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, gcd as gcdOf, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "소인수 벤 다이어그램",
  description: "두 수의 소인수 가운데 같은 것끼리 짝지어 가운데로 모아요. 가운데와 전체의 곱은 무엇이 될까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - A, B: 왼쪽·오른쪽 수. 기본 12, 18 (화면에는 이름 대신 수 자체를 보여 준다)
 * - max: 바꿀 수 있는 최댓값. 기본 200
 * - lock: true | ["A","B"]
 */
export type PrimeFactorVennParams = {
  A?: number;
  B?: number;
  max?: number;
  lock?: boolean | string[];
};

export interface PrimeFactorVennState {
  A: number;
  B: number;
  /** 가운데로 모은 소인수(작은 수부터, 겹치는 만큼 되풀이) */
  middle: number[];
  /** 가운데 구슬의 곱(늘 공약수) */
  middleProduct: number;
  /** 모든 구슬의 곱(늘 공배수) */
  unionProduct: number;
  /** 짝지을 것을 다 모았는지 */
  complete: boolean;
  gcd: number;
  lcm: number;
}

const factorize = (n: number) => {
  const m = new Map<number, number>();
  let x = n;
  for (let d = 2; d * d <= x; d++)
    while (x % d === 0) {
      m.set(d, (m.get(d) ?? 0) + 1);
      x /= d;
    }
  if (x > 1) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
};
const prod = (xs: number[]) => xs.reduce((s, x) => s * x, 1);
const texProd = (xs: number[]) => (xs.length ? xs.join(" \\times ") : "1");

/** 가운데(공통) 부분에 밑줄을 그어 A = (가운데) × (나머지) 꼴로 쓴다 */
const texSplit = (mid: number[], rest: number[]) => {
  const m = mid.length ? `\\underline{${texProd(mid)}}` : "";
  return [m, rest.length ? texProd(rest) : ""].filter(Boolean).join(" \\times ") || "1";
};
/** 수 뒤 조사(이/가) */
const ga = (n: number) => `${n}${[1, 3, 6, 7, 8].includes(n % 10) || n % 10 === 0 ? "이" : "가"}`;

const W = 400;
const H = 260;
/** 구슬 자리: 영역마다 열 x들, 개수에 맞춰 세로 가운데(y=136)에 모은다(행 우선) */
const COLS = { L: [52, 96], M: [158, 200, 242], R: [304, 348] };
const slots = (cols: number[], count: number): [number, number][] => {
  const rows = Math.max(1, Math.ceil(count / cols.length));
  return Array.from({ length: count }, (_, i) => {
    const r = Math.floor(i / cols.length);
    return [cols[i % cols.length], 140 + (r - (rows - 1) / 2) * 41] as [number, number];
  });
};

export default function PrimeFactorVenn({ params, onState }: WidgetProps<PrimeFactorVennParams, PrimeFactorVennState>) {
  const P = withDefaults(params, { A: 12, B: 18, max: 200, lock: false as boolean | string[] });
  const hi = Math.max(4, Math.min(500, Math.round(P.max)));
  const fit = (v: number) => Math.min(hi, Math.max(2, Math.round(v)));
  const [A, setA] = useState(() => fit(P.A));
  const [B, setB] = useState(() => fit(P.B));
  /** 소수 → 가운데로 모은 짝의 수 */
  const [merged, setMerged] = useState<Record<number, number>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const fa = factorize(A);
  const fb = factorize(B);
  const primes = [...new Set([...fa.keys(), ...fb.keys()])].sort((x, y) => x - y);
  const mOf = (p: number) => Math.min(merged[p] ?? 0, fa.get(p) ?? 0, fb.get(p) ?? 0);
  const left = primes.flatMap((p) => Array<number>((fa.get(p) ?? 0) - mOf(p)).fill(p));
  const right = primes.flatMap((p) => Array<number>((fb.get(p) ?? 0) - mOf(p)).fill(p));
  const middle = primes.flatMap((p) => Array<number>(mOf(p)).fill(p));
  const complete = primes.every((p) => mOf(p) === Math.min(fa.get(p) ?? 0, fb.get(p) ?? 0));
  const g = gcdOf(A, B);
  const l = (A / g) * B;
  const mp = prod(middle);
  const up = prod(left) * mp * prod(right);

  useReportState(onState, { A, B, middle, middleProduct: mp, unionProduct: up, complete, gcd: g, lcm: l });
  const { ref: svgRef, fs } = useSvgFit(W);

  const tapSide = (side: "L" | "R", p: number) => {
    const other = side === "L" ? fb : fa;
    if ((other.get(p) ?? 0) - mOf(p) > 0) {
      setMerged({ ...merged, [p]: mOf(p) + 1 });
      setMsg(null);
    } else {
      const name = side === "L" ? `오른쪽 수 ${B}` : `왼쪽 수 ${A}`;
      setMsg(`${name}에는 짝지을 ${ga(p)} 더 없어요. 이 소인수는 한쪽에만 있는 소인수예요.`);
    }
  };
  const tapMiddle = (p: number) => {
    setMerged({ ...merged, [p]: mOf(p) - 1 });
    setMsg(null);
  };
  const reset = () => {
    setMerged({});
    setMsg(null);
  };
  const changeA = (v: number) => {
    setA(v);
    reset();
  };
  const changeB = (v: number) => {
    setB(v);
    reset();
  };

  const bead = (key: string, p: number, at: [number, number] | undefined, onTap: () => void, where: string, cls: string) => {
    if (!at) return null;
    const [x, y] = at;
    return (
      <g
        key={key}
        role="button"
        tabIndex={0}
        aria-label={`${where}의 소인수 ${p}${where === "가운데" ? ", 눌러서 짝 풀기" : ", 눌러서 짝짓기"}`}
        onClick={onTap}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onTap();
          }
        }}
        className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
        style={{ touchAction: "manipulation" }}
      >
        <circle cx={x} cy={y} r={22} className="fill-transparent" />
        <circle cx={x} cy={y} r={21.5} className="ring fill-none stroke-brand opacity-0" strokeWidth={3} />
        <circle cx={x} cy={y} r={18} className={cls} strokeWidth={2} />
        <text x={x} y={y + 6} textAnchor="middle" fontSize={fs(17)} fontWeight={700} className="fill-ink" pointerEvents="none">
          {p}
        </text>
      </g>
    );
  };

  return (
    <WidgetFrame
      hint="양쪽에 똑같이 있는 소인수를 누르면 짝지어 가운데로 모여요"
      readout={
        complete ? (
          <>
            <Readout label="최대공약수(가운데의 곱)" tone="good" emphasis>
              <Tex>{`${texProd(middle)}${middle.length > 1 ? ` = ${mp}` : ""}`}</Tex>
            </Readout>
            <Readout label="최소공배수(모두의 곱)" tone="function" emphasis>
              <Tex>{`${texProd([...left, ...middle, ...right].sort((x, y) => x - y))} = ${up}`}</Tex>
            </Readout>
          </>
        ) : (
          <>
            <Readout label="가운데의 곱 = 공약수">
              <Tex>{`${texProd(middle)}${middle.length > 1 ? ` = ${mp}` : ""}`}</Tex>
            </Readout>
            <Readout label="모두의 곱 = 공배수">{up}</Readout>
            <Readout tone="faint">아직 짝지을 소인수가 남았어요</Readout>
          </>
        )
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {msg && (
            <p role="status" className="rounded-xl bg-sunken px-3 py-2 text-sm text-ink">
              {msg}
            </p>
          )}
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            {!isLocked(P.lock, "A") && <Stepper label="왼쪽 수" value={A} onChange={changeA} min={2} max={hi} tone="algebra" />}
            {!isLocked(P.lock, "B") && <Stepper label="오른쪽 수" value={B} onChange={changeB} min={2} max={hi} tone="function" />}
            <KitButton variant="ghost" onClick={reset} disabled={!middle.length}>
              짝 풀기
            </KitButton>
          </div>
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 560 }} aria-label={`${A}${josa(A, "과/와")} ${B}의 소인수 벤 다이어그램`}>
        <ellipse cx={145} cy={140} rx={130} ry={112} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={2} fillOpacity={0.55} />
        <ellipse cx={255} cy={140} rx={130} ry={112} className="fill-strand-function-soft stroke-strand-function" strokeWidth={2} fillOpacity={0.55} />
        <text x={8} y={20} fontSize={fs(18)} fontWeight={700} className="fill-strand-algebra" style={{ fontVariantNumeric: "tabular-nums" }}>
          {A}
        </text>
        <text x={W - 8} y={20} textAnchor="end" fontSize={fs(18)} fontWeight={700} className="fill-strand-function" style={{ fontVariantNumeric: "tabular-nums" }}>
          {B}
        </text>
        <text x={200} y={18} textAnchor="middle" fontSize={fs(13)} className="fill-ink-soft">
          둘 다 가진 것
        </text>
        {left.map((p, i) => bead(`L${i}`, p, slots(COLS.L, left.length)[i], () => tapSide("L", p), `왼쪽 원(${A})`, "fill-surface stroke-strand-algebra"))}
        {middle.map((p, i) => bead(`M${i}`, p, slots(COLS.M, middle.length)[i], () => tapMiddle(p), "가운데", "fill-gold-soft stroke-gold"))}
        {right.map((p, i) => bead(`R${i}`, p, slots(COLS.R, right.length)[i], () => tapSide("R", p), `오른쪽 원(${B})`, "fill-surface stroke-strand-function"))}
      </svg>
      <p className="px-2 pb-1 text-center text-xs text-ink-faint">
        <Tex>{`${A} = ${texSplit(middle, left)},\\quad ${B} = ${texSplit(middle, right)}`}</Tex>
        {middle.length > 0 && <span className="ml-2">(밑줄: 가운데 구슬)</span>}
      </p>
    </WidgetFrame>
  );
}
