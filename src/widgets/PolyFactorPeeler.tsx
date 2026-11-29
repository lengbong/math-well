"use client";
/**
 * 인수 벗겨 내기: 고차식에 정수를 하나씩 넣어 보고, 값이 0이 되는 수 a를 찾으면 (x − a)를 한 겹 묶어 낸다.
 * - 수 단추를 누르면 그 수를 넣은 값과 조립제법 표가 바로 보인다. 넣어 본 수에는 값이 남는다.
 * - 값이 0이면 '묶어 내기'가 열리고, 조립제법의 몫이 다음에 다룰 식이 된다. 차수가 한 칸씩 내려간다.
 * - '상수항의 약수만 남기기'를 켜면 후보가 줄어든다. 0이 되는 수가 늘 그 안에 있음을 알아채게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, Toggle, WidgetFrame, clamp, josa, useReportState, withDefaults } from "@/widgets/kit";
import { SynthTable, synthetic, texDesc, texMinus } from "./PolyRemainderProbe";

export const meta: WidgetMeta = {
  title: "인수 벗겨 내기",
  description: "수를 넣어 0이 되는 값을 찾고, 조립제법으로 일차식 인수를 한 겹씩 묶어 내 고차식을 인수분해해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - coefs: 인수분해할 식의 계수. **높은 차수부터**(정수). 기본 [1, -2, -5, 6] (x³ − 2x² − 5x + 6). 3~5차
 * - range: 넣어 볼 수의 범위 −range … range. 기본 6 (최대 9)
 * - divisorHint: '상수항의 약수만 남기기' 스위치를 둘지. 기본 true
 */
type Params = { coefs?: number[]; range?: number; divisorHint?: boolean };

export interface PolyFactorPeelerState {
  /** 지금까지 묶어 낸 (x − a)의 a들 */
  roots: number[];
  /** 남은 식의 계수(높은 차수부터) */
  rest: number[];
  /** 지금 넣어 본 수와 그 값 */
  a: number | null;
  value: number | null;
  /** 남은 식에 넣어 본 수의 개수 */
  tried: number;
  /** 더 묶어 낼 일차식이 없는지 */
  done: boolean;
}

const DEF = [1, -2, -5, 6];
const ok = (v: unknown): v is number[] => Array.isArray(v) && v.length >= 4 && v.length <= 6 && v.every((n) => Number.isInteger(n)) && v[0] !== 0;
const evalAt = (c: number[], x: number) => c.reduce((s, k) => s * x + k, 0);
const minus = (v: number) => String(v).replace("-", "−");

