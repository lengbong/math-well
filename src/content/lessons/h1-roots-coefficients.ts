/**
 * 근과 계수의 관계(고1 공통수학1). 레슨 내내 한 그림: x축 위의 두 근 α(초록), β(분홍)를 끌면 식이 따라 바뀐다.
 * 합(파랑) = 두 화살표를 이어 붙인 끝 = x의 계수, 곱(보라) = 포물선이 y축과 만나는 높이 = 상수항.
 * 식의 값은 합의 제곱 타일(α², β², αβ)로 셈한다.
 */
import type { Lesson } from "@/content/types";
import type { RootPairParabolaState } from "@/widgets/RootPairParabola";

const rp = (s: unknown): RootPairParabolaState | null =>
  s && typeof s === "object" && "alpha" in s && "beta" in s && "product" in s && "a" in s ? (s as RootPairParabolaState) : null;

const lesson: Lesson = {
  conceptId: "h1-roots-coefficients",

  hook: {
    title: "합은 7, 곱은 12인 두 수",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$x^{2} - 7x + 12 = 0$" },
        lines: [
          { who: "doyun", text: "두 수를 맞혀 봐. 더하면 7, 곱하면 12야." },
          { who: "minseo", text: "3과 4네. 어제 푼 이 방정식의 근이랑 똑같아." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "식에 $-7$이 있으니까 두 근의 합은 $-7$이지!" },
          { who: "harin", text: "$3 + 4$는 7인데? $-$는 어디서 왔어?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "worried" }, { who: "pago", pose: "peek", mood: "thinking" }],
        prop: { item: "paper", label: "$(x - 3)(x - 4)$" },
        lines: [
          { who: "minseo", text: "12에는 $-$가 없는데 7에만 붙어 있어." },
          { who: "pago", text: "이 곱을 펼치면 7과 12는 어디서 나올까요?" },
        ],
      },
    ],
    md: "아래에서 초록 점 α와 분홍 점 β를 3과 4로 끌어 보세요. 파랑 수와 보라 수가 무엇이 되나요?",
    widget: { widget: "RootPairParabola", params: { alpha: 1, beta: 2, showSum: false, showProduct: false } },
  },

  steps: [
    {
      id: "expand-roots",
      title: "두 근에서 방정식 만들기",
      blocks: [
        {
          type: "text",
          md: "아래 그림에서 초록 점 α와 분홍 점 β는 포물선이 x축과 만나는 곳, 곧 이차방정식의 **두 근**이에요. 지금은 2와 3에 있고, 그림 아래 '방정식' 칸에 $(x - 2)(x - 3) = 0$을 펼친 $x^{2} - 5x + 6 = 0$이 보여요. **파랑 5와 보라 6은 어디서 왔을까요?**",
        },
        {
          type: "widget",
          widget: "RootPairParabola",
          params: { alpha: 2, beta: 3, showSum: false, showProduct: false },
          caption: "두 근을 끌어 보세요. 파랑 수(x의 계수)와 보라 수(상수항)는 초록 수·분홍 수와 어떤 관계인가요?",
        },
        {
          type: "anim",
          anim: "H1RootsExpandTable",
          caption: "$(x - 3)(x - 4)$를 네 칸으로 나눠 곱해요. 7과 12는 어느 칸에서 나오나요?",
        },
        {
          type: "text",
          md: "$(x - 2)(x - 3) = 0$은 x에 2나 3을 넣으면 괄호 하나가 0이 되니 두 근이 2와 3인 방정식이에요. 펼칠 때는 중학교에서 배운 곱셈 공식 $(x + p)(x + q) = x^{2} + (p + q)x + pq$에 $p = -\\alpha$, $q = -\\beta$를 넣어요.",
        },
        { type: "math", tex: "(x - \\alpha)(x - \\beta) = x^{2} - (\\alpha + \\beta)x + \\alpha\\beta" },
        {
          type: "check",
          key: "expand-roots.4",
          question: {
            kind: "numeric",
            prompt: "두 근이 1과 4이고 $x^{2}$의 계수가 1인 이차방정식을 $x^{2} + bx + c = 0$으로 쓸 때, $c$의 값은?",
            answer: 4,
            hints: ["$(x - 1)(x - 4)$를 펼쳐 봐요.", "상수항(보라)은 두 근의 곱이에요."],
            explain: "$(x - 1)(x - 4) = x^{2} - 5x + 4$라서 $c = 4$, 곧 두 근의 곱 $1 \\times 4$예요. $b = -5$는 두 근의 합 5에 −를 붙인 것이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x^{2}$의 계수가 1인 이차방정식에서 **x의 계수(파랑) = −(두 근의 합)**, **상수항(보라) = 두 근의 곱**이에요.",
        },
      ],
    },
    {
      id: "see-sum-product",
      title: "그래프에서 합과 곱 보기",
      blocks: [
        {
          type: "text",
          md: "합과 곱은 그래프에도 보여요.\n\n- **곱(보라 막대)**: 포물선이 **y축과 만나는 높이**예요. x에 0을 넣으면 $(0 - \\alpha)(0 - \\beta) = \\alpha\\beta$이니까요.\n- **합(파랑 점)**: x축 아래에서 0부터 초록 화살표(α만큼), 이어서 분홍 화살표(β만큼)를 붙인 끝이에요. 대칭축(파랑 점선)은 두 근의 **한가운데**라서 합의 절반이에요.",
        },
        {
          type: "widget",
          widget: "RootPairParabola",
          params: { alpha: 1, beta: 3 },
          caption: "β를 0보다 왼쪽(음수)으로 끌어 보세요. 보라 막대는 위로 가나요, 아래로 가나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 근 중 **하나만 음수**이면, 포물선 $y = (x - \\alpha)(x - \\beta)$가 y축과 만나는 점은 어디에 있나요?",
            choices: ["x축보다 위", "x축보다 아래", "늘 원점", "알 수 없어요"],
            answer: 1,
            hints: ["y축과 만나는 높이는 두 근의 곱이에요.", "(양수) × (음수)의 부호는?"],
            explain: "높이 = 두 근의 곱이고, 양수 × 음수 = 음수라서 **x축보다 아래**예요. 그림으로도 두 근이 원점의 양쪽에 있으면, 아래로 볼록한 포물선은 두 근 사이에서 x축 아래에 있고 y축이 바로 그 사이를 지나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**곱 = 포물선이 y축과 만나는 높이**, **합 = 가운데(대칭축)의 두 배**예요($x^{2}$의 계수가 1일 때). 근이 바뀌면 이 둘이 같이 움직여요.",
        },
      ],
    },
    {
      id: "general-a",
      title: "x²의 계수가 1이 아닐 때",
      blocks: [
        {
          type: "text",
          md: "$2x^{2} - 10x + 12 = 0$은 양변을 2로 나누면 $x^{2} - 5x + 6 = 0$이에요. 근은 그대로 2와 3이에요. 그래서 **먼저 a로 나눈 다음** 합과 곱을 읽으면 돼요.",
        },
        {
          type: "widget",
          widget: "RootPairParabola",
          params: { alpha: 2, beta: 3, a: 2, lock: [], showSum: false },
          caption: "a를 바꿔도 두 근은 그대로예요. 그때 b와 c는 어떻게 바뀌나요? −b ÷ a와 c ÷ a는요?",
        },
        { type: "math", tex: "\\alpha + \\beta = -\\frac{b}{a}" },
        { type: "math", tex: "\\alpha\\beta = \\frac{c}{a}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $3x^{2} - 6x - 9 = 0$의 두 근의 곱은?",
            answer: -3,
            hints: ["두 근의 곱 = $\\frac{c}{a}$", "$a = 3$, $c = -9$"],
            explain: "두 근의 곱은 $\\frac{c}{a} = \\frac{-9}{3} = -3$이에요. 실제로 $3(x^{2} - 2x - 3) = 3(x - 3)(x + 1)$이라 근은 3과 −1, 곱은 −3이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "근과 계수의 관계",
          md: "이차방정식 $ax^{2} + bx + c = 0$의 두 근을 $\\alpha$, $\\beta$라 하면 $\\alpha + \\beta = -\\frac{b}{a}$, $\\alpha\\beta = \\frac{c}{a}$예요. **근을 구하지 않고 계수만 보고** 알 수 있어요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "합에는 **−가 붙어요.** $x^{2} - 5x + 6 = 0$의 두 근의 합은 $-5$가 아니라 $5$예요. 곱에는 −가 붙지 않아요. 왜 그런지는 아래 '왜?'에서 볼 수 있어요.",
        },
      ],
    },
    {
      id: "values-without-roots",
      title: "근을 몰라도 값 구하기",
      blocks: [
        {
          type: "text",
          md: "$x^{2} - 4x + 1 = 0$의 근은 $2 \\pm \\sqrt{3}$으로 지저분해요. 그런데 합은 4, 곱은 1로 깔끔하죠. $\\alpha^{2} + \\beta^{2}$을 합과 곱만으로 구할 수 있을까요? 한 변이 $\\alpha + \\beta$인 정사각형을 타일로 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "RootPairSquareTiles",
          params: { alpha: 2, beta: 3 },
          caption: "큰 정사각형은 초록·분홍 정사각형과 보라 직사각형 몇 장으로 나뉘나요? 보라 타일을 걷어 내면 몇 칸이 남나요?",
        },
        { type: "math", tex: "\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta" },
        {
          type: "text",
          md: "그래서 $x^{2} - 4x + 1 = 0$이면 $\\alpha^{2} + \\beta^{2} = 4^{2} - 2 \\times 1 = 14$예요. 근 $2 \\pm \\sqrt{3}$을 하나하나 제곱하지 않아도 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{2} - 3x + 1 = 0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\alpha^{2} + \\beta^{2}$의 값은?",
            answer: 7,
            hints: ["합 $\\alpha + \\beta = 3$, 곱 $\\alpha\\beta = 1$", "$(\\alpha + \\beta)^{2}$에서 보라 타일 두 장($2\\alpha\\beta$)을 빼요."],
            explain: "$\\alpha^{2} + \\beta^{2} = 3^{2} - 2 \\times 1 = 9 - 2 = 7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "근을 몰라도 **합과 곱으로 바꿀 수 있는 식**은 값을 구할 수 있어요. 자주 쓰는 것:\n\n- $\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta$\n- $\\frac{1}{\\alpha} + \\frac{1}{\\beta} = \\frac{\\alpha + \\beta}{\\alpha\\beta}$\n- $(\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta$",
        },
      ],
    },
    {
      id: "make-equation",
      title: "합과 곱으로 방정식 만들기",
      blocks: [
        {
          type: "text",
          md: "거꾸로, 합과 곱을 알면 방정식을 바로 쓸 수 있어요. 두 근의 합이 $s$, 곱이 $p$이면 $x^{2} - sx + p = 0$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "두 근을 끌어 **합이 2, 곱이 −8**인 이차방정식을 만들어 보세요.",
            widget: "RootPairParabola",
            params: { alpha: 1, beta: 3 },
            goal: (s) => {
              const r = rp(s);
              return !!r && r.sum === 2 && r.product === -8;
            },
            hints: ["곱이 음수이니 한 근은 양수, 한 근은 음수예요.", "곱해서 −8, 더해서 2가 되는 두 정수를 찾아요. 4와 …?"],
            explain: "$4 + (-2) = 2$, $4 \\times (-2) = -8$이에요. 그래서 방정식은 $x^{2} - 2x - 8 = 0$, 곧 $(x - 4)(x + 2) = 0$이에요.",
          },
        },
        {
          type: "text",
          md: "허근에서도 똑같아요. $1 + 2i$와 $1 - 2i$를 두 근으로 하면 합은 $2$, 곱은 $1 - 4i^{2} = 5$라서 $x^{2} - 2x + 5 = 0$이에요. 허근은 그래프에서 끌 수 없지만 계산은 그대로 통해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2 + i$와 $2 - i$를 두 근으로 하고 $x^{2}$의 계수가 1인 이차방정식을 $x^{2} + bx + c = 0$으로 쓸 때, $c$의 값은?",
            answer: 5,
            hints: ["$c$ = 두 근의 곱", "$(2 + i)(2 - i) = 4 - i^{2}$"],
            explain: "곱은 $(2 + i)(2 - i) = 4 - i^{2} = 4 + 1 = 5$라서 $c = 5$예요(합이 4라 $b = -4$). 방정식은 $x^{2} - 4x + 5 = 0$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 수 $\\alpha$, $\\beta$를 근으로 하고 $x^{2}$의 계수가 1인 이차방정식은 $x^{2} - (\\alpha + \\beta)x + \\alpha\\beta = 0$이에요. **'x² − (합)x + (곱) = 0'**으로 기억해요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "16세기 프랑스의 수학자 **비에트**(비에타)는 방정식의 계수를 문자로 써서 여러 방정식을 한꺼번에 다룬 사람이에요. 근과 계수의 관계를 그의 이름을 따서 '비에트의 정리'라고도 불러요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-minus-sign",
      question: "합에는 왜 −가 붙고, 곱에는 안 붙어요?",
      answer: [
        {
          type: "text",
          md: "$(x - \\alpha)(x - \\beta)$를 칸으로 펼쳐 보면 보여요. x의 항은 $x \\times (-\\beta)$와 $(-\\alpha) \\times x$, 곧 **−가 하나씩** 붙은 것 두 개라서 $-(\\alpha + \\beta)x$예요. 상수항은 $(-\\alpha) \\times (-\\beta)$, **−가 두 번** 곱해져서 $+\\alpha\\beta$예요.",
        },
      ],
      children: [
        {
          id: "why-neg-neg",
          question: "−를 두 번 곱하면 왜 +가 돼요?",
          answer: [
            {
              type: "text",
              md: "−1을 곱하는 것은 수직선에서 0을 중심으로 **반 바퀴 뒤집기**예요. 두 번 뒤집으면 제자리라서 $(-1) \\times (-1) = 1$이에요. 그래서 $(-\\alpha)(-\\beta) = \\alpha\\beta$예요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
        {
          id: "why-expand",
          question: "(x − α)(x − β)를 펼치는 게 헷갈려요.",
          answer: [
            {
              type: "text",
              md: "세로를 $x$, $-\\alpha$로, 가로를 $x$, $-\\beta$로 나눈 2×2 칸을 그리고 칸마다 곱해 보세요: $x^{2}$, $-\\beta x$, $-\\alpha x$, $\\alpha\\beta$. 네 칸을 모두 더한 것이 펼친 식이에요. 가운데 두 칸이 x가 붙은 동류항이라 모아요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "근이 $2 \\pm \\sqrt{3}$처럼 지저분하거나 $1 \\pm 2i$처럼 허근이어도 **합과 곱은 깔끔한 수**예요. 그래서 근을 직접 다루지 않고 계수만으로 계산을 끝낼 수 있어요.\n\n또 '합과 곱'이라는 조건만 주어지면 방정식을 거꾸로 만들 수 있어요. 고차방정식, 이차함수와 직선이 만나는 두 점의 가운데 찾기 같은 문제에서 계속 써요.",
        },
      ],
      children: [
        {
          id: "why-clean",
          question: "근은 지저분한데 합과 곱은 왜 깔끔해요?",
          answer: [
            {
              type: "text",
              md: "더하면 √ 부분이 **서로 지워지고**, 곱하면 **합차 공식**으로 √가 제곱되어 사라져요.\n\n$(2 + \\sqrt{3}) + (2 - \\sqrt{3}) = 4$\n\n$(2 + \\sqrt{3})(2 - \\sqrt{3}) = 4 - 3 = 1$",
            },
          ],
          leadsTo: "m3-radical-add-sub",
        },
      ],
    },
    {
      id: "why-imaginary",
      question: "허근일 때도 근과 계수의 관계가 맞아요?",
      answer: [
        {
          type: "text",
          md: "맞아요. 이 관계는 $(x - \\alpha)(x - \\beta)$를 **펼치기만 해서** 얻은 것이라, α, β가 허수여도 그대로예요. 예: $x^{2} - 2x + 5 = 0$의 근 $1 \\pm 2i$는 합 2, 곱 $1 + 4 = 5$로 계수와 딱 맞아요.",
        },
      ],
      children: [
        {
          id: "why-imag-graph",
          question: "그래프에서는 허근이 안 보이잖아요?",
          answer: [
            {
              type: "text",
              md: "근 자체는 x축 위에 없어요. 그래도 **곱은 y축과 만나는 높이 5**, **합의 절반은 대칭축 x = 1**로 그래프에 그대로 남아 있어요. 허근 $1 \\pm 2i$의 실수부분 1이 바로 대칭축 자리예요.",
            },
            { type: "widget", widget: "DiscriminantCrossingCounter", params: { a: 1, b: -2, c: 5, lock: true }, caption: "x축과 만나지 않지만, y축과 만나는 높이와 대칭축을 찾아보세요." },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
    {
      id: "why-diff",
      question: "두 근의 차 (α − β)²는 어떻게 구해요?",
      answer: [
        {
          type: "text",
          md: "한 변이 $\\alpha + \\beta$인 정사각형 안에 $\\alpha\\beta$ 타일 **네 장**을 바람개비처럼 돌려 놓으면, 가운데에 한 변이 $\\alpha - \\beta$인 정사각형이 남아요. 그래서 $(\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta$예요.",
        },
        { type: "widget", widget: "RootPairSquareTiles", params: { mode: "pinwheel", alpha: 4, beta: 1 }, caption: "보라 타일 네 장을 걷어 내면 가운데에 몇 칸이 남나요?" },
      ],
      children: [
        {
          id: "why-diff-d",
          question: "이거 판별식이랑 닮았는데요?",
          answer: [
            {
              type: "text",
              md: "잘 봤어요! $x^{2} + bx + c = 0$이면 $(\\alpha - \\beta)^{2} = b^{2} - 4c$, 곧 **판별식**이에요. 두 근이 얼마나 떨어져 있는지(차)의 제곱이 판별식이라서, D = 0이면 두 근이 같고(중근), D < 0이면 '차의 제곱'이 음수라 두 근이 허근이에요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "sum-1",
      title: "두 근의 합",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^{2} - 7x + 10 = 0$의 두 근의 합은?",
        answer: 7,
        hints: ["두 근의 합 = $-\\frac{b}{a}$", "$b = -7$이니 −를 붙이면?"],
        explain: "$-\\frac{-7}{1} = 7$이에요. 실제로 근은 2와 5예요.",
      },
    },
    {
      id: "product-1",
      title: "두 근의 곱",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $2x^{2} + 4x - 6 = 0$의 두 근의 곱은?",
        answer: -3,
        hints: ["두 근의 곱 = $\\frac{c}{a}$", "$a = 2$, $c = -6$"],
        explain: "$\\frac{c}{a} = \\frac{-6}{2} = -3$이에요. 2로 나누면 $x^{2} + 2x - 3 = (x + 3)(x - 1)$이라 근은 −3과 1이에요.",
      },
    },
    {
      id: "build-equation",
      title: "식에 맞게 근 옮기기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 근을 끌어 방정식이 **$x^{2} - x - 6 = 0$**이 되게 해 보세요.",
        widget: "RootPairParabola",
        params: { alpha: 1, beta: 3 },
        goal: (s) => {
          const r = rp(s);
          return !!r && r.a === 1 && r.b === -1 && r.c === -6;
        },
        hints: ["두 근의 합은 1, 곱은 −6이어야 해요.", "곱이 음수이니 두 근의 부호가 달라요. 곱해서 −6, 더해서 1."],
        explain: "합 1, 곱 −6인 두 수는 3과 −2예요. $(x - 3)(x + 2) = x^{2} - x - 6$이에요.",
      },
    },
    {
      id: "reciprocal-sum",
      title: "역수의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x^{2} - 5x + 3 = 0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\frac{1}{\\alpha} + \\frac{1}{\\beta}$의 값은? (분수는 5/3처럼 써요.)",
        answer: 5 / 3,
        hints: ["통분하면 $\\frac{1}{\\alpha} + \\frac{1}{\\beta} = \\frac{\\beta + \\alpha}{\\alpha\\beta}$", "합 5, 곱 3"],
        explain: "$\\frac{\\alpha + \\beta}{\\alpha\\beta} = \\frac{5}{3}$이에요.",
      },
    },
    {
      id: "cube-boss",
      title: "세제곱의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x^{2} - 4x + 2 = 0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\alpha^{3} + \\beta^{3}$의 값은?",
        answer: 40,
        hints: ["$(\\alpha + \\beta)^{3} = \\alpha^{3} + \\beta^{3} + 3\\alpha\\beta(\\alpha + \\beta)$", "합 4, 곱 2를 넣어요: $4^{3} - 3 \\times 2 \\times 4$"],
        explain: "$\\alpha^{3} + \\beta^{3} = (\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta) = 64 - 24 = 40$이에요.",
      },
    },
    {
      id: "ratio-boss",
      title: "두 근의 비가 1 : 3",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^{2} + kx + 12 = 0$의 두 근의 비가 $1 : 3$일 때, 양수 $k$의 값은?",
        answer: 8,
        hints: ["두 근을 $t$, $3t$로 놓아요.", "곱: $t \\times 3t = 12$, 합: $t + 3t = -k$"],
        explain: "곱에서 $3t^{2} = 12$, $t = 2$ 또는 $t = -2$예요. 합은 $4t = -k$라 $k = -4t$이고, $k$가 양수이려면 $t = -2$, $k = 8$이에요. 확인: $x^{2} + 8x + 12 = (x + 2)(x + 6)$, 근 −2와 −6의 비는 1 : 3이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "junho", text: "$-3x$와 $-4x$를 모아서 $-7x$구나. 그래서 합에 $-$가 붙어." },
        { who: "harin", text: "12는 $-3$과 $-4$를 곱해서 $+$가 된 거고!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "그럼 $x^{2} - 9x + 20 = 0$의 두 근은 합이 9, 곱이 20이네." },
        { who: "pago", text: "맞아요. 근을 구하지 않아도 계수에서 보여요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1RootsExpandTable" },
    tex: "\\begin{gathered} \\alpha + \\beta = -\\frac{b}{a} \\\\ \\alpha\\beta = \\frac{c}{a} \\end{gathered}",
    line: "근을 구하지 않아도 계수만 보면 두 근의 합과 곱을 알 수 있어요.",
  },
};

export default lesson;
