"use client";
import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type SetStateAction } from "react";

/* ───────── 움직임 줄이기 ───────── */

const RM = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** 사용자가 "동작 줄이기"를 켰는지. 서버 렌더에서는 false. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeRM,
    () => (typeof window !== "undefined" && !!window.matchMedia?.(RM).matches),
    () => false,
  );
}

/* ───────── 애니메이션 ───────── */

export interface AnimationOptions {
  /** 매 프레임(재생 중에만). dt·t는 초(속도 반영). */
  onFrame?: (dt: number, t: number) => void;
  /** 처음부터 재생. "동작 줄이기"가 켜져 있으면 사용자가 ▶를 누를 때까지 멈춰 있다. */
  autoPlay?: boolean;
  /** 기본 속도 배율. 기본 1 */
  speed?: number;
  /** 이 시간(초)에 닿으면 멈춘다(loop면 처음으로). */
  duration?: number;
  loop?: boolean;
}

export interface AnimationControls {
  /** 흐른 시간(초, 속도 반영) */
  t: number;
  playing: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** t=0으로, 멈춤 */
  reset: () => void;
  seek: (t: number) => void;
  speed: number;
  setSpeed: (s: number) => void;
  reducedMotion: boolean;
  /** duration에 닿아 끝났는지 */
  done: boolean;
}

/**
 * requestAnimationFrame 시계. 재생/정지/속도/리셋. 탭이 숨겨졌다 돌아와도 한 번에 크게 뛰지 않는다(dt ≤ 0.1초).
 * t가 state라서 재생 중엔 매 프레임 다시 그린다(작은 위젯엔 충분). 무거우면 onFrame에서 ref로 직접 그린다.
 */
export function useAnimation({ onFrame, autoPlay = false, speed: speed0 = 1, duration, loop = false }: AnimationOptions = {}): AnimationControls {
  const reducedMotion = useReducedMotion();
  const [t, setT] = useState(0);
  const [wantPlay, setWantPlay] = useState(autoPlay);
  const [userStarted, setUserStarted] = useState(false);
  const [speed, setSpeed] = useState(speed0);
  const tRef = useRef(0);
  // 끝에 닿아 멈춘 뒤, effect가 정리되기 전에 남은 프레임이 한 번 더 도는 것을 막는다
  const endedRef = useRef(false);
  const playing = wantPlay && (userStarted || !reducedMotion);
  const done = duration != null && !loop && t >= duration;

  const frame = useEffectEvent((dt: number) => {
    if (endedRef.current) return;
    let nt = tRef.current + dt * speed;
    let stop = false;
    if (duration != null && nt >= duration) {
      if (loop) nt = nt % duration;
      else {
        nt = duration;
        stop = true;
      }
    }
    tRef.current = nt;
    setT(nt);
    onFrame?.(dt * speed, nt);
    if (stop) {
      endedRef.current = true;
      setWantPlay(false);
    }
  });

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      frame(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const seek = useCallback((nt: number) => {
    endedRef.current = false;
    tRef.current = nt;
    setT(nt);
  }, []);
  const play = useCallback(() => {
    endedRef.current = false;
    setUserStarted(true);
    setWantPlay(true);
    if (duration != null && !loop && tRef.current >= duration) {
      tRef.current = 0;
      setT(0);
    }
  }, [duration, loop]);
  const pause = useCallback(() => setWantPlay(false), []);
  const reset = useCallback(() => {
    endedRef.current = false;
    setWantPlay(false);
    tRef.current = 0;
    setT(0);
  }, []);

  return { t, playing, play, pause, toggle: playing ? pause : play, reset, seek, speed, setSpeed, reducedMotion, done };
}

/* ───────── onState 보고 ───────── */

/**
 * 위젯 상태를 onState로 알린다. 규칙:
 * - 렌더 중이 아니라 커밋 뒤(effect)에 부른다.
 * - 값이 실제로 바뀔 때만(JSON 비교) 부른다. 그래서 부모가 onState에서 setState를 하고
 *   매번 새 onState 함수를 내려도 무한 루프가 생기지 않는다.
 * - 처음 그려질 때 한 번 부른다(퍼즐이 초기 상태도 판정할 수 있게).
 * - 넘기는 값은 JSON으로 한 번 왕복한 복사본이다(직렬화 가능 보장, 부모가 고쳐도 위젯에 영향 없음).
 */
/**
 * 자동 점검(scripts/e2e/puzzles.ts)용 엿보기. 점검 스크립트가 `window.__mwProbe`를 심었을 때만
 * 보고된 상태를 그쪽에도 건넨다. 평소에는 아무 일도 하지 않는다.
 */
export function probe(json: string) {
  if (typeof window === "undefined") return;
  const p = (window as unknown as { __mwProbe?: (s: unknown) => void }).__mwProbe;
  if (typeof p === "function") {
    try {
      p(JSON.parse(json));
    } catch {
      /* 점검용이라 무시 */
    }
  }
}

export function useReportState<S>(onState: ((s: S) => void) | undefined, state: S): void {
  const key = JSON.stringify(state);
  const emit = useEffectEvent((k: string) => {
    if (!onState) return;
    onState(JSON.parse(k) as S);
    probe(k);
  });
  useEffect(() => {
    if (key !== undefined) emit(key);
  }, [key]);
}

/**
 * useState + useReportState. 객체 상태 하나로 위젯을 만들 때 편하다.
 * const [st, setSt, patch] = useWidgetState({ a: 1, b: 0 }, onState);  patch({ a: 2 })
 */
export function useWidgetState<S extends object>(initial: S | (() => S), onState?: (s: S) => void) {
  const [state, setState] = useState<S>(initial);
  useReportState(onState, state);
  const patch = useCallback((p: Partial<S> | ((s: S) => Partial<S>)) => {
    setState((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) }));
  }, []);
  return [state, setState as (a: SetStateAction<S>) => void, patch] as const;
}

