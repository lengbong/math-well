/**
 * 다항식의 계산(중2).
 * PolyTermMerger로 괄호를 풀고 동류항을 합쳐 다항식의 덧셈·뺄셈(이차식 포함)을 하고,
 * MonomialAreaModel과 MonomialDistributor로 (단항식) × (다항식)을 분배법칙으로 전개한다.
 * (다항식) ÷ (단항식)은 넓이에서 세로를 거꾸로 찾는 일, 곧 항마다 나누는 일로 본다.
 */
import type { Lesson } from "@/content/types";
import type { PolyTermMergerState } from "@/widgets/PolyTermMerger";
import type { MonomialAreaModelState } from "@/widgets/MonomialAreaModel";
import type { MonomialDistributorState } from "@/widgets/MonomialDistributor";

const merger = (s: unknown): PolyTermMergerState | null =>
  s && typeof s === "object" && "simplest" in s && "coefs" in s && "groups" in s ? (s as PolyTermMergerState) : null;
const area = (s: unknown): MonomialAreaModelState | null =>
  s && typeof s === "object" && "areas" in s && "coefs" in s ? (s as MonomialAreaModelState) : null;
const dist = (s: unknown): MonomialDistributorState | null =>
  s && typeof s === "object" && "monoCoef" in s && "complete" in s ? (s as MonomialDistributorState) : null;

