"use client";
/**
 * 단항식 나눠 주기: (단항식) × (다항식), (다항식) ÷ (단항식)을 항 카드로 펼친다.
 * - mul: 괄호 안의 항 카드를 누르면 바깥 단항식이 그 항에 곱해진다. 부호도 함께 곱해진다.
 * - div: 괄호 안의 항 카드를 누르면 그 항이 단항식으로 나누어진다(분수로 놓고 약분).
 * 아직 누르지 않은 항은 결과에 '?'로 남아서, 단항식이 **모든 항**을 한 번씩 만나야 한다는 것을 알아채게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, gcd, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "단항식 나눠 주기",
  description: "괄호 밖의 단항식을 괄호 안의 항마다 곱하거나, 항마다 나눠요. 한 항이라도 빠뜨리면 어떻게 될까요?",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - mode: "mul"(단항식 × 다항식) | "div"(다항식 ÷ 단항식). 기본 "mul"
 * - mono: 단항식(정수 계수). 기본 "-2x"
 * - poly: 다항식. 기본 "3x-y+1"
 * - adjust: 단항식의 계수를 스테퍼로 바꿀 수 있게. 기본 false
 * - minCoef, maxCoef: 스테퍼 범위(0은 건너뜀). 기본 −6, 6
 */
type Params = { mode?: string; mono?: string; poly?: string; adjust?: boolean; minCoef?: number; maxCoef?: number };

export interface MonomialDistributorState {
  mode: "mul" | "div";
  /** 지금 단항식의 계수 */
  monoCoef: number;
  /** 계산한 항의 수 / 모든 항의 수 */
  done: number;
  total: number;
  /** 모든 항을 계산했는지 */
  complete: boolean;
  /** 결과 항별 계수(계산한 항만). 열쇠는 문자 부분("x^{2}", "xy", 상수항은 "") */
  coefs: Record<string, number>;
}

type Exps = Record<string, number>;
interface Mono {
  num: number;
  den: number;
  exps: Exps;
}

function readMono(s: string, at: number): [Mono, number] | null {
  let i = at;
  let sign = 1;
  if (s[i] === "+") i++;
  else if (s[i] === "-") {
    sign = -1;
    i++;
  }
  const dm = /^\d+/.exec(s.slice(i));
  if (dm) i += dm[0].length;
  const exps: Exps = {};
  let any = !!dm;
  while (i < s.length && /[a-z]/i.test(s[i])) {
    const l = s[i++];
    let e = 1;
    if (s[i] === "^") {
      i++;
      const em = /^\d+/.exec(s.slice(i));
      if (!em) return null;
      e = Number(em[0]);
      i += em[0].length;
    }
    exps[l] = (exps[l] ?? 0) + e;
    any = true;
  }
  if (!any) return null;
  return [{ num: sign * (dm ? Number(dm[0]) : 1), den: 1, exps }, i];
}

const clean = (src: string) => src.replace(/\s+/g, "").replace(/−/g, "-").replace(/[()]/g, "");

function parsePoly(src: string): Mono[] {
  const s = clean(src);
  const out: Mono[] = [];
  let i = 0;
  while (i < s.length) {
    const r = readMono(s, i);
    if (!r) break;
    out.push(r[0]);
    i = r[1];
  }
  return out;
}

const keyOf = (e: Exps) =>
  Object.keys(e)
    .filter((l) => e[l] !== 0)
    .sort()
    .map((l) => (e[l] === 1 ? l : `${l}^{${e[l]}}`))
    .join("");

function combine(a: Mono, b: Mono, op: "mul" | "div"): Mono {
  const exps: Exps = { ...a.exps };
  for (const l of Object.keys(b.exps)) exps[l] = (exps[l] ?? 0) + (op === "mul" ? 1 : -1) * b.exps[l];
  let num = op === "mul" ? a.num * b.num : a.num * b.den;
  let den = op === "mul" ? a.den * b.den : a.den * b.num;
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(Math.abs(num), den) || 1;
  return { num: num / g, den: den / g, exps };
}

const lettersTex = (e: Exps, sign: 1 | -1) =>
  Object.keys(e)
    .filter((l) => e[l] * sign > 0)
    .sort()
    .map((l) => (Math.abs(e[l]) === 1 ? l : `${l}^{${Math.abs(e[l])}}`))
    .join("");

/** 항의 TeX. first면 앞의 +를 쓰지 않는다 */
function texMono(t: Mono, first = true): string {
  const sign = t.num < 0 ? "-" : first ? "" : "+";
  const a = Math.abs(t.num);
  const top = lettersTex(t.exps, 1);
  const bottom = lettersTex(t.exps, -1);
  if (t.num === 0) return first ? "0" : "+0";
  if (t.den === 1 && !bottom) return `${sign}${a === 1 && top ? "" : a}${top}`;
  if (!bottom) return `${sign}\\dfrac{${a}}{${t.den}}${top}`;
  return `${sign}\\dfrac{${a === 1 && top ? "" : a}${top}}{${t.den === 1 ? "" : t.den}${bottom}}`;
}
const paren = (t: Mono) => (t.num < 0 ? `(${texMono(t)})` : texMono(t));

