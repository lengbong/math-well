"use client";
/**
 * 앱 안의 링크. next/link를 그대로 쓰되, 다음 화면을 언제 미리 받을지만 다르다.
 *
 * next/link는 화면에 보이는 링크마다 그 화면을 곧바로 미리 받는다. 느린 망에서는 그것(레슨에서 100KB쯤)이
 * 정작 지금 볼 레슨·그림과 다툰다. 그래서
 * - 첫 화면에 필요한 것이 다 오고 잠잠해지면 그때 미리 받기 시작하고,
 * - 그 전이라도 손가락·마우스·초점이 닿은 링크는 바로 받는다(누르고 떼는 사이에 먼저 출발한다).
 * 레슨으로 가는 링크면 수식 그리는 KaTeX도 함께 받아 둔다(레슨이 열릴 때 식 자리가 비어 보이지 않게).
 */
import { engine } from "#katex-engine";
import NextLink from "next/link";
import { useEffect, useState, useSyncExternalStore, type ComponentProps } from "react";

/** 이만큼(ms) 새로 받은 것이 없으면 첫 화면이 다 온 것으로 본다 */
const QUIET_MS = 2000;

let settled = false;
let watching = false;
const listeners = new Set<() => void>();

function watchLoading() {
  watching = true;
  // 데이터 절약을 켠 기기에서는 닿은 링크만 받는다
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  let timer: ReturnType<typeof setTimeout>;
  let seen: PerformanceObserver | null = null;
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      seen?.disconnect();
      settled = true;
      listeners.forEach((l) => l());
    }, QUIET_MS);
  };
  const start = () => {
    wait();
    if (typeof PerformanceObserver === "undefined") return;
    seen = new PerformanceObserver(wait);
    seen.observe({ type: "resource" });
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

const subscribe = (l: () => void) => {
  if (!watching) watchLoading();
  listeners.add(l);
  return () => void listeners.delete(l);
};

export default function Link({ prefetch, onPointerEnter, onFocus, ...rest }: ComponentProps<typeof NextLink>) {
  const calm = useSyncExternalStore(subscribe, () => settled, () => false);
  const [near, setNear] = useState(false);
  const go = calm || near;
  const toLesson = String(rest.href).startsWith("/concept/");
  useEffect(() => {
    if (go && toLesson) engine.load().catch(() => {}); // 못 받으면 식이 화면에 나올 때 다시 받는다
  }, [go, toLesson]);
  return (
    <NextLink
      {...rest}
      prefetch={go ? prefetch : false}
      onPointerEnter={(e) => {
        setNear(true);
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        setNear(true);
        onFocus?.(e);
      }}
    />
  );
}
