import { describe, expect, it } from "vitest";
import { challengesToCollect, wrapNote } from "./collect";

const lesson = (n: number) => ({ challenges: Array.from({ length: n }, (_, i) => ({ id: `c${i}` })) }) as Parameters<typeof challengesToCollect>[0];

describe("카드 모으기까지 남은 도전 과제", () => {
  it("절반(올림)까지 남은 수", () => {
    expect(challengesToCollect(lesson(5), [])).toBe(3);
    expect(challengesToCollect(lesson(5), ["c0", "c4"])).toBe(1);
    expect(challengesToCollect(lesson(4), ["c1"])).toBe(1);
  });
  it("넘게 풀었거나 다른 레슨의 id는 세지 않는다", () => {
    expect(challengesToCollect(lesson(4), ["c0", "c1", "c2"])).toBe(0);
    expect(challengesToCollect(lesson(4), ["없는-id", "c0"])).toBe(1);
  });
  it("도전 과제가 없으면 0", () => {
    expect(challengesToCollect(lesson(0), [])).toBe(0);
  });
});

describe("마무리에서 파고의 한마디", () => {
  it("아직이면 남은 도전 과제 수를 알려 주고 도감 길은 없다", () => {
    const n = wrapNote({ mastered: false, justMastered: false, left: 2 });
    expect(n.text).toContain("도전 과제를 2개 더 풀면");
    expect(n.toDex).toBe(false);
  });
  it("남은 수가 0인데 아직 익힘 표시가 없으면 익히면 모인다고만", () => {
    expect(wrapNote({ mastered: false, justMastered: false, left: 0 }).text).toContain("이 개념을 익히면");
  });
  it("방금 익혔으면 기뻐하고, 전에 익혔으면 차분하게 — 둘 다 도감 길", () => {
    const now = wrapNote({ mastered: true, justMastered: true, left: 0 });
    const before = wrapNote({ mastered: true, justMastered: false, left: 0 });
    expect(now.pose).toBe("cheer");
    expect(now.text).toContain("방금");
    expect(before.text).not.toContain("방금");
    expect(now.toDex && before.toDex).toBe(true);
  });
  it("말은 해요체로 끝나고 수식 기호가 없다", () => {
    for (const n of [
      wrapNote({ mastered: false, justMastered: false, left: 1 }),
      wrapNote({ mastered: true, justMastered: true, left: 0 }),
      wrapNote({ mastered: true, justMastered: false, left: 0 }),
    ]) {
      expect(n.text).toMatch(/요\.$/);
      expect(n.text).not.toContain("$");
    }
  });
});
