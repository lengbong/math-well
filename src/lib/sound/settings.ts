"use client";
/**
 * 소리 설정: 켬/끔과 음량. 이 컴퓨터의 브라우저(localStorage)에 두고, 같은 컴퓨터를 쓰는 아이들이 함께 쓴다
 * (집·학교처럼 "기기가 놓인 곳"에 따라 달라지는 설정이라 프로필이 아니라 기기에 둔다).
 */
import { useSyncExternalStore } from "react";

export interface SoundSettings {
  on: boolean;
  /** 0~1 */
  volume: number;
}

export const DEFAULT_SOUND: SoundSettings = { on: true, volume: 0.7 };

const KEY = "mathwell:sound";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: SoundSettings } = { raw: null, value: DEFAULT_SOUND };

export function readSoundSettings(): SoundSettings {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.value; // 저장이 막힌 곳에서는 화면(메모리)의 값만 쓴다
  }
  if (raw === cache.raw) return cache.value;
  let value = DEFAULT_SOUND;
  try {
    const d = JSON.parse(raw ?? "null") as Partial<SoundSettings> | null;
    if (d && typeof d === "object") {
      const v = typeof d.volume === "number" && Number.isFinite(d.volume) ? Math.max(0, Math.min(1, d.volume)) : DEFAULT_SOUND.volume;
      value = { on: d.on !== false, volume: v };
    }
  } catch {
    /* 깨진 값 */
  }
  cache = { raw, value };
  return value;
}

export function saveSoundSettings(patch: Partial<SoundSettings>) {
  const value = { ...readSoundSettings(), ...patch };
  const raw = JSON.stringify(value);
  cache = { raw, value };
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* 저장 막힘: 이번 방문 동안만 유지 */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** 서버에서 그릴 때와 처음 붙을 때는 기본값(켜짐) */
export function useSoundSettings(): SoundSettings {
  return useSyncExternalStore(subscribe, readSoundSettings, () => DEFAULT_SOUND);
}
