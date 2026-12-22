import { afterEach, describe, expect, it, vi } from "vitest";
import { lazyModules } from "./lazyModules";

afterEach(() => vi.unstubAllGlobals());

/** down이 true인 동안은 받지 못하는 가짜 모듈 */
function flaky() {
  const net = { down: true, calls: 0 };
  const store = lazyModules({
    A: async () => {
      net.calls++;
      if (net.down) throw new Error("끊김");
      return "모듈";
    },
  });
  return { net, store };
}

describe("lazyModules", () => {
  it("레지스트리에 없는 이름과 받지 못한 것을 나눈다", async () => {
    const { store } = flaky();
    expect(store.state("B").status).toBe("missing");
    expect(store.state("toString").status).toBe("missing");
    expect(store.state("A").status).toBe("loading");
    expect(await store.fetch("A")).toBe(false);
    expect(store.state("A").status).toBe("failed");
  });

  it("실패는 영영이 아니다 — 다시 부르면 다시 받는다", async () => {
    const { net, store } = flaky();
    await store.fetch("A");
    net.down = false;
    expect(await store.fetch("A")).toBe(true);
    expect(store.state("A")).toEqual({ status: "ready", mod: "모듈" });
    expect(store.state("A")).toBe(store.state("A"));
    await store.fetch("A");
    expect(net.calls).toBe(2);
  });

  it("동시에 불러도 요청은 하나", async () => {
    const { net, store } = flaky();
    await Promise.all([store.fetch("A"), store.fetch("A"), store.fetch("A")]);
    expect(net.calls).toBe(1);
  });

  it("다시 연결되면 실패한 것만 저절로 다시 받는다", async () => {
    const win = new EventTarget();
    vi.stubGlobal("window", win);
    const { net, store } = flaky();
    const changed = vi.fn();
    store.subscribe(changed);
    await store.fetch("A");
    expect(net.calls).toBe(1);
    net.down = false;
    win.dispatchEvent(new Event("online"));
    await vi.waitFor(() => expect(store.state("A").status).toBe("ready"));
    win.dispatchEvent(new Event("online"));
    expect(net.calls).toBe(2);
    expect(changed).toHaveBeenCalled();
  });
});
