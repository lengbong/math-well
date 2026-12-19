import { describe, expect, it } from "vitest";
import { captionLength, chapterAt, chapterEnd, ease, lerpPoints, pulse, readSeconds, restTime, seg, stagger } from "./time";

describe("seg", () => {
  it("구간 앞은 0, 뒤는 1, 가운데는 결을 따른다", () => {
    expect(seg(0, 1, 3)).toBe(0);
    expect(seg(5, 1, 3)).toBe(1);
    expect(seg(2, 1, 3, ease.linear)).toBe(0.5);
    expect(seg(2, 1, 3)).toBeCloseTo(0.5); // inOut은 가운데에서 0.5
    expect(seg(1.5, 1, 3)).toBeLessThan(0.25); // 천천히 출발
  });
  it("길이가 0인 구간은 계단", () => {
    expect(seg(0.99, 1, 1)).toBe(0);
    expect(seg(1, 1, 1)).toBe(1);
  });
  it("음수 구간을 주면 t=0에 이미 끝나 있다(표지에 처음부터 보이기)", () => {
    expect(seg(0, -0.6, -0.1)).toBe(1);
  });
});

describe("ease", () => {
  it("모든 결이 0 → 0, 1 → 1", () => {
    for (const [name, f] of Object.entries(ease)) {
      expect(f(0), name).toBeCloseTo(0);
      expect(f(1), name).toBeCloseTo(1);
    }
  });
  it("back은 1을 살짝 넘었다 돌아온다", () => {
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map(ease.back))).toBeGreaterThan(1);
  });
});

describe("stagger·pulse·lerpPoints", () => {
  it("i번째는 start + gap·i 에 시작한다", () => {
    expect(stagger(2.99, 1, 1, 0.5, 2)).toBe(0);
    expect(stagger(3.5, 1, 1, 0.5, 2)).toBe(1);
  });
  it("pulse는 0 → 1 → 0", () => {
    expect(pulse(1, 1, 0.8)).toBe(0);
    expect(pulse(1.4, 1, 0.8)).toBeCloseTo(1);
    expect(pulse(1.8, 1, 0.8)).toBe(0);
  });
  it("점 개수가 다르면 알려 준다", () => {
    expect(() => lerpPoints([[0, 0]], [[0, 0], [1, 1]], 0.5)).toThrow();
    expect(lerpPoints([[0, 0], [2, 2]], [[2, 0], [4, 6]], 0.5)).toEqual([[1, 0], [3, 4]]);
  });
});

describe("장면 시각", () => {
  const meta = { duration: 12, chapters: [{ at: 0, caption: "a" }, { at: 4, caption: "b" }, { at: 9, caption: "c" }] };
  it("chapterAt은 경계에서 다음 장면", () => {
    expect(chapterAt(meta.chapters, 0)).toBe(0);
    expect(chapterAt(meta.chapters, 3.99)).toBe(0);
    expect(chapterAt(meta.chapters, 4)).toBe(1);
    expect(chapterAt(meta.chapters, 12)).toBe(2);
  });
  it("쉬는 그림은 다음 장면 0.05초 전, 마지막은 duration", () => {
    expect(restTime(meta, 0)).toBeCloseTo(3.95);
    expect(restTime(meta, 1)).toBeCloseTo(8.95);
    expect(restTime(meta, 2)).toBe(12);
    expect(chapterAt(meta.chapters, restTime(meta, 1))).toBe(1);
    expect(chapterEnd(meta, 0)).toBe(4);
    expect(chapterEnd(meta, 2)).toBe(12);
  });
});

describe("자막 읽을 시간", () => {
  it("공백과 꾸밈 기호는 세지 않고, 수식 명령어는 한 글자로 센다", () => {
    expect(captionLength("가 나 다")).toBe(3);
    expect(captionLength("**굵게** 써요")).toBe(4);
    expect(captionLength("넓이는 $\\frac{1}{2}$")).toBe(3 + 3); // x12
    expect(captionLength("$a^2 + b^2$")).toBe(5); // a2+b2
  });
  it("짧은 자막도 2.5초, 긴 자막은 글자 수만큼 늘고 14초를 넘지 않는다", () => {
    expect(readSeconds("짧아요")).toBe(2.5);
    expect(readSeconds("가".repeat(45))).toBeCloseTo(6);
    expect(readSeconds("가".repeat(72))).toBeCloseTo(9);
    expect(readSeconds("가".repeat(500))).toBe(14);
  });
});
