import { describe, expect, it } from "vitest";
import { fiveNumbers } from "./QuartileBoxPlotBuilder";
import { dispersionOf } from "./DispersionDeviationBoard";
import { scatterStats } from "./ScatterCorrelationBoard";

describe("사분위수(홀수면 중앙값을 빼고 반으로 나눈 뒤 각 절반의 중앙값)", () => {
  it("홀수 개", () => {
    expect(fiveNumbers([25, 12, 33, 20, 28, 45, 18, 30, 23, 36, 27])).toEqual({ n: 11, min: 12, q1: 20, q2: 27, q3: 33, max: 45 });
    expect(fiveNumbers([7, 3, 9, 12, 5, 8, 10, 4, 6])).toEqual({ n: 9, min: 3, q1: 4.5, q2: 7, q3: 9.5, max: 12 });
  });
  it("짝수 개", () => {
    expect(fiveNumbers([9, 3, 14, 6, 20, 11, 5, 15, 8, 12])).toEqual({ n: 10, min: 3, q1: 6, q2: 10, q3: 14, max: 20 });
    expect(fiveNumbers([2, 5, 7, 8, 10, 13, 15, 16])).toEqual({ n: 8, min: 2, q1: 6, q2: 9, q3: 14, max: 16 });
  });
});

describe("분산과 표준편차", () => {
  it("편차의 합은 0, 분산은 편차의 제곱의 평균", () => {
    const d = dispersionOf([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(d.mean).toBe(5);
    expect(d.devSum).toBe(0);
    expect(d.variance).toBe(4);
    expect(d.sd).toBe(2);
    expect(dispersionOf([8, 10, 2, 8]).variance).toBe(9);
  });
});

describe("산점도 네 칸", () => {
  it("평균선 위의 점은 세지 않는다", () => {
    const s = scatterStats([
      [1, 1],
      [2, 2],
      [3, 3],
    ]);
    expect(s.same).toBe(2);
    expect(s.opposite).toBe(0);
    expect(s.r).toBe(1);
  });
});
