"use client";
/** 움직이는 그림 모듈 불러오기(레슨 본문·만화 소품·정리 카드가 함께 쓴다) */
import { useEffect, useState } from "react";
import type { AnimModule } from "@/content/types";
import { animLoaders } from "@/anims/registry.gen";

const cache = new Map<string, AnimModule>();

/** undefined = 불러오는 중, null = 없는 그림 */
export function useAnimModule(name: string): AnimModule | null | undefined {
  const [, bump] = useState(0);
  const missing = !animLoaders[name];
  useEffect(() => {
    if (cache.has(name) || !animLoaders[name]) return;
    let alive = true;
    animLoaders[name]().then((m) => {
      cache.set(name, m);
      if (alive) bump((n) => n + 1);
    });
    return () => {
      alive = false;
    };
  }, [name]);
  if (missing) return null;
  return cache.get(name);
}

/** 논리 크기 [가로, 세로] */
export const animSize = (m: AnimModule): [number, number] => m.meta.size ?? [480, 300];
/** 정지 그림으로 쓸 시각 */
export const stillTime = (m: AnimModule) => m.meta.still ?? m.meta.duration;
