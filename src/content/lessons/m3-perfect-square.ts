/**
 * 완전제곱식(중3).
 * PerfectSquareCompleter로 x² 타일에 x 막대를 두 변으로 나눠 붙이고 모서리를 1 타일로 채워,
 * "상수항 = (x의 계수의 절반)²"과 "가운데 항 = ±2 × (두 수의 곱)"을 손으로 찾는다.
 * QuadTileRectangle(정사각형 모드)로 (ax + b)² 꼴을 확인하고,
 * 마지막에 x² + 6x + 5 = (x + 3)² − 4처럼 완전제곱식을 이용해 식을 고치는 것을 예고만 한다(이차방정식 풀이는 다루지 않는다).
 */
import type { Lesson } from "@/content/types";
import type { PerfectSquareCompleterState } from "@/widgets/PerfectSquareCompleter";

const completer = (s: unknown): PerfectSquareCompleterState | null =>
  s && typeof s === "object" && "corner" in s && "square" in s ? (s as PerfectSquareCompleterState) : null;

const lesson: Lesson = {
  conceptId: "m3-perfect-square",

  hook: {
    title: "정사각형 텃밭",
    comic: [
      {
        scene: "outdoors",
        narration: "주말 농장",
        actors: [{ who: "grandparent", name: "할머니", mood: "happy" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "grandparent", text: "한 변이 $x$ m인 정사각형 텃밭 옆에 긴 밭 6개를 붙이려고 해." },
          { who: "doyun", text: "긴 밭은 폭 1 m, 길이 $x$ m니까 넓이를 다 더하면 $x^2 + 6x$예요." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking" }],
        prop: { item: "paper", label: "$x^2 + 6x + 36$" },
        lines: [
          { who: "junho", text: "긴 밭이 6개니까 1\u00a0m짜리 작은\u00a0밭은 $6 \\times 6 = 36$개면 되겠다!" },
          { who: "minseo", text: "한 변이 $x + 6$이 되려면 긴 밭이 아래에도 6개 있어야 하지 않아?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "긴 밭은 6개뿐인데 어떻게 붙여야 정사각형이 되지?" },
          { who: "pago", text: "작은 밭을 몇 개 더하면 전체가 정사각형이 될까요?" },
        ],
      },
    ],
    md: "긴 밭은 $x$ 막대, 작은 밭은 1\u00a0타일이에요. 아래에서 막대를 옮기고 모서리를 채워 정사각형을 만들어 보세요.",
    widget: { widget: "PerfectSquareCompleter", params: { b: 6, c: 0 } },
  },

  steps: [
    {
      id: "meaning",
      title: "완전제곱식이란",
      blocks: [
        {
          type: "text",
          md: "가로와 세로가 같은 직사각형, 곧 정사각형이 되는 타일 묶음을 살펴봐요. 한 변을 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { square: true, p: 2, maxX: 2, minConst: -4, maxConst: 4 },
          caption: "한 변이 바뀌어도 늘 같은 점은 무엇인가요? 처음 항과 끝 항, 가운데 항을 비교해 보세요.",
        },
        {
          type: "text",
          md: "$(x + 2)^{2}$, $(2x - 1)^{2}$처럼 **다항식의 제곱으로 된 식**, 또는 $3(x - 1)^{2}$처럼 **이 식에 수를 곱한 식**을 **완전제곱식**이라고 해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} a^{2} + 2ab + b^{2} = (a + b)^{2} \\\\ a^{2} - 2ab + b^{2} = (a - b)^{2} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 완전제곱식으로 인수분해되는 것은 어느 것일까요?",
            choices: ["$x^{2} + 4x + 4$", "$x^{2} + 4x + 2$", "$x^{2} - 4$", "$x^{2} + 2x + 4$"],
            answer: 0,
            hints: ["끝 항이 어떤 수의 제곱이고, 가운데 항이 그 수의 2배에 $x$를 곱한 것인지 봐요."],
            explain: "$x^{2} + 4x + 4 = x^{2} + 2 \\times x \\times 2 + 2^{2} = (x + 2)^{2}$이에요. $x^{2} + 2x + 4$는 끝 항이 $2^{2}$인데 가운데 항이 $4x$가 아니라서 완전제곱식이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**완전제곱식**: (다항식)² 또는 수 × (다항식)². 타일로 보면 **정사각형** 하나로 모이는 식이에요.",
        },
      ],
    },
    {
      id: "fill-corner",
      title: "모서리를 채우는 상수항",
      blocks: [
        {
          type: "text",
          md: "$x^{2} + 6x$에서 시작해요. 처음엔 $x$ 막대 6개가 모두 오른쪽에 붙어 있어요. 막대를 아래로 옮겨 보고, 생긴 모서리 빈칸을 1 타일로 채워 보세요.",
        },
        {
          type: "widget",
          widget: "PerfectSquareCompleter",
          params: { b: 6, c: 0 },
          caption: "막대를 몇 개씩 나누면 전체가 정사각형이 되나요? 그때 모서리는 몇 칸인가요?",
        },
        {
          type: "anim",
          anim: "M3SquareCornerFill",
          caption: "막대 6개를 어떻게 붙여야 정사각형이 되는지, 모서리에 1\u00a0타일이 몇 개 필요한지 보세요.",
        },
        {
          type: "text",
          md: `막대를 3개씩 똑같이 나누면 모서리는 $3 \\times 3 = 9$칸이에요. 그래서 $x^{2} + 6x + 9 = (x + 3)^{2}$이에요.

막대 수를 8개, 10개로 바꿔서 같은 규칙이 되는지 확인해 보세요. 막대가 홀수 개이면 정수 개씩 똑같이 나눌 수 없어요. 그럴 땐 $x^{2} + x + \\frac{1}{4} = \\left(x + \\frac{1}{2}\\right)^{2}$처럼 분수가 나와요.`,
        },
        {
          type: "math",
          tex: "x^{2} + bx + \\left(\\frac{b}{2}\\right)^{2} = \\left(x + \\frac{b}{2}\\right)^{2}",
        },
        {
          type: "check",
          key: "fill-corner.4",
          question: {
            kind: "numeric",
            prompt: "$x^{2} + 10x + \\square$가 완전제곱식이 되도록 $\\square$ 안에 알맞은 수를 구해 보세요.",
            answer: 25,
            hints: ["$x$의 계수 10을 반으로 나누면 얼마인가요?", "그 수를 제곱해요."],
            explain: "$\\left(\\frac{10}{2}\\right)^{2} = 5^{2} = 25$예요. $x^{2} + 10x + 25 = (x + 5)^{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x^{2} + bx + \\square$가 완전제곱식이 되려면 **$\\square = \\left(\\frac{b}{2}\\right)^{2}$**, 곧 $x$의 계수의 절반의 제곱이에요. $x^{2} - 12x + 36 = (x - 6)^{2}$처럼 $b$가 음수여도 제곱하면 양수예요.",
        },
      ],
    },
    {
      id: "find-middle",
      title: "가운데 항 찾기",
      blocks: [
        {
          type: "text",
          md: "이번엔 1 타일이 16개로 정해져 있어요. $x$ 막대를 몇 개 두어야 정사각형을 만들 수 있을까요?",
        },
        {
          type: "widget",
          widget: "PerfectSquareCompleter",
          params: { b: 2, c: 16, bMax: 10, lock: ["c"] },
          caption: "1 타일 16개가 정사각형 모서리가 되려면 한 변에 몇 칸이어야 하나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^{2} + 8x + 16 = (x + 4)^{2} \\\\ x^{2} - 8x + 16 = (x - 4)^{2} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{2} + \\square x + 49$가 완전제곱식이 되도록 하는 **양수** $\\square$를 구해 보세요.",
            answer: 14,
            hints: ["49는 무엇의 제곱인가요?", "가운데 항은 $2 \\times x \\times 7$이에요."],
            explain: "$49 = 7^{2}$이라 $(x + 7)^{2} = x^{2} + 14x + 49$예요. 양수 $\\square$는 14예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^{2} + \\square x + 16$에서 $\\square$는 8만이 아니에요. $(x - 4)^{2} = x^{2} - 8x + 16$도 완전제곱식이라 **$\\square = 8$ 또는 $-8$**이에요. 음수 막대는 위 타일 그림에서 다룰 수 없지만, 식으로는 늘 두 가지를 생각해요.",
        },
      ],
    },
    {
      id: "leading-coef",
      title: "x²의 계수가 1이 아닐 때",
      blocks: [
        {
          type: "text",
          md: "$4x^{2} + 12x + 9$의 타일로 정사각형을 만들어 보세요. 한 변의 $x$의 계수와 상수항을 정해야 해요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { square: true, a: 1, p: 1, maxX: 3, minConst: -4, maxConst: 4, target: [4, 12, 9] },
          caption: "x² 타일 4장을 정사각형으로 놓으려면 한 변에 x가 몇 개 있어야 하나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 4x^{2} + 12x + 9 \\\\ = (2x)^{2} + 2 \\times 2x \\times 3 + 3^{2} \\\\ = (2x + 3)^{2} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$9x^{2} - 24x + 16$을 인수분해하면 어느 것일까요?",
            choices: ["$(3x - 4)^{2}$", "$(9x - 4)^{2}$", "$(3x + 4)^{2}$", "$(3x - 8)^{2}$"],
            answer: 0,
            hints: ["$9x^{2} = (3x)^{2}$, $16 = 4^{2}$이에요.", "가운데 항 $-24x$는 $-2 \\times 3x \\times 4$와 같은가요?"],
            explain: "$9x^{2} - 24x + 16 = (3x)^{2} - 2 \\times 3x \\times 4 + 4^{2} = (3x - 4)^{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "처음 항이 $\\square^{2}$, 끝 항이 $\\triangle^{2}$일 때 가운데 항이 $\\pm 2 \\times \\square \\times \\triangle$이면 완전제곱식 $(\\square \\pm \\triangle)^{2}$이에요.",
        },
      ],
    },
    {
      id: "almost-square",
      title: "완전제곱식이 아닐 때",
      blocks: [
        {
          type: "text",
          md: "$x^{2} + 6x + 5$는 완전제곱식이 아니에요. 그래도 정사각형에 가깝게 놓아 볼 수 있어요. 막대를 똑같이 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "PerfectSquareCompleter",
          params: { b: 6, k: 6, c: 5, lock: ["b", "c"] },
          caption: "막대를 3개씩 나누면 모서리에 빈칸이 몇 칸 남나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^{2} + 6x + 5 = (x^{2} + 6x + 9) - 4 \\\\ = (x + 3)^{2} - 4 \\end{gathered}",
        },
        {
          type: "text",
          md: "이렇게 **(완전제곱식) + (수)** 꼴로 고치는 방법은, 뒤에서 이차방정식의 근의 공식을 만들 때와 이차함수 그래프의 꼭짓점을 찾을 때 다시 써요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{2} + 8x + 10 = (x + 4)^{2} - \\square$일 때 $\\square$ 안에 알맞은 수를 구해 보세요.",
            answer: 6,
            hints: ["$(x + 4)^{2}$을 전개하면 상수항이 얼마인가요?"],
            explain: "$(x + 4)^{2} = x^{2} + 8x + 16$이에요. $x^{2} + 8x + 10$은 이보다 6 작아서 $(x + 4)^{2} - 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 $x^{2} + bx + c$도 모서리를 $\\left(\\frac{b}{2}\\right)^{2}$칸으로 맞추면 $\\left(x + \\frac{b}{2}\\right)^{2}$에 수를 더하거나 뺀 꼴로 바꿀 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-half",
      question: "왜 x의 계수를 반으로 나눠서 제곱해요?",
      answer: [
        {
          type: "text",
          md: "$(x + k)^{2} = x^{2} + 2kx + k^{2}$이에요. $x$ 막대 $2k$개를 두 변에 $k$개씩 붙이면 모서리가 한 변이 $k$인 정사각형이 되고, 그 넓이가 $k^{2}$이에요. 막대 수의 절반이 $k$라서 절반을 제곱해요.",
        },
      ],
      children: [
        {
          id: "why-split-even",
          question: "막대를 꼭 똑같이 나눠야 해요?",
          answer: [
            {
              type: "text",
              md: "오른쪽에 2개, 아래에 4개를 붙이면 모서리가 $2 \\times 4$칸이에요. 채우면 $(x + 2)(x + 4)$인 직사각형은 되지만, 가로 $x + 2$와 세로 $x + 4$가 달라서 정사각형은 아니에요. 두 변이 같으려면 똑같이 나눠야 해요.",
            },
            { type: "widget", widget: "PerfectSquareCompleter", params: { b: 6, k: 2, c: 8, lock: ["b"] }, caption: "오른쪽 막대 수를 바꾸면 모서리 칸 수가 어떻게 달라지나요?" },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-two-answers",
      question: "x² + □x + 16의 □는 왜 두 개예요?",
      answer: [
        {
          type: "text",
          md: "$(x + 4)^{2} = x^{2} + 8x + 16$이고 $(x - 4)^{2} = x^{2} - 8x + 16$이에요. 4를 제곱해도 16, $-4$를 제곱해도 16이라서 끝 항만 보고는 괄호 안의 부호를 정할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-neg-square",
          question: "−4를 제곱하면 왜 16이에요?",
          answer: [
            {
              type: "text",
              md: "$(-4)^{2} = (-4) \\times (-4)$이고, 음수끼리 곱하면 양수라서 16이에요. 그래서 $(x - 4)^{2}$의 끝 항도 양수예요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-constant-multiple",
      question: "2(x + 1)²처럼 수를 곱한 것도 왜 완전제곱식이에요?",
      answer: [
        {
          type: "text",
          md: "수를 곱해도 괄호 안이 (일차식)²이라는 성질은 그대로이기 때문이에요. 교과서에서도 다항식의 제곱에 수를 곱한 식까지 완전제곱식이라고 해요. $2x^{2} + 4x + 2 = 2(x^{2} + 2x + 1) = 2(x + 1)^{2}$이에요.",
        },
      ],
      children: [
        {
          id: "why-common-first-square",
          question: "2x² + 4x + 2는 바로 공식을 쓰면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$2x^{2}$은 정수 계수 일차식의 제곱이 아니라서 바로 쓰기 어려워요. 공통인수 2를 먼저 묶으면 괄호 안이 $x^{2} + 2x + 1$이 되어 공식이 보여요.",
            },
          ],
          leadsTo: "m3-factorization",
        },
      ],
    },
    {
      id: "why-useful",
      question: "완전제곱식은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "$x^{2} + 6x + 10 = (x + 3)^{2} + 1$로 고치면, $(x + 3)^{2}$은 0보다 작아질 수 없으니 이 식의 값은 늘 1 이상이에요. 가장 작은 값은 $x = -3$일 때 1이에요. 이런 생각이 뒤에서 이차방정식과 이차함수에 그대로 쓰여요.",
        },
      ],
      children: [
        {
          id: "why-square-nonneg",
          question: "제곱한 값은 왜 0보다 작을 수 없어요?",
          answer: [
            {
              type: "text",
              md: "양수끼리 곱해도, 음수끼리 곱해도 양수예요. 0을 제곱하면 0이에요. 그래서 어떤 수를 제곱해도 0 이상이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "constant-warmup",
      title: "상수항 몸풀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$x^{2} + 14x + \\square$가 완전제곱식이 되도록 $\\square$ 안에 알맞은 수를 구해 보세요.",
        answer: 49,
        hints: ["$x$의 계수의 절반은 얼마인가요?"],
        explain: "$\\left(\\frac{14}{2}\\right)^{2} = 7^{2} = 49$예요. $x^{2} + 14x + 49 = (x + 7)^{2}$이에요.",
      },
    },
    {
      id: "spot-not-square",
      title: "완전제곱식이 아닌 것",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 완전제곱식이 **아닌** 것은 어느 것일까요?",
        choices: ["$x^{2} - 2x + 1$", "$4x^{2} + 4x + 1$", "$x^{2} + 6x + 36$", "$x^{2} - x + \\frac{1}{4}$"],
        answer: 2,
        hints: ["보기마다 $\\left(\\frac{b}{2}\\right)^{2}$이 상수항과 같은지 봐요.", "$x^{2} + 6x$에 필요한 상수항은 얼마인가요?"],
        explain: "$x^{2} + 6x$가 완전제곱식이 되려면 상수항이 $3^{2} = 9$여야 하는데 36이라서 아니에요. 나머지는 $(x - 1)^{2}$, $(2x + 1)^{2}$, $\\left(x - \\frac{1}{2}\\right)^{2}$이에요.",
      },
    },
    {
      id: "complete-25",
      title: "1 타일 25개로 정사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^{2} + \\square x + 25$가 완전제곱식이 되도록 $x$ 막대 수를 정하고, 막대를 나눠 붙여 정사각형을 완성해 보세요.",
        widget: "PerfectSquareCompleter",
        params: { b: 2, k: 2, c: 25, bMax: 10, lock: ["c"] },
        goal: (s) => {
          const m = completer(s);
          return !!m && m.square && m.c === 25 && m.b === 10;
        },
        hints: ["1 타일 25개가 정사각형 모서리가 되려면 한 변이 몇 칸이어야 하나요?", "모서리 한 변이 5칸이면 막대는 오른쪽과 아래에 각각 몇 개인가요?"],
        explain: "$25 = 5^{2}$이라 막대를 5개씩, 모두 10개 붙여요. $x^{2} + 10x + 25 = (x + 5)^{2}$이에요. 식으로는 $x^{2} - 10x + 25 = (x - 5)^{2}$도 있어요.",
      },
    },
    {
      id: "middle-9x2",
      title: "가운데 항 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$9x^{2} + kx + 4$가 완전제곱식이 되도록 하는 **양수** $k$를 구해 보세요.",
        answer: 12,
        hints: ["$9x^{2} = (3x)^{2}$, $4 = 2^{2}$이에요.", "가운데 항은 $2 \\times 3x \\times 2$예요."],
        explain: "$(3x + 2)^{2} = 9x^{2} + 12x + 4$라서 $k = 12$예요. ($k = -12$이면 $(3x - 2)^{2}$이에요.)",
      },
    },
    {
      id: "product-plus-k",
      title: "더해서 완전제곱식",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$(x - 1)(x - 5) + k$가 완전제곱식이 되도록 하는 수 $k$를 구해 보세요.",
        answer: 4,
        hints: ["먼저 $(x - 1)(x - 5)$를 전개해요.", "$x^{2} - 6x + \\square$가 완전제곱식이 되려면 $\\square$는 얼마여야 하나요?"],
        explain: "$(x - 1)(x - 5) = x^{2} - 6x + 5$예요. 완전제곱식이 되려면 상수항이 $3^{2} = 9$여야 하므로 $5 + k = 9$, $k = 4$예요. 이때 $(x - 3)^{2}$이에요.",
      },
    },
    {
      id: "coef-2",
      title: "수를 곱한 완전제곱식",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$2x^{2} - 12x + k$가 완전제곱식이 되도록 하는 수 $k$를 구해 보세요.",
        answer: 18,
        hints: ["공통인수 2로 묶어 $2(x^{2} - 6x + \\square)$로 생각해요."],
        explain: "$2x^{2} - 12x + k = 2\\left(x^{2} - 6x + \\frac{k}{2}\\right)$이에요. 괄호 안이 완전제곱식이려면 $\\frac{k}{2} = 9$라서 $k = 18$이에요. 이때 $2(x - 3)^{2}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "grandparent", name: "할머니", mood: "happy" }],
      prop: { item: "paper", label: "$(x + 3)^2$" },
      lines: [
        { who: "doyun", text: "긴 밭을 3개씩 나눠 붙이고, 모서리에 작은\u00a0밭 9개만 더하면 돼요." },
        { who: "grandparent", text: "한 변이 $(x + 3)$ m인 정사각형 밭이 되는구나." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "surprised" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "36이 아니라 6의 절반 3을 제곱한 9였네!" },
        { who: "pago", text: "$x$의 계수의 절반을 제곱해 더하면 완전제곱식이 돼요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3SquareCornerFill" },
    tex: "\\begin{gathered} x^{2} + bx + \\left(\\frac{b}{2}\\right)^{2} \\\\ = \\left(x + \\frac{b}{2}\\right)^{2} \\end{gathered}",
    line: "완전제곱식은 정사각형 하나로 모이는 식이에요. 막대를 반씩 나눠 붙이고 빈 모서리를 채워요.",
  },
};

export default lesson;
