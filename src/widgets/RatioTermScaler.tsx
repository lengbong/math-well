"use client";
/**
 * 비의 성질 띠: 비 전항 : 후항을 두 띠로 그린다. 두 항에 같은 수를 곱하거나 나누면
 * 수는 바뀌어도 두 띠의 길이 관계(비율)는 그대로이고, 1을 재는 눈금만 촘촘해지거나 성겨진다.
 * 같은 수를 더하거나 한쪽만 바꾸면 띠 모양이 달라진다. 소수·분수의 비를 간단한 자연수의 비로 바꾸는 연습에 쓴다.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Tex, WidgetFrame, gcd, useReportState, withDefaults, josa, finalSound } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "비의 성질 띠",
  description: "전항과 후항에 같은 수를 곱하거나 나누며 비율이 그대로인지 보고, 간단한 자연수의 비를 만들어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, b: 전항·후항. 수(0.4) 또는 분수 글("1/2"). 기본 2, 3
 * - factors: 고를 수 있는 곱하기·나누기 수. 기본 [2, 3, 5, 10]
 * - allowAdd: "두 항에 1 더하기" 단추(비율이 바뀌는 걸 보여 줌). 기본 false
 * - allowOneSide: "전항만" 곱하기 단추. 기본 false
 * - labels: 두 항의 이름. 기본 { a: "전항", b: "후항" }
 * - mix: 두 띠 아래에 "섞으면" 띠(두 양을 한 컵에 부었을 때 차지하는 몫)를 보이기. 기본 true
 *   두 항에 같은 수를 곱하거나 나누면 이 띠의 경계가 그대로라서 "맛이 그대로"인 것이 보인다.
 */
type Params = {
  a?: number | string;
  b?: number | string;
  factors?: number[];
  allowAdd?: boolean;
  allowOneSide?: boolean;
  labels?: { a?: string; b?: string };
  mix?: boolean;
};

/** 유리수 [분자, 분모], 분모 > 0, 기약 */
type Q = [number, number];

export interface RatioTermScalerState {
  a: Q;
  b: Q;
  /** 전항·후항 값(소수) */
  aValue: number;
  bValue: number;
  /** 비율 a ÷ b (기약분수) */
  rate: Q;
  /** 두 항이 모두 자연수인지 */
  natural: boolean;
  /** 두 항이 서로소인 자연수인지(가장 간단한 자연수의 비) */
  simplest: boolean;
  /** 처음 비율과 같은지 */
  sameRate: boolean;
  moves: number;
}

const norm = ([n, d]: Q): Q => {
  if (d < 0) return norm([-n, -d]);
  const g = gcd(Math.abs(n), d) || 1;
  return [n / g, d / g];
};
const mul = (x: Q, k: Q): Q => norm([x[0] * k[0], x[1] * k[1]]);
const add = (x: Q, y: Q): Q => norm([x[0] * y[1] + y[0] * x[1], x[1] * y[1]]);
const val = (x: Q) => x[0] / x[1];

function parse(v: unknown, fallback: Q): { q: Q; decimal: boolean } {
  if (typeof v === "number" && Number.isFinite(v) && v > 0) {
    const k = Math.round(v * 1000);
    return { q: norm([k, 1000]), decimal: !Number.isInteger(v) };
  }
  if (typeof v === "string") {
    const m = /^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(v);
    if (m && Number(m[1]) > 0 && Number(m[2]) > 0) return { q: norm([Number(m[1]), Number(m[2])]), decimal: false };
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return parse(n, fallback);
  }
  return { q: fallback, decimal: false };
}

/** 소수로 끝나는 분모인지(2와 5만), 셋째 자리까지 */
const terminating = ([, d]: Q) => {
  let x = d;
  while (x % 2 === 0) x /= 2;
  while (x % 5 === 0) x /= 5;
  return x === 1 && d <= 1000;
};

function texQ(x: Q, decimal: boolean): string {
  if (x[1] === 1) return String(x[0]);
  if (decimal && terminating(x)) return String(Math.round(val(x) * 1000) / 1000);
  return `\\frac{${x[0]}}{${x[1]}}`;
}
const plainQ = (x: Q, decimal: boolean) => (x[1] === 1 ? String(x[0]) : decimal && terminating(x) ? String(Math.round(val(x) * 1000) / 1000) : `${x[0]}/${x[1]}`);

/** 끝소리(분수 "3/4"는 "4분의 3"으로 읽어 분자를 본다): kit의 finalSound */
const batchim = (t: string) => finalSound(t);
const eul = (t: string) => t + (batchim(t) === "none" ? "를" : "을");
const euro = (t: string) => t + (batchim(t) === "other" ? "으로" : "로");
const gwa = (t: string) => t + (batchim(t) === "none" ? "와" : "과");

