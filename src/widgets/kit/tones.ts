/**
 * 위젯 색 = globals.css 토큰. 여기 적힌 클래스 문자열은 Tailwind가 그대로 찾아 만들도록 통째로 적어 둔다
 * (`fill-${x}`처럼 조립하면 만들어지지 않는다).
 */

export type Tone =
  | "ink"
  | "soft"
  | "faint"
  | "brand"
  | "good"
  | "bad"
  | "gold"
  | "number"
  | "algebra"
  | "function"
  | "geometry"
  | "data";

export interface ToneClasses {
  fill: string;
  stroke: string;
  text: string;
  bg: string;
  border: string;
  /** 옅은 바탕(영역 채우기, 칩) */
  fillSoft: string;
  bgSoft: string;
  /** 포커스·끌기 후광 */
  ring: string;
  /** CSS 변수(인라인 style용) */
  css: string;
}

export const TONES: Record<Tone, ToneClasses> = {
  ink: { fill: "fill-ink", stroke: "stroke-ink", text: "text-ink", bg: "bg-ink", border: "border-ink", fillSoft: "fill-sunken", bgSoft: "bg-sunken", ring: "ring-ink/25", css: "var(--color-ink)" },
  soft: { fill: "fill-ink-soft", stroke: "stroke-ink-soft", text: "text-ink-soft", bg: "bg-ink-soft", border: "border-ink-soft", fillSoft: "fill-sunken", bgSoft: "bg-sunken", ring: "ring-ink-soft/25", css: "var(--color-ink-soft)" },
  faint: { fill: "fill-ink-faint", stroke: "stroke-ink-faint", text: "text-ink-faint", bg: "bg-ink-faint", border: "border-ink-faint", fillSoft: "fill-sunken", bgSoft: "bg-sunken", ring: "ring-ink-faint/25", css: "var(--color-ink-faint)" },
  brand: { fill: "fill-brand", stroke: "stroke-brand", text: "text-brand", bg: "bg-brand", border: "border-brand", fillSoft: "fill-brand-soft", bgSoft: "bg-brand-soft", ring: "ring-brand/30", css: "var(--color-brand)" },
  good: { fill: "fill-good", stroke: "stroke-good", text: "text-good", bg: "bg-good", border: "border-good", fillSoft: "fill-good-soft", bgSoft: "bg-good-soft", ring: "ring-good/30", css: "var(--color-good)" },
  bad: { fill: "fill-bad", stroke: "stroke-bad", text: "text-bad", bg: "bg-bad", border: "border-bad", fillSoft: "fill-bad-soft", bgSoft: "bg-bad-soft", ring: "ring-bad/30", css: "var(--color-bad)" },
  gold: { fill: "fill-gold", stroke: "stroke-gold", text: "text-gold", bg: "bg-gold", border: "border-gold", fillSoft: "fill-gold-soft", bgSoft: "bg-gold-soft", ring: "ring-gold/30", css: "var(--color-gold)" },
  number: { fill: "fill-strand-number", stroke: "stroke-strand-number", text: "text-strand-number", bg: "bg-strand-number", border: "border-strand-number", fillSoft: "fill-strand-number-soft", bgSoft: "bg-strand-number-soft", ring: "ring-strand-number/30", css: "var(--color-strand-number)" },
  algebra: { fill: "fill-strand-algebra", stroke: "stroke-strand-algebra", text: "text-strand-algebra", bg: "bg-strand-algebra", border: "border-strand-algebra", fillSoft: "fill-strand-algebra-soft", bgSoft: "bg-strand-algebra-soft", ring: "ring-strand-algebra/30", css: "var(--color-strand-algebra)" },
  function: { fill: "fill-strand-function", stroke: "stroke-strand-function", text: "text-strand-function", bg: "bg-strand-function", border: "border-strand-function", fillSoft: "fill-strand-function-soft", bgSoft: "bg-strand-function-soft", ring: "ring-strand-function/30", css: "var(--color-strand-function)" },
  geometry: { fill: "fill-strand-geometry", stroke: "stroke-strand-geometry", text: "text-strand-geometry", bg: "bg-strand-geometry", border: "border-strand-geometry", fillSoft: "fill-strand-geometry-soft", bgSoft: "bg-strand-geometry-soft", ring: "ring-strand-geometry/30", css: "var(--color-strand-geometry)" },
  data: { fill: "fill-strand-data", stroke: "stroke-strand-data", text: "text-strand-data", bg: "bg-strand-data", border: "border-strand-data", fillSoft: "fill-strand-data-soft", bgSoft: "bg-strand-data-soft", ring: "ring-strand-data/30", css: "var(--color-strand-data)" },
};

export const tone = (t: Tone = "brand") => TONES[t] ?? TONES.brand;
