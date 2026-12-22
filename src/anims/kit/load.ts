"use client";
/**
 * 움직이는 그림 모듈 불러오기(레슨 본문 플레이어·만화 소품·정리 카드가 함께 쓴다).
 *
 * 모듈은 한 번 불러오면 기억해 둔다. 미리 넣어 둔(primeAnim) 모듈은 렌더 중에 **바로** 돌려준다 —
 * 그래서 브라우저 없이 react-dom/server로 그리는 정적 페이지도
 *   await primeAnimsFromRegistry(["E6RatioSameTaste"])  // 또는 primeAnim(name, module)
 *   renderToStaticMarkup(<AnimStill anim="E6RatioSameTaste" />)
 * 처럼 하면 그림이 그대로 나온다(effect를 기다리지 않는다).
 */
import type { AnimModule } from "@/content/types";
import { animLoaders } from "@/anims/registry.gen";
import { useLazy } from "@/components/common/useLazy";
import { lazyModules } from "@/lib/lazyModules";

const anims = lazyModules<AnimModule>(animLoaders);

/** 모듈을 미리 넣어 둔다. 이후 useAnimModule(name)은 렌더 중에 바로 이 모듈을 돌려준다 */
export function primeAnim(name: string, mod: AnimModule): void {
  anims.prime(name, mod);
}

/** 여러 모듈을 한꺼번에 미리 넣는다: primeAnims({ E6RatioSameTaste: mod, … }) */
export function primeAnims(mods: Record<string, AnimModule>): void {
  for (const [name, mod] of Object.entries(mods)) primeAnim(name, mod);
}

/** 레지스트리에서 불러와 기억해 둔다(없는 이름이면 null) */
export async function loadAnim(name: string): Promise<AnimModule | null> {
  const hit = anims.peek(name);
  if (hit) return hit;
  const load = animLoaders[name];
  if (!load) return null;
  const mod = await load();
  anims.prime(name, mod);
  return mod;
}

/** 여러 이름을 레지스트리에서 불러와 미리 넣는다(정적 페이지를 그리기 전에). 없는 이름은 돌려준다 */
export async function primeAnimsFromRegistry(names: Iterable<string>): Promise<string[]> {
  const missing: string[] = [];
  await Promise.all(
    [...new Set(names)].map(async (n) => {
      if (!(await loadAnim(n))) missing.push(n);
    }),
  );
  return missing;
}

/** 이미 불러온 모듈(없으면 undefined) — 렌더 중에 써도 된다 */
export const cachedAnim = (name: string): AnimModule | undefined => anims.peek(name);

/** 지금 상태: ready(mod) · loading · failed(받지 못함) · missing(없는 이름) */
export const useAnim = (name: string) => useLazy(anims, name);
/** 받지 못한 그림을 다시 받는다 */
export const retryAnim = (name: string) => anims.fetch(name);

/** undefined = 불러오는 중, null = 없는 그림(또는 불러오기 실패) */
export function useAnimModule(name: string): AnimModule | null | undefined {
  const { status, mod } = useAnim(name);
  return status === "loading" ? undefined : (mod ?? null);
}

/** 논리 크기 [가로, 세로] */
export const animSize = (m: AnimModule): [number, number] => m.meta.size ?? [480, 300];
/** 정지 그림으로 쓸 시각 */
export const stillTime = (m: AnimModule) => m.meta.still ?? m.meta.duration;