export default function RatioTermScaler({ params, onState }: WidgetProps<Params, RatioTermScalerState>) {
  const p = withDefaults(params, {
    a: undefined as unknown,
    b: undefined as unknown,
    factors: [2, 3, 5, 10] as number[],
    allowAdd: false,
    allowOneSide: false,
    labels: undefined as { a?: string; b?: string } | undefined,
    mix: true,
  });
  const [init] = useState(() => {
    const A = parse(p.a ?? 2, [2, 1]);
    const B = parse(p.b ?? 3, [3, 1]);
    return { a: A.q, b: B.q, decimal: A.decimal || B.decimal };
  });
  const la = p.labels?.a ?? "전항";
  const lb = p.labels?.b ?? "후항";
  const factors = p.factors.filter((f) => Number.isInteger(f) && f >= 2 && f <= 1000).slice(0, 6);
  const [k, setK] = useState(factors[0] ?? 2);
  const [hist, setHist] = useState<{ a: Q; b: Q; note: string }[]>([{ a: init.a, b: init.b, note: "" }]);
  const cur = hist[hist.length - 1];
  const { a, b } = cur;

  const rate = norm([a[0] * b[1], a[1] * b[0]]);
  const rate0 = norm([init.a[0] * init.b[1], init.a[1] * init.b[0]]);
  const natural = a[1] === 1 && b[1] === 1;
  const simplest = natural && gcd(a[0], b[0]) === 1;
  const sameRate = rate[0] === rate0[0] && rate[1] === rate0[1];

  useReportState(onState, { a, b, aValue: val(a), bValue: val(b), rate, natural, simplest, sameRate, moves: hist.length - 1 });

  const dec = init.decimal;
  const push = (na: Q, nb: Q, note: string) => setHist((h) => [...h, { a: na, b: nb, note }]);
  const both = (f: Q, note: string) => push(mul(a, f), mul(b, f), note);

  const rateTex = rate[1] === 1 ? String(rate[0]) : `\\frac{${rate[0]}}{${rate[1]}}`;

  return (
    <WidgetFrame
      hint="두 항에 똑같이 해 보세요. 띠는 어떻게 될까요?"
      readout={
        <>
          <Readout label="비">
            <Tex>{`${texQ(a, dec)} : ${texQ(b, dec)}`}</Tex>
          </Readout>
          <Readout label="비율" tone={sameRate ? "function" : "bad"} emphasis={!sameRate}>
            <Tex>{rateTex}</Tex>
            {!sameRate && <span className="ml-1 text-xs">처음과 달라졌어요</span>}
          </Readout>
          {simplest ? (
            <Readout tone="good" emphasis>
              가장 간단한 자연수의 비
            </Readout>
          ) : natural ? (
            <Readout tone="good">자연수의 비 (더 간단히 할 수 있어요)</Readout>
          ) : null}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-soft">어떤 수로?</span>
            <Segmented label="곱하거나 나눌 수" value={k} onChange={setK} options={factors.map((f) => ({ value: f, label: String(f) }))} />
          </div>
          <div className="flex flex-wrap gap-2">
            <KitButton variant="primary" tone="function" onClick={() => both([k, 1], `두 항에 ${eul(String(k))} 곱했어요`)} aria-label={`두 항에 ${k} 곱하기`}>
              두 항에 ×{k}
            </KitButton>
            <KitButton variant="primary" tone="function" onClick={() => both([1, k], `두 항을 ${euro(String(k))} 나눴어요`)} aria-label={`두 항을 ${euro(String(k))} 나누기`}>
              두 항을 ÷{k}
            </KitButton>
            {p.allowOneSide && (
              <KitButton onClick={() => push(mul(a, [k, 1]), b, `${la}에만 ${eul(String(k))} 곱했어요`)} aria-label={`${la}에만 ${k} 곱하기`}>
                {la}에만 ×{k}
              </KitButton>
            )}
            {p.allowAdd && (
              <KitButton onClick={() => push(add(a, [1, 1]), add(b, [1, 1]), "두 항에 1을 더했어요")} aria-label="두 항에 1 더하기">
                두 항에 +1
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={() => setHist((h) => h.slice(0, -1))} disabled={hist.length < 2}>
              되돌리기
            </KitButton>
            <KitButton variant="ghost" onClick={() => setHist((h) => h.slice(0, 1))} disabled={hist.length < 2}>
              처음으로
            </KitButton>
          </div>
        </div>
      }
      footer={
        hist.length > 1 ? (
          <ol className="space-y-0.5">
            {hist.map((h, i) => (
              <li key={i} className="tabular-nums">
                {i === 0 ? "처음" : h.note}: {plainQ(h.a, dec)} : {plainQ(h.b, dec)}
              </li>
            ))}
          </ol>
        ) : (
          <span>
            띠 위의 눈금 한 칸이 1이에요. 기호 : 의 앞에 있는 {gwa(la)} 뒤에 있는 {eul(lb)} 함께 바꿔 보세요.
          </span>
        )
      }
    >
      <Tapes a={a} b={b} la={la} lb={lb} dec={dec} mix={p.mix} share0={val(init.a) / (val(init.a) + val(init.b))} />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const X0 = 54;

/** 그림 폭을 틀의 실제 폭에 맞춘다(글자가 좁은 화면에서 줄어들지 않게). */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(360);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((e) => {
      const x = Math.round(e[0].contentRect.width);
      if (x > 0) setW(x);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function Tapes({ a, b, la, lb, dec, mix, share0 }: { a: Q; b: Q; la: string; lb: string; dec: boolean; mix: boolean; share0: number }) {
  const [ref, boxW] = useWidth<HTMLDivElement>();
  const W = Math.min(544, Math.max(260, boxW));
  const TW = W - X0 - 12;
  // 글자 크기(px 그대로): 넓으면 조금 키운다
  const fs = W >= 460 ? 14 : 12;
  const va = val(a);
  const vb = val(b);
  const share = va / (va + vb);
  const moved = Math.abs(share - share0) > 1e-9;
  const H = mix ? 198 : 124;
  const my = 136;
  const m = Math.max(va, vb);
  const pxPer = TW / m; // 1의 길이(px)
  const rows = [
    { name: la, v: va, q: a, y: 18, cls: "fill-strand-number", tick: "stroke-strand-number" },
    { name: lb, v: vb, q: b, y: 74, cls: "fill-strand-function", tick: "stroke-strand-function" },
  ];
  const showTicks = pxPer >= 3;
  return (
    <div ref={ref} className="mx-auto w-full max-w-[34rem] min-w-0">
    <svg viewBox={`0 0 ${W} ${H}`} fontSize={fs} className="block h-auto w-full" role="img" aria-label={`${la} ${plainQ(a, dec)}, ${lb} ${josa(plainQ(b, dec), "을/를")} 나타낸 두 띠`}>
      {rows.map((r) => {
        const w = r.v * pxPer;
        const n = Math.floor(r.v + 1e-9);
        return (
          <g key={r.name}>
            <text x={6} y={r.y + 20} className="fill-ink-soft">
              {r.name}
            </text>
            <rect x={X0} y={r.y} width={TW} height={30} rx={5} className="fill-sunken" />
            <rect x={X0} y={r.y} width={w} height={30} rx={5} className={`${r.cls} transition-[width] duration-300`} opacity={0.85} />
            {showTicks &&
              Array.from({ length: Math.min(n, 400) }, (_, i) => (
                <path key={i} d={`M${X0 + (i + 1) * pxPer} ${r.y + 2}V${r.y + 28}`} className="stroke-surface" strokeWidth={pxPer >= 8 ? 1.4 : 0.8} />
              ))}
            <text x={Math.min(X0 + w + 6, W - 8)} y={r.y + 47} textAnchor={X0 + w + 6 > W - 40 ? "end" : "start"} className="fill-ink font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {plainQ(r.q, dec)}
            </text>
          </g>
        );
      })}
      {mix && (
        <g>
          <text x={6} y={my + 14} className="fill-ink-soft">
            섞으면
          </text>
          <rect x={X0} y={my} width={share * TW} height={22} rx={4} className="fill-strand-number transition-[width] duration-300" opacity={0.85} />
          <rect x={X0 + share * TW} y={my} width={(1 - share) * TW} height={22} rx={4} className="fill-strand-function transition-[x,width] duration-300" opacity={0.85} />
          <rect x={X0} y={my} width={TW} height={22} rx={4} className="fill-none stroke-ink-soft" strokeWidth={1} />
          {moved && (
            <g>
              <path d={`M${X0 + share0 * TW} ${my - 5}V${my + 27}`} className="stroke-ink" strokeWidth={1.6} strokeDasharray="3 3" />
              <text x={X0 + share0 * TW} y={my + 40} textAnchor="middle" fontSize={fs - 1} className="fill-ink">
                처음 경계
              </text>
            </g>
          )}
          {!moved && (
            <text x={X0 + TW} y={my + 40} textAnchor="end" fontSize={fs - 1} className="fill-ink-soft">
              한 컵에 부었을 때 {josa(la, "과/와")} {josa(lb, "이/가")} 차지하는 몫
            </text>
          )}
        </g>
      )}
      {!showTicks && (
        <text x={W - 10} y={mix ? 194 : 118} textAnchor="end" fontSize={fs - 1} className="fill-ink-soft">
          1을 나타내는 눈금이 너무 촘촘해서 그리지 않았어요
        </text>
      )}
    </svg>
    </div>
  );
}
