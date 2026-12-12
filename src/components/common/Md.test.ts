import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Md, MdInline } from "./Md";

// 상태 없는 컴포넌트라 바로 불러 그린다
const html = (text: string, glue?: boolean) => renderToStaticMarkup(MdInline({ children: text, glue }));
describe("수식과 붙은 말 묶기", () => {
  it("수식 바로 뒤의 조사를 수식과 한 덩어리로 묶는다", () => {
    const out = html("양수 $a$의 제곱근은 두 개예요");
    expect(out).toContain('양수 <span class="whitespace-nowrap"><span><span class="katex">');
    expect(out).toMatch(/<\/span>의<\/span> 제곱근은 두 개예요$/);
  });

  it("빈칸으로 떨어진 말은 식에 붙이지 않는다", () => {
    expect(html("높이 $h$ 와 밑변")).toMatch(/^높이 <span class="whitespace-nowrap"><span><span class="katex">.*<\/span><\/span> 와 밑변$/);
  });

  it("짧은 식 하나도 묶어서 식 속 연산 기호 뒤에서 갈라지지 않게", () => {
    expect(html("$a + b = c$")).toMatch(/^<span class="whitespace-nowrap">/);
    expect(html("$x^2 + 5x + 6 = (x + 2)(x + 3)$")).not.toContain("whitespace-nowrap");
  });

  it("수와 단위는 갈라지지 않게: 글 속 \"5 m\", 식 뒤의 \" cm\"", () => {
    expect(html("길이는 5 m예요")).toBe("길이는 5\u00a0m예요");
    const out = html("한 변이 $5$ cm인 정사각형");
    expect(out).toMatch(/^한 변이 <span class="whitespace-nowrap"><span><span class="katex">/);
    expect(out).toMatch(/<\/span>\u00a0cm인<\/span> 정사각형$/);
    expect(html("$x$ 와 $y$")).not.toContain("\u00a0");
  });

  it("한 줄에 여러 식이 있으면 각각 묶는다", () => {
    const out = html("높이는 $-1$과 $1$ 사이, 주기는 $2\\pi$예요.");
    expect(out.match(/whitespace-nowrap/g)?.length).toBe(3);
    expect(out).toContain("</span>과</span> ");
    expect(out).toContain("</span>예요.</span>");
  });

  it("너무 긴 식에 붙은 말은 묶지 않는다(좁은 칸에서 넘치지 않게)", () => {
    expect(html("그래서 $x^2 + 5x + 6 = (x + 2)(x + 3)$이에요")).not.toContain("whitespace-nowrap");
  });

  it("앞에 붙은 말·뒤에 붙은 문장부호도 같은 덩어리", () => {
    const out = html("넓이 = 가로$\\times$세로예요.");
    expect(out.match(/whitespace-nowrap/g)?.length).toBe(1);
    expect(out).toMatch(/^넓이 = <span class="whitespace-nowrap">가로<span><span class="katex">/);
    expect(out).toMatch(/<\/span>세로예요\.<\/span>$/);
  });

  it("굵게 속 수식도 묶고, 글자는 그대로 남는다", () => {
    const out = html("**양수 $a$의 제곱근**은 두 개");
    expect(out).toContain('<strong class="font-semibold">양수 <span class="whitespace-nowrap">');
    expect(out.replace(/<span class="katex">.*?<\/span><\/span><\/span>/g, "A").replace(/<[^>]+>/g, "")).toBe("양수 A의 제곱근은 두 개");
  });

  it("glue={false}이면 묶지 않는다(말풍선처럼 줄 나눌 곳을 따로 정하는 곳)", () => {
    expect(html("양수 $a$의 제곱근", false)).not.toContain("whitespace-nowrap");
  });

  it("긴 식 바로 뒤의 쉼표·마침표는 식 안으로(다음 줄 맨 앞에 혼자 떨어지지 않게)", () => {
    const tex = (out: string) => [...out.matchAll(/<annotation encoding="application\/x-tex">([^<]*)<\/annotation>/g)].map((m) => m[1]);
    const long = html("$x^2 + 5x + 6 = (x + 2)(x + 3)$, 그래서 $2 \\times 3 + 3 \\times 5 + 2 \\times 5 = 31$.");
    expect(tex(long)).toEqual(["x^2 + 5x + 6 = (x + 2)(x + 3),", "2 \\times 3 + 3 \\times 5 + 2 \\times 5 = 31."]);
    expect(long).toMatch(/<\/span> 그래서 /);
    // 짧은 식은 쉼표와 함께 묶이니 글자 쉼표 그대로
    const short = html("$a + b = c$, 끝");
    expect(tex(short)).toEqual(["a + b = c"]);
    expect(short).toMatch(/<\/span>,<\/span> 끝$/);
    // 느낌표(계승으로 읽힌다)·빈칸 없이 이어지는 말은 그대로
    expect(tex(html("$x^2 + 5x + 6 = (x + 2)(x + 3)$! 그리고 $x^2 + 5x + 6 = (x + 2)(x + 3)$,이"))).toEqual([
      "x^2 + 5x + 6 = (x + 2)(x + 3)",
      "x^2 + 5x + 6 = (x + 2)(x + 3)",
    ]);
    // glue={false}(말풍선)는 bubbleChunks가 따로 다룬다
    expect(tex(html("$x^2 + 5x + 6 = (x + 2)(x + 3)$, 끝", false))).toEqual(["x^2 + 5x + 6 = (x + 2)(x + 3)"]);
  });

  it("여러 줄 글(Md)도 같은 규칙", () => {
    const out = renderToStaticMarkup(Md({ children: "첫 줄 $a$의 값\n둘째 줄 $b$를 봐요" }));
    expect(out.match(/whitespace-nowrap/g)?.length).toBe(2);
    expect(out).toContain("<br/>둘째 줄 ");
  });
});
