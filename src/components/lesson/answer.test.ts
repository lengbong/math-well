import { describe, expect, it } from "vitest";
import { closeEnough, parseNumeric } from "./answer";

/** QuestionCard가 숫자 답을 채점하는 방식 그대로: 읽을 수 없으면 null, 아니면 맞았는지 */
function grade(input: string, answer: number, opts: { unit?: string; tolerance?: number } = {}) {
  const v = parseNumeric(input, opts.unit);
  return v === null ? null : closeEnough(v, answer, opts.tolerance);
}

describe("parseNumeric: 문서에 적힌 입력 형식", () => {
  it.each([
    ["3/4", 0.75],
    ["1 1/2", 1.5],
    ["0.75", 0.75],
    ["-2", -2],
    ["1,200", 1200],
    ["+5", 5],
    ["(-3)", -3],
    ["0", 0],
    ["42", 42],
    ["1,234,567", 1234567],
    ["1,200.5", 1200.5],
  ])("%j → %d", (input, expected) => {
    expect(parseNumeric(input)).toBe(expected);
  });

  it("단위를 붙여 써도 읽는다", () => {
    expect(parseNumeric("75%", "%")).toBe(75);
    expect(parseNumeric("35 %", "%")).toBe(35);
    expect(parseNumeric("12cm", "cm")).toBe(12);
    expect(parseNumeric("1,200원", "원")).toBe(1200);
    expect(parseNumeric("3/4 L", "L")).toBe(0.75);
    expect(parseNumeric("60km/h", "km/h")).toBe(60);
  });

  it("단위가 있는 문제에서 단위를 빼고 써도 읽는다", () => {
    expect(parseNumeric("75", "%")).toBe(75);
    expect(parseNumeric("-2.5", "cm")).toBe(-2.5);
  });

  it("단위만 쓰면 수가 아니다", () => {
    expect(parseNumeric("%", "%")).toBeNull();
    expect(parseNumeric(" cm ", "cm")).toBeNull();
  });
});

describe("parseNumeric: 분수", () => {
  it("음의 분수", () => {
    expect(parseNumeric("-3/4")).toBe(-0.75);
    expect(parseNumeric("(-1/2)")).toBe(-0.5);
    expect(parseNumeric("3/-4")).toBe(-0.75);
  });

  it("대분수의 부호는 전체에 걸린다: -2 3/4 = -(2 + 3/4)", () => {
    expect(parseNumeric("-2 3/4")).toBe(-2.75);
    expect(parseNumeric("-1 1/2")).toBe(-1.5);
  });

  it("가분수와 약분하지 않은 분수도 같은 값이다", () => {
    expect(parseNumeric("6/8")).toBe(0.75);
    expect(parseNumeric("7/2")).toBe(3.5);
    expect(parseNumeric("0/5")).toBe(0);
  });

  it("분자·분모가 소수여도 읽는다", () => {
    expect(parseNumeric("1.5/3")).toBe(0.5);
  });

  it("분모가 0이면 읽지 않는다", () => {
    expect(parseNumeric("1/0")).toBeNull();
    expect(parseNumeric("1 1/0")).toBeNull();
    expect(parseNumeric("3/0.0")).toBeNull();
  });
});

describe("parseNumeric: 공백·부호·괄호", () => {
  it("앞뒤 공백과 분수 기호 둘레의 공백을 봐준다", () => {
    expect(parseNumeric("  3/4  ")).toBe(0.75);
    expect(parseNumeric("3 / 4")).toBe(0.75);
    expect(parseNumeric("\t12\n")).toBe(12);
  });

  it("대분수의 자연수와 분수 사이 공백이 여러 칸이어도 읽는다", () => {
    expect(parseNumeric("1   1/2")).toBe(1.5);
    expect(parseNumeric("2 1 / 4")).toBe(2.25);
  });

  it("전각 공백(한글 자판의 넓은 빈칸)도 공백으로 본다", () => {
    expect(parseNumeric("　3/4　")).toBe(0.75);
    expect(parseNumeric("1　1/2")).toBe(1.5);
  });

  it("유니코드 빼기 기호(−, –)를 음의 부호로 읽는다", () => {
    expect(parseNumeric("−2")).toBe(-2);
    expect(parseNumeric("–3/4")).toBe(-0.75);
    expect(parseNumeric("(−3)")).toBe(-3);
  });

  it("양의 부호와 괄호", () => {
    expect(parseNumeric("+ 5")).toBe(5);
    expect(parseNumeric("(+5)")).toBe(5);
    expect(parseNumeric("( -3 )")).toBe(-3);
    expect(parseNumeric("(3/4)")).toBe(0.75);
    expect(parseNumeric("+3/4")).toBe(0.75);
  });

  it("소수점으로 시작하거나 끝나는 수", () => {
    expect(parseNumeric(".5")).toBe(0.5);
    expect(parseNumeric("5.")).toBe(5);
    expect(parseNumeric("-.25")).toBe(-0.25);
  });
});

