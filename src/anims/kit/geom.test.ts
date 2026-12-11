import { describe, expect, it } from "vitest";
import { arcPath, num, polar, polygonArea, r2, rotate } from "./geom";

describe("polar·rotate — 수학 방향(반시계 +), 화면 y는 아래로", () => {
  it("각 0은 오른쪽, π/2는 위", () => {
    const [x0, y0] = polar([100, 100], 10, 0);
    expect(x0).toBeCloseTo(110);
    expect(y0).toBeCloseTo(100);
    const [x1, y1] = polar([100, 100], 10, Math.PI / 2);
    expect(x1).toBeCloseTo(100);
    expect(y1).toBeCloseTo(90);
  });
  it("rotate는 polar의 각을 더한 것과 같다", () => {
    const c: [number, number] = [50, 60];
    const [x, y] = rotate(polar(c, 20, 0.3), c, 1.1);
    const [ex, ey] = polar(c, 20, 1.4);
    expect(x).toBeCloseTo(ex);
    expect(y).toBeCloseTo(ey);
  });
});

describe("polygonArea", () => {
  it("3·4 직각삼각형은 6, 점 순서와 상관없다", () => {
    expect(polygonArea([[0, 0], [3, 0], [0, 4]])).toBe(6);
    expect(polygonArea([[0, 4], [3, 0], [0, 0]])).toBe(6);
  });
});

describe("num·r2", () => {
  it("빼기 기호와 끝의 0", () => {
    expect(num(-2.5)).toBe("−2.5");
    expect(num(1 / 3)).toBe("0.33");
    expect(num(3)).toBe("3");
    expect(num(-0.001)).toBe("0");
    expect(num(2.4999, 1)).toBe("2.5");
  });
  it("r2는 −0을 0으로", () => {
    expect(Object.is(r2(-0.001), 0)).toBe(true);
    expect(r2(1.005)).toBeCloseTo(1, 1);
  });
});

describe("arcPath", () => {
  it("한 바퀴는 반원 두 개, 부채꼴은 닫힌다", () => {
    expect(arcPath([0, 0], 10, 0, 2 * Math.PI).match(/A/g)?.length).toBe(2);
    expect(arcPath([0, 0], 10, 0, Math.PI / 2, true).endsWith("Z")).toBe(true);
  });
});
