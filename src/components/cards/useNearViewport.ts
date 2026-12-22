"use client";
/**
 * 요소가 화면 가까이(위아래 한 화면쯤 안)에 있는지. 멀어지면 다시 false.
 * 도감은 카드 212장을 늘어놓지만 그림은 화면 가까이 있는 카드에만 둔다(지나간 그림이 쌓이지 않게).
 * 카드마다 관찰자를 만들지 않고 하나를 함께 쓴다.
 */
import { useEffect, useState, type RefObject } from "react";

const MARGIN = "600px 0px";

let shared: IntersectionObserver | null = null;
const watching = new Map<Element, (near: boolean) => void>();

function watch(el: Element, onChange: (near: boolean) => void): () => void {
  shared ??= new IntersectionObserver(
    (entries) => {
      // 한 요소의 변화가 여러 번 밀려 오면 마지막 것이 지금 상태다(차례대로 알리면 된다)
      for (const e of entries) watching.get(e.target)?.(e.isIntersecting);
    },
    { rootMargin: MARGIN },
  );
  watching.set(el, onChange);
  shared.observe(el);
  return () => {
    watching.delete(el);
    shared?.unobserve(el);
  };
}

export function useNearViewport(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(raf);
    }
    return watch(el, setNear);
  }, [ref]);
  return near;
}
