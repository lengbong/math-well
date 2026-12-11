"use client";
/**
 * 요소가 화면 가까이(위아래 한 화면쯤 앞) 왔는지. 한 번 오면 계속 true.
 * 도감은 카드 212장을 늘어놓지만 정리(레슨 파일)는 화면 가까이 온 카드만 불러오려고 쓴다.
 * 카드마다 관찰자를 만들지 않고 하나를 함께 쓴다.
 */
import { useEffect, useState, type RefObject } from "react";

const MARGIN = "600px 0px";

let shared: IntersectionObserver | null = null;
const waiting = new Map<Element, () => void>();

function watch(el: Element, onNear: () => void): () => void {
  shared ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const done = waiting.get(e.target);
        waiting.delete(e.target);
        shared?.unobserve(e.target);
        done?.();
      }
    },
    { rootMargin: MARGIN },
  );
  waiting.set(el, onNear);
  shared.observe(el);
  return () => {
    waiting.delete(el);
    shared?.unobserve(el);
  };
}

export function useNearViewport(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(raf);
    }
    return watch(el, () => setNear(true));
  }, [ref, near]);
  return near;
}
