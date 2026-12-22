/**
 * 수식을 그리는 KaTeX를 필요할 때만 받는다 — 브라우저 쪽(왜 나눴는지는 engine.ts).
 * 수식이 없는 화면(홈·지도·실험실·내 기록)은 받지 않고, 레슨은 레슨 글과 나란히 받는다.
 */
import type { KatexEngine } from "./engine";

let katex: ReturnType<KatexEngine["now"]> = null;
let loading: Promise<void> | null = null;
let wanted = false;
const listeners = new Set<() => void>();

const load = () => {
  if (katex) return Promise.resolve();
  loading ??= import("katex").then(
    (m) => {
      katex = m.default;
      listeners.forEach((l) => l());
    },
    (e) => {
      // 실패를 기억해 두지 않는다. 다음에 부르면 다시 받는다
      loading = null;
      throw e;
    },
  );
  return loading;
};

const RETRY_MS = 5000;
const keepTrying = () =>
  void load().catch(() => {
    const again = () => {
      clearTimeout(timer);
      window.removeEventListener("online", again);
      keepTrying();
    };
    const timer = setTimeout(again, RETRY_MS);
    window.addEventListener("online", again);
  });

export const engine: KatexEngine = {
  now: () => katex,
  load,
  want: () => {
    if (wanted) return;
    wanted = true;
    keepTrying();
  },
  subscribe: (onChange) => {
    listeners.add(onChange);
    return () => void listeners.delete(onChange);
  },
};
