import { describe, expect, it } from "vitest";
import { C } from "./palette";
import { layoutTex, measureTex, type TexGlyph, type TexItem, type TexPoly } from "./tex";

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

describe("벡터 화살표", () => {
  const S = 20;
  const arrows = (src: string) => layoutTex(src, S).items.filter((i): i is TexPoly => i.k === "poly");
  /** 화살표가 차지하는 자리(선 굵기까지). up·low는 기준선에서 위로 */
  const span = (a: TexPoly) => {
    const xs = a.points.map((p) => p[0]);
    const ys = a.points.map((p) => -p[1]);
    return { left: Math.min(...xs) - a.w / 2, right: Math.max(...xs) + a.w / 2, up: Math.max(...ys) + a.w / 2, low: Math.min(...ys) - a.w / 2 };
  };

  it("\\vec: 글자 가운데 위에 하나, 기울어진 글자는 KaTeX만큼 오른쪽으로", () => {
    for (const [ch, skew] of [["a", 0], ["n", 0], ["u", 0.028], ["p", 0.083], ["A", 0.139]] as const) {
      const [a, ...rest] = arrows(`\\vec{${ch}}`);
      expect(rest).toEqual([]);
      const s = span(a);
      expect((s.left + s.right) / 2 / S).toBeCloseTo(measureTex(ch, S).width / 2 / S + skew, 2);
      expect((s.right - s.left) / S).toBeCloseTo(0.471, 1);
      expect(s.low).toBeGreaterThan(measureTex(ch, S).height); // 글자에 닿지 않는다
    }
  });
  it("\\vec 때문에 너비·기준선은 그대로, 높이는 화살표까지", () => {
    for (const ch of ["a", "b", "n"]) {
      const v = layoutTex(`\\vec{${ch}}`, S);
      const m = measureTex(ch, S);
      expect(v.w).toBeCloseTo(m.width, 6);
      expect(v.d).toBeCloseTo(m.depth, 6);
      expect(v.h).toBeCloseTo(span(arrows(`\\vec{${ch}}`)[0]).up, 6);
    }
    expect(measureTex("\\vec{b}", S).height).toBeGreaterThan(measureTex("\\vec{a}", S).height);
  });
  it("\\overrightarrow: 글자 전체 너비를 덮는다", () => {
    const body = measureTex("AB", S);
    const box = layoutTex("\\overrightarrow{AB}", S);
    const s = span(arrows("\\overrightarrow{AB}")[0]);
    expect(box.w).toBeCloseTo(body.width, 6);
    expect(s.left).toBeCloseTo(0, 6);
    expect(s.right).toBeCloseTo(box.w, 6);
    expect(s.low).toBeGreaterThanOrEqual(body.height - 1e-9);
    expect(box.h).toBeGreaterThanOrEqual(s.up - 1e-9);
    // 한 글자여도 화살표 모양이 남는 너비(그 가운데에 글자)
    expect(measureTex("\\overrightarrow{A}", S).width).toBeCloseTo(0.888 * S, 6);
  });
  it("크기에 비례한다", () => {
    for (const src of ["\\vec{a}", "\\overrightarrow{AB}"]) {
      expect(measureTex(src, 40).height).toBeCloseTo(2 * measureTex(src, 20).height, 6);
      expect(measureTex(src, 40).width).toBeCloseTo(2 * measureTex(src, 20).width, 6);
    }
  });
  it("\\textcolor는 화살표까지 칠한다", () => {
    for (const src of ["\\textcolor{function}{\\vec{a}}", "\\textcolor{function}{\\overrightarrow{AB}}"]) {
      expect(layoutTex(src, S).items.every((i) => i.color === C.function)).toBe(true);
    }
    expect(arrows("\\vec{a} + \\textcolor{bad}{\\vec{b}}").map((a) => a.color === C.bad)).toEqual([false, true]);
  });
  it("첨자는 화살표가 없는 글자에 붙인 높이 그대로, 위첨자는 화살표 끝을 비켜 선다", () => {
    const last = (src: string) => glyphs(layoutTex(src, S).items).at(-1)!;
    expect(last("\\vec{a}_1").y).toBeCloseTo(last("a_1").y, 6);
    expect(last("\\vec{a}_1").x).toBeCloseTo(last("a_1").x, 6);
    expect(last("\\textcolor{bad}{\\vec{b}}^2").y).toBeCloseTo(last("b^2").y, 6);
    for (const ch of ["a", "b", "p"]) expect(last(`\\vec{${ch}}^2`).x).toBeGreaterThan(span(arrows(`\\vec{${ch}}^2`)[0]).right);
    expect(measureTex("\\vec{a}_1", S).height).toBeCloseTo(measureTex("\\vec{a}", S).height, 6);
  });
  it("|…| · 분수 · 큰 괄호 · 근호 안에서도 이웃과 겹치지 않는다", () => {
    const frac = layoutTex("\\frac{\\vec{a}}{|\\vec{b}|}", S);
    const bar = frac.items.find((i) => i.k === "rule")!;
    const [num, den] = frac.items.filter((i): i is TexPoly => i.k === "poly").map(span);
    const barY = bar.k === "rule" ? -bar.y : 0;
    expect(num.low).toBeGreaterThan(barY);
    expect(den.up).toBeLessThan(barY - 0.03 * S);
    expect(frac.h).toBeCloseTo(num.up, 6);
    const lr = layoutTex("\\left|\\overrightarrow{AB}\\right|", S);
    expect(lr.h).toBeGreaterThanOrEqual(span(lr.items.find((i): i is TexPoly => i.k === "poly")!).up);
    const abs = layoutTex("|\\vec{b}|", S);
    const s = span(abs.items.find((i): i is TexPoly => i.k === "poly")!);
    const [l, , r] = glyphs(abs.items);
    expect(s.left).toBeGreaterThan(l.x + 0.139 * S); // 막대는 글자 칸(0.278em) 한가운데
    expect(s.right).toBeLessThan(r.x + 0.139 * S);
    const [root, a] = layoutTex("\\sqrt{\\vec{a}}", S).items.filter((i): i is TexPoly => i.k === "poly");
    expect(span(a).up).toBeLessThan(span(root).up - root.w);
  });
  it("인자가 없으면 오류", () => {
    expect(() => layoutTex("\\vec", S)).toThrow("인자");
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