/* ───────── params ───────── */

type Widen<T> = T extends number ? number : T extends string ? string : T extends boolean ? boolean : T;

/**
 * params를 기본값과 합친다. 타입이 기본값과 다른 항목은 무시하고(개발 중엔 경고) 기본값을 쓴다.
 * const p = withDefaults(params, { min: -5, max: 5, step: 1, lock: false });
 * 기본값이 undefined인 키는 검사 없이 params 값을 그대로 쓴다.
 * "lock" 키는 약속대로 boolean 또는 문자열 배열을 받는다(isLocked와 짝).
 */
export function withDefaults<D extends Record<string, unknown>>(
  params: Record<string, unknown> | undefined,
  defaults: D,
): { [K in keyof D]: Widen<D[K]> } {
  const out: Record<string, unknown> = { ...defaults };
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined) continue;
      const d = defaults[k];
      const ok =
        (k === "lock" && (typeof v === "boolean" || (Array.isArray(v) && v.every((x) => typeof x === "string")))) ||
        d === undefined ||
        d === null ||
        (Array.isArray(d) ? Array.isArray(v) : typeof d === typeof v && (typeof v !== "number" || Number.isFinite(v)));
      if (ok) out[k] = v;
      else if (process.env.NODE_ENV !== "production") console.warn(`[widget params] "${k}"의 값 ${JSON.stringify(v)}을(를) 무시하고 기본값을 써요.`);
    }
  }
  return out as { [K in keyof D]: Widen<D[K]> };
}

/**
 * 잠금 규칙: lock이 true면 전부, 문자열 배열이면 그 이름만 잠긴다.
 * params 예: { lock: ["a"] }  →  isLocked(p.lock, "a") === true
 */
export const isLocked = (lock: unknown, key: string): boolean =>
  lock === true || (Array.isArray(lock) && lock.includes(key));