export default function PolyFactorPeeler({ params, onState }: WidgetProps<Params, PolyFactorPeelerState>) {
  const p = withDefaults(params, { coefs: DEF, range: 6, divisorHint: true });
  const f = ok(p.coefs) ? p.coefs : DEF;
  const R = clamp(Math.round(p.range), 3, 9);
  const cands = Array.from({ length: 2 * R + 1 }, (_, i) => i - R);

  const [roots, setRoots] = useState<number[]>([]);
  const [a, setA] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const [onlyDiv, setOnlyDiv] = useState(false);

  // 남은 식: 묶어 낸 인수로 차례로 나눈 몫
  const rest = roots.reduce((c, r) => synthetic(c, r).quotient, f);
  const deg = rest.length - 1;
  const value = a === null ? null : evalAt(rest, a);
  const hasRoot = cands.some((x) => evalAt(rest, x) === 0);
  const done = deg <= 1 || (deg === 2 && !hasRoot);
  useReportState(onState, { roots, rest, a, value, tried: tried.length, done });

  const c0 = rest[rest.length - 1];
  const isDiv = (x: number) => x !== 0 && c0 !== 0 && c0 % x === 0;
  const restTex = texDesc(rest);
  const factorTex = (r: number) => `(${texMinus(r)})`;
  const peeled = roots.map(factorTex).join("");
  const restBare = rest.filter((v) => v !== 0).length === 1 && deg === 0;
  const wholeTex = roots.length === 0 ? texDesc(f) : `${texDesc(f)} = ${peeled}${restBare && rest[0] === 1 ? "" : `(${restTex})`}`;
  const pick = (x: number) => {
    setA(x);
    if (!tried.includes(x)) setTried([...tried, x]);
  };
  const canPeel = !done && a !== null && value === 0;

  let note: string;
  if (done) {
    if (deg <= 1) note = "일차식만 남았어요. 인수분해가 끝났어요.";
    else {
      const [qa, qb, qc] = rest;
      const D = qb * qb - 4 * qa * qc;
      const sq = D >= 0 && Number.isInteger(Math.sqrt(D));
      note = sq ? "남은 이차식은 인수분해 공식으로 마무리해요." : "남은 이차식은 정수를 넣어도 0이 되지 않아요. 계수가 정수인 일차식으로는 더 나눌 수 없어요.";
    }
  } else if (a === null) note = roots.length ? "식의 차수가 하나 내려갔어요. 남은 식에 다시 수를 넣어 0을 찾아보세요." : "수 단추를 눌러 x에 넣어 보세요. 값이 0이 되는 수를 찾으면 돼요.";
  else if (value === 0) note = `${josa(minus(a), "을/를")} 넣으면 0이에요. ${texPlain(a, "으로/로")} 나누어떨어진다는 뜻이에요. 묶어 내 보세요.`;
  else note = `${josa(minus(a), "을/를")} 넣으면 ${minus(value!)}, 나머지가 남아요. ${texPlain(a, "은/는")} 인수가 아니에요.`;

  return (
    <WidgetFrame
      hint={done ? undefined : "수를 넣어 0이 되는 값을 찾아보세요"}
      readout={
        <>
          <Readout label="남은 식의 차수" tone="algebra">
            {deg}
          </Readout>
          {a !== null && !done && (
            <Readout label={`x = ${minus(a)}일 때의 값`} tone={value === 0 ? "good" : "gold"} emphasis>
              {minus(value!)}
            </Readout>
          )}
          {done && (
            <Readout tone="good" emphasis>
              인수분해 완성
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex flex-wrap items-center gap-2">
{!done && (
                      <KitButton
            variant="primary"
            tone="algebra"
            disabled={!canPeel}
            aria-label={canPeel && a !== null ? `${a === 0 ? "x" : `x ${a < 0 ? "+" : "−"} ${Math.abs(a)}`} 묶어 내기` : "묶어 내기"}
            onClick={() => {
              if (a === null) return;
              setRoots([...roots, a]);
              setA(null);
              setTried([]);
            }}
          >
            {canPeel && a !== null ? (
              <>
                <Tex>{factorTex(a)}</Tex> 묶어 내기
              </>
            ) : (
              "묶어 내기"
            )}
          </KitButton>
          )}
          <KitButton
            variant="ghost"
            disabled={roots.length === 0}
            onClick={() => {
              setRoots(roots.slice(0, -1));
              setA(null);
              setTried([]);
            }}
          >
            되돌리기
          </KitButton>
          <KitButton
            variant="ghost"
            disabled={roots.length === 0 && a === null}
            onClick={() => {
              setRoots([]);
              setA(null);
              setTried([]);
            }}
          >
            처음으로
          </KitButton>
          {p.divisorHint && !done && <Toggle label={`상수항 ${minus(c0)}의 약수만 남기기`} checked={onlyDiv} onChange={setOnlyDiv} />}
        </div>
      }
      footer={<p className="text-ink">{note}</p>}
    >
      <div className="flex flex-col gap-3 py-2">
        <p className="overflow-x-auto px-2 text-center text-base text-ink sm:text-lg">
          <Tex>{wholeTex}</Tex>
        </p>
        {!done && (
          <>
            <p className="px-2 text-center text-sm text-ink-soft">
              남은 식 <span className="rounded-lg bg-strand-algebra-soft px-2 py-1 text-base font-semibold text-ink"><Tex>{restTex}</Tex></span>의 x에 넣을 수
            </p>
            <div className="flex flex-wrap justify-center gap-1.5 px-1" role="group" aria-label="x에 넣어 볼 수">
              {cands.map((x) => {
                const was = tried.includes(x);
                const v = evalAt(rest, x);
                const dim = onlyDiv && !isDiv(x);
                const sel = a === x;
                return (
                  <button
                    key={x}
                    type="button"
                    disabled={dim}
                    onClick={() => pick(x)}
                    aria-pressed={sel}
                    aria-label={`x에 ${minus(x)} 넣기${was ? `, 값 ${minus(v)}` : ""}`}
                    className={`flex h-14 min-w-11 touch-manipulation flex-col items-center justify-center rounded-xl border-2 px-1 outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:opacity-25 ${
                      was && v === 0 ? "border-good bg-good-soft" : sel ? "border-brand bg-brand-soft" : "border-line bg-surface hover:bg-sunken"
                    }`}
                  >
                    <span className="text-base font-semibold text-ink">{minus(x)}</span>
                    <span className={`text-[11px] leading-none ${was ? (v === 0 ? "font-semibold text-good" : "text-ink-faint") : "text-transparent"}`}>{was ? minus(v) : "·"}</span>
                  </button>
                );
              })}
            </div>
            {a !== null && <SynthTable coefs={rest} a={a} />}
          </>
        )}
      </div>
    </WidgetFrame>
  );
}

/** 글 속의 "x − a" + 조사 */
function texPlain(a: number, particle: "으로/로" | "은/는") {
  if (a === 0) return `x${particle === "으로/로" ? "로" : "는"}`;
  return `x ${a < 0 ? "+" : "−"} ${josa(Math.abs(a), particle)}`;
}