describe("parseNumeric: 전각 숫자·기호", () => {
  it.each([
    ["３/４", 0.75],
    ["－２", -2],
    ["１，２００", 1200],
    ["（－３）", -3],
    ["１　１/２", 1.5],
  ])("%s → %d", (raw, v) => {
    expect(parseNumeric(raw)).toBeCloseTo(v);
  });
  it("전각으로 쓴 단위도 떼어 낸다", () => {
    expect(parseNumeric("７５％", "%")).toBe(75);
  });
});

describe("parseNumeric: 수로 읽을 수 없는 것은 null", () => {
  it.each([
    "",
    "   ",
    "abc",
    "삼",
    "3x",
    "x=3",
    "1/2/3",
    "1.2.3",
    "--2",
    "1 2",
    "/",
    "3/",
    "/4",
    ".",
    "-",
    "+",
    "()",
    "( )",
    "Infinity",
    "NaN",
    "3+4",
    "2*3",
  ])("%j", (input) => {
    expect(parseNumeric(input)).toBeNull();
  });

  it("문제의 단위와 다른 글자가 붙으면 읽지 않는다", () => {
    expect(parseNumeric("12cm", "m")).toBeNull();
    expect(parseNumeric("12kg", "cm")).toBeNull();
  });

  it("읽은 값은 언제나 유한한 수다", () => {
    for (const s of ["3/4", "1 1/2", "-2", "1,200", "0.0001", "999999999"]) {
      expect(Number.isFinite(parseNumeric(s))).toBe(true);
    }
  });
});

describe("closeEnough", () => {
  it("오차 0이어도 부동소수 오차는 봐준다", () => {
    expect(closeEnough(0.1 + 0.2, 0.3)).toBe(true);
    expect(closeEnough(1 / 3, 1 - 2 / 3)).toBe(true);
    expect(closeEnough(1.1 * 3, 3.3)).toBe(true);
  });

  it("오차 0이면 조금만 달라도 틀린다", () => {
    expect(closeEnough(0.33, 1 / 3)).toBe(false);
    expect(closeEnough(0.3333, 1 / 3)).toBe(false);
    expect(closeEnough(3.14, Math.PI)).toBe(false);
    expect(closeEnough(1_000_001, 1_000_000)).toBe(false);
    expect(closeEnough(0.001, 0)).toBe(false);
  });

  it("허용 오차 안이면 맞고, 경계도 맞다", () => {
    expect(closeEnough(3.14, Math.PI, 0.01)).toBe(true);
    expect(closeEnough(3.1, Math.PI, 0.01)).toBe(false);
    expect(closeEnough(2.5, 3, 0.5)).toBe(true);
    expect(closeEnough(3.5, 3, 0.5)).toBe(true);
    expect(closeEnough(2.4, 3, 0.5)).toBe(false);
  });

  it("부호가 다르면 틀린다", () => {
    expect(closeEnough(2, -2)).toBe(false);
    expect(closeEnough(-0.75, 0.75)).toBe(false);
  });

  it("0과 -0은 같다", () => {
    expect(closeEnough(-0, 0)).toBe(true);
  });

  it("NaN은 어떤 답과도 같지 않다", () => {
    expect(closeEnough(NaN, 0)).toBe(false);
    expect(closeEnough(NaN, 1, 100)).toBe(false);
  });
});

describe("채점(읽기 + 비교)", () => {
  it("정답이 3/4일 때 같은 값을 쓰는 여러 방법이 모두 맞다", () => {
    for (const s of ["3/4", "0.75", "6/8", " 3 / 4 ", ".75", "+3/4", "(3/4)", "75/100"]) {
      expect(grade(s, 3 / 4), s).toBe(true);
    }
  });

  it("정답이 1/3일 때 분수로 쓰면 맞고, 끊은 소수는 틀린다", () => {
    expect(grade("1/3", 1 / 3)).toBe(true);
    expect(grade("2/6", 1 / 3)).toBe(true);
    expect(grade("0.33", 1 / 3)).toBe(false);
    expect(grade("0.33", 1 / 3, { tolerance: 0.01 })).toBe(true);
  });

  it("정답이 대분수 값일 때", () => {
    expect(grade("1 1/2", 1.5)).toBe(true);
    expect(grade("3/2", 1.5)).toBe(true);
    expect(grade("1.5", 1.5)).toBe(true);
    expect(grade("11/2", 1.5)).toBe(false); // 띄어 쓰지 않으면 2분의 11
  });

  it("음수 답", () => {
    expect(grade("-3", -3)).toBe(true);
    expect(grade("(-3)", -3)).toBe(true);
    expect(grade("−3", -3)).toBe(true);
    expect(grade("3", -3)).toBe(false);
    expect(grade("+3", -3)).toBe(false);
  });

  it("쉼표를 넣은 큰 수와 단위", () => {
    expect(grade("1,200", 1200)).toBe(true);
    expect(grade("1200원", 1200, { unit: "원" })).toBe(true);
    expect(grade("35%", 35, { unit: "%" })).toBe(true);
    expect(grade("0.35", 35, { unit: "%" })).toBe(false);
  });

  it("읽을 수 없는 답은 오답이 아니라 '읽을 수 없음'이다", () => {
    expect(grade("모르겠어요", 3)).toBeNull();
    expect(grade("", 0)).toBeNull();
  });
});
