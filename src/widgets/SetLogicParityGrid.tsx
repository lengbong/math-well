"use client";
/**
 * 짝짓기 점판(증명).
 * - square: n × n 점을 둘씩 짝(도미노)으로 묶는다. n이 홀수면 줄마다 하나씩 남고, 남은 세로줄도 둘씩 묶으면
 *   마지막에 딱 하나가 남는다 → n이 홀수이면 n²도 홀수(대우: n²이 짝수이면 n도 짝수).
 * - root2: a × a 점 정사각형 하나와 b × b 점 정사각형 두 개를 나란히 둔다. a² = 2b²이 되면 √2 = a/b일 텐데,
 *   아무리 바꿔도 딱 맞지 않는다(가장 아까울 때 1 차이). 귀류법으로 '절대 안 된다'를 증명하기 전의 실험.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "짝짓기 점판",
  description: "점을 둘씩 짝지어 보세요. 한 변에 홀수 개인 정사각형은 왜 꼭 하나가 남을까요?",
  strand: "algebra",
  lab: true,
};

export type SetLogicParityGridParams = {
  /** "square" | "root2" */
  mode?: string;
  n?: number;
  a?: number;
  b?: number;
  lock?: boolean | string[];
};

export interface SetLogicParityGridState {
  mode: string;
  n: number;
  n2: number;
  /** n이 홀수인지 */
  odd: boolean;
  /** 짝 없이 남은 점이 있는지(= n²이 홀수) */
  lone: boolean;
  a: number;
  b: number;
  a2: number;
  twoB2: number;
  /** a² − 2b² */
  diff: number;
}

function SquareBoard({ n }: { n: number }) {
  const C = 30;
  const W = 340;
  const side = (n - 1) * C;
  const x0 = (W - side) / 2;
  const y0 = 34;
  const H = y0 + side + 44;
  const X = (c: number) => x0 + c * C;
  const Y = (r: number) => y0 + r * C;
  const half = Math.floor(n / 2);
  const odd = n % 2 === 1;
  const caps = [];
  for (let r = 0; r < n; r++)
    for (let k = 0; k < half; k++)
      caps.push(<rect key={`h${r}-${k}`} x={X(2 * k) - 11} y={Y(r) - 11} width={C + 22} height={22} rx={11} className="fill-gold-soft stroke-gold" strokeWidth={1.5} />);
  if (odd)
    for (let k = 0; k < half; k++)
      caps.push(<rect key={`v${k}`} x={X(n - 1) - 11} y={Y(2 * k) - 11} width={22} height={C + 22} rx={11} className="fill-strand-geometry-soft stroke-strand-geometry" strokeWidth={1.5} />);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 420 }} role="img" aria-label={`${n} × ${n} 점판. ${odd ? "짝 없는 점이 하나 남아요" : "모두 짝지어져요"}`}>
      <text x={W / 2} y={18} textAnchor="middle" fontSize={13} className="fill-ink-soft">
        한 줄에 {n}개 · 모두 {n * n}개
      </text>
      {caps}
      {Array.from({ length: n * n }, (_, i) => {
        const r = Math.floor(i / n), c = i % n;
        const lone = odd && r === n - 1 && c === n - 1;
        return <circle key={i} cx={X(c)} cy={Y(r)} r={lone ? 7 : 6} className={lone ? "fill-bad stroke-bad" : "fill-ink"} strokeWidth={lone ? 2 : 0} />;
      })}
      {odd && (
        <>
          <circle cx={X(n - 1)} cy={Y(n - 1)} r={13} className="fill-none stroke-bad" strokeWidth={2.5} />
          <text x={X(n - 1)} y={Y(n - 1) + 30} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-bad">
            짝 없음
          </text>
        </>
      )}
    </svg>
  );
}

