/**
 * 이름으로 나눠 받는 모듈(위젯·그림)의 기억 창고.
 *
 * 받지 못한 것(연결이 끊김)은 "지금은 실패"일 뿐이다 — `fetch`를 다시 부르면 다시 받는다.
 * 요청이 몰리지 않게 저절로 다시 받는 때는 브라우저가 "다시 연결됨"(online)을 알릴 때뿐이고,
 * 그 밖에는 누가 [다시 시도]를 눌러야 한다. 같은 이름을 동시에 여러 곳에서 불러도 요청은 하나다.
 */
export type LazyState<T> = { status: "ready"; mod: T } | { status: "loading" | "failed" | "missing"; mod?: undefined };

export function lazyModules<T>(loaders: Record<string, () => Promise<T>>) {
  const cache = new Map<string, T>();
  const failed = new Set<string>();
  const pending = new Map<string, Promise<boolean>>();
  const listeners = new Set<() => void>();
  // useSyncExternalStore는 바뀌지 않았으면 같은 값을 받아야 한다
  const ready = new Map<string, LazyState<T>>();
  const LOADING: LazyState<T> = { status: "loading" };
  const FAILED: LazyState<T> = { status: "failed" };
  const MISSING: LazyState<T> = { status: "missing" };
  let watching = false;

  const emit = () => listeners.forEach((l) => l());
  const has = (name: string) => Object.prototype.hasOwnProperty.call(loaders, name);

  const prime = (name: string, mod: T) => {
    cache.set(name, mod);
    ready.set(name, { status: "ready", mod });
    failed.delete(name);
    emit();
  };

  /** 받기(처음이든 다시든). 손에 들어왔으면 true */
  const fetch = (name: string): Promise<boolean> => {
    if (cache.has(name)) return Promise.resolve(true);
    if (!has(name)) return Promise.resolve(false);
    let p = pending.get(name);
    if (!p) {
      p = loaders[name]().then(
        (mod) => {
          pending.delete(name);
          prime(name, mod);
          return true;
        },
        () => {
          pending.delete(name);
          failed.add(name);
          emit();
          return false;
        },
      );
      pending.set(name, p);
    }
    return p;
  };

  return {
    prime,
    fetch,
    peek: (name: string) => cache.get(name),
    state: (name: string): LazyState<T> => ready.get(name) ?? (!has(name) ? MISSING : failed.has(name) ? FAILED : LOADING),
    subscribe: (cb: () => void) => {
      if (!watching && typeof window !== "undefined") {
        watching = true;
        window.addEventListener("online", () => [...failed].forEach(fetch));
      }
      listeners.add(cb);
      return () => void listeners.delete(cb);
    },
  };
}

export type LazyModules<T> = ReturnType<typeof lazyModules<T>>;
