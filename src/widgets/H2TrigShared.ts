/**
 * 고2 삼각함수 묶음(H2Trig* 위젯) 공용 도우미. 위젯이 아니다(.ts라 등록되지 않는다).
 * - 각(도)을 π의 분수로: 390° → 13π/6
 * - 특수각의 sin·cos·tan 정확한 값(√ 꼴)
 * 색 약속(레슨 글과 같다): sin = 파란(function, 높이), cos = 보라(algebra, 가로), tan = 주황(gold), 끈·호 = 초록(geometry)
 */
import { gcd } from "@/widgets/kit";

/** deg/180을 기약분수 n/d로(부호는 n에) */
export function piParts(deg: number): { n: number; d: number } {
  const k = Math.round(deg * 1000);
  const g = gcd(Math.abs(k), 180000) || 1;
  return { n: k / g, d: 180000 / g };
}

/** KaTeX: 0, \pi, \frac{\pi}{6}, \frac{5}{6}\pi, -\frac{\pi}{3}, 2\pi */
export function texPi(deg: number): string {
  const { n, d } = piParts(deg);
  if (n === 0) return "0";
  const s = n < 0 ? "-" : "";
  const a = Math.abs(n);
  if (d === 1) return `${s}${a === 1 ? "" : a}\\pi`;
  if (a === 1) return `${s}\\frac{\\pi}{${d}}`;
  return `${s}\\frac{${a}}{${d}}\\pi`;
}

/** 화면 글: 0, π, π/6, 5π/6, −π/3, 2π */
export function txtPi(deg: number): string {
  const { n, d } = piParts(deg);
  if (n === 0) return "0";
  const s = n < 0 ? "−" : "";
  const a = Math.abs(n);
  const top = `${a === 1 ? "" : a}π`;
  return d === 1 ? `${s}${top}` : `${s}${top}/${d}`;
}

/** 0 이상 360 미만으로 */
export const mod360 = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

type Exact = { tex: string; txt: string };
const SQ = (k: number): Exact | null => {
  // sin 값의 크기: 0, 1/2, √2/2, √3/2, 1 (k = 각을 0~90으로 접은 값)
  if (k === 0) return { tex: "0", txt: "0" };
  if (k === 30) return { tex: "\\frac{1}{2}", txt: "1/2" };
  if (k === 45) return { tex: "\\frac{\\sqrt{2}}{2}", txt: "√2/2" };
  if (k === 60) return { tex: "\\frac{\\sqrt{3}}{2}", txt: "√3/2" };
  if (k === 90) return { tex: "1", txt: "1" };
  return null;
};
const neg = (e: Exact | null, minus: boolean): Exact | null =>
  !e ? null : !minus || e.txt === "0" ? e : { tex: `-${e.tex}`, txt: `−${e.txt}` };

/** 기준각(0~90): 동경과 x축이 이루는 예각 */
export function refAngle(deg: number): number {
  const m = mod360(deg);
  return m <= 90 ? m : m <= 180 ? 180 - m : m <= 270 ? m - 180 : 360 - m;
}

/** sin의 정확한 값(특수각이 아니면 null) */
export function sinExact(deg: number): Exact | null {
  const m = mod360(deg);
  return neg(SQ(refAngle(m)), m > 180 && m < 360);
}
/** cos의 정확한 값 */
export function cosExact(deg: number): Exact | null {
  const m = mod360(deg);
  return neg(SQ(90 - refAngle(m)), m > 90 && m < 270);
}
/** tan의 정확한 값. 정의되지 않으면 "undef" */
export function tanExact(deg: number): Exact | null | "undef" {
  const m = mod360(deg);
  if (m === 90 || m === 270) return "undef";
  const r = refAngle(m);
  const base: Exact | null =
    r === 0 ? { tex: "0", txt: "0" } : r === 30 ? { tex: "\\frac{\\sqrt{3}}{3}", txt: "√3/3" } : r === 45 ? { tex: "1", txt: "1" } : r === 60 ? { tex: "\\sqrt{3}", txt: "√3" } : null;
  return neg(base, (m > 90 && m < 180) || (m > 270 && m < 360));
}

/** 부동소수 찌꺼기 지우기(−0 → 0) */
export const clean = (v: number, d = 10) => {
  const r = Math.round(v * 10 ** d) / 10 ** d;
  return r === 0 ? 0 : r;
};

/** 사분면: 1~4, 축 위면 0 */
export function quadrant(deg: number): 0 | 1 | 2 | 3 | 4 {
  const m = mod360(deg);
  if (m % 90 === 0) return 0;
  return (Math.floor(m / 90) + 1) as 1 | 2 | 3 | 4;
}
