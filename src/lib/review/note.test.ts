import { describe, expect, it } from "vitest";
import type { AttemptEvent, ConceptProgress, QuestionStat } from "@/lib/progress/store";
import { applyAttempt, tidyStat } from "./note";
import { clearedCount, inNotes, noteItems } from "./schedule";

const DAY = "2026-03-15";
const miss: AttemptEvent = { t: "miss" };
const hint = (n: number): AttemptEvent => ({ t: "hint", n });
const solved = (wrong = 0, hints = 0): AttemptEvent => ({ t: "solved", wrong, hints });

/** 한 번 앉아서 푼 사건들을 차례로 겪는다 */
const play = (prev: QuestionStat | undefined, ...evs: AttemptEvent[]) => evs.reduce<QuestionStat | undefined>((q, ev) => applyAttempt(q, ev, DAY), prev)!;
const concepts = (q: QuestionStat) => ({ a: { qs: { "c:1": q } } as unknown as ConceptProgress });

describe("처음 만난 문제", () => {
  it("틀리는 순간 노트에 들어가고, 풀지 않고 나가면 남는다", () => {
    expect(play(undefined, miss)).toEqual({ miss: 1, note: 1, fresh: 1 });
    expect(noteItems(concepts(play(undefined, miss)))).toHaveLength(1);
  });

  it("한 번 틀리고 바로 맞히면 도로 빠진다. 처음에 틀린 것은 남고, 정복한 것으로 세지 않는다", () => {
    const q = play(undefined, miss, solved(1));
    expect(q).toEqual({ miss: 1, ok: DAY });
    expect(inNotes(concepts(q), { conceptId: "a", key: "c:1" })).toBe(false);
    expect(clearedCount(concepts(q))).toBe(0);
  });

  it("틀리지 않고 맞히면 맞힌 날만 적는다", () => {
    expect(play(undefined, solved())).toEqual({ ok: DAY });
    expect(play(undefined, hint(1), solved(0, 1))).toEqual({ hints: 1, ok: DAY });
  });

  it.each<[string, AttemptEvent[]]>([
    ["두 번 틀리고 맞힘", [miss, solved(2)]],
    ["틀리고 힌트 하나를 보고 맞힘", [miss, hint(1), solved(1, 1)]],
    ["힌트 하나를 보고 틀렸다가 맞힘", [hint(1), miss, solved(1, 1)]],
    ["틀리지 않았지만 힌트 2개", [hint(1), hint(2), solved(0, 2)]],
    ["힌트 2개를 열고 나감", [hint(1), hint(2)]],
    ["한 번 틀리고 넘어감", [miss, { t: "skip" }]],
    ["바로 넘어감", [{ t: "skip" }]],
    ["풀이 보기", [miss, hint(1), { t: "reveal" }]],
  ])("%s → 노트에 남는다", (_name, evs) => {
    const q = play(undefined, ...evs);
    expect(q.note).toBe(1);
    expect(q.run).toBeUndefined();
    // 다음에 다시 만나면 전부터 있던 문제다
    expect(play(q, miss, solved(1)).note).toBe(1);
  });
});

describe("전부터 노트에 있던 문제", () => {
  const old: QuestionStat = { miss: 1, note: 1, run: 1, ok: "2026-03-01" };

  it("한 번 틀리고 맞혀도 남고, 연달아 맞힌 수는 0으로 돌아간다", () => {
    expect(play(old, miss, solved(1))).toEqual({ miss: 1, note: 1, ok: DAY });
  });

  it("지난번에 한 번 틀린 채 나갔던 문제도 마찬가지다", () => {
    const left = play(undefined, miss);
    expect(play(left, miss, solved(1))).toEqual({ miss: 1, note: 1, ok: DAY });
  });

  it("지난번에 틀린 채 나갔던 문제를 깨끗하게 맞히면 한 번으로 센다. 두 번이면 정복이다", () => {
    const once = play(undefined, miss, solved());
    expect(once).toEqual({ miss: 1, note: 1, run: 1, ok: DAY });
    const twice = play(once, solved());
    expect(twice).toEqual({ miss: 1, ok: DAY, cleared: DAY });
    expect(clearedCount(concepts(twice))).toBe(1);
  });

  it("깨끗하게 연달아 두 번 맞혀야 빠진다(사이에 틀리면 처음부터)", () => {
    expect(play(old, solved()).cleared).toBe(DAY);
    const again = play(old, miss, solved(1), solved());
    expect(again).toMatchObject({ note: 1, run: 1 });
    expect(again.cleared).toBeUndefined();
  });
});

describe("맞힌 적이 있거나 정복한 문제", () => {
  it("맞힌 적이 있는 문제를 한 번 틀리고 바로 맞히면 노트에 없고, 처음에 틀린 것으로 적지도 않는다", () => {
    expect(play({ ok: "2026-03-01" }, miss, solved(1))).toEqual({ ok: DAY });
  });

  it("정복한 문제를 한 번 틀리고 바로 맞히면 정복한 날이 그대로 남는다", () => {
    const won: QuestionStat = { miss: 1, ok: "2026-03-01", cleared: "2026-03-01" };
    expect(play(won, miss, solved(1))).toEqual({ ...won, ok: DAY });
    expect(play(won, miss, solved(2))).toMatchObject({ note: 1, cleared: "2026-03-01" });
  });

  it("틀린 뒤 기록이 비워졌어도(다른 탭의 초기화) 한 번 틀리고 바로 맞힌 문제는 들어가지 않는다", () => {
    expect(play(undefined, solved(1))).toEqual({ ok: DAY });
  });
});

it("받은 기록을 고치지 않는다", () => {
  const q: QuestionStat = { miss: 1, note: 1, fresh: 1 };
  play(q, solved(1));
  tidyStat({ ...q, note: undefined });
  expect(q).toEqual({ miss: 1, note: 1, fresh: 1 });
});
