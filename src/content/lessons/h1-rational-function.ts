/**
 * 유리식과 유리함수(고1, 공통수학2 유리함수와 무리함수).
 * 2022 개정: 유리식의 뜻과 사칙연산, 유리함수 y = k/(x − p) + q의 그래프와 점근선, y = (ax + b)/(cx + d) 꼴.
 * 중1 반비례(m1-inverse-proportion)에서 이어진다.
 * 위젯: ConstantAreaRect·GraphPlotter(중1 반비례 되짚기), FunctionMachineTester(0을 넣으면), AsymptoteDragger(점근선 끌기)
 */
import type { Lesson } from "@/content/types";
import type { AsymptoteDraggerState } from "@/widgets/AsymptoteDragger";

const hyp = (s: unknown): AsymptoteDraggerState | null =>
  s && typeof s === "object" && "k" in s && "p" in s && "q" in s && "throughMarks" in s ? (s as AsymptoteDraggerState) : null;

const lesson: Lesson = {
  conceptId: "h1-rational-function",

  hook: {
    title: "다시 만난 넓이 12의 텃밭",
    md: `중학교 1학년 때 넓이가 12인 직사각형 텃밭을 만들었어요. 가로를 $x$, 세로를 $y$라 하면 $y = \\frac{12}{x}$였어요. 꼭짓점을 끌어 보세요. 가로를 아무리 늘려도 세로는 0이 되지 않아요.

곡선은 축에 한없이 다가가지만 닿지 않아요. 이번에는 이 곡선을 음수 쪽까지 넓히고, 좌표평면 위에서 **통째로 옮겨** 볼 거예요. 곡선이 다가가던 축은 어떻게 될까요?`,
    widget: { widget: "ConstantAreaRect", params: { total: 12, x: 3, view: 13, curve: true } },
  },

  steps: [
    {
      id: "rational-expression",
      title: "유리식",
      blocks: [
        {
          type: "text",
          md: "두 다항식 $A$, $B$ $(B \\neq 0)$에 대하여 $\\frac{A}{B}$ 꼴로 나타낸 식을 **유리식**이라고 해요. $\\frac{1}{x}$, $\\frac{x + 1}{x^2 - 4}$가 유리식이에요. 분모가 상수이면 다항식이 되니, 다항식도 유리식이에요.",
        },
        {
          type: "widget",
          widget: "FunctionMachineTester",
          params: { rules: [{ kind: "inverse", k: 6 }], x: 3, xRange: [-3, 3], notation: true },
          caption: "x에 0을 넣으면 무엇이 나오나요? 음수를 넣으면요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "유리식의 성질",
          md: `유리식은 유리수처럼 분모와 분자에 0이 아닌 같은 식을 곱하거나 나누어도 같아요. 다항식 $A$, $B$, $C$ $(B \\neq 0, C \\neq 0)$에 대하여

$\\frac{A}{B} = \\frac{A \\times C}{B \\times C}$, $\\frac{A}{B} = \\frac{A \\div C}{B \\div C}$

그래서 분수처럼 **약분**하고 **통분**할 수 있어요. 약분하려면 분모와 분자를 먼저 인수분해해요.`,
        },
        {
          type: "math",
          tex: "\\frac{x^2 - 4}{x^2 - 2x} = \\frac{(x + 2)(x - 2)}{x(x - 2)} = \\frac{x + 2}{x}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{x^2 - 9}{x^2 + 3x}$를 약분하면 무엇일까요?",
            choices: ["$\\frac{x - 3}{x}$", "$\\frac{x + 3}{x}$", "$\\frac{x - 9}{3x}$", "$-\\frac{3}{x}$"],
            answer: 0,
            hints: ["분자와 분모를 각각 인수분해해요.", "$x^2 - 9 = (x + 3)(x - 3)$, $x^2 + 3x = x(x + 3)$이에요."],
            explain: "$\\frac{(x + 3)(x - 3)}{x(x + 3)}$에서 공통인 인수 $x + 3$으로 약분하면 $\\frac{x - 3}{x}$이에요. 항 $x^2$끼리 지우는 것은 약분이 아니에요.",
          },
        },
      ],
    },
    {
      id: "rational-operations",
      title: "유리식의 사칙연산",
      blocks: [
        {
          type: "text",
          md: "유리식의 계산은 분수의 계산과 같은 방법으로 해요. 덧셈과 뺄셈은 **통분**해서, 곱셈은 분모끼리 분자끼리 곱해서, 나눗셈은 나누는 식의 **분모와 분자를 바꾸어 곱해서** 해요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\frac{1}{x - 1} - \\frac{1}{x + 1} &= \\frac{(x + 1) - (x - 1)}{(x - 1)(x + 1)} \\\\ &= \\frac{2}{x^2 - 1} \\end{aligned}",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\frac{x}{x + 1} \\div \\frac{x^2}{x^2 - 1} &= \\frac{x}{x + 1} \\times \\frac{(x + 1)(x - 1)}{x^2} \\\\ &= \\frac{x - 1}{x} \\end{aligned}",
        },
        {
          type: "callout",
          tone: "warn",
          md: "뺄셈에서 뒤 분자를 괄호로 묶지 않아 부호를 틀리는 일이 많아요. $(x + 1) - (x - 1)$은 $x + 1 - x + 1 = 2$예요. $x + 1 - x - 1 = 0$으로 계산하면 안 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{2}{x} + \\frac{3}{x + 1} = \\frac{ax + 2}{x(x + 1)}$일 때 상수 $a$의 값은 얼마일까요?",
            answer: 5,
            hints: ["분모를 $x(x + 1)$로 통분해요.", "분자는 $2(x + 1) + 3x$예요."],
            explain: "$\\frac{2(x + 1) + 3x}{x(x + 1)} = \\frac{5x + 2}{x(x + 1)}$이니 $a = 5$예요.",
          },
        },
      ],
    },
    {
      id: "reciprocal-graph",
      title: "유리함수 y = k/x의 그래프",
      blocks: [
        {
          type: "text",
          md: "함수 $y = f(x)$에서 $f(x)$가 $x$에 대한 유리식이면 이 함수를 **유리함수**라고 해요. 정의역을 따로 말하지 않으면 **분모를 0으로 만들지 않는 실수 전체**로 생각해요. 가장 간단한 유리함수가 중학교에서 배운 반비례 관계 $y = \\frac{k}{x}$예요. $k$의 값을 바꾸며 음수 쪽까지 살펴보세요.",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { mode: "inverse", a: 2, aRange: [-6, 6, 1], view: [-8, 8, -8, 8], tableX: [-4, -2, -1, 1, 2, 4] },
          caption: "k의 부호를 바꾸면 곡선이 어느 사분면으로 옮겨 가나요? 곡선이 축과 만나는 때가 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = k/x (k ≠ 0)의 그래프",
          md: `- 정의역과 치역은 모두 0이 아닌 실수 전체의 집합이에요.
- $k > 0$이면 제1, 3사분면에, $k < 0$이면 제2, 4사분면에 있어요.
- 원점에 대하여 대칭이에요.
- $|k|$가 커질수록 곡선은 원점에서 멀어져요.
- **점근선**은 $x$축과 $y$축이에요.

곡선이 어떤 직선에 한없이 가까워질 때, 그 직선을 곡선의 **점근선**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $y = -\\frac{3}{x}$의 그래프에 대한 설명으로 옳지 **않은** 것은 무엇일까요?",
            choices: ["제2사분면과 제4사분면을 지나요", "원점에 대하여 대칭이에요", "점 $(3, -1)$을 지나요", "$x$축과 한 점에서 만나요"],
            answer: 3,
            hints: ["$y = 0$이 되는 $x$가 있는지 생각해 봐요."],
            explain: "$-\\frac{3}{x} = 0$이 되는 $x$는 없어요. 그래프는 $x$축에 한없이 가까워질 뿐 만나지 않아요. $x$축은 점근선이에요.",
          },
        },
      ],
    },
    {
      id: "drag-asymptotes",
      title: "점근선을 끌어 옮기기",
      blocks: [
        {
          type: "text",
          md: "도형을 $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동하면 식에서 $x$ 대신 $x - p$, $y$ 대신 $y - q$를 넣었어요. $y = \\frac{k}{x}$의 그래프도 똑같이 옮겨 봐요. 두 점근선이 만나는 점을 끌어 보세요.",
        },
        {
          type: "widget",
          widget: "AsymptoteDragger",
          params: { k: 2, p: 0, q: 0 },
          caption: "점을 (3, 1)로 옮기면 식이 어떻게 되나요? 정의역과 치역에서 빠지는 수는 무엇인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = k/(x − p) + q (k ≠ 0)의 그래프",
          md: `- $y = \\frac{k}{x}$의 그래프를 $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동한 것이에요.
- 정의역은 $\\{x \\mid x \\neq p\\}$, 치역은 $\\{y \\mid y \\neq q\\}$예요.
- 점근선은 두 직선 $x = p$, $y = q$예요.
- 점 $(p, q)$에 대하여 대칭이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $y = \\frac{3}{x - 2} + 1$의 그래프의 점근선이 두 직선 $x = a$, $y = b$예요. $a + b$의 값은 얼마일까요?",
            answer: 3,
            hints: ["분모를 0으로 만드는 $x$의 값이 세로 점근선이에요."],
            explain: "$y = \\frac{3}{x}$의 그래프를 $x$축의 방향으로 2만큼, $y$축의 방향으로 1만큼 평행이동한 것이에요. 점근선은 $x = 2$, $y = 1$이니 $a + b = 3$이에요.",
          },
        },
      ],
    },
    {
      id: "general-form",
      title: "y = (ax + b)/(cx + d) 꼴",
      blocks: [
        {
          type: "text",
          md: "$y = \\frac{2x + 1}{x - 1}$처럼 생긴 유리함수는 점근선이 바로 보이지 않아요. 분자를 분모로 나누어 $y = \\frac{k}{x - p} + q$ 꼴로 고치면 돼요. 분자에 분모 $x - 1$을 억지로 만들어 주는 거예요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\frac{2x + 1}{x - 1} &= \\frac{2(x - 1) + 3}{x - 1} \\\\ &= \\frac{3}{x - 1} + 2 \\end{aligned}",
        },
        {
          type: "widget",
          widget: "AsymptoteDragger",
          params: { k: 3, p: 1, q: 2, form: "both" },
          caption: "점근선을 옮기면 통분한 식의 분자에서 x의 계수는 무엇과 같아지나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "유리함수 $y = \\frac{ax + b}{cx + d}$ $(c \\neq 0, ad - bc \\neq 0)$의 그래프는 $y = \\frac{k}{x - p} + q$ 꼴로 고쳐서 그려요. $ad - bc = 0$이면 약분되어 상수함수가 되니 이 조건이 붙어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$y = \\frac{3x - 5}{x - 2}$를 $y = \\frac{k}{x - 2} + 3$ 꼴로 고칠 때 상수 $k$의 값은 얼마일까요?",
            answer: 1,
            hints: ["분자 $3x - 5$를 $3(x - 2) + \\square$ 꼴로 써요."],
            explain: "$3x - 5 = 3(x - 2) + 1$이에요. 그래서 $\\frac{3x - 5}{x - 2} = \\frac{1}{x - 2} + 3$이고 $k = 1$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-never-touch",
      question: "왜 그래프는 점근선에 닿지 않아요?",
      answer: [
        {
          type: "text",
          md: "$y = \\frac{k}{x - p} + q$에서 $y = q$가 되려면 $\\frac{k}{x - p} = 0$이어야 해요. 그런데 분자 $k$가 0이 아니니 이 분수는 어떤 $x$에서도 0이 될 수 없어요. 세로 점근선 $x = p$에서는 분모가 0이라 함숫값이 아예 없어요.",
        },
      ],
      children: [
        {
          id: "why-approach",
          question: "닿지도 않는데 왜 한없이 가까워진다고 해요?",
          answer: [
            {
              type: "text",
              md: "$y = \\frac{2}{x}$에서 $x$가 10, 100, 1000으로 커지면 $y$는 0.2, 0.02, 0.002로 작아져요. 0은 아니지만 원하는 만큼 0에 가깝게 만들 수 있어요. 거꾸로 $x$가 0.1, 0.01로 0에 다가가면 $y$는 20, 200으로 끝없이 커져요. 넓이가 일정한 직사각형에서 가로를 늘릴수록 세로가 얇아지던 것과 같아요.",
            },
          ],
          leadsTo: "m1-inverse-proportion",
        },
      ],
    },
    {
      id: "why-minus-p",
      question: "오른쪽으로 p만큼 옮기는데 왜 x − p예요?",
      answer: [
        {
          type: "text",
          md: "옮긴 그래프 위의 점 $(x, y)$는 원래 그래프 위의 점 $(x - p, y - q)$에서 왔어요. 그 점이 원래 식 $y = \\frac{k}{x}$를 만족하니 $y - q = \\frac{k}{x - p}$예요. 새 식은 '원래 자리로 되돌린 좌표'를 넣어 만든 것이라 부호가 반대로 보여요.",
        },
      ],
      children: [
        {
          id: "why-same-as-parabola",
          question: "이차함수 그래프를 옮길 때와 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "같아요. $y = ax^2$을 옮겨 $y = a(x - p)^2 + q$를 만들 때 꼭짓점이 $(p, q)$로 갔어요. 유리함수에서는 두 점근선이 만나는 점이 $(0, 0)$에서 $(p, q)$로 가요. 평행이동은 어떤 도형이든 같은 방법으로 식을 바꿔요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-polynomial-rational",
      question: "다항식도 왜 유리식이라고 해요?",
      answer: [
        {
          type: "text",
          md: "정수 3을 $\\frac{3}{1}$으로 쓸 수 있어서 정수도 유리수인 것과 같아요. 다항식 $x + 1$은 $\\frac{x + 1}{1}$로 쓸 수 있으니 유리식이에요. 수에서 정수와 유리수의 관계가 식에서는 다항식과 유리식의 관계예요.",
        },
      ],
      leadsTo: "h1-polynomial-operations",
    },
    {
      id: "why-cancel",
      question: "x − 2로 약분해도 정말 같은 식이에요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{x^2 - 4}{x - 2}$를 약분하면 $x + 2$예요. $x \\neq 2$인 모든 수에서 두 식의 값은 같아요. 다만 $x = 2$에서는 앞의 식은 분모가 0이라 값이 없고, 뒤의 식은 4예요. 유리식의 계산은 분모를 0으로 만들지 않는 범위에서 한다고 약속해요.",
        },
      ],
      children: [
        {
          id: "why-cancel-terms",
          question: "왜 x²끼리 지우면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "약분은 분모와 분자를 **같은 수로 나누는** 것이에요. $\\frac{6}{9}$에서 3으로 나눌 수 있는 것은 $6 = 3 \\times 2$, $9 = 3 \\times 3$처럼 3이 곱해져 있기 때문이에요. $\\frac{x^2 - 9}{x^2 + 3x}$의 $x^2$은 더해진 항이지 곱해진 인수가 아니에요. 그래서 먼저 인수분해해서 곱의 꼴로 만들어야 해요.",
            },
          ],
          leadsTo: "h1-factor-higher",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-asymptotes",
      title: "점근선 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "함수 $y = -\\frac{4}{x + 1} + 3$의 그래프의 점근선이 두 직선 $x = a$, $y = b$예요. $a + b$의 값은 얼마일까요?",
        answer: 2,
        hints: ["$x + 1 = x - (-1)$이에요."],
        explain: "분모가 0이 되는 $x = -1$이 세로 점근선이고, $y = 3$이 가로 점근선이에요. $a + b = -1 + 3 = 2$예요.",
      },
    },
    {
      id: "reduce",
      title: "약분하기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\frac{x^2 + 3x + 2}{x^2 - 1}$를 약분하면 무엇일까요?",
        choices: ["$\\frac{x + 2}{x - 1}$", "$\\frac{x + 2}{x + 1}$", "$\\frac{3x + 2}{-1}$", "$\\frac{x + 1}{x - 1}$"],
        answer: 0,
        hints: ["$x^2 + 3x + 2 = (x + 1)(x + 2)$예요."],
        explain: "$\\frac{(x + 1)(x + 2)}{(x + 1)(x - 1)}$에서 $x + 1$로 약분하면 $\\frac{x + 2}{x - 1}$이에요.",
      },
    },
    {
      id: "place-asymptotes",
      title: "점근선과 한 점",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점근선이 두 직선 $x = 2$, $y = -1$이고 초록 점 $(3, 2)$를 지나는 유리함수의 그래프를 만들어 보세요.",
        widget: "AsymptoteDragger",
        params: { k: 1, p: 0, q: 0, marks: [[3, 2]], showEquation: false },
        goal: (s) => {
          const m = hyp(s);
          return !!m && m.p === 2 && m.q === -1 && m.throughMarks;
        },
        hints: ["먼저 두 점근선이 만나는 점을 $(2, -1)$로 옮겨요.", "$y = \\frac{k}{x - 2} - 1$에 $x = 3$, $y = 2$를 넣어 $k$를 구해요."],
        explain: "점근선에서 $p = 2$, $q = -1$이에요. $y = \\frac{k}{x - 2} - 1$이 $(3, 2)$를 지나니 $2 = k - 1$, $k = 3$이에요. 곧 $y = \\frac{3}{x - 2} - 1$이에요.",
      },
    },
    {
      id: "range-of-general",
      title: "치역에서 빠지는 수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $y = \\frac{2x + 3}{x + 1}$의 치역이 $\\{y \\mid y \\neq a\\}$예요. $a$의 값은 얼마일까요?",
        answer: 2,
        hints: ["분자를 $2(x + 1) + \\square$ 꼴로 고쳐요."],
        explain: "$\\frac{2x + 3}{x + 1} = \\frac{2(x + 1) + 1}{x + 1} = \\frac{1}{x + 1} + 2$예요. 가로 점근선이 $y = 2$이니 치역은 $\\{y \\mid y \\neq 2\\}$예요.",
      },
    },
    {
      id: "asymptotes-to-coefficients",
      title: "점근선에서 계수로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $y = \\frac{ax + 1}{x + b}$의 그래프의 점근선이 두 직선 $x = 2$, $y = 3$이에요. 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: 1,
        hints: ["세로 점근선은 분모를 0으로 만드는 $x$의 값이에요.", "분자를 분모로 나눈 몫이 가로 점근선의 $y$의 값이에요."],
        explain: "분모 $x + b$가 $x = 2$에서 0이니 $b = -2$예요. $\\frac{ax + 1}{x - 2} = \\frac{a(x - 2) + 2a + 1}{x - 2} = \\frac{2a + 1}{x - 2} + a$이니 가로 점근선은 $y = a$이고 $a = 3$이에요. 따라서 $a + b = 1$이에요.",
      },
    },
    {
      id: "three-points",
      title: "세 점을 지나는 곡선",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "식이 가려져 있어요. 초록 점 $(-2, 3)$, $(0, -1)$, $(1, 0)$을 모두 지나도록 $k$와 점근선을 맞춰 보세요.",
        widget: "AsymptoteDragger",
        params: { k: 2, p: 0, q: 0, marks: [[-2, 3], [0, -1], [1, 0]], showEquation: false },
        goal: (s) => {
          const m = hyp(s);
          return !!m && m.throughMarks;
        },
        hints: ["세 점 가운데 하나는 다른 가지에 있어요. 세로 점근선은 $-2$와 $0$ 사이에 있어야 해요.", "세로 점근선을 $x = -1$로 놓고, $(-2, 3)$과 $(0, -1)$이 점근선의 교점에 대하여 대칭인지 살펴봐요."],
        explain: "$(-2, 3)$과 $(0, -1)$의 중점은 $(-1, 1)$이에요. 점근선을 $x = -1$, $y = 1$로 놓으면 $y = \\frac{k}{x + 1} + 1$이고, $(0, -1)$을 지나니 $k + 1 = -1$, $k = -2$예요. $y = -\\frac{2}{x + 1} + 1$은 $x = 1$일 때 $y = 0$으로 세 번째 점도 지나요.",
      },
    },
  ],
};

export default lesson;
