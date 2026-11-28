/**
 * 값 표시 도우미. 화면 글(fmt*)은 진짜 빼기 기호 "−"(U+2212)를, KaTeX 문자열(tex*)은 "-"를 쓴다.
 */
import { cleanFloat, toFraction, type Vec2 } from "./math";

export const MINUS = "−";

export interface NumFormat {
  /** 최대 소수 자릿수(뒤의 0은 지운다). 기본 2 */
  digits?: number;
  /** true면 소수 자릿수를 digits로 고정(1.50) */
  fixed?: boolean;
}

function core(x: number, { digits = 2, fixed = false }: NumFormat = {}): string {
  if (Number.isNaN(x)) return "?";
  if (x === Infinity) return "∞";
  if (x === -Infinity) return "-∞";
  const v = cleanFloat(x);
  let s = v.toFixed(digits);
  if (!fixed && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1); // −0 → 0
  return s;
}

/** 2.50 → "2.5", −3 → "−3" */
export const fmtNum = (x: number, opts?: NumFormat) => core(x, opts).replace("-", MINUS);

/** 부호를 늘 붙인다: 3 → "+3", −2 → "−2", 0 → "0" */
export function fmtSigned(x: number, opts?: NumFormat): string {
  const s = fmtNum(x, opts);
  return s === "0" || s.startsWith(MINUS) ? s : `+${s}`;
}

export interface FracFormat {
  /** 이 분모까지 분수로 쓴다. 넘으면 소수로. 기본 100 */
  maxDen?: number;
  /** 대분수(1 1/2). 기본 false(가분수 3/2) */
  mixed?: boolean;
  /** 분수로 못 쓸 때 소수 자릿수 */
  digits?: number;
}

/** 분수 부분으로 나눈다. 정확한 분수가 아니면 null. */
export function fracParts(x: number, { maxDen = 100, mixed = false }: FracFormat = {}) {
  const { n, d, exact } = toFraction(x, maxDen);
  if (!exact) return null;
  const neg = n < 0;
  const an = Math.abs(n);
  if (d === 1) return { neg, whole: an, num: 0, den: 1 };
  if (mixed && an > d) return { neg, whole: Math.floor(an / d), num: an % d, den: d };
  return { neg, whole: 0, num: an, den: d };
}

/** 0.75 → "3/4", −1.5 → "−3/2"(mixed면 "−1 1/2"), 분수로 안 되면 소수 */
export function fmtFrac(x: number, opts: FracFormat = {}): string {
  const p = fracParts(x, opts);
  if (!p) return fmtNum(x, { digits: opts.digits ?? 3 });
  const sign = p.neg ? MINUS : "";
  if (p.den === 1) return `${sign}${p.whole}`;
  return p.whole ? `${sign}${p.whole} ${p.num}/${p.den}` : `${sign}${p.num}/${p.den}`;
}

/** KaTeX용 수: −2.5 → "-2.5" */
export const texNum = (x: number, opts?: NumFormat) => core(x, opts);

/** KaTeX용 분수: 0.75 → "\frac{3}{4}", 분수로 안 되면 소수 */
export function texFrac(x: number, opts: FracFormat = {}): string {
  const p = fracParts(x, opts);
  if (!p) return texNum(x, { digits: opts.digits ?? 3 });
  const sign = p.neg ? "-" : "";
  if (p.den === 1) return `${sign}${p.whole}`;
  const f = `\\frac{${p.num}}{${p.den}}`;
  return p.whole ? `${sign}${p.whole}${f}` : `${sign}${f}`;
}

/** 음수면 괄호: −3 → "(-3)". 식 안에서 3 + (−2)처럼 쓸 때 */
export const texParen = (x: number, opts?: FracFormat & { frac?: boolean }) => {
  const s = opts?.frac ? texFrac(x, opts) : texNum(x, opts);
  return s.startsWith("-") ? `(${s})` : s;
};
export const fmtParen = (x: number, opts?: NumFormat) => {
  const s = fmtNum(x, opts);
  return s.startsWith(MINUS) ? `(${s})` : s;
};

/** (2, −1) */
export const fmtCoord = (p: Vec2, opts?: NumFormat) => `(${fmtNum(p[0], opts)}, ${fmtNum(p[1], opts)})`;
export const texCoord = (p: Vec2, opts?: NumFormat) => `(${texNum(p[0], opts)}, ${texNum(p[1], opts)})`;

/**
 * 다항식 TeX. coeffs[i]는 xⁱ의 계수. 높은 차수부터 쓰고 0·1·−1 계수를 교과서식으로 정리한다.
 * texPoly([−3, 2]) → "2x - 3",  texPoly([0, 0, -1]) → "-x^{2}",  texPoly([0.5, 0], {frac:true}) → "\frac{1}{2}"
 */
export function texPoly(coeffs: number[], { variable = "x", frac = false, digits = 2 } = {}): string {
  let out = "";
  for (let i = coeffs.length - 1; i >= 0; i--) {
    const c = cleanFloat(coeffs[i]);
    if (c === 0) continue;
    const neg = c < 0;
    const mag = Math.abs(c);
    const num = frac ? texFrac(mag, { digits }) : texNum(mag, { digits });
    const vp = i === 0 ? "" : i === 1 ? variable : `${variable}^{${i}}`;
    const body = i > 0 && mag === 1 ? vp : `${num}${vp}`;
    out += out ? (neg ? ` - ${body}` : ` + ${body}`) : neg ? `-${body}` : body;
  }
  return out || "0";
}

/** "y = 2x - 3" (lhs를 바꿀 수 있다) */
export const texLinear = (a: number, b: number, opts: { variable?: string; lhs?: string; frac?: boolean } = {}) =>
  `${opts.lhs ?? "y"} = ${texPoly([b, a], { variable: opts.variable, frac: opts.frac })}`;
