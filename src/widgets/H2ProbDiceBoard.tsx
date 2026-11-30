"use client";
/**
 * 주사위 판 — 고2 확률과 통계, 확률의 뜻과 덧셈정리.
 * 주사위 두 개를 던지는 표본공간을 6×6 = 36칸 판으로 빈틈없이 깔고, 사건은 칠한 칸(표본공간의 부분집합)으로 본다.
 * 확률 = 칠한 칸 ÷ 36. 두 사건 A(파랑)와 B(분홍)를 함께 칠하면 겹친 칸(주황)이 드러나서,
 * P(A∪B) = P(A) + P(B) − P(A∩B)에서 왜 겹친 칸을 한 번 빼는지 보인다. 여사건은 칠하지 않은 칸이다.
 * sim을 켜면 실제로 여러 번 던져 상대도수가 수학적 확률에 다가가는 것(통계적 확률)을 볼 수 있다.
 *
 * params
 * - mode: "pick"(사건을 목록에서 고르기, 기본) | "paint"(칸을 눌러 사건 A를 직접 칠하기)
 * - a, b: 처음 고른 사건 이름(EVENTS의 키). b를 빈 글("")로 두면 사건 B 없음
 * - aChoices, bChoices: 고를 수 있는 사건 목록(기본 전부). 하나뿐이면 고르는 단추를 숨긴다
 * - showB: 사건 B를 쓸지(기본 true)
 * - complement: 여사건(칠하지 않은 칸)을 보일지(기본 false)
 * - sim: 던져 보기 단추를 보일지(기본 false)
 *
 * onState: { mode, aKey, bKey, a, b, nA, nB, nAB, nAuB, trials, hits }
 *  - a, b: 칠한 칸 번호(6×(첫째 눈−1)+(둘째 눈−1)), 오름차순
 *  - trials, hits: 던진 횟수와 그중 A가 일어난 횟수(운에 달렸으니 퍼즐 목표에 쓰지 않는다)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Tex, WidgetFrame, gcd, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "주사위 판",
  description: "주사위 두 개의 36가지 결과를 판에 깔고, 사건을 칠해 확률과 확률의 덧셈정리, 여사건을 알아봐요.",
  strand: "data",
  lab: true,
};

type Ev = { name: string; f: (x: number, y: number) => boolean };
const H2_DICE_EVENTS: Record<string, Ev> = {
  sum7: { name: "눈의 합이 7", f: (x, y) => x + y === 7 },
  sum10: { name: "눈의 합이 10 이상", f: (x, y) => x + y >= 10 },
  sumLe4: { name: "눈의 합이 4 이하", f: (x, y) => x + y <= 4 },
  sumEven: { name: "눈의 합이 짝수", f: (x, y) => (x + y) % 2 === 0 },
  double: { name: "두 눈이 같음", f: (x, y) => x === y },
  firstEven: { name: "첫째 눈이 짝수", f: (x) => x % 2 === 0 },
  first1: { name: "첫째 눈이 1", f: (x) => x === 1 },
  has6: { name: "6이 적어도 하나", f: (x, y) => x === 6 || y === 6 },
  no6: { name: "6이 하나도 없음", f: (x, y) => x !== 6 && y !== 6 },
  prod6: { name: "눈의 곱이 6의 배수", f: (x, y) => (x * y) % 6 === 0 },
};

export type H2ProbDiceBoardParams = {
  mode?: string;
  a?: string;
  b?: string;
  aChoices?: string[];
  bChoices?: string[];
  showB?: boolean;
  complement?: boolean;
  sim?: boolean;
};

export interface H2ProbDiceBoardState {
  mode: string;
  aKey: string;
  bKey: string;
  a: number[];
  b: number[];
  nA: number;
  nB: number;
  nAB: number;
  nAuB: number;
  trials: number;
  hits: number;
}

const ALL = Object.keys(H2_DICE_EVENTS);
const CELLS = Array.from({ length: 36 }, (_, i) => ({ i, x: Math.floor(i / 6) + 1, y: (i % 6) + 1 }));
const cellsOf = (key: string) => (H2_DICE_EVENTS[key] ? CELLS.filter((c) => H2_DICE_EVENTS[key].f(c.x, c.y)).map((c) => c.i) : []);
const texP = (k: number) => {
  if (k === 0) return "0";
  if (k === 36) return "1";
  const g = gcd(k, 36);
  return g === 1 ? `\\frac{${k}}{36}` : `\\frac{${k}}{36}=\\frac{${k / g}}{${36 / g}}`;
};

export default function H2ProbDiceBoard({ params, onState }: WidgetProps<H2ProbDiceBoardParams, H2ProbDiceBoardState>) {
  const p = withDefaults(params, {
    mode: "pick",
    a: "sum7",
    b: "double",
    aChoices: ALL as string[],
    bChoices: ALL as string[],
    showB: true,
    complement: false,
    sim: false,
  });
  const paint = p.mode === "paint";
  const aChoices = p.aChoices.filter((k) => k in H2_DICE_EVENTS);
  const bChoices = p.bChoices.filter((k) => k in H2_DICE_EVENTS);
  const [aKey, setAKey] = useState(p.a in H2_DICE_EVENTS ? p.a : (aChoices[0] ?? "sum7"));
  const [bKey, setBKey] = useState(p.showB && p.b in H2_DICE_EVENTS ? p.b : "");
  const [painted, setPainted] = useState<boolean[]>(() => Array(36).fill(false));
  const [trials, setTrials] = useState(0);
  const [hitCells, setHitCells] = useState<number[]>(() => Array(36).fill(0));
  const [last, setLast] = useState<number | null>(null);

  const a = paint ? painted.flatMap((v, i) => (v ? [i] : [])) : cellsOf(aKey);
  const b = p.showB && bKey ? cellsOf(bKey) : [];
  const inA = new Set(a);
  const inB = new Set(b);
  const nA = a.length;
  const nB = b.length;
  const nAB = a.filter((i) => inB.has(i)).length;
  const nAuB = nA + nB - nAB;
  const hits = hitCells.reduce((s, h, i) => s + (inA.has(i) ? h : 0), 0);
  const twoEvents = p.showB && !!bKey;

  useReportState(onState, { mode: paint ? "paint" : "pick", aKey: paint ? "" : aKey, bKey: twoEvents ? bKey : "", a, b, nA, nB, nAB, nAuB, trials, hits });

  const toggle = (i: number) => setPainted((arr) => arr.map((v, k) => (k === i ? !v : v)));
  const throwN = (m: number) => {
    const add = Array(36).fill(0);
    let l = 0;
    for (let t = 0; t < m; t++) {
      l = Math.floor(Math.random() * 6) * 6 + Math.floor(Math.random() * 6);
      add[l]++;
    }
    setHitCells((h) => h.map((x, i) => x + add[i]));
    setTrials((t) => t + m);
    setLast(l);
  };

  const aName = paint ? "칠한 사건 A" : H2_DICE_EVENTS[aKey]?.name;
  const cellCls = (i: number) => {
    const A = inA.has(i);
    const B = inB.has(i);
    if (A && B) return "border-gold bg-gold-soft text-ink font-bold";
    if (A) return "border-strand-function bg-strand-function-soft text-ink font-semibold";
    if (B) return "border-strand-data bg-strand-data-soft text-ink font-semibold";
    return p.complement ? "border-line bg-sunken text-ink-faint" : "border-line bg-surface text-ink-faint";
  };

  return (
    <WidgetFrame
      hint={paint ? "칸을 눌러 사건 A를 칠해 보세요" : "사건을 골라 판에 칠해 보세요"}
      readout={
        <>
          <Readout label={<span className="text-strand-function">P(A)</span>}>
            <Tex>{texP(nA)}</Tex>
          </Readout>
          {twoEvents && (
            <>
              <Readout label={<span className="text-strand-data">P(B)</span>}>
                <Tex>{texP(nB)}</Tex>
              </Readout>
              <Readout label={<span className="text-gold">P(A∩B)</span>}>
                <Tex>{texP(nAB)}</Tex>
              </Readout>
              <Readout label="P(A∪B)" tone="brand" emphasis>
                <span className="inline-flex flex-wrap items-baseline gap-x-1">
                  <span className="font-bold text-strand-function">{nA}</span>
                  <span className="text-ink-soft">+</span>
                  <span className="font-bold text-strand-data">{nB}</span>
                  <span className="text-ink-soft">−</span>
                  <span className="font-bold text-gold">{nAB}</span>
                  <span className="text-ink-soft">=</span>
                  <span className="font-bold text-ink">{nAuB}</span>
                  <span className="text-ink-soft">칸 →</span>
                  <Tex>{texP(nAuB)}</Tex>
                </span>
              </Readout>
            </>
          )}
          {p.complement && (
            <Readout label="P(Aᶜ) = 1 − P(A)" tone="soft">
              <span className="inline-flex items-baseline gap-x-1">
                <span>{36 - nA}칸 →</span>
                <Tex>{texP(36 - nA)}</Tex>
              </span>
            </Readout>
          )}
        </>
      }
      controls={
        (!paint && aChoices.length > 1) || (twoEvents && bChoices.length > 1) || p.sim || paint ? (
          <div className="flex w-full flex-col gap-3">
            {!paint && aChoices.length > 1 && (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-xs font-semibold text-strand-function">사건 A</span>
                <Segmented label="사건 A" tone="function" value={aKey} onChange={setAKey} options={aChoices.map((k) => ({ value: k, label: H2_DICE_EVENTS[k].name }))} />
              </div>
            )}
            {p.showB && bChoices.length > 1 && (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-xs font-semibold text-strand-data">사건 B</span>
                <Segmented label="사건 B" tone="data" value={bKey} onChange={setBKey} options={bChoices.map((k) => ({ value: k, label: H2_DICE_EVENTS[k].name }))} />
              </div>
            )}
            {paint && (
              <div className="flex flex-wrap gap-2">
                <KitButton variant="ghost" onClick={() => setPainted(Array(36).fill(false))} disabled={nA === 0}>
                  모두 지우기
                </KitButton>
              </div>
            )}
            {p.sim && (
              <div className="flex flex-wrap items-center gap-2">
                <KitButton onClick={() => throwN(10)}>10번 던지기</KitButton>
                <KitButton onClick={() => throwN(100)}>100번 던지기</KitButton>
                <KitButton onClick={() => throwN(1000)}>1000번 던지기</KitButton>
                <KitButton
                  variant="ghost"
                  onClick={() => {
                    setTrials(0);
                    setHitCells(Array(36).fill(0));
                    setLast(null);
                  }}
                  disabled={trials === 0}
                >
                  처음부터
                </KitButton>
              </div>
            )}
          </div>
        ) : undefined
      }
      footer={
        p.sim && (
          <div className="flex flex-col gap-1">
            <div>
              던진 횟수 <b className="text-ink">{trials}</b>번 중 A가 일어난 횟수 <b className="text-strand-function">{hits}</b>번 → 상대도수{" "}
              <b className="text-ink">{trials ? (hits / trials).toFixed(3) : "−"}</b>
            </div>
            <div className="text-xs">
              수학적 확률 <Tex>{`\\frac{${nA}}{36}`}</Tex> ≈ {(nA / 36).toFixed(3)}. 많이 던질수록 상대도수가 이 값 가까이로 모여요.
            </div>
            {trials > 0 && (
              <div className="relative mt-1 h-3 rounded-full bg-sunken" aria-hidden>
                <div className="absolute inset-y-0 left-0 rounded-full bg-strand-function-soft" style={{ width: `${(hits / trials) * 100}%` }} />
                <div className="absolute inset-y-[-3px] w-0.5 bg-strand-function" style={{ left: `${(nA / 36) * 100}%` }} />
              </div>
            )}
          </div>
        )
      }
    >
      <div className="flex flex-col items-center gap-2 px-1 py-2">
        <div className="text-xs text-ink-soft">
          <span className="font-semibold text-strand-function">A: {aName}</span>
          {twoEvents && (
            <>
              {" · "}
              <span className="font-semibold text-strand-data">B: {H2_DICE_EVENTS[bKey].name}</span>
              {" · "}
              <span className="font-semibold text-gold">주황 = 겹친 칸</span>
            </>
          )}
        </div>
        <div className="w-full max-w-[22rem] overflow-x-auto">
          <table className="mx-auto w-full border-separate border-spacing-[3px] text-xs" aria-label="주사위 두 개의 36가지 결과">
            <thead>
              {/* 머리글: 줄 번호 위에 "첫째", 칸 번호 위에 "둘째"(좁은 화면에서도 한 줄) */}
              <tr>
                <th rowSpan={2} scope="col" className="w-8 whitespace-nowrap align-bottom text-[11px] font-normal text-ink-soft">
                  첫째
                </th>
                <th colSpan={6} scope="colgroup" className="whitespace-nowrap text-[11px] font-normal text-ink-soft">
                  둘째
                </th>
              </tr>
              <tr>
                {[1, 2, 3, 4, 5, 6].map((y) => (
                  <th key={y} className="font-bold text-ink-soft">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6].map((x) => (
                <tr key={x}>
                  <th className="font-bold text-ink-soft">{x}</th>
                  {[1, 2, 3, 4, 5, 6].map((y) => {
                    const i = (x - 1) * 6 + (y - 1);
                    const label = `${x},${y}`;
                    const ring = last === i && p.sim ? " ring-2 ring-ink" : "";
                    return (
                      <td key={y} className="p-0">
                        {paint ? (
                          <button
                            type="button"
                            onClick={() => toggle(i)}
                            aria-pressed={inA.has(i)}
                            aria-label={`(${x}, ${y})`}
                            className={`flex h-10 w-full min-w-9 touch-manipulation items-center justify-center rounded-md border outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${cellCls(i)}${ring}`}
                          >
                            {label}
                          </button>
                        ) : (
                          <div className={`flex h-9 w-full min-w-9 items-center justify-center rounded-md border ${cellCls(i)}${ring}`}>{label}</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-xs text-ink-faint">
          판 전체(표본공간)는 36칸 · 칠한 칸 <b className="text-strand-function">{nA}</b>
          {twoEvents && (
            <>
              {" "}/ <b className="text-strand-data">{nB}</b> · 둘 중 하나라도 칠한 칸 <b className="text-ink">{nAuB}</b>
            </>
          )}
          {p.complement && <> · 칠하지 않은 칸 {36 - nA}</>}
        </div>
      </div>
    </WidgetFrame>
  );
}
