"use client";
/**
 * 근과 계수의 관계 판(고1): 두 근 α, β를 수직선에서 끌면 a(x − α)(x − β) = 0을 펼친 식이 바로 바뀐다.
 * x의 계수는 늘 −a(α + β), 상수항은 늘 aαβ라는 것을 알아챈다.
 * conjugate 모드에서는 두 근이 p ± qi(켤레복소수)이고, 합 2p와 곱 p² + q²이 실수가 되는 것을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { NumberLine, NumberLinePoint, Readout, Stepper, Tex, WidgetFrame, clamp, fmtNum, isLocked, texPoly, useReportState, withDefaults } from "@/widgets/kit";
import { texComplex } from "./ComplexProductGrid";

export const meta: WidgetMeta = {
  title: "근과 계수의 관계 판",
  description: "두 근을 끌어 옮기며 두 근의 합과 곱이 이차방정식의 계수에 어떻게 나타나는지 봐요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - mode: "real"(두 실근 α, β를 수직선에서 끈다, 기본) | "conjugate"(두 근 p ± qi를 ± 버튼으로)
 * - alpha, beta: 처음 두 근(정수). 기본 1, 3
 * - p, q: conjugate 모드의 처음 값(정수, q ≥ 1). 기본 1, 2
 * - a: x²의 계수(정수, 0 아님). 기본 1
 * - range: 근의 범위 ±range. 기본 6
 * - lock: true | ["a", "alpha", "beta", "p", "q"]. 기본 ["a"]
 * - ratio: −b/a, c/a 줄을 보인다. 기본 true
 *
 * onState: { mode, a, alpha, beta, p, q, sum, product, b, c }  (방정식 ax² + bx + c = 0)
 */
type Params = { mode?: "real" | "conjugate"; alpha?: number; beta?: number; p?: number; q?: number; a?: number; range?: number; lock?: boolean | string[]; ratio?: boolean };

export interface RootsCoefficientsBoardState {
  mode: "real" | "conjugate";
  a: number;
  alpha: number;
  beta: number;
  p: number;
  q: number;
  sum: number;
  product: number;
  b: number;
  c: number;
}

const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);
/** (x − r) 꼴 */
const factor = (r: number) => (r === 0 ? "x" : `(x ${r > 0 ? "-" : "+"} ${Math.abs(r)})`);

export default function RootsCoefficientsBoard({ params, onState }: WidgetProps<Params, RootsCoefficientsBoardState>) {
  const P = withDefaults(params, { mode: "real" as string, alpha: 1, beta: 3, p: 1, q: 2, a: 1, range: 6, lock: ["a"] as boolean | string[], ratio: true });
  const mode: "real" | "conjugate" = P.mode === "conjugate" ? "conjugate" : "real";
  const R = clamp(Math.round(P.range), 2, 10);
  const z = (v: number) => clamp(Math.round(v), -R, R);
  const [alpha, setAlpha] = useState(() => z(P.alpha));
  const [beta, setBeta] = useState(() => z(P.beta));
  const [p, setP] = useState(() => z(P.p));
  const [q, setQ] = useState(() => clamp(Math.round(P.q), 1, R));
  const [a, setARaw] = useState(() => clamp(Math.round(P.a), -5, 5) || 1);
  const setA = (v: number) => setARaw(v === 0 ? (a > 0 ? -1 : 1) : v);
  const lk = (k: string) => isLocked(P.lock, k);

  const sum = mode === "real" ? alpha + beta : 2 * p;
  const product = mode === "real" ? alpha * beta : p * p + q * q;
  const b = -a * sum;
  const c = a * product;
  useReportState(onState, { mode, a, alpha, beta, p, q, sum, product, b, c });

  const coef = a === 1 ? "" : a === -1 ? "-" : `${a}`;
  const r1 = mode === "real" ? `${alpha}` : texComplex(p, q);
  const r2 = mode === "real" ? `${beta}` : texComplex(p, -q);
  const factored =
    mode === "real"
      ? `${coef}${alpha === beta ? `${factor(alpha)}^{2}` : `${factor(alpha)}${factor(beta)}`} = 0`
      : `${coef}\\{x - (${r1})\\}\\{x - (${r2})\\} = 0`;
  const lines = [`${factored}`, `${texPoly([c, b, a])} = 0`];
  const sumTex = mode === "real" ? `${par(alpha)} + ${par(beta)} = ${sum}` : `(${r1}) + (${r2}) = ${sum}`;
  const prodTex = mode === "real" ? `${par(alpha)} \\times ${par(beta)} = ${product}` : `(${r1})(${r2}) = ${product}`;

  return (
    <WidgetFrame
      hint={mode === "real" ? "두 근 α, β를 끌어 보세요" : "p, q를 바꿔 보세요"}
      readout={
        <>
          <Readout label="두 근의 합" tone="gold" emphasis>
            <Tex>{sumTex}</Tex>
          </Readout>
          <Readout label="두 근의 곱" tone="function" emphasis>
            <Tex>{prodTex}</Tex>
          </Readout>
        </>
      }
      controls={
        <>
          {mode === "conjugate" && !lk("p") && <Stepper label={<Tex>p</Tex>} ariaLabel="p" value={p} onChange={(v) => setP(z(v))} min={-R} max={R} tone="number" />}
          {mode === "conjugate" && !lk("q") && <Stepper label={<Tex>q</Tex>} ariaLabel="q" value={q} onChange={(v) => setQ(clamp(v, 1, R))} min={1} max={R} tone="algebra" />}
          {!lk("a") && <Stepper label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setA} min={-5} max={5} tone="algebra" />}
        </>
      }
      footer={
        <div>
          <Tex block>{`\\begin{gathered} ${lines.join(" \\\\ ")} \\end{gathered}`}</Tex>
          {P.ratio && (
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-gold-soft px-3 py-1 text-gold">
                <Tex>{`-\\dfrac{b}{a} = -\\dfrac{${b}}{${a}} = ${fmtNum(sum).replace("−", "-")}`}</Tex>
              </span>
              <span className="rounded-full bg-strand-function-soft px-3 py-1 text-strand-function">
                <Tex>{`\\dfrac{c}{a} = \\dfrac{${c}}{${a}} = ${fmtNum(product).replace("−", "-")}`}</Tex>
              </span>
            </div>
          )}
        </div>
      }
    >
      {mode === "real" ? (
        <NumberLine min={-R} max={R} above={56} label={`두 근 α = ${alpha}, β = ${beta}`}>
          <NumberLinePoint value={alpha} onChange={lk("alpha") ? undefined : (v) => setAlpha(z(v))} label="근 α" name="α" tone="gold" />
          <NumberLinePoint value={beta} onChange={lk("beta") ? undefined : (v) => setBeta(z(v))} label="근 β" name="β" tone="function" />
        </NumberLine>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3 px-2 py-5" role="img" aria-label={`두 근 ${p} 더하기 ${q}i, ${p} 빼기 ${q}i`}>
          <span className="rounded-xl border border-gold bg-gold-soft px-4 py-2 text-lg text-gold">
            <Tex>{`\\alpha = ${r1}`}</Tex>
          </span>
          <span className="rounded-xl border border-strand-function bg-strand-function-soft px-4 py-2 text-lg text-strand-function">
            <Tex>{`\\beta = ${r2}`}</Tex>
          </span>
          <span className="w-full text-center text-xs text-ink-faint">두 근은 서로 켤레복소수예요</span>
        </div>
      )}
    </WidgetFrame>
  );
}
