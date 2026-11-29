/**
 * 합성함수(고1, 공통수학2 함수).
 * 2022 개정: 합성함수의 뜻, (g∘f)(x) = g(f(x)), 교환법칙이 성립하지 않음, 결합법칙, 항등함수와의 합성.
 * 위젯: FunctionChainMachine(두 함수 기계 이어 붙이기)
 */
import type { Lesson } from "@/content/types";
import type { FunctionChainMachineState } from "@/widgets/FunctionChainMachine";

const chain = (s: unknown): FunctionChainMachineState | null =>
  s && typeof s === "object" && "order" in s && "composite" in s ? (s as FunctionChainMachineState) : null;

const lesson: Lesson = {
  conceptId: "h1-composite-function",

  hook: {
    title: "쿠폰 두 장, 어느 것부터?",
    md: `20000원짜리 옷을 사는데 쿠폰이 두 장 있어요. 하나는 **5000원 할인**, 하나는 **10% 할인**이에요. 5000원을 먼저 깎고 10%를 할인하면 $15000 \\times 0.9 = 13500$원이에요. 10%를 먼저 할인하고 5000원을 깎으면 $18000 - 5000 = 13000$원이에요.

같은 쿠폰 두 장인데 순서에 따라 값이 달라요. 아래에는 "3을 더하는 기계 $f$"와 "2배 하는 기계 $g$"가 이어져 있어요. 순서를 바꿔 보세요. 나오는 수가 같을까요?`,
    widget: { widget: "FunctionChainMachine", params: { f: { kind: "linear", a: 1, b: 3 }, g: { kind: "linear", a: 2, b: 0 }, x: 1, formula: false } },
  },

  steps: [
    {
      id: "chain",
      title: "기계를 이어 붙이기",
      blocks: [
        {
          type: "text",
          md: "기계 $f$에서 나온 수를 그대로 기계 $g$에 넣어요. $x$를 바꿔 넣으며 가운데 수와 마지막 수가 어떻게 정해지는지 보세요.",
        },
        {
          type: "widget",
          widget: "FunctionChainMachine",
          params: { f: { kind: "linear", a: 1, b: 3 }, g: { kind: "linear", a: 2, b: 0 }, x: 1, formula: false, lock: ["order"] },
          caption: "x 하나를 넣으면 마지막 수는 몇 개로 정해지나요? 이어 붙인 것도 함수일까요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "합성함수",
          md: `두 함수 $f : X \\to Y$, $g : Y \\to Z$가 있을 때, $X$의 각 원소 $x$에 $Z$의 원소 $g(f(x))$를 대응시키는 함수를 $f$와 $g$의 **합성함수**라 하고 $g \\circ f$로 나타내요.

$(g \\circ f)(x) = g(f(x))$`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x + 3$, $g(x) = 2x$일 때 $(g \\circ f)(4)$의 값은 얼마일까요?",
            answer: 14,
            hints: ["먼저 $f(4)$를 구해요.", "그 값을 $g$에 넣어요."],
            explain: "$f(4) = 7$이고 $g(7) = 14$예요. 그래서 $(g \\circ f)(4) = g(f(4)) = 14$예요.",
          },
        },
      ],
    },
    {
      id: "formula",
      title: "합성함수의 식",
      blocks: [
        {
          type: "text",
          md: "수를 넣는 대신 **식을 통째로** 넣으면 합성함수의 식이 나와요. $g(x)$의 $x$ 자리에 $f(x)$를 넣는 거예요. 아래에서 값 표시줄의 식과 표의 값을 견줘 보세요.",
        },
        {
          type: "widget",
          widget: "FunctionChainMachine",
          params: { f: { kind: "linear", a: 2, b: 1 }, g: { kind: "quadratic", a: 1, b: 0, c: 0 }, x: 1, xRange: [-3, 3] },
          caption: "순서를 바꾸면 합성함수의 식이 어떻게 달라지나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (g \\circ f)(x) &= g(2x + 1) \\\\ &= (2x + 1)^2 \\\\ &= 4x^2 + 4x + 1 \\end{aligned}",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$g \\circ f$는 왼쪽에 $g$가 쓰여 있지만 **$f$를 먼저** 해요. $g(f(x))$에서 안쪽 괄호부터 계산하는 것과 같아요. 쓰인 순서대로 $g$부터 하면 $f \\circ g$를 구하게 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$f(x) = x - 2$, $g(x) = 3x + 1$일 때 $(g \\circ f)(x)$는 무엇일까요?",
            choices: ["$3x - 1$", "$3x - 5$", "$3x - 6$", "$4x - 1$"],
            answer: 1,
            hints: ["$g(x)$의 $x$ 자리에 $x - 2$를 넣어요."],
            explain: "$(g \\circ f)(x) = g(x - 2) = 3(x - 2) + 1 = 3x - 5$예요. $3x - 1$은 순서를 바꾼 $(f \\circ g)(x) = (3x + 1) - 2$예요.",
          },
        },
      ],
    },
    {
      id: "order-matters",
      title: "순서를 바꾸면 달라진다",
      blocks: [
        {
          type: "text",
          md: "$f(x) = x + 3$, $g(x) = 2x$를 두 가지 순서로 이어 보세요. 같은 $x$를 넣었을 때 결과가 같은 $x$가 하나라도 있나요?",
        },
        {
          type: "widget",
          widget: "FunctionChainMachine",
          params: { f: { kind: "linear", a: 1, b: 3 }, g: { kind: "linear", a: 2, b: 0 }, x: 0 },
          caption: "(g∘f)(x)와 (f∘g)(x)의 식은 각각 무엇인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `$(g \\circ f)(x) = 2(x + 3) = 2x + 6$이고 $(f \\circ g)(x) = 2x + 3$이에요. 일반적으로 $g \\circ f \\neq f \\circ g$예요. 합성에서는 **교환법칙이 성립하지 않아요.**

그 대신 세 함수를 합성할 때 어디를 먼저 묶어도 결과가 같아요(결합법칙).

$(h \\circ g) \\circ f = h \\circ (g \\circ f)$`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x + 3$, $g(x) = 2x$일 때 $(g \\circ f)(1) - (f \\circ g)(1)$의 값은 얼마일까요?",
            answer: 3,
            hints: ["$(g \\circ f)(1) = g(f(1))$, $(f \\circ g)(1) = f(g(1))$을 따로 구해요."],
            explain: "$(g \\circ f)(1) = g(4) = 8$이고 $(f \\circ g)(1) = f(2) = 5$예요. 차는 $8 - 5 = 3$이에요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 항등함수와 합성하면",
          blocks: [
            {
              type: "text",
              md: "항등함수 $I(x) = x$는 넣은 수를 그대로 내놓는 기계예요. 그래서 어느 쪽에 이어 붙여도 달라지는 것이 없어요. $f \\circ I = f$이고 $I \\circ f = f$예요. 곱셈에서 1이 하는 일과 닮았어요.",
            },
          ],
        },
      ],
    },
    {
      id: "find-machine",
      title: "뒤 기계를 찾아라",
      blocks: [
        {
          type: "text",
          md: "앞 기계는 $f(x) = x - 1$로 정해져 있어요. 합성한 결과가 $2x + 1$이 되도록 뒤 기계 $g$의 계수를 맞춰 보세요. 표의 목표 줄이 모두 초록이 되면 돼요.",
        },
        {
          type: "widget",
          widget: "FunctionChainMachine",
          params: { f: { kind: "linear", a: 1, b: -1 }, g: { kind: "linear", a: 1, b: 0 }, x: 0, xRange: [-3, 4], edit: ["ga", "gb"], target: [1, 2], lock: ["order"] },
          caption: "x 몇 개에서만 맞으면 될까요, 모든 x에서 맞아야 할까요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$g(f(x))$의 식에서 $g$를 찾을 때는 $f(x) = t$로 놓아요. $x - 1 = t$이면 $x = t + 1$이니 $g(t) = 2(t + 1) + 1 = 2t + 3$이에요. 곧 $g(x) = 2x + 3$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 2x - 1$이고 $(g \\circ f)(x) = 4x + 1$일 때 $g(3)$의 값은 얼마일까요?",
            answer: 9,
            hints: ["$g(3)$은 $f(x) = 3$이 되는 $x$를 넣었을 때의 $(g \\circ f)(x)$예요.", "$2x - 1 = 3$을 풀어요."],
            explain: "$f(x) = 3$이면 $x = 2$예요. $g(3) = g(f(2)) = (g \\circ f)(2) = 4 \\times 2 + 1 = 9$예요. $g(x) = 2x + 3$을 구해 넣어도 $g(3) = 9$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-right-first",
      question: "g∘f는 왜 뒤에 쓴 f를 먼저 계산해요?",
      answer: [
        {
          type: "text",
          md: "$g \\circ f$는 $g(f(x))$를 줄여 쓴 것이기 때문이에요. $g(f(x))$에서 $x$와 바로 붙어 있는 것은 $f$예요. 괄호는 안쪽부터 계산하니 $f$가 먼저예요. $x$에서 가까운 함수부터 한다고 기억하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-not-product",
          question: "g∘f는 g와 f를 곱한 것과 달라요?",
          answer: [
            {
              type: "text",
              md: "달라요. $f(x) = x + 3$, $g(x) = 2x$일 때 곱은 $g(x) f(x) = 2x(x + 3) = 2x^2 + 6x$예요. 합성은 $g(f(x)) = 2(x + 3) = 2x + 6$이에요. 곱은 두 결과를 곱하는 것이고, 합성은 한 결과를 다른 함수에 **넣는** 것이에요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-order",
      question: "왜 순서를 바꾸면 결과가 달라져요?",
      answer: [
        {
          type: "text",
          md: "하는 일의 순서가 바뀌기 때문이에요. 양말을 신고 신발을 신는 것과 신발을 신고 양말을 신는 것은 결과가 달라요. \"3을 더하고 2배\"는 더한 3까지 2배가 되어 $2x + 6$이고, \"2배 하고 3을 더하기\"는 $2x + 3$이에요.",
        },
      ],
      children: [
        {
          id: "why-sometimes-same",
          question: "순서를 바꿔도 같은 경우는 없어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $f(x) = x + 1$, $g(x) = x + 2$는 어느 순서로 해도 $x + 3$이에요. 항등함수와 합성할 때도 같아요. '교환법칙이 성립하지 않는다'는 말은 **언제나 같지는 않다**는 뜻이에요. 그래서 따로 확인하지 않고 순서를 바꾸면 안 돼요.",
            },
          ],
          leadsTo: "h1-function",
        },
      ],
    },
    {
      id: "why-domain-condition",
      question: "아무 함수나 두 개 골라 합성할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "앞 기계에서 나온 것이 뒤 기계에 **들어갈 수 있어야** 해요. $g \\circ f$를 만들려면 $f$의 치역이 $g$의 정의역에 포함되어야 해요. $f : X \\to Y$, $g : Y \\to Z$처럼 가운데 집합 $Y$가 맞물려 있으면 늘 합성할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-domain-example",
          question: "들어갈 수 없는 경우는 어떤 거예요?",
          answer: [
            {
              type: "text",
              md: "$f(x) = x - 5$, $g(x) = \\frac{1}{x}$이라 해요. $x = 5$를 넣으면 $f(5) = 0$인데, $g$는 0을 받을 수 없어요. 이럴 때는 $x \\neq 5$인 범위에서만 $g \\circ f$를 생각해요. 합성함수의 정의역은 앞 함수의 정의역에서 정해져요.",
            },
          ],
          leadsTo: "h1-function",
        },
      ],
    },
    {
      id: "why-compose",
      question: "두 번 계산하면 되는데 왜 하나의 함수로 묶어요?",
      answer: [
        {
          type: "text",
          md: "묶어 두면 **한 번에** 계산할 수 있고, 전체가 어떤 함수인지 보여요. 5000원을 깎고 10% 할인하는 것은 $0.9(x - 5000) = 0.9x - 4500$이에요. 식 하나로 보면 \"10% 할인하고 4500원을 깎는 것\"과 같다는 것을 알 수 있어요. 두 순서의 차이가 늘 500원이라는 것도 식에서 바로 보여요.",
        },
      ],
      leadsTo: "m2-linear-function-expression",
    },
  ],

  challenges: [
    {
      id: "value-gf",
      title: "안쪽부터 차례로",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = 3x - 1$, $g(x) = x^2 + 1$일 때 $(g \\circ f)(1)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$f(1)$을 먼저 구해요."],
        explain: "$f(1) = 2$이고 $g(2) = 2^2 + 1 = 5$예요.",
      },
    },
    {
      id: "value-fg",
      title: "순서에 주의",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = -x + 4$, $g(x) = 2x + 1$일 때 $(f \\circ g)(2)$의 값은 얼마일까요?",
        answer: -1,
        hints: ["$f \\circ g$는 $g$를 먼저 해요."],
        explain: "$g(2) = 5$이고 $f(5) = -5 + 4 = -1$이에요.",
      },
    },
    {
      id: "make-eleven",
      title: "11이 나오게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = x + 3$, $g(x) = 2x$예요. 기계의 순서와 넣는 수 $x$를 정해서 **11**이 나오게 해 보세요. ($x$는 정수)",
        widget: "FunctionChainMachine",
        params: { f: { kind: "linear", a: 1, b: 3 }, g: { kind: "linear", a: 2, b: 0 }, x: 1, formula: false },
        goal: (s) => {
          const m = chain(s);
          return !!m && m.out === 11;
        },
        hints: ["$f$를 먼저 하면 마지막에 2배가 되어 늘 짝수가 나와요.", "$g$를 먼저 하면 결과는 $2x + 3$이에요."],
        explain: "$(g \\circ f)(x) = 2x + 6$은 정수 $x$에서 늘 짝수예요. 그래서 $g$를 먼저 해야 해요. $(f \\circ g)(x) = 2x + 3 = 11$에서 $x = 4$예요.",
      },
    },
    {
      id: "formula-fg",
      title: "합성함수의 식",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$f(x) = 2x + 1$, $g(x) = x^2 - 1$일 때 $(f \\circ g)(x)$는 무엇일까요?",
        choices: ["$4x^2 + 4x$", "$2x^2 - 1$", "$2x^2 + 1$", "$4x^2 - 1$"],
        answer: 1,
        hints: ["$f(x)$의 $x$ 자리에 $x^2 - 1$을 넣어요."],
        explain: "$(f \\circ g)(x) = f(x^2 - 1) = 2(x^2 - 1) + 1 = 2x^2 - 1$이에요. $4x^2 + 4x$는 순서를 바꾼 $(g \\circ f)(x) = (2x + 1)^2 - 1$이에요.",
      },
    },
    {
      id: "find-g",
      title: "숨은 뒤 기계",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = 2x + 1$이에요. $(g \\circ f)(x) = 6x + 1$이 되도록 일차함수 $g$의 계수를 맞춰 보세요.",
        widget: "FunctionChainMachine",
        params: { f: { kind: "linear", a: 2, b: 1 }, g: { kind: "linear", a: 1, b: 0 }, x: 0, xRange: [-3, 3], edit: ["ga", "gb"], target: [1, 6], lock: ["order"] },
        goal: (s) => {
          const m = chain(s);
          return !!m && m.matchesTarget;
        },
        hints: ["$g(x) = ax + b$라 하면 $g(f(x)) = a(2x + 1) + b$예요.", "$x$의 계수 $2a$가 6이 되어야 해요."],
        explain: "$g(x) = ax + b$이면 $g(f(x)) = 2ax + a + b$예요. $2a = 6$, $a + b = 1$에서 $a = 3$, $b = -2$예요. 곧 $g(x) = 3x - 2$예요.",
      },
    },
    {
      id: "commute-condition",
      title: "순서를 바꿔도 같으려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$f(x) = ax + 1$, $g(x) = 2x - 3$이에요. 모든 실수 $x$에 대하여 $(f \\circ g)(x) = (g \\circ f)(x)$가 성립하도록 하는 상수 $a$의 값은 얼마일까요?",
        answer: 2 / 3,
        hints: ["두 합성함수의 식을 각각 구해요.", "$x$의 계수는 이미 같아요. 상수항끼리 같다고 놓아요."],
        explain: "$(f \\circ g)(x) = a(2x - 3) + 1 = 2ax - 3a + 1$이고 $(g \\circ f)(x) = 2(ax + 1) - 3 = 2ax - 1$이에요. $-3a + 1 = -1$에서 $a = \\frac{2}{3}$이에요.",
      },
    },
  ],
};

export default lesson;