export default function MonomialDistributor({ params, onState }: WidgetProps<Params, MonomialDistributorState>) {
  const P = withDefaults(params, { mode: "mul", mono: "-2x", poly: "3x-y+1", adjust: false, minCoef: -6, maxCoef: 6 });
  const mode: "mul" | "div" = P.mode === "div" ? "div" : "mul";
  const [terms] = useState<Mono[]>(() => {
    const t = parsePoly(P.poly);
    return t.length ? t : parsePoly("3x-y+1");
  });
  const baseMono = (() => {
    const r = readMono(clean(P.mono), 0);
    return r ? r[0] : { num: -2, den: 1, exps: { x: 1 } };
  })();
  const lo = Math.min(-1, Math.round(P.minCoef));
  const hi = Math.max(1, Math.round(P.maxCoef));
  const [coef, setCoef] = useState(() => clamp(baseMono.num, lo, hi) || 1);
  const mono: Mono = { ...baseMono, num: coef };
  const [hit, setHit] = useState<boolean[]>(() => terms.map(() => false));
  const [msg, setMsg] = useState("");

  const results = terms.map((t) => combine(t, mono, mode));
  const done = hit.filter(Boolean).length;
  const complete = done === terms.length;
  const coefs: Record<string, number> = {};
  results.forEach((r, i) => {
    if (!hit[i]) return;
    const k = keyOf(r.exps);
    coefs[k] = (coefs[k] ?? 0) + r.num / r.den;
  });
  useReportState(onState, { mode, monoCoef: coef, done, total: terms.length, complete, coefs });

  const opTex = mode === "mul" ? "\\times" : "\\div";
  const signWord = (n: number) => (n < 0 ? "−" : "+");
  const tap = (i: number) => {
    const t = terms[i];
    const r = results[i];
    setHit(hit.map((h, j) => h || j === i));
    const rule = `(${signWord(mode === "mul" ? coef : t.num)}) ${mode === "mul" ? "×" : "÷"} (${signWord(mode === "mul" ? t.num : coef)}) = (${signWord(r.num)})`;
    setMsg(hit[i] ? "이미 계산한 항이에요." : `부호: ${rule}`);
  };
  const changeCoef = (v: number) => setCoef(v === 0 ? (v > coef ? 1 : -1) : v);
  const reset = () => {
    setHit(terms.map(() => false));
    setMsg("");
  };

  const polyTex = terms.map((t, j) => texMono(t, j === 0)).join(" ");
  const problemTex = mode === "mul" ? `${paren(mono)}(${polyTex})` : `(${polyTex}) \\div ${paren(mono)}`;
  const resultTex = results.map((r, i) => (hit[i] ? texMono(r, i === 0) : i === 0 ? "\\square" : "+\\square")).join(" ");

  const chip = "flex min-h-11 min-w-11 items-center justify-center rounded-xl border px-2.5 text-base font-semibold";
  const monoChip = (
    <span className={`${chip} border-gold bg-gold-soft text-gold`}>
      <Tex>{texMono(mono)}</Tex>
    </span>
  );

  return (
    <WidgetFrame
      hint={mode === "mul" ? "괄호 안의 항을 하나씩 눌러 단항식을 곱해요" : "괄호 안의 항을 하나씩 눌러 단항식으로 나눠요"}
      readout={
        <>
          <Readout tone="algebra" emphasis={complete}>
            <Tex>{`${problemTex} = ${resultTex}`}</Tex>
          </Readout>
          <Readout label="계산한 항">
            {done} / {terms.length}
          </Readout>
        </>
      }
      controls={
        <>
          {P.adjust && (
            <Stepper label="단항식의 계수" value={coef} onChange={changeCoef} min={lo} max={hi} tone="gold" format={(v) => String(v).replace("-", "−")} />
          )}
          <KitButton variant="ghost" disabled={done === 0} onClick={reset}>
            처음부터
          </KitButton>
        </>
      }
    >
      <div className="space-y-3 p-1">
        <div className="flex flex-wrap items-center gap-1.5 text-xl font-semibold text-ink">
          {mode === "mul" && monoChip}
          {mode === "mul" && <span className="text-ink-soft">×</span>}
          <span aria-hidden="true">(</span>
          {terms.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => tap(i)}
              aria-pressed={hit[i]}
              aria-label={`${i + 1}번째 항${mode === "mul" ? "에 단항식 곱하기" : "을 단항식으로 나누기"}`}
              className={`${chip} touch-manipulation outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${
                hit[i] ? "border-line bg-sunken text-ink-soft" : "border-strand-algebra bg-strand-algebra-soft text-strand-algebra hover:brightness-95"
              }`}
            >
              <Tex>{texMono(t, i === 0)}</Tex>
            </button>
          ))}
          <span aria-hidden="true">)</span>
          {mode === "div" && <span className="text-ink-soft">÷</span>}
          {mode === "div" && monoChip}
        </div>

        <ul className="flex flex-wrap gap-2" aria-label="항마다 계산한 결과">
          {terms.map((t, i) => (
            <li
              key={i}
              className={`flex min-h-12 items-center rounded-xl border px-2.5 py-1.5 text-sm ${
                hit[i] ? "border-strand-algebra/50 bg-surface text-ink" : "border-dashed border-line bg-sunken/50 text-ink-faint"
              }`}
            >
              {hit[i] ? (
                <Tex>
                  {mode === "mul"
                    ? `${paren(mono)} ${opTex} ${paren(t)} = ${texMono(results[i])}`
                    : `\\dfrac{${texMono(t)}}{${texMono(mono)}} = ${texMono(results[i])}`}
                </Tex>
              ) : (
                <span>
                  계산 전: <Tex>{texMono(t)}</Tex>
                </span>
              )}
            </li>
          ))}
        </ul>

        <p className={`min-h-5 text-sm ${complete ? "font-medium text-good" : "text-ink-soft"}`}>
          {complete
            ? `${msg ? msg + ". " : ""}모든 항을 ${mode === "mul" ? "곱했어요. 이것이 전개한 식이에요." : "나눴어요."}`
            : msg || "괄호 안의 항은 모두 몇 개인가요? 하나도 빠뜨리지 말아요."}
        </p>
      </div>
    </WidgetFrame>
  );
}
