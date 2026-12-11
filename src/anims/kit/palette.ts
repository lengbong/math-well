/**
 * 움직이는 그림의 색. 전부 디자인 토큰(src/app/globals.css의 CSS 변수)이다 — 색 코드(#…)를 직접 쓰지 않는다.
 *
 * SVG에서는 **style로** 칠한다: `<rect style={{ fill: C.number, stroke: C.ink }} />`.
 * (fill="var(--…)" 같은 속성 칠하기는 브라우저마다 다르게 읽는다.)
 * 아래 문자열은 Tailwind가 변수를 남기도록 통째로 적어 둔다 — 조립해서 만들지 않는다.
 */
export const C = {
  /** 글자·선 */
  ink: "var(--color-ink)",
  inkSoft: "var(--color-ink-soft)",
  inkFaint: "var(--color-ink-faint)",
  /** 바탕(장면 바탕은 paper — 글자 테두리도 이 색) */
  paper: "var(--color-paper)",
  surface: "var(--color-surface)",
  sunken: "var(--color-sunken)",
  line: "var(--color-line)",
  /** 강조·안내 */
  brand: "var(--color-brand)",
  brandDeep: "var(--color-brand-deep)",
  brandSoft: "var(--color-brand-soft)",
  /** 맞음·틀림·주목 */
  good: "var(--color-good)",
  goodSoft: "var(--color-good-soft)",
  bad: "var(--color-bad)",
  badSoft: "var(--color-bad-soft)",
  gold: "var(--color-gold)",
  goldSoft: "var(--color-gold-soft)",
  /** 다섯 갈래 색 — 수와 연산(주황)·변화와 관계(보라)·함수(파랑)·도형과 측정(초록)·자료와 가능성(분홍) */
  number: "var(--color-strand-number)",
  numberSoft: "var(--color-strand-number-soft)",
  algebra: "var(--color-strand-algebra)",
  algebraSoft: "var(--color-strand-algebra-soft)",
  function: "var(--color-strand-function)",
  functionSoft: "var(--color-strand-function-soft)",
  geometry: "var(--color-strand-geometry)",
  geometrySoft: "var(--color-strand-geometry-soft)",
  data: "var(--color-strand-data)",
  dataSoft: "var(--color-strand-data-soft)",
} as const;

export type PaletteKey = keyof typeof C;
/** 팔레트의 색(또는 mix·alpha로 만든 색) */
export type Color = string;

const pct = (p: number) => Math.round(Math.min(1, Math.max(0, p)) * 1000) / 10;

/**
 * 두 색을 섞는다. p=0이면 a, p=1이면 b. (oklab 공간에서 섞어 중간색이 탁해지지 않는다)
 * 예: 진하기를 색으로 — `mix(C.brandSoft, C.number, 0.6)`
 */
export function mix(a: Color, b: Color, p: number): Color {
  const q = pct(p);
  if (q <= 0) return a;
  if (q >= 100) return b;
  return `color-mix(in oklab, ${b} ${q}%, ${a})`;
}

/** 투명도를 준 색. 겹친 도형이 비쳐 보여야 할 때(옅은 칠). a=0이면 투명 */
export function alpha(c: Color, a: number): Color {
  const q = pct(a);
  if (q >= 100) return c;
  return `color-mix(in oklab, ${c} ${q}%, transparent)`;
}
