/**
 * 고2 확률과 통계(H2Stats*) 위젯들이 함께 쓰는 순수 계산.
 * 위젯이 아니다(레지스트리는 .tsx만 훑는다).
 */

/** 같은 씨앗이면 같은 수열을 주는 난수(mulberry32). 0 이상 1 미만 */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 표준정규분포를 따르는 수 하나(박스-뮬러) */
export function gauss(rng: () => number): number {
  let u = 0;
  while (u <= 1e-12) u = rng();
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** 오차함수(아브라모위츠·스테건 7.1.26, 오차 1.5×10⁻⁷ 이하) */
function erf(x: number): number {
  const s = x < 0 ? -1 : 1;
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

/** P(Z ≤ z), Z는 표준정규분포 */
export function phi(z: number): number {
  if (z === Infinity) return 1;
  if (z === -Infinity) return 0;
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/** 정규분포 N(m, σ²)의 확률밀도함수 값 */
export function normalPdf(x: number, m: number, s: number): number {
  const z = (x - m) / s;
  return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI));
}

/** P(a ≤ X ≤ b), X ~ N(m, σ²) */
export function normalProb(a: number, b: number, m: number, s: number): number {
  return phi((b - m) / s) - phi((a - m) / s);
}

/** 교과서 표처럼 소수 넷째 자리로 */
export const round4 = (v: number) => Math.round(v * 10000) / 10000;

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - i + 1)) / i;
  return Math.round(r);
}

/** 이항분포 B(n, p)의 확률 P(X = 0) … P(X = n) */
export function binomialProbs(n: number, p: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => choose(n, k) * p ** k * (1 - p) ** (n - k));
}

/** 평균·분산 (값과 확률) */
export function meanVar(values: number[], probs: number[]): { mean: number; variance: number; sd: number } {
  const mean = values.reduce((a, x, i) => a + x * probs[i], 0);
  const variance = values.reduce((a, x, i) => a + (x - mean) ** 2 * probs[i], 0);
  return { mean, variance: Math.max(0, variance), sd: Math.sqrt(Math.max(0, variance)) };
}

/** 부동소수 찌꺼기 없애기(소수 10자리) */
export const tidy = (v: number) => Math.round(v * 1e10) / 1e10;

/** 화면 글용 수: 빼기 기호와 자리수 */
export function fmtDec(v: number, digits = 4): string {
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  const s = String(Math.abs(r));
  return (r < 0 ? "−" : "") + s;
}
