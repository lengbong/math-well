"use client";
/**
 * 조립제법 판(고1 인수정리와 고차식의 인수분해).
 * 나눗셈 표에서 x 글자를 모두 지우고 계수만 남긴 것이 조립제법이다. 칸의 색은 차수(x³ 분홍, x² 보라, x 파랑, 상수 주황)로
 * 나눗셈 표·넓이 타일과 같게 칠한다. 맨 끝 주황 칸 = 나머지 = f(a)(그래프의 높이).
 * "한 칸씩"으로 내려 쓰기 → a 곱해 올리기 → 더하기를 하나씩 본다. 나머지가 0이면 몫으로 이어서 또 나눈다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, fmtNum, fmtParen, josa, texPoly, tone, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "조립제법 판",
  description: "계수만 남긴 나눗셈 표에서 내려 쓰기, a 곱하기, 더하기를 한 칸씩 해 보며 나머지가 0이 되는 a를 찾아 인수분해해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - f: 계수(오름차순). 기본 [2, −1, −2, 1] (x³ − 2x² − x + 2)
 * - a: 처음 a. 기본 0
 * - aRange: [최소, 최대]. 기본 [−6, 6]
 * - chain: 나머지가 0이면 "몫으로 이어서 나누기"를 보일지. 기본 true
 * - candidates: 넣어 볼 후보(±상수항의 약수/최고차항 계수의 약수) 단추를 보일지. 기본 true
 *
 * onState: { a, step, finished, remainder(끝났을 때만, 아니면 null), quotient(끝났을 때 오름차순), factors(떼어 낸 a들), current(지금 나누는 식, 오름차순), complete }
 *   complete = 지금 나누는 식이 일차 이하(더 쪼갤 것 없음)
 */
type Params = { f?: number[]; a?: number; aRange?: number[]; chain?: boolean; candidates?: boolean };

export interface SyntheticDivisionBoardState {
  a: number;
  step: number;
  finished: boolean;
  remainder: number | null;
  quotient: number[] | null;
  factors: number[];
  current: number[];
  complete: boolean;
}

const DEG_TONE: Tone[] = ["gold", "function", "algebra", "data", "geometry", "brand"];
const toneOf = (d: number) => tone(DEG_TONE[d] ?? "ink");
const isNums = (v: unknown): v is number[] => Array.isArray(v) && v.length > 1 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const n2 = (v: number) => fmtNum(v, { digits: 3 });
function divisorsOf(n: number) {
  n = Math.abs(Math.round(n));
  const out: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
  return out;
}
const xMinusA = (a: number) => (a === 0 ? "x" : `x ${a > 0 ? "-" : "+"} ${Math.abs(a)}`);
/** 식 뒤에 붙는 은/는만(식은 Tex로 따로 보여 준다). "x − 1" → "은", "x − 2" → "는" */
const eunNeun = (expr: string) => josa(expr, "은/는").slice(expr.length);

