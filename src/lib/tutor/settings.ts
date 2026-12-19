"use client";
/**
 * 튜터 설정(부모님용): Anthropic API 키와 모델.
 * 사이트는 GitHub Pages(서버 없음)라, 키는 이 컴퓨터의 브라우저(localStorage)에만 두고
 * 브라우저가 Anthropic API를 바로 부른다. 키는 저장소·빌드에 들어가지 않는다.
 * 같은 컴퓨터를 쓰는 아이들(프로필)이 함께 쓴다.
 */
import { useSyncExternalStore } from "react";

export const TUTOR_MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5", note: "가장 똑똑해요(기본)" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", note: "빠르고 비용이 절반쯤" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", note: "가장 빠르고 저렴해요" },
] as const;
export type TutorModelId = (typeof TUTOR_MODELS)[number]["id"];
export const DEFAULT_TUTOR_MODEL: TutorModelId = "claude-opus-5-5";

export interface TutorSettings {
  apiKey: string;
  model: TutorModelId;
}

const KEY = "mathwell:tutor-settings";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: TutorSettings | null } = { raw: null, value: null };

export function readTutorSettings(): TutorSettings | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return null;
  }
  if (raw === cache.raw) return cache.value;
  let value: TutorSettings | null = null;
  try {
    const d = JSON.parse(raw ?? "null") as Partial<TutorSettings> | null;
    if (d && typeof d.apiKey === "string" && d.apiKey.trim()) {
      const model = TUTOR_MODELS.some((m) => m.id === d.model) ? (d.model as TutorModelId) : DEFAULT_TUTOR_MODEL;
      value = { apiKey: d.apiKey.trim(), model };
    }
  } catch {
    /* 깨진 값 */
  }
  cache = { raw, value };
  return value;
}

export function saveTutorSettings(s: TutorSettings | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify({ apiKey: s.apiKey.trim(), model: s.model }));
    else localStorage.removeItem(KEY);
  } catch {
    /* 저장 막힘 */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

/** 화면에서 설정을 읽는다(다른 탭에서 바꿔도 따라온다). 서버 렌더에서는 null. */
export function useTutorSettings(): TutorSettings | null {
  return useSyncExternalStore(subscribe, readTutorSettings, () => null);
}

/**
 * 튜터를 쓸 수 있는지: 부모님이 이 기기에 키를 넣었거나, 빌드 때 중계 주소(NEXT_PUBLIC_TUTOR_URL)가 들어왔다.
 * 연결되지 않았으면 아이 화면에서 튜터로 가는 길(떠 있는 단추, 왜? 나무의 링크)을 숨긴다 — 막다른 길이라서.
 */
export function useTutorConnected(): boolean {
  const settings = useTutorSettings();
  return !!settings || !!process.env.NEXT_PUBLIC_TUTOR_URL;
}

/** 화면에 보여 줄 때 키를 가린다: sk-ant-…abcd */
export const maskKey = (k: string) => (k.length > 12 ? `${k.slice(0, 7)}…${k.slice(-4)}` : "••••");
