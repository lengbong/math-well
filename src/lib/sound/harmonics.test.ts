import { describe, expect, it } from "vitest";
import { HIGH, LOW, depthHarmonic, harmonicAt, harmonicOfCount, hintHarmonic, hz, streakStack } from "./harmonics";

describe("배음 규칙", () => {
  it("n배음은 밑음의 n배", () => {
    expect(hz(1)).toBe(110);
    expect(hz(4)).toBe(440);
  });

  it("연속 정답은 4배음부터 하나씩 쌓인다", () => {
    expect(streakStack(1)).toEqual([4, 5]);
    expect(streakStack(2)).toEqual([4, 5, 6]);
    expect(streakStack(3)).toEqual([4, 5, 6, 7]);
    expect(streakStack(0)).toEqual([4, 5]);
    expect(streakStack(99)).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it("위치는 4~16배음으로 옮겨진다", () => {
    expect(harmonicAt(0)).toBe(LOW);
    expect(harmonicAt(1)).toBe(HIGH);
    expect(harmonicAt(0.5)).toBe(10);
    expect(harmonicAt(-3)).toBe(LOW);
    expect(harmonicAt(7)).toBe(HIGH);
    expect(harmonicAt(NaN)).toBe(LOW);
  });

  it("끝없는 값은 범위를 돌고 돈다", () => {
    expect(harmonicOfCount(0)).toBe(4);
    expect(harmonicOfCount(12)).toBe(16);
    expect(harmonicOfCount(13)).toBe(4);
    expect(harmonicOfCount(-1)).toBe(16);
  });

  it("깊이 팔수록 낮아지고, 힌트는 소수 배음", () => {
    expect([1, 2, 3, 4, 9].map(depthHarmonic)).toEqual([6, 4, 3, 2, 2]);
    expect([1, 2, 3, 8].map(hintHarmonic)).toEqual([7, 11, 13, 13]);
  });
});
