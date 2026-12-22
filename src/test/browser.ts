/**
 * 테스트용 브라우저 대역: localStorage·sessionStorage·location.
 * jsdom 없이 node 환경에서 기록 저장소와 프로필 코드를 돌리려고 쓴다.
 */
import { vi } from "vitest";

/** 진짜 Storage처럼 저장한 키가 Object.keys()에 보인다(profiles.ts가 그렇게 훑는다). */
export class MemoryStorage {
  [key: string]: unknown;

  getItem(k: string): string | null {
    return Object.prototype.hasOwnProperty.call(this, k) ? (this[k] as string) : null;
  }
  setItem(k: string, v: string) {
    this[k] = String(v);
  }
  removeItem(k: string) {
    delete this[k];
  }
  clear() {
    for (const k of Object.keys(this)) delete this[k];
  }
  key(i: number): string | null {
    return Object.keys(this)[i] ?? null;
  }
  get length() {
    return Object.keys(this).length;
  }
}

export interface Browser {
  local: MemoryStorage;
  session: MemoryStorage;
  reload: ReturnType<typeof vi.fn>;
  /** 열린 페이지들에 창 사건을 알린다. 예: 다른 탭이 저장한 뒤의 fire("storage", { key }) */
  fire: (type: string, event?: object) => void;
}

/** 새 브라우저(빈 저장소)를 전역에 건다. 테스트가 끝나면 `vi.unstubAllGlobals()`로 걷는다. */
export function installBrowser(): Browser {
  const local = new MemoryStorage();
  const session = new MemoryStorage();
  const reload = vi.fn();
  const location = { reload };
  const listeners: [string, (e: object) => void][] = [];
  const addEventListener = (type: string, run: (e: object) => void) => listeners.push([type, run]);
  vi.stubGlobal("localStorage", local);
  vi.stubGlobal("sessionStorage", session);
  vi.stubGlobal("location", location);
  vi.stubGlobal("window", { localStorage: local, sessionStorage: session, location, addEventListener });
  vi.stubGlobal("document", { addEventListener, visibilityState: "visible" });
  const fire = (type: string, event: object = {}) => listeners.filter(([t]) => t === type).forEach(([, run]) => run(event));
  return { local, session, reload, fire };
}

/**
 * 페이지를 새로 여는 것을 흉내 낸다: 모듈(스토어)을 새로 읽는다. localStorage는 그대로 남는다.
 * 앞에 연 페이지도 살아 있어, 두 번 열어 둘 다 쓰면 탭 두 개가 된다(sessionStorage는 함께 쓴다).
 * `newTab`이면 sessionStorage도 비운다(새 탭).
 */
export async function openPage(browser: Browser, opts: { newTab?: boolean } = {}) {
  if (opts.newTab) browser.session.clear();
  vi.resetModules();
  const profiles = await import("@/lib/progress/profiles");
  const store = await import("@/lib/progress/store");
  return { ...profiles, ...store };
}
