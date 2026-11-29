/**
 * 근과 계수의 관계(고1, 공통수학1).
 * RootsCoefficientsBoard로 두 근을 끌어 옮기며 펼친 식의 계수가 늘 −(합), (곱)이 되는 것을 알아챈 뒤
 * α + β = −b/a, αβ = c/a로 정리하고, 근을 구하지 않고 식의 값을 구하거나 방정식을 거꾸로 만든다.
 */
import type { Lesson } from "@/content/types";
import type { RootsCoefficientsBoardState } from "@/widgets/RootsCoefficientsBoard";

const board = (s: unknown): RootsCoefficientsBoardState | null =>
  s && typeof s === "object" && "sum" in s && "product" in s ? (s as RootsCoefficientsBoardState) : null;

const lesson: Lesson = {
  conceptId: "h1-roots-coefficients",

  hook: {
    title: "근을 구하지 않고 알 수 있는 것",
    md: `이차방정식 $x^2 - 5x + 3 = 0$의 두 근은 $\\frac{5 \\pm \\sqrt{13}}{2}$이에요. 이 두 근을 더하면 얼마일까요? 곱하면요? 직접 계산하려면 꽤 번거로워요.

그런데 답은 방정식에 이미 적혀 있어요. 아래에서 두 근 $\\alpha$, $\\beta$를 이리저리 끌어 보세요. 펼친 식의 $x$의 계수와 상수항이 무엇과 함께 움직이나요?`,
    widget: { widget: "RootsCoefficientsBoard", params: { alpha: 1, beta: 3, ratio: false } },
  },

  steps: [
    {
      id: "discover",
      title: "두 근을 정하면 식이 정해져요",
      blocks: [
        {
          type: "text",
          md: "두 근이 $\\alpha$, $\\beta$이고 $x^2$의 계수가 1인 이차방정식은 $(x - \\alpha)(x - \\beta) = 0$이에요. 근을 여러 가지로 바꾸며 **합**과 **곱**, 그리고 펼친 식을 나란히 보세요.",
        },
        {
          type: "widget",
          widget: "RootsCoefficientsBoard",
          params: { alpha: 2, beta: 4, ratio: false },
          caption: "합이 6일 때 x의 계수는 얼마인가요? 두 근을 음수로 옮기면 부호는 어떻게 되나요?",
        },
        { type: "math", tex: "(x - \\alpha)(x - \\beta) = x^2 - (\\alpha + \\beta)x + \\alpha\\beta" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 근이 $2$와 $-5$이고 $x^2$의 계수가 1인 이차방정식에서 **$x$의 계수**를 구해 보세요.",
            answer: 3,
            hints: ["두 근의 합은 $2 + (-5) = -3$이에요.", "$x$의 계수는 합에 $-$를 붙인 수예요."],
            explain: "$(x - 2)(x + 5) = x^2 + 3x - 10$이에요. 합이 $-3$이라서 $x$의 계수는 $-(-3) = 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x^2$의 계수가 1이면 **$x$의 계수는 −(두 근의 합)**, **상수항은 두 근의 곱**이에요.",
        },
      ],
    },
    {
      id: "general",
      title: "근과 계수의 관계",
      blocks: [
        {
          type: "text",
          md: "$x^2$의 계수가 1이 아니면 어떻게 될까요? 이번에는 $a$도 바꿀 수 있어요. 근은 그대로 두고 $a$만 바꾸면 계수는 달라지지만, $-\\frac{b}{a}$와 $\\frac{c}{a}$는 어떤가요?",
        },
        {
          type: "widget",
          widget: "RootsCoefficientsBoard",
          params: { alpha: 1, beta: 3, a: 2, lock: [] },
          caption: "a를 2, 3, −1로 바꿔도 변하지 않는 것은 무엇인가요?",
        },
        {
          type: "text",
          md: "이차방정식 $ax^2 + bx + c = 0$의 두 근이 $\\alpha$, $\\beta$이면 좌변은 $a(x - \\alpha)(x - \\beta)$로 인수분해돼요. 펼쳐서 계수를 비교해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} ax^2 + bx + c = ax^2 - a(\\alpha + \\beta)x + a\\alpha\\beta \\\\ \\alpha + \\beta = -\\frac{b}{a}, \\quad \\alpha\\beta = \\frac{c}{a} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $2x^2 - 6x + 1 = 0$의 두 근의 **합**을 구해 보세요.",
            answer: 3,
            hints: ["$a = 2$, $b = -6$이에요.", "$-\\frac{b}{a}$를 계산해요."],
            explain: "$\\alpha + \\beta = -\\frac{-6}{2} = 3$이에요. 곱은 $\\frac{1}{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "합에서 **부호**를 빠뜨리거나 **$a$로 나누는 것**을 잊는 실수가 많아요. $2x^2 - 6x + 1 = 0$의 두 근의 합은 $-6$도 $6$도 아니고 $3$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "근과 계수의 관계",
          md: "이차방정식 $ax^2 + bx + c = 0$의 두 근을 $\\alpha$, $\\beta$라 하면 $\\alpha + \\beta = -\\dfrac{b}{a}$, $\\alpha\\beta = \\dfrac{c}{a}$예요.",
        },
      ],
    },
    {
      id: "symmetric",
      title: "근을 구하지 않고 식의 값 구하기",
      blocks: [
        {
          type: "text",
          md: "$x^2 - 5x + 3 = 0$의 두 근을 $\\alpha$, $\\beta$라 하면 $\\alpha + \\beta = 5$, $\\alpha\\beta = 3$이에요. 이 둘만 있으면 $\\alpha^2 + \\beta^2$ 같은 식의 값도 구할 수 있어요. 곱셈 공식을 변형해서 **합과 곱으로** 나타내면 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\alpha^2 + \\beta^2 &= (\\alpha + \\beta)^2 - 2\\alpha\\beta \\\\ &= 5^2 - 2 \\times 3 = 19 \\\\ \\frac{1}{\\alpha} + \\frac{1}{\\beta} &= \\frac{\\alpha + \\beta}{\\alpha\\beta} = \\frac{5}{3} \\end{aligned}",
        },
        {
          type: "widget",
          widget: "RootsCoefficientsBoard",
          params: { alpha: -2, beta: 3, ratio: false },
          caption: "두 근을 정하고 α² + β²을 직접 계산해 보세요. (합)² − 2 × (곱)과 같은가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $x^2 + 2x - 4 = 0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\alpha^2 + \\beta^2$의 값을 구해 보세요.",
            answer: 12,
            hints: ["$\\alpha + \\beta = -2$, $\\alpha\\beta = -4$예요.", "$(\\alpha + \\beta)^2 - 2\\alpha\\beta$에 넣어요."],
            explain: "$(-2)^2 - 2 \\times (-4) = 4 + 8 = 12$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "자주 쓰는 변형이에요. $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$, $(\\alpha - \\beta)^2 = (\\alpha + \\beta)^2 - 4\\alpha\\beta$, $\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta} = \\dfrac{\\alpha + \\beta}{\\alpha\\beta}$",
        },
      ],
    },
    {
      id: "build-equation",
      title: "두 수를 근으로 하는 이차방정식",
      blocks: [
        {
          type: "text",
          md: "거꾸로, 두 수가 주어지면 그 두 수를 근으로 하는 이차방정식을 바로 쓸 수 있어요. 합과 곱만 구하면 돼요.",
        },
        { type: "math", tex: "x^2 - (\\alpha + \\beta)x + \\alpha\\beta = 0" },
        {
          type: "text",
          md: "예를 들어 $2 + \\sqrt{3}$, $2 - \\sqrt{3}$은 합이 4, 곱이 $4 - 3 = 1$이라서 $x^2 - 4x + 1 = 0$의 두 근이에요. 카르다노의 문제 '더해서 10, 곱해서 40인 두 수'도 $x^2 - 10x + 40 = 0$의 두 근 $5 \\pm \\sqrt{15}\\,i$였어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 수 $3$, $-4$를 근으로 하고 $x^2$의 계수가 1인 이차방정식은 무엇일까요?",
            choices: ["$x^2 + x - 12 = 0$", "$x^2 - x - 12 = 0$", "$x^2 + x + 12 = 0$", "$x^2 - 7x - 12 = 0$"],
            answer: 0,
            hints: ["합은 $-1$, 곱은 $-12$예요.", "$x$의 계수는 $-$(합)이에요."],
            explain: "$x^2 - (-1)x + (-12) = x^2 + x - 12 = 0$이에요. 확인: $(x - 3)(x + 4) = x^2 + x - 12$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 수 $\\alpha$, $\\beta$를 근으로 하고 $x^2$의 계수가 1인 이차방정식은 $x^2 - (\\text{합})x + (\\text{곱}) = 0$이에요.",
        },
      ],
    },
    {
      id: "conjugate-roots",
      title: "허근일 때도 그대로",
      blocks: [
        {
          type: "text",
          md: "두 근이 허수여도 근과 계수의 관계는 똑같이 성립해요. 이번에는 두 근이 켤레복소수 $p + qi$, $p - qi$예요. $p$, $q$를 바꿔 보세요. 합과 곱은 어떤 수가 되나요?",
        },
        {
          type: "widget",
          widget: "RootsCoefficientsBoard",
          params: { mode: "conjugate", p: 1, q: 2 },
          caption: "합과 곱이 허수가 되는 경우가 있나요? 그래서 방정식의 계수는 어떤 수인가요?",
        },
        {
          type: "text",
          md: "켤레복소수는 합 $2p$와 곱 $p^2 + q^2$이 모두 실수예요. 그래서 계수가 실수인 이차방정식이 만들어져요. 거꾸로, **계수가 실수인 이차방정식의 한 근이 $p + qi$이면 다른 한 근은 $p - qi$**예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "실수 $a$, $b$에 대하여 이차방정식 $x^2 + ax + b = 0$의 한 근이 $1 + 2i$일 때, $b$의 값을 구해 보세요.",
            answer: 5,
            hints: ["계수가 실수이니 다른 한 근은 $1 - 2i$예요.", "$b$는 두 근의 곱이에요."],
            explain: "다른 한 근은 $1 - 2i$이고, 곱은 $(1 + 2i)(1 - 2i) = 1 + 4 = 5$라서 $b = 5$예요. 합이 2이니 $a = -2$예요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 복소수 범위에서 인수분해",
          blocks: [
            {
              type: "text",
              md: "두 근 $\\alpha$, $\\beta$를 알면 $ax^2 + bx + c = a(x - \\alpha)(x - \\beta)$로 쓸 수 있어요. 근이 허수여도 돼요. $x^2 + 4 = 0$의 근이 $\\pm 2i$이니, 실수 범위에서는 인수분해되지 않던 $x^2 + 4$가 복소수 범위에서는 $(x + 2i)(x - 2i)$로 인수분해돼요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          md: "근과 계수의 관계는 실근, 중근, 허근 **어느 경우에도** 성립해요. 계수가 실수이면 허근은 늘 켤레복소수끼리 짝을 이뤄요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-just-solve",
      question: "그냥 근을 구해서 더하면 되는데 왜 이걸 배워요?",
      answer: [
        {
          type: "text",
          md: "근이 $\\frac{5 \\pm \\sqrt{13}}{2}$처럼 복잡하면 제곱해서 더하는 계산이 길고 틀리기 쉬워요. 합과 곱은 계수에서 바로 읽혀서 훨씬 짧아요. 또 계수에 문자 $k$가 들어 있어 근을 깔끔하게 쓸 수 없을 때도 합과 곱은 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-check-by-formula",
          question: "근의 공식으로 구한 두 근을 직접 더해도 같아요?",
          answer: [
            {
              type: "text",
              md: "같아요. 두 근 $\\frac{-b + \\sqrt{D}}{2a}$와 $\\frac{-b - \\sqrt{D}}{2a}$를 더하면 $\\sqrt{D}$가 지워져 $\\frac{-2b}{2a} = -\\frac{b}{a}$예요. 곱하면 $\\frac{b^2 - D}{4a^2} = \\frac{4ac}{4a^2} = \\frac{c}{a}$예요. ($D = b^2 - 4ac$)",
            },
          ],
          leadsTo: "m3-quadratic-formula",
        },
      ],
    },
    {
      id: "why-minus-sign",
      question: "합은 왜 b/a가 아니라 −b/a예요?",
      answer: [
        {
          type: "text",
          md: "근이 $\\alpha$라는 것은 인수가 $(x - \\alpha)$라는 뜻이에요. 인수에 이미 **빼기**가 들어 있어요. $(x - \\alpha)(x - \\beta)$를 펼치면 $x$항이 $-\\alpha x - \\beta x = -(\\alpha + \\beta)x$가 되어서 계수에 $-$가 붙어요.",
        },
        {
          type: "text",
          md: "곱은 $(-\\alpha) \\times (-\\beta) = \\alpha\\beta$로 빼기가 두 번 곱해져서 부호가 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-expand",
          question: "(x − α)(x − β)는 어떻게 펼쳐요?",
          answer: [
            {
              type: "text",
              md: "곱셈 공식 $(x + a)(x + b) = x^2 + (a + b)x + ab$에 $a = -\\alpha$, $b = -\\beta$를 넣으면 돼요. $x^2 + (-\\alpha - \\beta)x + (-\\alpha)(-\\beta)$가 돼요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-imaginary-too",
      question: "근이 허수여도 정말 성립해요?",
      answer: [
        {
          type: "text",
          md: "성립해요. 유도할 때 쓴 것은 '두 근이 $\\alpha$, $\\beta$이면 좌변이 $a(x - \\alpha)(x - \\beta)$'라는 사실과 전개뿐이에요. 근이 실수인지 허수인지는 어디에도 쓰지 않았어요. $x^2 - 2x + 5 = 0$의 근 $1 \\pm 2i$로 확인하면 합 2, 곱 $1 + 4 = 5$예요.",
        },
      ],
      children: [
        {
          id: "why-which-roots",
          question: "근이 실근인지 허근인지는 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "판별식 $D = b^2 - 4ac$의 부호로 알아요. 근과 계수의 관계는 합과 곱만 알려 주고 근의 종류는 알려 주지 않아요. 두 근이 실수라는 조건이 필요한 문제에서는 $D \\ge 0$도 함께 확인해요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
    {
      id: "why-square-sum",
      question: "α² + β²은 왜 (α + β)² − 2αβ예요?",
      answer: [
        {
          type: "text",
          md: "$(\\alpha + \\beta)^2 = \\alpha^2 + 2\\alpha\\beta + \\beta^2$이에요. 여기에는 우리가 원하는 $\\alpha^2 + \\beta^2$ 말고 $2\\alpha\\beta$가 더 들어 있으니, 그만큼 빼면 돼요.",
        },
      ],
      children: [
        {
          id: "why-symmetric-only",
          question: "어떤 식이든 합과 곱으로 나타낼 수 있어요?",
          answer: [
            {
              type: "text",
              md: "$\\alpha$와 $\\beta$를 서로 바꿔도 변하지 않는 식이면 돼요. $\\alpha^2 + \\beta^2$, $\\frac{1}{\\alpha} + \\frac{1}{\\beta}$가 그래요. 하지만 $\\alpha - \\beta$처럼 바꾸면 부호가 달라지는 식은 합과 곱만으로 하나로 정해지지 않아요. 그래서 $(\\alpha - \\beta)^2$처럼 제곱한 꼴로 다뤄요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "product-fraction",
      title: "두 근의 곱",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $3x^2 + 6x - 2 = 0$의 두 근의 **곱**을 구해 보세요. (분수는 −1/2처럼 써요.)",
        answer: -2 / 3,
        hints: ["곱은 $\\frac{c}{a}$예요."],
        explain: "$\\alpha\\beta = \\frac{c}{a} = \\frac{-2}{3} = -\\frac{2}{3}$이에요. 합은 $-\\frac{6}{3} = -2$예요.",
      },
    },
    {
      id: "from-sum-product",
      title: "합과 곱으로 방정식 쓰기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "합이 $-2$, 곱이 $-3$인 두 수를 근으로 하는 이차방정식은 무엇일까요?",
        choices: ["$x^2 + 2x - 3 = 0$", "$x^2 - 2x - 3 = 0$", "$x^2 + 2x + 3 = 0$", "$x^2 - 3x - 2 = 0$"],
        answer: 0,
        hints: ["$x^2 - (\\text{합})x + (\\text{곱}) = 0$에 넣어요."],
        explain: "$x^2 - (-2)x + (-3) = x^2 + 2x - 3 = 0$이에요. 두 근은 $1$과 $-3$이에요.",
      },
    },
    {
      id: "make-equation-puzzle",
      title: "근을 옮겨 방정식 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 근 $\\alpha$, $\\beta$를 끌어 옮겨, 펼친 식이 $x^2 + 2x - 8 = 0$이 되게 해 보세요.",
        widget: "RootsCoefficientsBoard",
        params: { alpha: 1, beta: 3, ratio: false },
        goal: (s) => {
          const r = board(s);
          return !!r && r.mode === "real" && r.a === 1 && r.b === 2 && r.c === -8;
        },
        hints: ["$x$의 계수가 2이니 두 근의 합은 $-2$예요.", "곱이 $-8$이니 두 근의 부호는 서로 달라요."],
        explain: "합이 $-2$, 곱이 $-8$인 두 수는 $-4$와 $2$예요. $(x + 4)(x - 2) = x^2 + 2x - 8$이에요.",
      },
    },
    {
      id: "sum-of-squares",
      title: "제곱의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 - 3x - 1 = 0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\alpha^2 + \\beta^2$의 값을 구해 보세요.",
        answer: 11,
        hints: ["$\\alpha + \\beta = 3$, $\\alpha\\beta = -1$이에요.", "$(\\alpha + \\beta)^2 - 2\\alpha\\beta$"],
        explain: "$3^2 - 2 \\times (-1) = 9 + 2 = 11$이에요.",
      },
    },
    {
      id: "conjugate-puzzle",
      title: "허근으로 방정식 만들기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "두 근 $p \\pm qi$의 $p$, $q$를 바꾸어, 방정식이 $x^2 - 4x + 13 = 0$이 되게 해 보세요.",
        widget: "RootsCoefficientsBoard",
        params: { mode: "conjugate", p: 1, q: 2 },
        goal: (s) => {
          const r = board(s);
          return !!r && r.mode === "conjugate" && r.a === 1 && r.b === -4 && r.c === 13;
        },
        hints: ["합 $2p$가 4가 되어야 해요.", "곱 $p^2 + q^2$이 13이 되어야 해요."],
        explain: "$2p = 4$에서 $p = 2$, $4 + q^2 = 13$에서 $q = 3$이에요. 두 근은 $2 \\pm 3i$이고, 근의 공식으로도 $x = \\frac{4 \\pm \\sqrt{-36}}{2} = 2 \\pm 3i$예요.",
      },
    },
    {
      id: "ratio-sum",
      title: "분수 꼴의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 - 4x + 2 = 0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\dfrac{\\beta}{\\alpha} + \\dfrac{\\alpha}{\\beta}$의 값을 구해 보세요.",
        answer: 6,
        hints: ["통분하면 $\\frac{\\alpha^2 + \\beta^2}{\\alpha\\beta}$예요.", "$\\alpha^2 + \\beta^2 = 4^2 - 2 \\times 2$"],
        explain: "$\\alpha + \\beta = 4$, $\\alpha\\beta = 2$라서 $\\alpha^2 + \\beta^2 = 16 - 4 = 12$이고, $\\frac{12}{2} = 6$이에요.",
      },
    },
  ],
};

export default lesson;
