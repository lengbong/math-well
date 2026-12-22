import { describe, expect, it } from "vitest";
import { finalSound, josa, josaTail } from "./format";

describe("조사: 화면에 실제로 쓰이는 끝", () => {
  it("수·좌표·비", () => {
    expect(josa(5, "이/가")).toBe("5가");
    expect(josa(13, "이/가")).toBe("13이");
    expect(josa("3.5", "은/는")).toBe("3.5는");
    expect(josa(10, "을/를")).toBe("10을");
    expect(josa("(5, 3)", "과/와")).toBe("(5, 3)과");
    expect(josa("2 : 1", "으로/로")).toBe("2 : 1로");
    expect(josa(9, "이라/라")).toBe("9라");
  });
  it("식과 LaTeX", () => {
    expect(josa("x + 3", "을/를")).toBe("x + 3을");
    expect(josa("y = 2x - 1", "과/와")).toBe("y = 2x - 1과");
    expect(josa("y = 2x", "과/와")).toBe("y = 2x와");
    expect(josaTail("2²", "은/는")).toBe("은");
    expect(josaTail("y = x^{2}", "과/와")).toBe("과");
    expect(josaTail("y = 2^{x - 2}", "과/와")).toBe("과");
    expect(josaTail("y = \\frac{3}{4}", "과/와")).toBe("과");
    expect(josaTail("-\\frac{1}{2}", "과/와")).toBe("과");
    expect(finalSound("90^\\circ")).toBe("none");
    expect(finalSound("90^{\\circ}")).toBe("none");
  });
});
