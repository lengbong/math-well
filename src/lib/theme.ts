"use client";
/**
 * 화면 밝기 설정: 기기 설정 따르기 / 밝게 / 어둡게. 소리처럼 이 기기의 브라우저(localStorage)에 둔다.
 * 실제로 색을 바꾸는 것은 <html data-theme="dark"> 표시다(app/globals.css). 첫 그림 전에는 lib/beforePaint.ts가 붙이고,
 * 설정을 바꾸거나 기기 설정이 바뀌면 여기서 다시 붙인다. 저장 키와 판단은 beforePaint.ts와 같아야 한다.
 */
import { useSyncExternalStore } from "react";

export type ThemeChoice = "system" | "light" | "dark";

export const THEME_KEY = "mathwell:theme";
/** 브라우저 주소창 색(app/layout.tsx의 themeColor와 globals.css의 paper) */
export const THEME_COLOR = { light: "#faf8f3", dark: "#12181f" } as const;

const listeners = new Set<() => void>();
let memory: ThemeChoice = "system";

export function readTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : v === null ? memory : "system";
  } catch {
    return memory; // 저장이 막힌 곳에서는 이번 방문 동안만
  }
}

const systemDark = () => typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;

export const resolveTheme = (choice: ThemeChoice): "light" | "dark" => (choice === "system" ? (systemDark() ? "dark" : "light") : choice);

/** <html>의 표시와 주소창 색을 지금 설정에 맞춘다 */
export function applyTheme() {
  const t = resolveTheme(readTheme());
  document.documentElement.setAttribute("data-theme", t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[t]);
}

export function saveTheme(choice: ThemeChoice) {
  memory = choice;
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* 저장 막힘 */
  }
  applyTheme();
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** 서버에서 그릴 때와 처음 붙을 때는 "기기 설정 따르기" */
export function useTheme(): ThemeChoice {
  return useSyncExternalStore(subscribe, readTheme, () => "system");
}

/** 기기 설정이 바뀌거나 다른 탭에서 설정을 바꾸면 따라간다. 뗄 때 부를 함수를 돌려준다 */
export function watchTheme() {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    applyTheme();
    listeners.forEach((l) => l());
  };
  const onStorage = (e: StorageEvent) => (e.key === THEME_KEY || e.key === null) && sync();
  mq.addEventListener("change", sync);
  window.addEventListener("storage", onStorage);
  applyTheme();
  return () => {
    mq.removeEventListener("change", sync);
    window.removeEventListener("storage", onStorage);
  };
}
