"use client";
/**
 * 복소수 곱셈 넓이표(고1 복소수): (a + bi)(c + di)를 2×2 표로 펼친 뒤, i² 칸을 눌러 −1로 바꾸고
 * 실수끼리·허수끼리 모은다. conjugate 모드에서는 켤레복소수와의 곱이 늘 실수 a² + b²이 되는 것을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "복소수 곱셈 표",
  description: "(a + bi)(c + di)를 네 칸으로 펼치고 i² 칸을 −1로 바꿔 실수부분과 허수부분을 모아요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - a, b, c, d: 정수. (a + bi)(c + di). 기본 2, 3, 1, −2
 * - range: 각 수의 범위 ±range. 기본 6
 * - conjugate: true면 둘째 수가 첫째 수의 켤레복소수(c = a, d = −b)로 묶인다. 기본 false
 * - replaced: 처음부터 i²을 −1로 바꿔 둘지. 기본 false
 * - lock: true | ["a", "b", "c", "d"]
 *
 * onState: { a, b, c, d, re, im, replaced }  (곱 = re + im·i)
 */
type Params = { a?: number; b?: number; c?: number; d?: number; range?: number; conjugate?: boolean; replaced?: boolean; lock?: boolean | string[] };

export interface ComplexProductGridState {
  a: number;
  b: number;
  c: number;
  d: number;
  re: number;
  im: number;
  replaced: boolean;
}

/** 복소수 a + bi의 KaTeX */
export function texComplex(a: number, b: number): string {
  if (b === 0) return `${a}`;
  const im = `${Math.abs(b) === 1 ? "" : Math.abs(b)}i`;
  if (a === 0) return `${b < 0 ? "-" : ""}${im}`;
  return `${a} ${b < 0 ? "-" : "+"} ${im}`;
}
/** k·i 의 KaTeX (k = 0이면 0) */
const texIm = (k: number, unit = "i") => (k === 0 ? "0" : `${k === 1 ? "" : k === -1 ? "-" : k}${unit}`);

