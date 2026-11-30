"use client";
/**
 * 분모 없애기: 분수·소수 계수가 있는 일차방정식의 양변에 같은 수 k를 곱해 본다.
 * 항마다 "처음 항 × k = 결과"가 카드로 보이고, 결과가 정수가 된 항은 초록, 아직 분수(소수)인 항은 빨간 점선이 된다.
 * 여러 k를 시험해 보면 모든 항이 정수가 되는 k는 분모들의 공배수뿐이고, 그중 가장 작은 것이 최소공배수라는 것이 보인다.
 * 상수항에도 꼭 곱해야 한다는 것(모든 항에 곱하기)도 카드로 드러난다.
 */
import { useMemo, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, gcd, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분모 없애기",
  description: "분수나 소수가 있는 방정식의 양변에 같은 수를 곱해, 모든 항이 정수가 되는 수를 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - equation: 식 글. 항은 x/2, 3x/4, 2/3x, 0.3x, x, -2x, 1/3, 0.5, 4 꼴. 기본 "x/2 - 1/3 = x/3 + 1"
 * - k: 처음 곱할 수(기본 1), max: 곱할 수의 최댓값(기본 24, 최소공배수의 2배보다 작으면 늘림)
 *
 * onState: { k, allInteger, lcm, smallest, tried }
 *   allInteger = 모든 항이 정수 계수, smallest = allInteger이면서 k가 최소공배수
 */
type Params = { equation?: string; k?: number; max?: number };

export interface ClearFractionsState {
  k: number;
  allInteger: boolean;
  lcm: number;
  smallest: boolean;
  tried: number[];
}

interface Term {
  /** 계수 = n / d (기약, d > 0) */
  n: number;
  d: number;
  x: boolean;
  /** 소수로 쓴 항이면 소수 자릿수 */
  dec: number | null;
  /** 처음 모습(부호 없는 크기) */
  tex: string;
}

const lcm2 = (a: number, b: number) => (a / gcd(a, b)) * b;

function parseTerm(raw: string): Term | null {
  const sign = raw.startsWith("-") ? -1 : 1;
  const s = raw.replace(/^[+-]/, "");
  let m: RegExpExecArray | null;
  const mk = (n: number, d: number, x: boolean, dec: number | null, tex: string): Term => {
    const g = gcd(Math.abs(n), d) || 1;
    return { n: (sign * n) / g, d: d / g, x, dec, tex };
  };
  if ((m = /^(\d*)x\/(\d+)$/.exec(s))) {
    const a = m[1] ? Number(m[1]) : 1;
    return mk(a, Number(m[2]), true, null, `\\frac{${a === 1 ? "" : a}x}{${m[2]}}`);
  }
  if ((m = /^(\d+)\/(\d+)x$/.exec(s))) return mk(Number(m[1]), Number(m[2]), true, null, `\\frac{${m[1]}}{${m[2]}}x`);
  if ((m = /^(\d+)\/(\d+)$/.exec(s))) return mk(Number(m[1]), Number(m[2]), false, null, `\\frac{${m[1]}}{${m[2]}}`);
  if ((m = /^(\d*)(?:\.(\d+))?(x?)$/.exec(s)) && (m[1] || m[2] || m[3])) {
    const ip = m[1] || (m[2] ? "0" : m[3] ? "1" : "");
    const fp = m[2] ?? "";
    const d = 10 ** fp.length;
    const n = Number(ip) * d + (fp ? Number(fp) : 0);
    const x = !!m[3];
    const shown = `${m[1] || (m[2] ? "0" : "")}${fp ? "." + fp : ""}`;
    return mk(n, d, x, fp ? fp.length : null, x ? `${shown === "1" ? "" : shown}x` : shown);
  }
  return null;
}

function parseSide(src: string): Term[] | null {
  const s = src.replace(/\s+/g, "").replace(/−/g, "-");
  if (!s) return null;
  const parts = s.split(/(?=[+-])/).filter(Boolean);
  const out: Term[] = [];
  for (const p of parts) {
    const t = parseTerm(p);
    if (!t) return null;
    out.push(t);
  }
  return out;
}

function parseEq(src: string): { L: Term[]; R: Term[] } | null {
  const [a, b, extra] = src.split("=");
  if (a == null || b == null || extra != null) return null;
  const L = parseSide(a), R = parseSide(b);
  return L && R ? { L, R } : null;
}

/** 계수 × k의 결과: 정수인지, KaTeX 글(크기만) */
function times(t: Term, k: number): { int: boolean; v: number; tex: string } {
  const num = t.n * k;
  const g = gcd(Math.abs(num), t.d) || 1;
  const n = num / g, d = t.d / g;
  const v = n / d;
  const a = Math.abs(n);
  let mag: string;
  if (d === 1) mag = `${a}`;
  else if (t.dec != null) mag = Math.abs(v).toFixed(t.dec).replace(/\.?0+$/, "");
  else mag = `\\frac{${a}}{${d}}`;
  const body = t.x ? (d === 1 && a === 1 ? "x" : `${mag}x`) : mag;
  return { int: d === 1, v, tex: body };
}

const signOf = (n: number, first: boolean) => (n < 0 ? "-" : first ? "" : "+");
const sideTex = (ts: Term[], k: number) =>
  ts.length === 0 ? "0" : ts.map((t, i) => {
    const r = k === 1 ? { tex: t.tex, v: t.n } : times(t, k);
    const sg = signOf(r.v < 0 ? -1 : 1, i === 0);
    return `${i === 0 ? sg : ` ${sg} `}${r.tex}`;
  }).join("");

export default function M1AlgClearFractions({ params, onState }: WidgetProps<Params, ClearFractionsState>) {
  const p = withDefaults(params, { equation: "x/2 - 1/3 = x/3 + 1", k: 1, max: 24 });
  const eq = useMemo(() => parseEq(p.equation) ?? parseEq("x/2 - 1/3 = x/3 + 1")!, [p.equation]);
  const all = [...eq.L, ...eq.R];
  const L = all.reduce((acc, t) => lcm2(acc, t.d), 1);
  const max = Math.max(p.max, L * 2);
  const dens = [...new Set(all.map((t) => t.d).filter((d) => d > 1))].sort((a, b) => a - b);

  const [k, setK] = useState(Math.min(Math.max(1, p.k), max));
  const [tried, setTried] = useState<number[]>([]);
  const put = (v: number) => {
    setK(v);
    setTried((t) => (t.includes(v) ? t : [...t, v].sort((a, b) => a - b)));
  };

  const results = all.map((t) => times(t, k));
  const allInteger = results.every((r) => r.int);
  const smallest = allInteger && k === L;
  useReportState(onState, { k, allInteger, lcm: L, smallest, tried });

  const worked = tried.filter((v) => all.every((t) => times(t, v).int));
  const leftCount = results.filter((r) => !r.int).length;
  const leftWord = all.some((t, i) => !results[i].int && t.dec == null) ? "분수" : "소수";
  const denWords = dens.join(", ");

  return (
    <WidgetFrame
      hint="양변에 곱할 수를 바꿔 보세요. 모든 카드가 초록이 되는 수는?"
      readout={
        <>
          <Readout tone="algebra">
            <span className="inline-block py-1 text-base">
              <Tex>{`\\displaystyle ${sideTex(eq.L, k)} = ${sideTex(eq.R, k)}`}</Tex>
            </span>
          </Readout>
          <Readout tone={allInteger ? "good" : "bad"} emphasis>
            {k === 1 ? "아직 아무것도 곱하지 않았어요" : allInteger ? "모든 항이 정수가 됐어요" : `아직 ${leftWord}가 남은 항: ${leftCount}개`}
          </Readout>
        </>
      }
      controls={
        <div className="flex w-full flex-wrap items-end gap-3">
          <Stepper label="양변에 곱할 수" value={k} onChange={put} min={1} max={max} tone="algebra" />
          <KitButton variant="ghost" onClick={() => setK(1)} disabled={k === 1}>
            처음으로
          </KitButton>
        </div>
      }
      footer={
        tried.length > 0 ? (
          <div className="space-y-2">
            <p className="text-ink-soft">곱해 본 수 (초록 = 분모가 모두 사라짐)</p>
            <div className="flex flex-wrap gap-1.5">
              {tried.map((v) => {
                const ok = worked.includes(v);
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setK(v)}
                    aria-label={`${v} 다시 곱해 보기, ${ok ? "분모가 모두 사라짐" : "분수가 남음"}`}
                    className={`min-h-9 min-w-9 rounded-full border-2 px-2 font-semibold tabular-nums ${ok ? "border-good bg-good-soft text-good" : "border-dashed border-bad text-bad"}`}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
            {worked.length >= 2 && dens.length > 0 && (
              <p className="text-good">
                초록인 수 {josa(worked.join(", "), "은/는")} 모두 분모 {denWords}의 공배수예요. 가장 작은 것은 어느 수일까요?
              </p>
            )}
          </div>
        ) : undefined
      }
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-0.5 py-4 sm:gap-3 sm:py-6" aria-label={`방정식의 양변에 ${k} 곱하기`}>
        <Side terms={eq.L} k={k} name="좌변" />
        <span className="text-2xl font-bold text-ink-soft sm:text-3xl" aria-hidden>
          =
        </span>
        <Side terms={eq.R} k={k} name="우변" />
      </div>
    </WidgetFrame>
  );
}

function Side({ terms, k, name }: { terms: Term[]; k: number; name: string }) {
  return (
    <div className="flex min-w-0 flex-wrap items-stretch justify-center gap-1 rounded-card bg-sunken/60 p-1.5 sm:gap-2 sm:p-2.5">
      <span className="sr-only">{name}</span>
      {terms.map((t, i) => {
        const r = times(t, k);
        const sg = signOf(t.n, i === 0);
        const rs = signOf(r.v, i === 0);
        return (
          <div
            key={i}
            className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl border-2 px-1.5 py-1 sm:px-2.5 ${t.x ? "border-strand-algebra bg-strand-algebra-soft" : "border-gold bg-gold-soft"}`}
            aria-label={`${name}의 항, ${josa(k, "을/를")} 곱하면 ${r.int ? "정수" : t.dec != null ? "아직 소수" : "아직 분수"}`}
          >
            <span className={`text-base ${t.x ? "text-strand-algebra" : "text-ink"}`}>
              <Tex>{`\\displaystyle ${sg}${t.tex}`}</Tex>
            </span>
            <span className="text-xs text-ink-faint">
              × {k}
            </span>
            <span
              className={`min-w-9 rounded-lg border-2 bg-surface px-1.5 py-1 text-center text-base leading-none font-semibold ${r.int ? "border-good text-good" : "border-dashed border-bad text-bad"}`}
            >
              <Tex>{`\\displaystyle ${rs}${r.tex}`}</Tex>
            </span>
          </div>
        );
      })}
    </div>
  );
}
