"use client";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { LazyModules } from "@/lib/lazyModules";

/** 모듈의 지금 상태. 아직 없으면 한 번 받아 온다(실패한 것은 여기서 다시 받지 않는다 — [다시 시도]·online의 몫) */
export function useLazy<T>(store: LazyModules<T>, name: string) {
  const snapshot = useCallback(() => store.state(name), [store, name]);
  const state = useSyncExternalStore(store.subscribe, snapshot, snapshot);
  useEffect(() => {
    if (store.state(name).status === "loading") void store.fetch(name);
  }, [store, name]);
  return state;
}