const lesson: Lesson = {
  conceptId: "m2-polynomial-operations",

  hook: {
    title: "두 사람의 장보기",
    comic: [
      {
        scene: "shop",
        actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "happy" }],
        prop: { item: "book", count: 2, label: "공책 $x$원, 펜 $y$원" },
        lines: [
          { who: "minseo", text: "나는 공책 3권, 펜 2자루. $(3x + 2y)$원이야." },
          { who: "doyun", text: "나는 공책 1권, 펜\u00a04자루. $(x + 4y)$원!" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$3 + 2 + 1 + 4 = 10$ ?" },
        lines: [
          { who: "doyun", text: "계산은 한꺼번에 하자. 수를 다 더해서 $10xy$원!" },
          { who: "harin", text: "왜? 공책 값이랑 펜 값은 다른데 붙여도\u00a0돼?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "neutral" }, { who: "pago", mood: "thinking", pose: "point" }],
        lines: [
          { who: "pago", text: "두 사람이 낼 돈을 합친 식은 어디까지 줄일 수 있을까요?" },
        ],
      },
    ],
    md: "아래에서 괄호를 풀고, 같은 색 카드끼리 합쳐 보세요.",
    widget: { widget: "PolyTermMerger", params: { expr: "(3x+2y)+(x+4y)" } },
  },

  steps: [
    {
      id: "add",
      title: "다항식의 덧셈",
      blocks: [
        {
          type: "text",
          md: "$(3x + 2y) + (x + 4y)$에서 괄호를 풀면 항이 네 개 나와요. 어떤 항끼리 합칠 수 있나요? 합칠 수 없는 두 카드를 눌러 보기도 하세요.",
        },
        {
          type: "widget",
          widget: "PolyTermMerger",
          params: { expr: "(3x+2y)+(x+4y)" },
          caption: "3x와 2y는 왜 합쳐지지 않을까요? 다 합치면 항이 몇 개 남나요?",
        },
        {
          type: "anim",
          anim: "M2BasketSort",
          caption: "두 바구니를 한데 모아 정리하면 몇 권, 몇 자루가 되는지 지켜보세요.",
        },
        {
          type: "check",
          key: "add.3",
          question: {
            kind: "choice",
            prompt: "$(2a + 3b) + (4a - 5b)$를 간단히 하면 어느 것일까요?",
            choices: ["$6a - 2b$", "$6a + 8b$", "$4ab$", "$6a - 8b$"],
            answer: 0,
            hints: ["$a$항끼리, $b$항끼리 모아요.", "$3b + (-5b)$는 얼마인가요?"],
            explain: "$a$항은 $2a + 4a = 6a$, $b$항은 $3b - 5b = -2b$예요. 그래서 $6a - 2b$예요.",
          },
        },
        {
          type: "text",
          md: "바구니를 모은 일을 식으로 쓰면 이래요.",
        },
        {
          type: "math",
          tex: "(3x + 2y) + (x + 4y) = 3x + 2y + x + 4y = (3 + 1)x + (2 + 4)y = 4x + 6y",
        },
        {
          type: "callout",
          tone: "idea",
          md: "다항식의 덧셈은 **괄호를 풀고 동류항끼리 모아** 계산해요. 문자와 차수가 모두 같은 항이 동류항이에요.",
        },
      ],
    },
    {
      id: "sub",
      title: "다항식의 뺄셈",
      blocks: [
        {
          type: "text",
          md: "이번에는 뺄셈이에요. $(3x + 2y) - (x - 4y)$에서 괄호 앞의 **−**를 잘 보고 괄호를 풀어 보세요. 괄호 안의 두 항은 각각 어떻게 바뀌나요?",
        },
        {
          type: "widget",
          widget: "PolyTermMerger",
          params: { expr: "(3x+2y)-(x-4y)" },
          caption: "괄호를 풀었을 때 −4y는 무엇으로 바뀌나요?",
        },
        {
          type: "math",
          tex: "(3x + 2y) - (x - 4y) = 3x + 2y - x + 4y = 2x + 6y",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(5x - 2y) - (2x - 3y)$를 간단히 했을 때 $y$의 계수는 무엇일까요?",
            answer: 1,
            hints: ["괄호를 풀면 $-2x$ 다음 항은 무엇인가요?", "$-2y + 3y$를 계산해요."],
            explain: "$(5x - 2y) - (2x - 3y) = 5x - 2y - 2x + 3y = 3x + y$예요. $y$의 계수는 1이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$-(x - 4y)$를 $-x - 4y$로 풀면 틀려요. 괄호 앞의 −는 괄호 안의 **모든 항**에 곱해져서 $-x + 4y$가 돼요. 다항식의 뺄셈은 빼는 식의 각 항의 부호를 바꾸어 더하는 것과 같아요.",
        },
      ],
    },
    {
      id: "quadratic",
      title: "이차식의 덧셈과 뺄셈",
      blocks: [
        {
          type: "text",
          md: `$2x^{2} - 6x + 2$처럼 다항식에서 **차수가 가장 큰 항의 차수가 2**인 다항식을 **이차식**이라고 해요.

이차식도 똑같이 괄호를 풀고 동류항끼리 모아요. 아래에서 $x^{2}$ 카드와 $x$ 카드를 합쳐 보려고 해 보세요.`,
        },
        {
          type: "widget",
          widget: "PolyTermMerger",
          params: { expr: "2(x^2-3x+1)-(x^2+x-4)" },
          caption: "괄호 앞의 2와 −는 안의 항들을 어떻게 바꾸나요? x²과 x는 합쳐지나요?",
        },
        {
          type: "math",
          tex: "2(x^{2} - 3x + 1) - (x^{2} + x - 4) = 2x^{2} - 6x + 2 - x^{2} - x + 4 = x^{2} - 7x + 6",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(x^{2} + 3x - 2) - (2x^{2} - x + 5)$를 간단히 하면 어느 것일까요?",
            choices: ["$-x^{2} + 4x - 7$", "$-x^{2} + 2x + 3$", "$3x^{2} + 2x + 3$", "$-x^{2} + 4x + 3$"],
            answer: 0,
            hints: ["빼는 식의 세 항의 부호를 모두 바꿔요.", "$x^{2} - 2x^{2}$, $3x + x$, $-2 - 5$를 각각 계산해요."],
            explain: "$x^{2} + 3x - 2 - 2x^{2} + x - 5 = -x^{2} + 4x - 7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^{2}$과 $x$는 문자는 같아도 **차수가 달라서** 동류항이 아니에요. $x^{2} + x$를 $x^{3}$이나 $2x^{2}$으로 쓰면 틀려요. 그대로 두는 것이 가장 간단한 모습이에요.",
        },
      ],
    },
    {
      id: "distribute",
      title: "단항식과 다항식의 곱셈",
      blocks: [
        {
          type: "text",
          md: "가로가 $2x$, 세로가 $x + 3$인 직사각형의 넓이를 구해 봐요. 세로가 두 토막이라 직사각형도 두 띠로 나뉘어요.",
        },
        {
          type: "widget",
          widget: "MonomialAreaModel",
          params: { w: 2, wv: "x", terms: [[1, "x"], [3, ""]] },
          caption: "두 띠의 넓이는 각각 얼마인가요? 전체 넓이는 두 띠의 넓이를 어떻게 하면 되나요?",
        },
        {
          type: "text",
          md: `$2x(x + 3) = 2x \\times x + 2x \\times 3 = 2x^{2} + 6x$예요. 이렇게 단항식과 다항식의 곱을 분배법칙으로 풀어 하나의 다항식으로 나타내는 것을 **전개**한다고 하고, 그 식을 **전개식**이라고 해요.

부호가 섞여 있으면 어떨까요? 아래에서 $-2x$를 괄호 안의 항마다 곱해 보세요.`,
        },
        {
          type: "widget",
          widget: "MonomialDistributor",
          params: { mode: "mul", mono: "-2x", poly: "3x-y+1" },
          caption: "−2x와 −y를 곱하면 부호는 어떻게 되나요? 상수항 1에도 곱해야 할까요?",
        },
        {
          type: "math",
          tex: "-2x(3x - y + 1) = -6x^{2} + 2xy - 2x",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$-3a(2a - 4b)$를 전개했을 때 $ab$의 계수는 무엇일까요?",
            answer: 12,
            hints: ["$-3a$를 $-4b$에 곱해요.", "$(-3) \\times (-4)$의 부호는 무엇인가요?"],
            explain: "$-3a(2a - 4b) = -6a^{2} + 12ab$예요. $(-3a) \\times (-4b) = 12ab$라서 $ab$의 계수는 12예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2x(x + 3)$을 $2x^{2} + 3$이라고 하면 틀려요. 넓이 모형에서 아래 띠를 빼먹은 셈이에요. 단항식은 괄호 안의 **모든 항**에 한 번씩 곱해요.",
        },
      ],
    },
    {
      id: "divide",
      title: "다항식을 단항식으로 나누기",
      blocks: [
        {
          type: "text",
          md: "거꾸로 생각해 봐요. 가로가 $3x$이고 넓이가 $6x^{2} + 9x$인 직사각형의 세로는 무엇일까요? 세로의 계수를 바꿔서 넓이를 맞춰 보세요.",
        },
        {
          type: "widget",
          widget: "MonomialAreaModel",
          params: { w: 3, wv: "x", terms: [[1, "x"], [1, ""]], lock: ["w"] },
          caption: "x² 칸이 6개, x 칸이 9개가 되려면 세로는 무엇이어야 하나요?",
        },
        {
          type: "text",
          md: "세로를 구하는 것은 넓이를 가로로 나누는 일이에요. 띠마다 따로 나누면 돼요. 아래에서 항마다 $3x$로 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "MonomialDistributor",
          params: { mode: "div", mono: "3x", poly: "6x^2+9x" },
          caption: "항마다 분수로 놓고 약분해요. 넓이 모형에서 찾은 세로와 같나요?",
        },
        {
          type: "math",
          tex: "(6x^{2} + 9x) \\div 3x = \\frac{6x^{2}}{3x} + \\frac{9x}{3x} = 2x + 3",
        },
        {
          type: "text",
          md: "나누는 식이 분수 꼴이면 **역수를 곱해서** 계산해요.",
        },
        {
          type: "math",
          tex: "(6a^{2} - 4a) \\div \\frac{2}{3}a = (6a^{2} - 4a) \\times \\frac{3}{2a} = 9a - 6",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(12x^{2}y - 8xy^{2}) \\div 4xy$를 계산하면 어느 것일까요?",
            choices: ["$3x - 2y$", "$3x - 8xy^{2}$", "$3x + 2y$", "$3xy - 2xy$"],
            answer: 0,
            hints: ["두 항을 각각 $4xy$로 나눠요.", "$\\dfrac{8xy^{2}}{4xy}$를 약분하면 무엇인가요?"],
            explain: "$\\dfrac{12x^{2}y}{4xy} = 3x$, $\\dfrac{8xy^{2}}{4xy} = 2y$라서 $3x - 2y$예요. 둘째 항을 나누지 않으면 $3x - 8xy^{2}$처럼 틀린 답이 나와요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(다항식) ÷ (단항식)은 다항식의 **각 항을 단항식으로 나눠요**. 분수 꼴로 놓고 약분하거나, 나누는 식의 역수를 곱해 분배법칙으로 계산해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-like-terms",
      question: "3x + 2y는 왜 5xy가 아니에요?",
      answer: [
        {
          type: "text",
          md: `$3x$는 공책 3권 값, $2y$는 펜 2자루 값이에요. 둘을 합쳐 '5'라고 하면 무엇이 5개인지 알 수 없어요.

수를 넣어 확인해 봐요. $x = 2$, $y = 3$이면 $3x + 2y = 6 + 6 = 12$인데 $5xy = 5 \\times 2 \\times 3 = 30$이에요. 서로 달라요.`,
        },
      ],
      children: [
        {
          id: "why-square-not-like",
          question: "x²과 x는 둘 다 x가 있는데 왜 동류항이 아니에요?",
          answer: [
            {
              type: "text",
              md: `$x$는 길이처럼, $x^{2}$은 한 변이 $x$인 정사각형의 넓이처럼 생각할 수 있어요. 종류가 다른 양이에요.

$x = 3$을 넣으면 $x^{2} = 9$, $x = 3$이에요. $x^{2} + x = 12$인데, $2x^{2} = 18$이나 $x^{3} = 27$과는 달라요. 그래서 차수가 다른 항은 합치지 않고 그대로 둬요.`,
            },
          ],
          children: [
            {
              id: "why-coef-add",
              question: "동류항을 합칠 때는 왜 계수만 더해요?",
              answer: [
                {
                  type: "text",
                  md: "분배법칙 때문이에요. $3x + x = 3 \\times x + 1 \\times x = (3 + 1) \\times x = 4x$예요. $x$가 3개 있는 것에 1개를 더 모으면 $x$가 4개인 것과 같아요.",
                },
              ],
              leadsTo: "m1-linear-expression",
            },
          ],
        },
      ],
    },
    {
      id: "why-minus-flip",
      question: "괄호 앞에 −가 있으면 왜 안의 부호가 모두 바뀌어요?",
      answer: [
        {
          type: "text",
          md: `수로 확인해 봐요. $10 - (5 - 2) = 10 - 3 = 7$이에요.

- 첫 항만 바꾸면 $10 - 5 - 2 = 3$ → 틀려요.
- 모두 바꾸면 $10 - 5 + 2 = 7$ → 맞아요.

$-(5 - 2)$는 $(-1) \\times (5 - 2)$라서, 분배법칙으로 $-1$이 안의 항마다 곱해져요.`,
        },
      ],
      children: [
        {
          id: "why-minus-one",
          question: "−1을 곱하면 왜 부호가 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "양수에 음수를 곱하면 음수, 음수에 음수를 곱하면 양수예요. 그래서 $(-1) \\times (-2) = 2$, $(-1) \\times 5 = -5$처럼 $-1$을 곱하면 크기는 그대로이고 부호만 바뀌어요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-every-term",
      question: "단항식은 왜 괄호 안의 모든 항에 곱해요?",
      answer: [
        {
          type: "text",
          md: "넓이로 보면 분명해요. 세로가 $x + 3$이면 직사각형이 위아래 두 띠로 나뉘어요. 전체 넓이는 **두 띠의 넓이를 더한 것**이라, 가로 $2x$가 $x$에도 3에도 곱해져야 해요.",
        },
        { type: "widget", widget: "MonomialAreaModel", params: { w: 2, wv: "x", terms: [[1, "x"], [3, ""]] }, caption: "한 띠를 빼먹으면 넓이가 얼마나 모자라나요?" },
      ],
      children: [
        {
          id: "why-distributive-numbers",
          question: "수에서도 그래요?",
          answer: [
            {
              type: "text",
              md: "네. $7 \\times 13 = 7 \\times (10 + 3) = 70 + 21 = 91$이에요. 7을 10에만 곱하고 3에는 곱하지 않으면 $70 + 3 = 73$이 되어 틀려요. 암산할 때 늘 쓰는 방법이 바로 분배법칙이에요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
      ],
    },
    {
      id: "why-divide-each",
      question: "나눗셈도 항마다 따로 나눠도 돼요?",
      answer: [
        {
          type: "text",
          md: `돼요. $3x$로 나누는 것은 $\\dfrac{1}{3x}$을 곱하는 것과 같아서 분배법칙을 쓸 수 있어요.

수로도 확인돼요. $(60 + 9) \\div 3 = 20 + 3 = 23$이고, 실제로 $69 \\div 3 = 23$이에요.`,
        },
      ],
      children: [
        {
          id: "why-not-reverse",
          question: "그럼 6 ÷ (2 + 1)도 6 ÷ 2 + 6 ÷ 1로 해도 돼요?",
          answer: [
            {
              type: "text",
              md: `안 돼요. $6 \\div (2 + 1) = 6 \\div 3 = 2$인데, $6 \\div 2 + 6 \\div 1 = 3 + 6 = 9$예요.

**나누어지는 쪽**이 여러 항일 때만 항마다 나눌 수 있어요. 나누는 쪽이 여러 항이면 역수가 $\\dfrac{1}{2} + \\dfrac{1}{1}$처럼 쪼개지지 않아요. $\\dfrac{1}{3}$과 $\\dfrac{3}{2}$은 다르니까요.`,
            },
          ],
          leadsTo: "e6-reciprocal-division",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "add-basic",
      title: "덧셈 몸풀기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$(4a - 3b) + (2a + 5b)$를 간단히 하면 어느 것일까요?",
        choices: ["$6a + 2b$", "$6a - 8b$", "$2a + 2b$", "$6a + 8b$"],
        answer: 0,
        hints: ["$a$항끼리, $b$항끼리 모아요."],
        explain: "$4a + 2a = 6a$, $-3b + 5b = 2b$라서 $6a + 2b$예요.",
      },
    },
    {
      id: "sub-quadratic",
      title: "뺄셈 몸풀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(2x^{2} - x + 3) - (x^{2} - 4x + 1)$을 간단히 했을 때 $x$의 계수는 무엇일까요?",
        answer: 3,
        hints: ["빼는 식의 $-4x$는 괄호를 풀면 무엇이 되나요?"],
        explain: "$2x^{2} - x + 3 - x^{2} + 4x - 1 = x^{2} + 3x + 2$예요. $x$의 계수는 3이에요.",
      },
    },
    {
      id: "vanishing-x",
      title: "사라지는 항",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$2(x^{2} - 3x + 1) - 3(x^{2} - 2x - 1)$을 더 합칠 것이 없을 때까지 간단히 해 보세요. 다 하고 나면 $x$항은 어떻게 되나요?",
        widget: "PolyTermMerger",
        params: { expr: "2(x^2-3x+1)-3(x^2-2x-1)" },
        goal: (s) => {
          const m = merger(s);
          return !!m && m.simplest && (m.coefs["x^{2}"] ?? 0) === -1 && (m.coefs["x"] ?? 0) === 0 && (m.coefs[""] ?? 0) === 5;
        },
        hints: ["두 괄호를 모두 풀어요. 뒤의 괄호 앞은 −3이에요.", "$-6x$와 $+6x$를 합치면 무엇이 되나요?"],
        explain: "$2x^{2} - 6x + 2 - 3x^{2} + 6x + 3 = -x^{2} + 5$예요. $-6x + 6x = 0$이라 $x$항이 사라져요.",
      },
    },
    {
      id: "find-monomial",
      title: "괄호 밖의 단항식",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\square\\, a(2a - b + 4) = -6a^{2} + 3ab - 12a$가 되도록 단항식의 계수를 정하고, 괄호 안의 항마다 곱해 확인해 보세요.",
        widget: "MonomialDistributor",
        params: { mode: "mul", mono: "a", poly: "2a-b+4", adjust: true },
        goal: (s) => {
          const d = dist(s);
          return !!d && d.complete && d.monoCoef === -3 && d.coefs["a^{2}"] === -6 && d.coefs["ab"] === 3 && d.coefs["a"] === -12;
        },
        hints: ["$a^{2}$의 계수 $-6$은 단항식의 계수에 2를 곱한 것이에요.", "단항식의 계수에 4를 곱하면 $-12$가 되는지도 확인해요."],
        explain: "계수를 $k$라 하면 $2k = -6$이라 $k = -3$이에요. $-3a(2a - b + 4) = -6a^{2} + 3ab - 12a$로 세 항이 모두 맞아요.",
      },
    },
    {
      id: "area-height",
      title: "세로를 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$(12x^{2} + 6x) \\div 3x$를 넓이 모형으로 구해 보세요. 가로가 $3x$일 때 넓이가 $12x^{2} + 6x$가 되도록 세로를 맞춰요.",
        widget: "MonomialAreaModel",
        params: { w: 3, wv: "x", terms: [[1, "x"], [1, ""]], lock: ["w"] },
        goal: (s) => {
          const m = area(s);
          return !!m && m.w === 3 && m.areas.length === 2 && m.areas[0] === 12 && m.areas[1] === 6;
        },
        hints: ["$x^{2}$ 칸이 12개가 되려면 세로의 $x$는 몇 개여야 하나요?", "$x$ 칸 6개는 가로 3칸이 몇 줄 있는 것인가요?"],
        explain: "세로가 $4x + 2$이면 $3x(4x + 2) = 12x^{2} + 6x$예요. 그래서 $(12x^{2} + 6x) \\div 3x = 4x + 2$예요.",
      },
    },
    {
      id: "mixed-boss",
      title: "섞인 계산",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$3x(x - 2) - (6x^{3} - 4x^{2}) \\div 2x$를 간단히 하면 어느 것일까요?",
        choices: ["$-4x$", "$-8x$", "$6x^{2} - 8x$", "$-4x^{2}$"],
        answer: 0,
        hints: ["곱셈과 나눗셈을 먼저 해요.", "$(6x^{3} - 4x^{2}) \\div 2x = 3x^{2} - 2x$예요. 앞의 −를 이 식 전체에 곱해요."],
        explain: "$3x(x - 2) = 3x^{2} - 6x$, $(6x^{3} - 4x^{2}) \\div 2x = 3x^{2} - 2x$예요. $3x^{2} - 6x - (3x^{2} - 2x) = 3x^{2} - 6x - 3x^{2} + 2x = -4x$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$4x + 6y$" },
      lines: [
        { who: "doyun", text: "모아 놓고 보니 공책 4권, 펜 6자루. $4x + 6y$원이네." },
        { who: "harin", text: "$x$랑 $y$는 서로 다른 문자라 $10xy$로는 못\u00a0합치는\u00a0거였어." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "괄호를 풀고 동류항끼리만 모으면 덧셈이\u00a0끝나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2BasketSort" },
    tex: "\\begin{gathered} 3x + 2y + x + 4y = 4x + 6y \\\\ -(b - c) = -b + c \\\\ a(b + c) = ab + ac \\end{gathered}",
    line: "괄호를 풀어 동류항끼리 모으고, 단항식을 곱하거나 나눌 때는 항마다 해요.",
  },
};

export default lesson;
