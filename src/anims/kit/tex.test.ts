import { describe, expect, it } from "vitest";
import { layoutTex, measureTex, type TexGlyph, type TexItem } from "./tex";

const glyphs = (items: TexItem[]) => items.filter((i): i is TexGlyph => i.k === "g");
const finite = (items: TexItem[]) =>
  items.every((i) =>
    i.k === "g" ? [i.x, i.y, i.size].every(Number.isFinite) : i.k === "rule" ? [i.x1, i.x2, i.y, i.w].every(Number.isFinite) : i.points.flat().every(Number.isFinite),
  );

describe("layoutTex", () => {
  it("위첨자는 작고 위에 있다", () => {
    const g = glyphs(layoutTex("x^2", 24).items);
    expect(g.map((i) => i.ch)).toEqual(["x", "2"]);
    expect(g[1].size).toBeLessThan(24);
    expect(g[1].y).toBeLessThan(g[0].y);
    expect(g[0].font).toBe("math"); // 변수는 기울임
    expect(g[1].font).toBe("main"); // 수는 바로 선 글자
  });
  it("분수: 분자는 막대 위, 분모는 막대 아래", () => {
    const box = layoutTex("\\frac{2}{3}", 24);
    const rule = box.items.find((i) => i.k === "rule");
    expect(rule).toBeDefined();
    const [n, d] = glyphs(box.items);
    expect(n.ch).toBe("2");
    expect(d.ch).toBe("3");
    expect(n.y).toBeLessThan(rule!.k === "rule" ? rule!.y : 0);
    expect(d.y).toBeGreaterThan(rule!.k === "rule" ? rule!.y : 0);
  });
  it("공집합 기호는 ∅ 한 글자", () => {
    for (const src of ["\\emptyset", "\\varnothing", "A \\cap B = \\emptyset"]) {
      const box = layoutTex(src, 24);
      expect(glyphs(box.items).some((g) => g.ch === "∅")).toBe(true);
      expect(finite(box.items)).toBe(true);
    }
  });
  it("빼기는 진짜 빼기 기호, 한글 옆 공백은 남는다", () => {
    expect(glyphs(layoutTex("-1", 24).items)[0].ch).toBe("−");
    const spaced = measureTex("한 주기 2\\pi", 20).width;
    const tight = measureTex("한주기2\\pi", 20).width;
    expect(spaced).toBeGreaterThan(tight);
  });
  it("거듭제곱근: 지수는 작게 근호 왼쪽 위, 근호와 본체보다 왼쪽", () => {
    const box = layoutTex("\\sqrt[3]{64}", 24);
    const g = glyphs(box.items);
    const idx = g.find((i) => i.ch === "3")!;
    const six = g.find((i) => i.ch === "6")!;
    expect(idx.size).toBeLessThan(24);
    expect(idx.x).toBeLessThan(six.x);
    expect(idx.y).toBeLessThan(six.y); // 위
    const poly = box.items.find((i) => i.k === "poly");
    expect(poly && poly.k === "poly" && idx.x).toBeGreaterThan(0);
    expect(finite(box.items)).toBe(true);
    // 지수가 넓으면 근호가 오른쪽으로 밀려 더 넓다
    expect(measureTex("\\sqrt[10]{2}", 24).width).toBeGreaterThan(measureTex("\\sqrt{2}", 24).width);
    expect(measureTex("\\sqrt[3]{2}", 24).height).toBeGreaterThanOrEqual(measureTex("\\sqrt{2}", 24).height);
  });
  it("\\iff · \\implies 는 겹화살표", () => {
    expect(glyphs(layoutTex("a \\iff b", 24).items).map((i) => i.ch)).toContain("⇔");
    expect(glyphs(layoutTex("a \\implies b", 24).items).map((i) => i.ch)).toContain("⇒");
  });
  it("복잡한 식도 좌표가 모두 수", () => {
    const box = layoutTex("\\left( \\frac{a_{1}^{2}}{\\sqrt{b}} \\right) \\ne \\overline{AB} + \\textcolor{geometry}{\\sin \\theta} \\le 2\\pi", 24);
    expect(finite(box.items)).toBe(true);
    expect(box.w).toBeGreaterThan(0);
  });
  it("팔레트 색은 이름으로", () => {
    const g = glyphs(layoutTex("\\textcolor{bad}{5}", 24).items);
    expect(g[0].color).toContain("--color-bad");
  });
});

describe("빈칸 기호·비스듬한 화살표", () => {
  it("\\square·\\bigcirc는 한글만큼 넓게 잰다(좁게 재면 옆 글자와 겹친다)", () => {
    for (const src of ["\\square", "\\bigcirc", "□"]) expect(measureTex(src, 20).width).toBeCloseTo(0.95 * 20, 1);
    expect(glyphs(layoutTex("\\square + 3", 20).items).map((g) => g.ch)).toEqual(["□", "+", "3"]);
  });
  it("\\nearrow·\\searrow도 쓸 수 있다", () => {
    expect(glyphs(layoutTex("x \\nearrow", 20).items).map((g) => g.ch)).toEqual(["x", "↗"]);
    expect(glyphs(layoutTex("y \\searrow", 20).items).map((g) => g.ch)).toEqual(["y", "↘"]);
  });
});

describe("잘못 쓴 수식은 개발 중에 오류", () => {
  it.each([
    ["\\unknowncmd x", "모르는 명령"],
    ["$x$", "$"],
    ["\\text{a \\times b}", "\\text"],
    ["x^^2", "첨자"],
    ["\\frac{1}{2", "}"],
    ["\\textcolor{purple}{x}", "팔레트"],
    ["\\sqrt[3{x}", "]"],
  ])("%s", (src, msg) => {
    expect(() => layoutTex(src, 24)).toThrow(msg);
  });
});
