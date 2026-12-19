/**
 * 시간 도우미 — 장면은 t(초) 하나로 모든 것을 계산한다.
 *
 *   const p = seg(t, 2, 4);              // 2초~4초 사이에 0 → 1 (앞은 0, 뒤는 1)
 *   const x = lerp(40, 200, p);          // 그 진행도로 위치를 옮긴다
 *   const q = stagger(t, 5, 0.4, 1, i);  // i번째 물건은 5 + 0.4·i 초에 1초 동안
 */
import type { AnimChapter, AnimMeta } from "@/content/types";

export type Easing = (p: number) => number;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export const clamp01 = (x: number) => clamp(x, 0, 1);

/** 움직임의 결(0→1을 0→1로). 기본은 inOut — 천천히 출발해 천천히 멈춘다 */
export const ease = {
  linear: ((p) => p) as Easing,
  /** 천천히 출발, 천천히 멈춤(기본) */
  inOut: ((p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)) as Easing,
  /** 빠르게 출발해 부드럽게 멈춤 — 나타나기·떨어지기 */
  out: ((p) => 1 - Math.pow(1 - p, 3)) as Easing,
  /** 천천히 출발해 빨라짐 — 떠나기 */
  in: ((p) => p * p * p) as Easing,
  /** 아주 매끈한 출발·멈춤 */
  smooth: ((p) => p * p * p * (p * (p * 6 - 15) + 10)) as Easing,
  /** 살짝 지나쳤다 돌아옴 — 톡 튀어나오기(값이 1을 조금 넘는다) */
  back: ((p) => {
    const c = 1.4;
    return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
  }) as Easing,
};

/**
 * t가 [start, end] 구간에서 얼마나 왔는지(0~1, 결 적용). 구간 앞은 0, 뒤는 1.
 * 장면의 모든 움직임은 이 값 하나로 만든다.
 */
export function seg(t: number, start: number, end: number, easing: Easing = ease.inOut): number {
  if (!(end > start)) return t >= end ? 1 : 0;
  return easing(clamp01((t - start) / (end - start)));
}

/** a에서 b로 p만큼(0이면 a, 1이면 b) */
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export type Pt = readonly [number, number];

/** 점 a에서 점 b로 p만큼 */
export const lerpPoint = (a: Pt, b: Pt, p: number): [number, number] => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];

/** 같은 개수의 점 목록을 한꺼번에 옮긴다(도형 모양 바꾸기) */
export function lerpPoints(a: readonly Pt[], b: readonly Pt[], p: number): [number, number][] {
  if (a.length !== b.length) throw new Error("lerpPoints: 점 개수가 달라요");
  return a.map((q, i) => lerpPoint(q, b[i], p));
}

/** 여러 개를 차례로: i번째는 start + gap·i 초에 시작해 dur초 동안 */
export function stagger(t: number, start: number, gap: number, dur: number, i: number, easing: Easing = ease.inOut): number {
  return seg(t, start + gap * i, start + gap * i + dur, easing);
}

/** 잠깐 강조: at초에 시작해 dur초 동안 0 → 1 → 0(반짝) */
export function pulse(t: number, at: number, dur = 0.8): number {
  const p = clamp01((t - at) / dur);
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
}

/* ───────── 장면(챕터) ───────── */

/** 시각 t가 몇 번째 장면인지(0부터) */
export function chapterAt(chapters: readonly AnimChapter[], t: number): number {
  let i = 0;
  for (let k = 0; k < chapters.length; k++) if (chapters[k].at <= t + 1e-9) i = k;
  return i;
}

/** i번째 장면이 끝나는 시각(다음 장면의 시작, 마지막이면 duration) */
export function chapterEnd(meta: Pick<AnimMeta, "chapters" | "duration">, i: number): number {
  return meta.chapters[i + 1]?.at ?? meta.duration;
}

/**
 * i번째 장면의 '쉬는 그림' 시각 — 그 장면의 움직임이 다 끝난 모습.
 * "동작 줄이기"를 켠 사람은 장면마다 이 그림만 본다(다음 장면 시작 0.05초 전, 마지막 장면은 duration).
 * 그래서 장면 i의 움직임은 다음 장면이 시작하기 전에 끝나야 한다.
 */
export function restTime(meta: Pick<AnimMeta, "chapters" | "duration">, i: number): number {
  const last = meta.chapters.length - 1;
  if (i >= last) return meta.duration;
  return Math.max(meta.chapters[i].at, meta.chapters[i + 1].at - REST_LEAD);
}
/** 쉬는 그림을 다음 장면 시작보다 얼마나 앞에서 고르는지(초) */
export const REST_LEAD = 0.05;

/* ───────── 자막 읽을 시간 ───────── */

/** 자막의 읽을 글자 수: 수식($…$)의 명령어(\frac 등)는 한 글자로, 공백과 꾸밈 기호는 세지 않는다 */
export function captionLength(text: string): number {
  const plain = text
    .replace(/\$([^$]*)\$/g, (_, m: string) => m.replace(/\\[a-zA-Z]+/g, "x").replace(/[{}^_]/g, ""))
    .replace(/\*\*|[`*~]/g, "")
    .replace(/\s+/g, "");
  return Array.from(plain).length;
}

/** 눈을 그림에서 자막으로 옮기는 시간(초) */
export const READ_BASE = 1;
/** 1초에 읽는 글자 수 — 그림을 함께 보는 초·중학생 기준으로 넉넉하게 */
export const READ_CPS = 9;

/**
 * 자막 한 줄을 읽는 데 주는 시간(초). 장면이 이보다 짧으면 플레이어가 장면 끝(쉬는 그림)에서 남은 만큼 기다린다.
 * 장면 길이를 그림마다 고치지 않고도 자막이 읽히기 전에 지나가지 않게 한다.
 */
export function readSeconds(text: string): number {
  return clamp(READ_BASE + captionLength(text) / READ_CPS, 2.5, 14);
}
