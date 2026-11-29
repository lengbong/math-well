/**
 * 복소수와 그 연산(고1, 공통수학1).
 * ImaginaryPowerChain으로 i를 거듭 곱하면 넷마다 되풀이되는 것을, ComplexProductGrid로 (a + bi)(c + di)를
 * 네 칸으로 펼쳐 i²을 −1로 바꾸는 곱셈과 켤레복소수의 곱을 손으로 해 본다.
 * 복소평면·극형식은 교육과정 밖이라 쓰지 않는다.
 */
import type { Lesson } from "@/content/types";
import type { ImaginaryPowerChainState } from "@/widgets/ImaginaryPowerChain";
import type { ComplexProductGridState } from "@/widgets/ComplexProductGrid";

const chain = (s: unknown): ImaginaryPowerChainState | null =>
  s && typeof s === "object" && "n" in s && "im" in s ? (s as ImaginaryPowerChainState) : null;
const grid = (s: unknown): ComplexProductGridState | null =>
  s && typeof s === "object" && "replaced" in s && "re" in s ? (s as ComplexProductGridState) : null;

const lesson: Lesson = {
  conceptId: "h1-complex-number",

  hook: {
    title: "더해서 10, 곱해서 40인 두 수",
    md: `1545년 이탈리아의 수학자 카르다노는 책 《아르스 마그나》에서 이런 문제를 다뤘어요. "더해서 10, 곱해서 40이 되는 두 수를 찾아라." 실수 중에는 그런 두 수가 없어요. 그런데 그는 $5 + \\sqrt{-15}$와 $5 - \\sqrt{-15}$를 적고, 규칙대로 계산하면 합이 10, 곱이 40이 된다는 것을 보였어요.

제곱해서 음수가 되는 수를 **있다고 치면** 어떻게 될까요? 가장 간단한 것부터 시작해요. 제곱해서 $-1$이 되는 수를 $i$라고 부르기로 해요. 아래에서 $i$를 여러 번 곱해 보세요. 어떤 값들이 나오나요?`,
    widget: { widget: "ImaginaryPowerChain", params: { n: 2, max: 8, table: false } },
  },

  steps: [
    {
      id: "imaginary-unit",
      title: "허수단위 i와 복소수",
      blocks: [
        {
          type: "text",
          md: "실수는 제곱하면 늘 0 이상이라, $x^2 = -1$은 실수 범위에서 해가 없어요. 그래서 제곱하면 $-1$이 되는 새로운 수를 하나 만들고 $i$로 나타내요. 이 $i$를 **허수단위**라고 해요.",
        },
        { type: "math", tex: "i^2 = -1" },
        {
          type: "text",
          md: "실수 $a$, $b$에 대하여 $a + bi$ 꼴의 수를 **복소수**라고 해요. $a$를 **실수부분**, $b$를 **허수부분**이라고 해요. $b = 0$이면 실수이고, $b \\ne 0$이면 **허수**예요. 허수 중에서 $a = 0$인 $3i$, $-i$ 같은 수를 **순허수**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "복소수 $3 - 2i$의 허수부분을 구해 보세요.",
            answer: -2,
            hints: ["$3 - 2i = 3 + (-2)i$로 써 봐요.", "허수부분은 $i$ 앞에 곱해진 실수예요."],
            explain: "$3 - 2i = 3 + (-2)i$라서 실수부분은 3, 허수부분은 $-2$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$3 - 2i$의 허수부분을 $-2i$라고 쓰면 틀려요. 허수부분은 $i$를 뺀 **실수** $-2$예요. 또 실수 5도 $5 + 0i$로 쓸 수 있으니 복소수예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "복소수",
          md: "복소수 $a + bi$ ($a$, $b$는 실수)는 $b = 0$이면 **실수**, $b \\ne 0$이면 **허수**예요. 실수와 허수를 모두 합친 것이 복소수예요.",
        },
      ],
    },
    {
      id: "equal-add-sub",
      title: "서로 같은 복소수, 덧셈과 뺄셈",
      blocks: [
        {
          type: "text",
          md: "두 복소수는 실수부분끼리, 허수부분끼리 **모두** 같을 때만 서로 같다고 해요. 그래서 실수 $x$, $y$에 대하여 $x + yi = 2 - 5i$이면 $x = 2$, $y = -5$예요. 특히 $a + bi = 0$이면 $a = 0$, $b = 0$이에요.",
        },
        {
          type: "text",
          md: "덧셈과 뺄셈은 $i$를 문자처럼 생각하고 **실수부분끼리, 허수부분끼리** 계산해요. 동류항을 모으는 것과 똑같아요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (2 + 3i) + (4 - i) &= (2 + 4) + (3 - 1)i \\\\ &= 6 + 2i \\\\ (2 + 3i) - (4 - i) &= (2 - 4) + (3 + 1)i \\\\ &= -2 + 4i \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(3 + 2i) - (1 - 4i)$를 계산한 복소수의 **허수부분**을 구해 보세요.",
            answer: 6,
            hints: ["괄호를 풀 때 $-(-4i)$의 부호를 조심해요.", "허수부분끼리: $2 - (-4)$"],
            explain: "$(3 - 1) + (2 + 4)i = 2 + 6i$라서 허수부분은 6이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a$, $b$, $c$, $d$가 실수일 때 $a + bi = c + di$이면 $a = c$이고 $b = d$예요. 덧셈·뺄셈은 $(a + bi) \\pm (c + di) = (a \\pm c) + (b \\pm d)i$예요.",
        },
      ],
    },
    {
      id: "powers-of-i",
      title: "i를 거듭 곱하면",
      blocks: [
        {
          type: "text",
          md: "$i$를 여러 번 곱하면 어떻게 될까요? $i$ 두 개는 $i^2 = -1$이 되고, 그런 묶음 두 개는 $(-1) \\times (-1) = 1$이 돼요. 지수를 1부터 하나씩 키우며 표를 살펴보세요.",
        },
        {
          type: "widget",
          widget: "ImaginaryPowerChain",
          params: { n: 1, max: 16 },
          caption: "값이 몇 개마다 되풀이되나요? 색칠된 칸의 지수에는 어떤 공통점이 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$i^{10}$의 값은 무엇일까요?",
            choices: ["$1$", "$i$", "$-1$", "$-i$"],
            answer: 2,
            hints: ["$i^4 = 1$이에요. 10 안에 4가 몇 번 들어가나요?", "$i^{10} = (i^4)^2 \\times i^2$"],
            explain: "$10 = 4 \\times 2 + 2$라서 $i^{10} = (i^4)^2 \\times i^2 = 1 \\times (-1) = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "i의 거듭제곱",
          md: "$i^1 = i$, $i^2 = -1$, $i^3 = -i$, $i^4 = 1$이고, 그 뒤로는 이 네 값이 차례로 되풀이돼요. 그래서 $i^n$은 **지수를 4로 나눈 나머지**만 보면 돼요.",
        },
      ],
    },
    {
      id: "multiply",
      title: "복소수의 곱셈",
      blocks: [
        {
          type: "text",
          md: "곱셈도 $i$를 문자처럼 보고 분배법칙으로 펼쳐요. 네 칸으로 펼친 뒤, $i^2$이 들어 있는 칸을 눌러 보세요. 그 칸은 실수일까요, 허수일까요?",
        },
        {
          type: "widget",
          widget: "ComplexProductGrid",
          params: { a: 2, b: 3, c: 1, d: -2 },
          caption: "i² 칸을 누르면 어떤 수가 되나요? 그 수는 어느 칸과 합쳐지나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (2 + 3i)(1 - 2i) &= 2 - 4i + 3i - 6i^2 \\\\ &= 2 - 4i + 3i + 6 \\\\ &= 8 - i \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(1 + 2i)(3 - i)$를 계산한 복소수의 **실수부분**을 구해 보세요.",
            answer: 5,
            hints: ["네 항으로 펼치면 $3 - i + 6i - 2i^2$이에요.", "$-2i^2$은 실수예요. 얼마인가요?"],
            explain: "$3 - i + 6i - 2i^2 = 3 + 5i + 2 = 5 + 5i$라서 실수부분은 5예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$i^2$을 그대로 두거나 $+1$로 바꾸는 실수가 많아요. $i^2 = -1$이라서 $-6i^2 = +6$이에요. **부호가 한 번 뒤집힌다**는 것을 꼭 확인해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "복소수의 곱셈",
          md: "$(a + bi)(c + di) = (ac - bd) + (ad + bc)i$예요. 외우기보다 펼친 다음 $i^2$을 $-1$로 바꾸고, 실수부분끼리 허수부분끼리 모으면 돼요.",
        },
      ],
    },
    {
      id: "conjugate-divide",
      title: "켤레복소수와 나눗셈",
      blocks: [
        {
          type: "text",
          md: "복소수 $a + bi$에서 허수부분의 부호만 바꾼 $a - bi$를 **켤레복소수**라고 하고, 기호로 $\\overline{a + bi}$라고 써요. 아래 표는 둘째 수가 늘 첫째 수의 켤레복소수예요. $a$, $b$를 여러 가지로 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "ComplexProductGrid",
          params: { a: 3, b: 2, conjugate: true, replaced: true },
          caption: "허수 칸 두 개를 더하면 늘 어떻게 되나요? 곱은 어떤 수가 되나요?",
        },
        {
          type: "text",
          md: "켤레복소수끼리 곱하면 허수 칸이 서로 지워져서 **실수** $a^2 + b^2$만 남아요. 나눗셈은 이것을 써요. 분모의 켤레복소수를 분모와 분자에 똑같이 곱하면 분모가 실수가 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\frac{1 + 2i}{3 - i} &= \\frac{(1 + 2i)(3 + i)}{(3 - i)(3 + i)} \\\\ &= \\frac{3 + i + 6i + 2i^2}{9 + 1} \\\\ &= \\frac{1 + 7i}{10} = \\frac{1}{10} + \\frac{7}{10}i \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\dfrac{2 + i}{1 - i}$를 $a + bi$ 꼴로 나타내면 무엇일까요?",
            choices: ["$\\frac{1}{2} + \\frac{3}{2}i$", "$\\frac{3}{2} + \\frac{1}{2}i$", "$1 + 3i$", "$\\frac{1}{2} - \\frac{3}{2}i$"],
            answer: 0,
            hints: ["분모 $1 - i$의 켤레복소수 $1 + i$를 분모와 분자에 곱해요.", "분모는 $1^2 + 1^2 = 2$가 돼요."],
            explain: "$\\frac{(2 + i)(1 + i)}{(1 - i)(1 + i)} = \\frac{2 + 2i + i + i^2}{2} = \\frac{1 + 3i}{2}$라서 $\\frac{1}{2} + \\frac{3}{2}i$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "켤레복소수",
          md: "$z = a + bi$의 켤레복소수는 $\\overline{z} = a - bi$예요. $z + \\overline{z} = 2a$, $z\\overline{z} = a^2 + b^2$으로 **합과 곱이 모두 실수**예요. 나눗셈은 분모의 켤레복소수를 분모와 분자에 곱해서 해요.",
        },
      ],
    },
    {
      id: "negative-square-root",
      title: "음수의 제곱근",
      blocks: [
        {
          type: "text",
          md: "$(2i)^2 = 4i^2 = -4$이고 $(-2i)^2 = -4$예요. 그러니 $-4$의 제곱근은 $2i$와 $-2i$ 두 개예요. 이제 음수에도 제곱근이 생겼어요.",
        },
        {
          type: "text",
          md: "$a > 0$일 때 $-a$의 제곱근은 $\\sqrt{a}\\,i$와 $-\\sqrt{a}\\,i$예요. 그중 $\\sqrt{a}\\,i$를 $\\sqrt{-a}$로 쓰기로 약속해요.",
        },
        { type: "math", tex: "\\sqrt{-a} = \\sqrt{a}\\,i \\quad (a > 0)" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\sqrt{-9} + \\sqrt{-4}$를 계산하면 무엇일까요?",
            choices: ["$5i$", "$-5$", "$\\sqrt{13}\\,i$", "$-13$"],
            answer: 0,
            hints: ["먼저 각각을 $i$를 써서 나타내요.", "$\\sqrt{-9} = 3i$예요."],
            explain: "$\\sqrt{-9} = 3i$, $\\sqrt{-4} = 2i$라서 합은 $5i$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\sqrt{-2} \\times \\sqrt{-3}$을 $\\sqrt{(-2) \\times (-3)} = \\sqrt{6}$이라고 하면 틀려요. 먼저 $i$로 바꾸면 $\\sqrt{2}\\,i \\times \\sqrt{3}\\,i = \\sqrt{6}\\,i^2 = -\\sqrt{6}$이에요. 근호 안이 음수면 **먼저 $i$를 꺼내고** 계산해요.",
        },
        {
          type: "callout",
          tone: "history",
          title: "'상상의 수'라는 이름",
          md: "허수를 뜻하는 imaginary(상상의)라는 말은 17세기에 데카르트가 붙였어요. 처음에는 쓸모없는 수라는 뜻이 담겨 있었어요. 기호 $i$는 18세기에 오일러가 쓰기 시작했어요. 지금은 전기 회로와 신호를 다루는 계산에 없어서는 안 되는 수예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-exists",
      question: "제곱해서 −1이 되는 수가 정말 있어요?",
      answer: [
        {
          type: "text",
          md: "수직선 위에는 없어요. $i$는 실수가 아니라 **새로 만든 수**예요. 수학에서는 '이런 수가 있다고 하고, 지금까지의 계산 법칙이 그대로 통하게 하면 모순이 생기지 않는가'를 따져요. $i$는 모순 없이 잘 계산돼서 수로 받아들여졌어요.",
        },
        {
          type: "text",
          md: "생각해 보면 음수도 그랬어요. $x + 3 = 1$을 풀려고 음수를 만들었고, $x^2 = 2$를 풀려고 무리수를 받아들였어요. $x^2 = -1$을 풀려고 한 번 더 넓힌 것이 복소수예요.",
        },
      ],
      children: [
        {
          id: "why-real-is-complex",
          question: "그럼 실수는 복소수가 아니에요?",
          answer: [
            {
              type: "text",
              md: "실수도 복소수예요. $5 = 5 + 0i$처럼 허수부분이 0인 복소수가 실수예요. 유리수와 무리수를 합쳐 실수라고 했듯이, 실수와 허수를 합쳐 복소수라고 해요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
      ],
    },
    {
      id: "why-no-order",
      question: "허수는 왜 크기를 비교할 수 없어요?",
      answer: [
        {
          type: "text",
          md: "$i$가 0보다 크다고 해 봐요. 양수끼리 곱하면 양수이니 $i \\times i > 0$, 곧 $-1 > 0$이 되어 말이 안 돼요. 반대로 $i < 0$이라고 하면, 음수끼리 곱해도 양수이니 또 $-1 > 0$이 돼요. $i = 0$도 아니에요.",
        },
        {
          type: "text",
          md: "어느 쪽으로 정해도 실수에서 쓰던 부등식의 성질이 깨져요. 그래서 허수에서는 대소 관계를 생각하지 않아요. '양의 허수', '음의 허수'라는 말도 없어요.",
        },
      ],
      children: [
        {
          id: "why-negative-flips",
          question: "음수끼리 곱하면 왜 양수예요?",
          answer: [
            {
              type: "text",
              md: "부등식 $i < 0$의 양변에 음수 $i$를 곱하면 부등호의 방향이 바뀌어 $i \\times i > 0$이 돼요. 음수를 곱하면 부등호가 뒤집히는 성질은 중학교에서 수직선으로 확인했어요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
    {
      id: "why-conjugate",
      question: "나눗셈을 할 때 왜 켤레복소수를 곱해요?",
      answer: [
        {
          type: "text",
          md: "분모를 **실수로** 만들기 위해서예요. $(a + bi)(a - bi)$를 펼치면 허수 칸 $-abi$와 $+abi$가 지워지고 $a^2 - b^2i^2 = a^2 + b^2$만 남아요. 분모가 실수면 실수부분과 허수부분을 바로 읽을 수 있어요.",
        },
        {
          type: "widget",
          widget: "ComplexProductGrid",
          params: { a: 1, b: -1, conjugate: true, replaced: true },
          caption: "분모 1 − i에 켤레복소수 1 + i를 곱하면 무엇이 남나요?",
        },
      ],
      children: [
        {
          id: "why-like-rationalize",
          question: "분모의 유리화와 비슷한 거예요?",
          answer: [
            {
              type: "text",
              md: "맞아요. $\\frac{1}{\\sqrt{3} - 1}$의 분모와 분자에 $\\sqrt{3} + 1$을 곱하면 분모가 $3 - 1 = 2$가 됐어요. 둘 다 $(x + y)(x - y) = x^2 - y^2$을 써서 분모에서 '곤란한 수'를 없애는 방법이에요.",
            },
          ],
          children: [
            {
              id: "why-sum-diff-formula",
              question: "(x + y)(x − y)는 왜 x² − y²이에요?",
              answer: [
                {
                  type: "text",
                  md: "펼치면 $x^2 - xy + xy - y^2$이고, 가운데 두 항이 서로 지워져요. 복소수에서는 $y$ 자리에 $bi$가 들어가서 $-y^2 = -b^2i^2 = +b^2$이 돼요.",
                },
              ],
              leadsTo: "m3-polynomial-multiplication",
            },
          ],
        },
      ],
    },
    {
      id: "why-like-letter",
      question: "i를 그냥 문자처럼 계산해도 돼요?",
      answer: [
        {
          type: "text",
          md: "돼요. 복소수의 덧셈과 곱셈은 실수에서 쓰던 교환법칙, 결합법칙, 분배법칙이 **그대로 성립하도록** 정했어요. 그래서 $i$를 문자 $x$처럼 다루며 전개하고 동류항을 모으면 돼요.",
        },
        {
          type: "text",
          md: "문자와 다른 점은 하나예요. $x^2$은 더 줄일 수 없지만 $i^2$은 $-1$로 바뀌어요. 그래서 계산 결과는 늘 $a + bi$ 꼴로 정리돼요.",
        },
      ],
      children: [
        {
          id: "why-distribute",
          question: "분배법칙으로 펼치는 게 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "$(a + b)(c + d) = ac + ad + bc + bd$처럼 앞 괄호의 각 항을 뒤 괄호의 각 항에 한 번씩 곱하는 거예요. 넓이가 $(a + b) \\times (c + d)$인 직사각형을 네 조각으로 나눈 것과 같아요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "conjugate-part",
      title: "켤레복소수의 허수부분",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "복소수 $z = 4 - 7i$의 켤레복소수 $\\overline{z}$의 **허수부분**을 구해 보세요.",
        answer: 7,
        hints: ["켤레복소수는 허수부분의 부호만 바꿔요."],
        explain: "$\\overline{z} = 4 + 7i$라서 허수부분은 7이에요.",
      },
    },
    {
      id: "big-power",
      title: "큰 지수",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$i^{2026}$의 값은 무엇일까요?",
        choices: ["$1$", "$i$", "$-1$", "$-i$"],
        answer: 2,
        hints: ["지수를 4로 나눈 나머지만 보면 돼요.", "$2026 = 4 \\times 506 + 2$"],
        explain: "2026을 4로 나눈 나머지가 2라서 $i^{2026} = i^2 = -1$이에요.",
      },
    },
    {
      id: "minus-i-puzzle",
      title: "−i 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "지수 $n$을 20 이상으로 유지하면서 $i^n = -i$가 되게 해 보세요.",
        widget: "ImaginaryPowerChain",
        params: { n: 20, max: 30, table: false },
        goal: (s) => {
          const c = chain(s);
          return !!c && c.n >= 20 && c.re === 0 && c.im === -1;
        },
        hints: ["네 개 묶음은 1이라서 값에 영향을 주지 않아요.", "네 개씩 묶고 $i$가 3개 남으면 $i^3 = -i$예요."],
        explain: "4로 나눈 나머지가 3인 지수면 돼요. $n = 23$이면 $i^{23} = (i^4)^5 \\times i^3 = -i$이고, $n = 27$도 돼요.",
      },
    },
    {
      id: "real-product-puzzle",
      title: "곱을 실수 13으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$(2 + 3i)(c + di)$에서 $c$, $d$를 바꾸고 $i^2$ 칸을 눌러, 곱이 **실수 13**이 되게 해 보세요.",
        widget: "ComplexProductGrid",
        params: { a: 2, b: 3, c: 1, d: 1, lock: ["a", "b"] },
        goal: (s) => {
          const g = grid(s);
          return !!g && g.a === 2 && g.b === 3 && g.replaced && g.re === 13 && g.im === 0;
        },
        hints: ["허수 칸 두 개가 서로 지워져야 해요.", "어떤 수와 곱하면 늘 실수가 됐는지 떠올려 보세요."],
        explain: "켤레복소수 $2 - 3i$를 곱하면 $(2 + 3i)(2 - 3i) = 4 + 9 = 13$이에요. $c = 2$, $d = -3$이에요.",
      },
    },
    {
      id: "equal-complex",
      title: "서로 같은 복소수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "실수 $x$, $y$가 $(1 + i)x + (2 - i)y = 7 + i$를 만족할 때, $x + y$의 값을 구해 보세요.",
        answer: 5,
        hints: ["좌변을 (실수부분) + (허수부분)$i$ 꼴로 정리해요.", "$(x + 2y) + (x - y)i = 7 + i$에서 연립방정식을 세워요."],
        explain: "$x + 2y = 7$, $x - y = 1$을 풀면 $y = 2$, $x = 3$이라서 $x + y = 5$예요. 확인: $3(1 + i) + 2(2 - i) = 7 + i$.",
      },
    },
    {
      id: "fraction-power",
      title: "나누고 거듭제곱",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\left(\\dfrac{1 + i}{1 - i}\\right)^{10}$의 값을 구해 보세요. (답은 실수예요.)",
        answer: -1,
        hints: ["먼저 괄호 안을 간단히 해요. 분모의 켤레복소수는 $1 + i$예요.", "괄호 안은 $i$가 돼요."],
        explain: "$\\frac{1 + i}{1 - i} = \\frac{(1 + i)^2}{2} = \\frac{1 + 2i - 1}{2} = i$예요. 그래서 $i^{10} = (i^4)^2 \\times i^2 = -1$이에요.",
      },
    },
  ],
};

export default lesson;
