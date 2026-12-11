import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { coordWindow, plotPath } from "./coord";
import { Brace, Label, MathLabel, type LabelProps } from "./svg";

const draw = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement("svg", null, el));
/** Label 요소 — 글은 children 칸으로(createElement의 셋째 인자로는 LabelProps 타입이 맞지 않는다) */
const label = (props: LabelProps) => createElement(Label, props);

describe("글자 규칙", () => {
  it("18보다 작은 글자는 오류", () => {
    expect(() => draw(label({ x: 0, y: 0, size: 14, children: "작다" }))).toThrow("너무 작아요");
    expect(() => draw(createElement(MathLabel, { tex: "x", x: 0, y: 0, size: 16 }))).toThrow("너무 작아요");
  });
  it("Label에 수식을 쓰면 오류", () => {
    expect(() => draw(label({ x: 0, y: 0, children: "$x$" }))).toThrow("MathLabel");
    expect(() => draw(label({ x: 0, y: 0, children: "\\frac{1}{2}" }))).toThrow("MathLabel");
  });
  it("MathLabel은 <text> 없이 글자만, 숫자 좌표", () => {
    const html = draw(createElement(MathLabel, { tex: "y = \\sin x", x: 100, y: 50 }));
    expect(html).not.toMatch(/NaN|Infinity|foreignObject/);
    expect(html).toContain("sin");
  });
  it("Brace의 끝은 from→to의 오른쪽(왼→오면 아래)", () => {
    const html = draw(createElement(Brace, { from: [0, 100], to: [200, 100], depth: 12 }));
    const ys = [...html.matchAll(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]));
    expect(Math.max(...ys)).toBeCloseTo(112);
  });
});

describe("coordWindow·plotPath", () => {
  it("equal이면 가로·세로 1의 길이가 같고 네모 가운데에", () => {
    const W = coordWindow({ x: [0, 4], y: [0, 2], box: [0, 0, 400, 400], equal: true });
    expect(W.ux).toBe(W.uy);
    expect(W.ux).toBe(100);
    expect(W.top).toBe(100);
    expect(W.Y(2)).toBe(100);
    expect(W.Y(0)).toBe(300);
  });
  it("정의되지 않는 곳에서는 선을 끊는다", () => {
    const W = coordWindow({ x: [-2, 2], y: [-4, 4], box: [0, 0, 400, 400] });
    const d = plotPath(W, (x) => 1 / x);
    expect(d.match(/M/g)?.length).toBe(2);
    expect(d).not.toMatch(/NaN|Infinity/);
  });
});