function RootBoard({ a, b }: { a: number; b: number }) {
  const C = 16;
  const gap = 34;
  const wa = a * C;
  const wb = b * C;
  const W = Math.max(360, wa + gap + 2 * wb + 14 + 20);
  const top = 30;
  const H = top + Math.max(wa, wb) + 30;
  const x0 = (W - (wa + gap + 2 * wb + 14)) / 2;
  const dots = (ox: number, oy: number, k: number, cls: string, key: string) =>
    Array.from({ length: k * k }, (_, i) => <circle key={`${key}${i}`} cx={ox + (i % k) * C + C / 2} cy={oy + Math.floor(i / k) * C + C / 2} r={5} className={cls} />);
  const bx = x0 + wa + gap;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 520 }} role="img" aria-label={`a × a 점 ${a * a}개와 b × b 점 두 묶음 ${2 * b * b}개`}>
      <text x={x0 + wa / 2} y={18} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-strand-algebra">
        a² = {a * a}
      </text>
      <rect x={x0 - 2} y={top - 2} width={wa + 4} height={wa + 4} rx={4} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={1.5} />
      {dots(x0, top, a, "fill-strand-algebra", "a")}
      <text x={x0 + wa + gap / 2} y={top + Math.max(wa, wb) / 2 + 6} textAnchor="middle" fontSize={20} fontWeight={700} className={a * a === 2 * b * b ? "fill-good" : "fill-ink-soft"}>
        {a * a === 2 * b * b ? "=" : a * a > 2 * b * b ? ">" : "<"}
      </text>
      <text x={bx + wb + 7} y={18} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-strand-function">
        2b² = {2 * b * b}
      </text>
      <rect x={bx - 2} y={top - 2} width={wb + 4} height={wb + 4} rx={4} className="fill-strand-function-soft stroke-strand-function" strokeWidth={1.5} />
      {dots(bx, top, b, "fill-strand-function", "b")}
      <rect x={bx + wb + 12} y={top - 2} width={wb + 4} height={wb + 4} rx={4} className="fill-strand-function-soft stroke-strand-function" strokeWidth={1.5} />
      {dots(bx + wb + 14, top, b, "fill-strand-function", "c")}
    </svg>
  );
}

export default function SetLogicParityGrid({ params, onState }: WidgetProps<SetLogicParityGridParams, SetLogicParityGridState>) {
  const P = withDefaults(params, { mode: "square", n: 4, a: 4, b: 3, lock: false as boolean | string[] });
  const root = P.mode === "root2";
  const [n, setN] = useState(() => Math.max(1, Math.min(9, Math.round(P.n))));
  const [a, setA] = useState(() => Math.max(1, Math.min(14, Math.round(P.a))));
  const [b, setB] = useState(() => Math.max(1, Math.min(10, Math.round(P.b))));
  const n2 = n * n;
  const odd = n % 2 === 1;
  const a2 = a * a;
  const twoB2 = 2 * b * b;
  useReportState(onState, { mode: root ? "root2" : "square", n, n2, odd, lone: n2 % 2 === 1, a, b, a2, twoB2, diff: a2 - twoB2 });

  return (
    <WidgetFrame
      hint={root ? "a와 b를 바꿔 두 쪽 점의 수를 같게 만들어 보세요" : "한 변의 점 수 n을 바꿔 보세요"}
      readout={
        root ? (
          <>
            <Readout label="보라" tone="algebra">
              <Tex>{`a^2 = ${a}^2 = ${a2}`}</Tex>
            </Readout>
            <Readout label="파랑" tone="function">
              <Tex>{`2b^2 = 2 \\times ${b}^2 = ${twoB2}`}</Tex>
            </Readout>
            <Readout label="차이" tone={Math.abs(a2 - twoB2) === 1 ? "gold" : "soft"} emphasis={Math.abs(a2 - twoB2) === 1}>
              {Math.abs(a2 - twoB2)}
              {Math.abs(a2 - twoB2) === 1 ? " · 아깝다!" : ""}
            </Readout>
            <Readout label="a/b">{(a / b).toFixed(4)}</Readout>
          </>
        ) : (
          <>
            <Readout label="n">
              {n} ({odd ? "홀수" : "짝수"})
            </Readout>
            <Readout label="점의 수" tone={odd ? "bad" : "good"} emphasis>
              <Tex>{`n^2 = ${n2} = 2 \\times ${Math.floor(n2 / 2)}${odd ? " + 1" : ""}`}</Tex>
            </Readout>
            <Readout tone={odd ? "bad" : "good"}>{odd ? "하나가 남아요 → 홀수" : "모두 짝지어져요 → 짝수"}</Readout>
          </>
        )
      }
      controls={
        root ? (
          isLocked(P.lock, "a") && isLocked(P.lock, "b") ? undefined : <>
            {!isLocked(P.lock, "a") && <Stepper label="a" value={a} onChange={setA} min={1} max={14} tone="algebra" />}
            {!isLocked(P.lock, "b") && <Stepper label="b" value={b} onChange={setB} min={1} max={10} tone="function" />}
          </>
        ) : (
          !isLocked(P.lock, "n") && <Stepper label="한 변의 점 수 n" value={n} onChange={setN} min={1} max={9} />
        )
      }
    >
      {root ? <RootBoard a={a} b={b} /> : <SquareBoard n={n} />}
    </WidgetFrame>
  );
}