export default function ComplexProductGrid({ params, onState }: WidgetProps<Params, ComplexProductGridState>) {
  const P = withDefaults(params, { a: 2, b: 3, c: 1, d: -2, range: 6, conjugate: false, replaced: false, lock: false as boolean | string[] });
  const R = clamp(Math.round(P.range), 1, 12);
  const q = (v: number) => clamp(Math.round(v), -R, R);
  const [a, setA] = useState(() => q(P.a));
  const [b, setB] = useState(() => q(P.b));
  const [c0, setC] = useState(() => q(P.c));
  const [d0, setD] = useState(() => q(P.d));
  const [replaced, setReplaced] = useState(P.replaced);
  const c = P.conjugate ? a : c0;
  const d = P.conjugate ? -b : d0;

  const re = a * c - b * d;
  const im = a * d + b * c;
  useReportState(onState, { a, b, c, d, re, im, replaced });
  const lk = (k: string) => isLocked(P.lock, k);

  const cellBase = "flex min-h-14 min-w-0 items-center justify-center rounded-lg border px-1 py-2 text-center";
  const realCell = `${cellBase} border-strand-number bg-strand-number-soft text-strand-number`;
  const imCell = `${cellBase} border-strand-algebra bg-strand-algebra-soft text-strand-algebra`;
  const head = "flex min-w-0 items-center justify-center px-1 py-1 text-ink-soft";

  const sq = b * d; // i² 칸의 계수
  const lines = [`(${texComplex(a, b)})(${texComplex(c, d)})`, `&= ${a * c} ${a * d < 0 ? "-" : "+"} ${texIm(Math.abs(a * d)) === "0" ? "0i" : texIm(Math.abs(a * d))} ${b * c < 0 ? "-" : "+"} ${texIm(Math.abs(b * c)) === "0" ? "0i" : texIm(Math.abs(b * c))} ${sq < 0 ? "-" : "+"} ${Math.abs(sq)}i^{2}`];
  if (replaced) {
    lines.push(`&= ${a * c} ${-sq < 0 ? "-" : "+"} ${Math.abs(sq)} ${im < 0 ? "-" : "+"} ${texIm(Math.abs(im)) === "0" ? "0i" : texIm(Math.abs(im))}`);
    lines.push(`&= ${texComplex(re, im)}`);
  }

  return (
    <WidgetFrame
      hint={replaced ? "수를 바꿔 보세요" : "i² 칸을 눌러 보세요"}
      readout={
        <>
          <Readout tone="number">
            <Tex>{`(${texComplex(a, b)})(${texComplex(c, d)})`}</Tex>
          </Readout>
          {replaced ? (
            <>
              <Readout label="실수부분" tone="number" emphasis>
                {String(re).replace("-", "−")}
              </Readout>
              <Readout label="허수부분" tone="algebra" emphasis>
                {String(im).replace("-", "−")}
              </Readout>
              {P.conjugate && <Readout tone="good">켤레복소수와 곱하면 실수예요</Readout>}
            </>
          ) : (
            <Readout tone="gold">아직 i²이 남아 있어요</Readout>
          )}
        </>
      }
      controls={
        <>
          {!lk("a") && <Stepper label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={(v) => setA(q(v))} min={-R} max={R} tone="number" />}
          {!lk("b") && <Stepper label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={(v) => setB(q(v))} min={-R} max={R} tone="algebra" />}
          {!P.conjugate && !lk("c") && <Stepper label={<Tex>c</Tex>} ariaLabel="c" value={c} onChange={(v) => setC(q(v))} min={-R} max={R} tone="number" />}
          {!P.conjugate && !lk("d") && <Stepper label={<Tex>d</Tex>} ariaLabel="d" value={d} onChange={(v) => setD(q(v))} min={-R} max={R} tone="algebra" />}
          {replaced && (
            <KitButton variant="ghost" onClick={() => setReplaced(false)}>
              i²으로 되돌리기
            </KitButton>
          )}
        </>
      }
      footer={<Tex block>{`\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`}</Tex>}
    >
      <div className="mx-auto grid max-w-md grid-cols-[auto_1fr_1fr] gap-1.5 px-1 py-2">
        <div className={head}>
          <Tex>{"\\times"}</Tex>
        </div>
        <div className={head}>
          <Tex>{`${c}`}</Tex>
        </div>
        <div className={head}>
          <Tex>{texIm(d) === "0" ? "0i" : texIm(d)}</Tex>
        </div>

        <div className={head}>
          <Tex>{`${a}`}</Tex>
        </div>
        <div className={realCell}>
          <Tex>{`${a * c}`}</Tex>
        </div>
        <div className={imCell}>
          <Tex>{texIm(a * d) === "0" ? "0i" : texIm(a * d)}</Tex>
        </div>

        <div className={head}>
          <Tex>{texIm(b) === "0" ? "0i" : texIm(b)}</Tex>
        </div>
        <div className={imCell}>
          <Tex>{texIm(b * c) === "0" ? "0i" : texIm(b * c)}</Tex>
        </div>
        <button
          type="button"
          onClick={() => setReplaced((r) => !r)}
          aria-pressed={replaced}
          aria-label={replaced ? "i 제곱 칸: −1로 바꿨어요. 누르면 되돌려요" : "i 제곱 칸: 눌러서 i 제곱을 −1로 바꾸기"}
          className={`${cellBase} cursor-pointer flex-col gap-0.5 focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:outline-none ${
            replaced ? "border-strand-number bg-strand-number-soft text-strand-number" : "border-dashed border-ink-soft bg-sunken text-ink"
          }`}
        >
          {replaced ? (
            <>
              <Tex>{`${-sq}`}</Tex>
              <span className="text-xs text-ink-faint">
                <Tex>{`${sq < 0 ? `(${sq})` : sq} \\times (-1)`}</Tex>
              </span>
            </>
          ) : (
            <>
              <Tex>{sq === 0 ? "0i^{2}" : texIm(sq, "i^{2}")}</Tex>
              <span className="text-xs">눌러서 −1로</span>
            </>
          )}
        </button>
      </div>
    </WidgetFrame>
  );
}