export default function SyntheticDivisionBoard({ params, onState }: WidgetProps<Params, SyntheticDivisionBoardState>) {
  const p = withDefaults(params, { f: [2, -1, -2, 1] as number[], a: 0, aRange: [-6, 6] as number[], chain: true, candidates: true });
  const f0 = isNums(p.f) ? p.f : [2, -1, -2, 1];
  const [aMin, aMax] = p.aRange.length >= 2 ? p.aRange : [-6, 6];
  const [a, setAraw] = useState(Math.max(aMin, Math.min(aMax, Math.round(p.a))));
  const [step, setStep] = useState(0);
  const [factors, setFactors] = useState<number[]>([]);
  const [cur, setCur] = useState<number[]>(f0);

  const n = cur.length - 1; // 차수
  const desc = [...cur].reverse(); // 높은 차수부터
  // 아랫줄 b, 가운뎃줄 m
  const b: number[] = [];
  const m: (number | null)[] = [null];
  desc.forEach((c, i) => {
    if (i === 0) b.push(c);
    else {
      m.push(b[i - 1] * a);
      b.push(c + b[i - 1] * a);
    }
  });
  const total = 1 + 2 * n; // 내려 쓰기 1번 + (곱하기, 더하기) n번
  const finished = step >= total;
  const remainder = finished ? b[n] : null;
  const quotientDesc = b.slice(0, n);
  const quotient = finished ? [...quotientDesc].reverse() : null;
  const complete = n <= 1;
  useReportState(onState, { a, step, finished, remainder, quotient, factors, current: cur, complete });

  // 칸 i(0 = 최고차)의 가운뎃줄은 step ≥ 2i에서, 아랫줄은 i = 0이면 step ≥ 1, 아니면 step ≥ 2i + 1에서 보인다
  const showM = (i: number) => i > 0 && step >= 2 * i;
  const showB = (i: number) => (i === 0 ? step >= 1 : step >= 2 * i + 1);
  const deg = (i: number) => n - i;

  const setA = (v: number) => {
    setAraw(v);
    setStep(0);
  };
  const next = () => setStep((s) => Math.min(total, s + 1));
  const peel = () => {
    setFactors((fs) => [...fs, a]);
    setCur([...quotientDesc].reverse());
    setStep(0);
  };
  const reset = () => {
    setFactors([]);
    setCur(f0);
    setStep(0);
  };

  // 지금 하는 일 설명
  let say: ReactNode = "‘한 칸씩’을 눌러 시작해요";
  if (step >= 1 && step < total) {
    if (step === 1) say = <>맨 앞의 {josa(n2(desc[0]), "을/를")} 그대로 아래로 내려요</>;
    else {
      const i = Math.floor(step / 2); // 방금 다룬 칸
      if (step % 2 === 0) say = <>아래의 {n2(b[i - 1])}에 a = {josa(n2(a), "을/를")} 곱해 다음 칸 가운데에 {josa(n2(m[i]!), "을/를")} 써요</>;
      else say = <>위아래를 더해 {n2(desc[i])} + {fmtParen(m[i]!)} = {josa(n2(b[i]), "을/를")} 아래에 써요</>;
    }
  } else if (finished) say = b[n] === 0 ? <>나머지가 0이에요! <Tex>{xMinusA(a)}</Tex>{eunNeun(xMinusA(a))} 인수예요</> : <>나머지는 {josa(n2(b[n]), "이에요/예요")}. 0이 아니라서 <Tex>{xMinusA(a)}</Tex>{eunNeun(xMinusA(a))} 인수가 아니에요</>;

  // 후보
  const cands: number[] = [];
  if (p.candidates) {
    const c0 = cur[0],
      cn = cur[n];
    const set = new Set<number>();
    if (c0 === 0) set.add(0);
    for (const d of divisorsOf(c0)) for (const e of divisorsOf(cn)) if (Number.isInteger(d / e)) [d / e, -d / e].forEach((v) => set.add(v));
    cands.push(...[...set].filter((v) => v >= aMin && v <= aMax).sort((x, y) => x - y));
  }

  const groups = new Map<number, number>();
  for (const r of factors) groups.set(r, (groups.get(r) ?? 0) + 1);
  const factTex = [...groups.entries()].map(([r, k]) => (k > 1 ? `(${xMinusA(r)})^{${k}}` : `(${xMinusA(r)})`)).join("");
  const curTex = texPoly(cur);
  const original = texPoly(f0);

  const cellBase = "flex min-h-11 min-w-0 items-center justify-center rounded-lg text-base font-semibold";
  return (
    <WidgetFrame
      hint="a를 고르고 ‘한 칸씩’으로 조립제법을 해 보세요"
      readout={
        <>
          {!(complete && factors.length > 0) && (
            <>
              <Readout label="나눗셈">
                <Tex>{`(${curTex}) \\div (${xMinusA(a)})`}</Tex>
              </Readout>
              <Readout tone={finished ? (b[n] === 0 ? "good" : "gold") : "soft"} emphasis={finished}>
                {say}
              </Readout>
            </>
          )}
          {finished && (
            <Readout label="몫">
              <Tex>{texPoly(quotient!)}</Tex>
            </Readout>
          )}
          {factors.length > 0 && (
            <Readout label="지금까지" tone="algebra">
              <Tex>{`${original} = ${factTex}${complete && cur[0] === 1 && n === 0 ? "" : `(${curTex})`}`}</Tex>
            </Readout>
          )}
          {complete && factors.length > 0 && (
            <Readout tone="good" emphasis>
              일차식의 곱으로 모두 쪼갰어요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Stepper label="a (x − a로 나눠요)" ariaLabel="a" value={a} onChange={setA} min={aMin} max={aMax} />
          {cands.length > 0 && !complete && (
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm text-ink-soft">넣어 볼 후보(상수항의 약수)</span>
              <div className="flex flex-wrap gap-1.5">
                {cands.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`a를 ${josa(n2(c), "으로/로")}`}
                    aria-pressed={a === c}
                    onClick={() => setA(c)}
                    className={`min-h-11 min-w-11 rounded-full border px-2 text-sm outline-none focus-visible:ring-4 focus-visible:ring-brand/30 ${a === c ? "border-brand bg-brand-soft font-semibold text-brand" : "border-line bg-surface text-ink"}`}
                  >
                    {n2(c)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {!complete && (
              <>
                <KitButton variant="primary" onClick={next} disabled={finished}>
                  한 칸씩
                </KitButton>
                <KitButton onClick={() => setStep(total)} disabled={finished}>
                  끝까지
                </KitButton>
              </>
            )}
            {p.chain && finished && b[n] === 0 && n >= 2 && (
              <KitButton variant="primary" tone="good" onClick={peel}>
                몫으로 이어서 나누기
              </KitButton>
            )}
            {p.chain && finished && b[n] === 0 && n === 1 && !complete && (
              <KitButton variant="primary" tone="good" onClick={peel}>
                인수로 떼어 내기
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={reset} disabled={!factors.length && step === 0}>
              처음으로
            </KitButton>
          </div>
        </>
      }
    >
      <div className="mx-auto max-w-md overflow-x-auto py-2">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `minmax(2.75rem, 0.8fr) repeat(${n + 1}, minmax(2.75rem, 1fr))` }}>
          {/* 머리: 차수 */}
          <div />
          {desc.map((_, i) => (
            <div key={`h${i}`} className={`text-center text-xs font-semibold ${toneOf(deg(i)).text}`}>
              {deg(i) === 0 ? "상수" : deg(i) === 1 ? "x" : `x${["", "", "²", "³", "⁴", "⁵"][deg(i)]}`}
            </div>
          ))}
          {/* 윗줄: a | 계수 */}
          <div className={`${cellBase} border-2 border-brand bg-brand-soft text-brand`}>{n2(a)}</div>
          {desc.map((c, i) => (
            <div key={`c${i}`} className={`${cellBase} border-2 ${toneOf(deg(i)).border} ${toneOf(deg(i)).text} bg-surface`}>
              {n2(c)}
            </div>
          ))}
          {/* 가운뎃줄: a × (앞 칸의 아랫수) */}
          <div className="flex items-center justify-center text-xs text-ink-faint">× a</div>
          {desc.map((_, i) => (
            <div key={`m${i}`} className={`${cellBase} ${showM(i) ? `${toneOf(deg(i)).text} ${step === 2 * i ? "ring-4 ring-brand/30" : ""}` : "text-ink-faint"} border border-dashed border-line`}>
              {showM(i) ? n2(m[i]!) : i === 0 ? "" : "·"}
            </div>
          ))}
          {/* 선 */}
          <div className="col-span-full h-0.5 rounded bg-ink-soft" />
          {/* 아랫줄 */}
          <div className="flex items-center justify-center text-xs text-ink-faint">더하기</div>
          {desc.map((_, i) => {
            const last = i === n;
            const on = showB(i);
            return (
              <div
                key={`b${i}`}
                className={`${cellBase} border-2 ${
                  on ? (last ? (b[n] === 0 ? "border-good bg-good-soft text-good" : "border-gold bg-gold-soft text-gold") : `${toneOf(deg(i) - 1).border} ${toneOf(deg(i) - 1).bgSoft} ${toneOf(deg(i) - 1).text}`) : "border-dashed border-line text-ink-faint"
                } ${on && (step === 2 * i + 1 || (i === 0 && step === 1)) ? "ring-4 ring-brand/30" : ""}`}
              >
                {on ? n2(b[i]) : "?"}
              </div>
            );
          })}
          <div />
          {desc.map((_, i) => (
            <div key={`l${i}`} className="text-center text-[11px] leading-tight text-ink-faint">
              {i === n ? "나머지" : i === 0 ? "몫의 계수 →" : ""}
            </div>
          ))}
        </div>
      </div>
    </WidgetFrame>
  );
}
