import { describe, expect, it } from "vitest";
import { mdToSpeech, readingTimeMs, speakableUntil, splitForSpeech, texToSpeech } from "./speech";

describe("texToSpeech", () => {
  it("분수는 '분모분의 분자'로 읽는다", () => {
    expect(texToSpeech("\\frac{2}{3}")).toBe("3분의 2");
    expect(texToSpeech("\\dfrac{7}{20}")).toBe("20분의 7");
  });

  it("비 기호는 '대', 나눗셈·곱셈은 말로", () => {
    expect(texToSpeech("2 : 3")).toBe("2 대 3");
    expect(texToSpeech("3 \\div 4")).toBe("3 나누기 4");
    expect(texToSpeech("0.75 \\times 100")).toBe("0.75 곱하기 100");
  });

  it("등호는 앞말의 받침에 맞춰 은/는", () => {
    expect(texToSpeech("3 \\div 4 = \\frac{3}{4}")).toBe("3 나누기 4는 4분의 3");
    expect(texToSpeech("6 \\div 9 = \\frac{2}{3}")).toBe("6 나누기 9는 3분의 2");
    expect(texToSpeech("2 \\div 3 = 0.67")).toBe("2 나누기 3은 0.67");
    expect(texToSpeech("\\frac{7}{20} \\times 100 = 35")).toBe("20분의 7 곱하기 100은 35");
  });

  it("글자 명령(\\text)과 괄호는 내용만 남긴다", () => {
    expect(texToSpeech("(\\text{비율}) = (\\text{비교하는 양}) \\div (\\text{기준량})")).toBe("비율은 비교하는 양 나누기 기준량");
  });

  it("퍼센트·제곱·환경·줄바꿈", () => {
    expect(texToSpeech("75\\%")).toBe("75 퍼센트");
    expect(texToSpeech("3^2")).toBe("3의 제곱");
    expect(texToSpeech("\\begin{gathered} a \\\\ b \\end{gathered}")).toBe("a, b");
  });

  it("더하기·빼기", () => {
    expect(texToSpeech("2 + 3")).toBe("2 더하기 3");
    expect(texToSpeech("5 - 2")).toBe("5 빼기 2");
  });
});

describe("mdToSpeech", () => {
  it("굵게·수식 표시를 지우고 수식은 읽기로, 조사는 붙여 둔다", () => {
    expect(mdToSpeech("$2 : 3$은 **다른 비**예요.")).toBe("2 대 3은 다른 비예요.");
    expect(mdToSpeech("소수로는 약 $0.67$이에요")).toBe("소수로는 약 0.67이에요.");
  });

  it("목록과 줄바꿈은 문장으로 이어 붙인다", () => {
    expect(mdToSpeech("이렇게도 읽어요.\n\n- 3에 대한 2의 비\n- 2와 3의 비")).toBe("이렇게도 읽어요. 3에 대한 2의 비. 2와 3의 비.");
  });

  it("보기 번호·기호·물결은 읽기 좋게", () => {
    expect(mdToSpeech("(가)가 더 진해요")).toBe("가가 더 진해요.");
    expect(mdToSpeech("(가)는 $3 \\div 2$")).toBe("가는 3 나누기 2.");
    expect(mdToSpeech("기호 : 의 오른쪽")).toBe("기호 쌍점의 오른쪽.");
    expect(mdToSpeech("'~에 대한'이 붙은 쪽")).toBe("' 에 대한'이 붙은 쪽.");
    expect(mdToSpeech("35%예요")).toBe("35 퍼센트예요.");
    expect(mdToSpeech("몇 %일까요?")).toBe("몇 퍼센트일까요?");
    expect(mdToSpeech("분수로 3/4처럼 써도 돼요")).toBe("분수로 4분의 3처럼 써도 돼요.");
    expect(mdToSpeech("비율 = 비교하는 양 ÷ 기준량")).toBe("비율은 비교하는 양 나누기 기준량.");
    expect(mdToSpeech("12 ÷ 4 × 2")).toBe("12 나누기 4 곱하기 2.");
  });

  it("짝 없는 별표·달러(잘린 조각)는 지운다", () => {
    expect(mdToSpeech("**비율은")).toBe("비율은.");
    expect(mdToSpeech("나눗셈이에요.** $")).toBe("나눗셈이에요.");
  });

  it("$나 \\가 남지 않는다", () => {
    const out = mdToSpeech("비율은 $\\frac{2}{3}$이고 $(\\text{자연수}) \\div (\\text{자연수})$의 몫");
    expect(out).not.toMatch(/[$\\{}]/);
  });
});

describe("splitForSpeech", () => {
  it("문장마다 자른다", () => {
    expect(splitForSpeech("안녕하세요. 오늘은 비를 배워요! 준비됐나요?")).toEqual(["안녕하세요.", "오늘은 비를 배워요!", "준비됐나요?"]);
  });

  it("너무 긴 문장은 쉼표에서 다시 자른다", () => {
    const long = Array.from({ length: 6 }, (_, i) => `조각 ${i}번은 꽤 길게 늘어놓은 말이에요`).join(", ") + ".";
    const parts = splitForSpeech(long, 60);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= 60)).toBe(true);
    expect(parts.join(" ")).toBe(long);
  });

  it("빈 글은 조각이 없다", () => {
    expect(splitForSpeech("   ")).toEqual([]);
  });
});

describe("speakableUntil", () => {
  it("마지막으로 끝난 문장까지", () => {
    const t = "비율은 나눗셈이에요. 그래서 2 나";
    expect(t.slice(0, speakableUntil(t, 0))).toBe("비율은 나눗셈이에요.");
  });

  it("소수점에서는 자르지 않는다", () => {
    const t = "소수로 0.75";
    expect(speakableUntil(t, 0)).toBe(0);
  });

  it("열린 수식 안에서는 자르지 않는다", () => {
    const t = "식은 $3. 4";
    expect(speakableUntil(t, 0)).toBe(0);
    const u = "식은 $3 \\div 4$예요. 다음";
    expect(u.slice(0, speakableUntil(u, 0))).toBe("식은 $3 \\div 4$예요.");
  });

  it("이미 읽은 자리 뒤에서만 찾는다", () => {
    const t = "하나. 둘. 셋";
    const first = speakableUntil(t, 0);
    expect(speakableUntil(t, first)).toBe(first);
    expect(speakableUntil(t + ".", first)).toBe(t.length + 1);
  });
});

describe("readingTimeMs", () => {
  it("짧아도 최소 시간, 길면 늘어난다", () => {
    expect(readingTimeMs("네")).toBe(1200);
    expect(readingTimeMs("가".repeat(40))).toBeGreaterThan(readingTimeMs("가".repeat(10)));
    expect(readingTimeMs("가".repeat(40), 2)).toBeLessThan(readingTimeMs("가".repeat(40), 1));
  });
});
