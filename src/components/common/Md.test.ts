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

  it("빈칸으로 떨어진 수식은 묶지 않는다", () => {
    expect(html("높이 $h$ 와 밑변")).not.toContain("whitespace-nowrap");
    expect(html("$x = 3$")).not.toContain("whitespace-nowrap");
  });

  it("한 줄에 여러 수식이 붙어 있으면 각각 묶는다", () => {
    const out = html("높이는 $-1$과 $1$ 사이, 주기는 $2\\pi$예요.");
    expect(out.match(/whitespace-nowrap/g)?.length).toBe(2);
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

  it("여러 줄 글(Md)도 같은 규칙", () => {
    const out = renderToStaticMarkup(Md({ children: "첫 줄 $a$의 값\n둘째 줄 $b$를 봐요" }));
    expect(out.match(/whitespace-nowrap/g)?.length).toBe(2);
    expect(out).toContain("<br/>둘째 줄 ");
  });
});
