/**
 * 씨앗이 정해진 난수. 같은 씨앗이면 언제나 같은 문제가 나온다
 * (문제 번호마다 씨앗이 고정이라, 풀이 기록이 같은 문제를 가리킨다). `Math.random`은 쓰지 않는다.
 */
export interface Rng {
  /** 0 이상 1 미만 */
  next(): number;
  /** a 이상 b 이하 정수 */
  int(a: number, b: number): number;
  /** a 이상 b 이하 정수 중 0이 아닌 것(음수 범위를 섞을 때) */
  nonzero(a: number, b: number): number;
  /** 하나 고르기 */
  pick<T>(items: readonly T[]): T;
  /** 서로 다른 n개 고르기(순서는 섞인다) */
  sample<T>(items: readonly T[], n: number): T[];
  /** 섞은 새 배열 */
  shuffle<T>(items: readonly T[]): T[];
  /** p의 확률로 true */
  bool(p?: number): boolean;
}

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const shuffle = <T,>(items: readonly T[]) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return {
    next,
    int,
    nonzero: (lo, hi) => {
      for (;;) {
        const v = int(lo, hi);
        if (v !== 0) return v;
      }
    },
    pick: (items) => items[int(0, items.length - 1)],
    sample: (items, n) => shuffle(items).slice(0, n),
    shuffle,
    bool: (p = 0.5) => next() < p,
  };
}
