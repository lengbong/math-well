"use client";
/**
 * 움직이는 그림 보기 설정: "장면마다 멈춤". 이 컴퓨터의 브라우저(localStorage)에 두고 모든 그림이 함께 쓴다.
 * 켜면 장면이 끝날 때마다 멈추고, 누르면 다음 장면으로 간다(자막을 천천히 읽고 싶은 학생용).
 */
import { useSyncExternalStore } from "react";

const KEY = "mathwell:anim-step";
const listeners = new Set<() => void>();
let memory: boolean | null = null;

export function readAnimStep(): boolean {
  if (memory !== null) return memory;
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false; // 저장이 막힌 곳
  }
}

export function saveAnimStep(on: boolean) {
  memory = on;
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    /* 저장 막힘: 이번 방문 동안만 유지 */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** 서버에서 그릴 때와 처음 붙을 때는 꺼짐 */
export function useAnimStep(): boolean {
  return useSyncExternalStore(subscribe, readAnimStep, () => false);
}
