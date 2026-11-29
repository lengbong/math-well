/**
 * 직선의 방정식(고1, 공통수학2 직선의 방정식).
 * 흐름: 한 점과 기울기 → 두 점 → 좌표축에 평행한 직선과 절편 → 일반형 ax + by + c = 0 → 식을 만족시키는 점이 곧 직선 위의 점.
 * 위젯: LineConditionProbe(pointSlope / general), SlopeRiseRun(free)
 */
import type { Lesson } from "@/content/types";
import type { LineConditionProbeState } from "@/widgets/LineConditionProbe";

const probe = (s: unknown): LineConditionProbeState | null => (s && typeof s === "object" && "line" in s && "hits" in s && "onLine" in s ? (s as LineConditionProbeState) : null);

const lesson: Lesson = {
  conceptId: "h1-line-equation",

  hook: {
    title: "그 점은 길 위에 있을까요?",
    md: `드론이 점 $\\mathrm{A}(1, 2)$를 지나 기울기 2인 곧은 길로 날아요. 어떤 점 P가 그 길 위에 있는지 눈으로 보지 않고 **계산만으로** 가려낼 수 있을까요?

탐색 점 P를 이리저리 끌어 보세요. A에서 P까지 옆으로 간 만큼과 위로 간 만큼이 계단으로 보여요. P가 직선 위에 올라설 때 두 값 사이에 어떤 관계가 있나요?`,
    widget: { widget: "LineConditionProbe", params: { a: [1, 2], m: 2, probe: [3, 3], lock: ["a", "m"], showEquation: false } },
  },

  steps: [
    {
      id: "point-slope",
      title: "한 점과 기울기로",
      blocks: [
        {
          type: "text",
          md: "점 $\\mathrm{A}(x_1, y_1)$을 지나고 기울기가 $m$인 직선 위에 A가 아닌 점 $\\mathrm{P}(x, y)$를 잡으면, 두 점 A, P로 구한 기울기가 $m$이에요. 곧 $\\frac{y - y_1}{x - x_1} = m$이에요. 양변에 $x - x_1$을 곱하면 식 하나가 나와요.",
        },
        {
          type: "widget",
          widget: "LineConditionProbe",
          params: { a: [-1, 1], m: 1.5, probe: [2, 2] },
          caption: "A와 기울기를 바꿔도 '좌변 = 우변'일 때만 P가 직선 위에 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "한 점과 기울기가 주어진 직선의 방정식",
          md: `점 $(x_1, y_1)$을 지나고 기울기가 $m$인 직선의 방정식은

$y - y_1 = m(x - x_1)$

이에요. $y$절편을 몰라도 바로 쓸 수 있어요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(2, -1)$을 지나고 기울기가 3인 직선의 $y$절편은 얼마일까요?",
            answer: -7,
            hints: ["$y - (-1) = 3(x - 2)$로 식을 세워요.", "식을 $y = 3x + \\square$ 꼴로 정리해요."],
            explain: "$y + 1 = 3(x - 2)$에서 $y = 3x - 7$이에요. $y$절편은 $-7$이에요.",
          },
        },
      ],
    },
    {
      id: "two-points",
      title: "두 점으로",
      blocks: [
        {
          type: "text",
          md: "두 점을 알면 기울기를 구할 수 있어요. 기울기를 구한 다음에는 앞 단계와 똑같아요. 두 점 가운데 아무거나 하나를 골라 넣으면 돼요. 두 점을 옮기며 계단과 식을 견주어 보세요.",
        },
        {
          type: "widget",
          widget: "SlopeRiseRun",
          params: { mode: "free", p: [-2, -3], q: [2, 5] },
          caption: "두 점의 x좌표가 같아지면 기울기는 어떻게 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 점을 지나는 직선의 방정식",
          md: `서로 다른 두 점 $(x_1, y_1)$, $(x_2, y_2)$를 지나는 직선의 방정식은 $x_1 \\neq x_2$일 때

$y - y_1 = \\frac{y_2 - y_1}{x_2 - x_1}(x - x_1)$

이에요. 기울기 자리에 두 점으로 구한 기울기가 들어갔을 뿐이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 $(1, 3)$, $(3, -1)$을 지나는 직선의 방정식은 무엇일까요?",
            choices: ["$y = 2x + 1$", "$y = -2x + 1$", "$y = -2x + 5$", "$y = -\\frac{1}{2}x + \\frac{7}{2}$"],
            answer: 2,
            hints: ["먼저 기울기 $\\frac{-1 - 3}{3 - 1}$을 구해요.", "$y - 3 = -2(x - 1)$을 정리해요."],
            explain: "기울기는 $\\frac{-1 - 3}{3 - 1} = -2$예요. $y - 3 = -2(x - 1)$에서 $y = -2x + 5$예요. 다른 점 $(3, -1)$을 넣어 보면 $-2 \\times 3 + 5 = -1$로 맞아요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 A를 옮기고 기울기 $m$을 바꿔, 표시해 둔 두 점 $(-2, 4)$, $(2, -2)$를 모두 지나는 직선을 만들어 보세요.",
            widget: "LineConditionProbe",
            params: { a: [1, 2], m: 1, noProbe: true, targets: [[-2, 4], [2, -2]] },
            goal: (s) => {
              const g = probe(s);
              return !!g && g.hits === 2;
            },
            hints: ["두 점으로 기울기를 먼저 구해요. $\\frac{-2 - 4}{2 - (-2)}$예요.", "점 A를 표시 점 가운데 하나에 올려놓고 기울기를 맞춰요."],
            explain: "기울기는 $\\frac{-2 - 4}{2 - (-2)} = -\\frac{3}{2}$이에요. A를 $(2, -2)$에 놓고 $m = -\\frac{3}{2}$으로 맞추면 식은 $y + 2 = -\\frac{3}{2}(x - 2)$예요. A를 $(-2, 4)$나 $(0, 1)$에 놓아도 같은 직선이에요.",
          },
        },
      ],
    },
    {
      id: "axis-parallel",
      title: "좌표축에 평행한 직선과 절편",
      blocks: [
        {
          type: "text",
          md: "두 점의 $x$좌표가 같으면 기울기를 구할 수 없어요. 분모가 0이 되니까요. 이때 직선은 $y$축에 평행하고, 직선 위의 모든 점은 $x$좌표가 같아요. 그 사실이 그대로 식이 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- 점 $(x_1, y_1)$을 지나고 **$y$축에 평행한** 직선의 방정식은 $x = x_1$이에요.
- 점 $(x_1, y_1)$을 지나고 **$x$축에 평행한** 직선의 방정식은 $y = y_1$이에요. 기울기가 0인 직선이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 $(-2, 5)$, $(-2, -1)$을 지나는 직선의 방정식은 무엇일까요?",
            choices: ["$y = -2$", "$x = -2$", "$y = -2x$", "$y = 5x - 1$"],
            answer: 1,
            hints: ["두 점의 $x$좌표를 견주어 봐요."],
            explain: "두 점의 $x$좌표가 모두 $-2$예요. 이 직선 위의 점은 $y$좌표가 무엇이든 $x$좌표가 $-2$이니 방정식은 $x = -2$예요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: x절편과 y절편을 알 때",
          blocks: [
            {
              type: "text",
              md: "$x$절편이 $a$, $y$절편이 $b$인 직선은 두 점 $(a, 0)$, $(0, b)$를 지나요. $a \\neq 0$, $b \\neq 0$일 때 두 점을 지나는 직선의 방정식을 세워 정리하면 다음과 같아요.",
            },
            { type: "math", tex: "\\frac{x}{a} + \\frac{y}{b} = 1" },
            {
              type: "text",
              md: "$x = a$, $y = 0$을 넣으면 $1 + 0 = 1$, $x = 0$, $y = b$를 넣으면 $0 + 1 = 1$이라 두 점을 지나는 것을 바로 확인할 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "general-form",
      title: "모든 직선을 담는 꼴",
      blocks: [
        {
          type: "text",
          md: "$y = mx + n$ 꼴로는 $x = 3$ 같은 직선을 쓸 수 없어요. 모든 직선을 한 가지 꼴로 쓰려면 $ax + by + c = 0$이 필요해요. 계수 $a$, $b$, $c$를 바꿔 보세요. 특히 $b$를 0으로 만들면 직선이 어떻게 되나요?",
        },
        {
          type: "widget",
          widget: "LineConditionProbe",
          params: { mode: "general", coef: [2, 1, -4], noProbe: true },
          caption: "a = 0일 때와 b = 0일 때 직선은 각각 어느 축에 평행한가요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "일차방정식 ax + by + c = 0",
          md: `직선의 방정식은 모두 $x$, $y$에 대한 일차방정식 $ax + by + c = 0$ ($a \\neq 0$ 또는 $b \\neq 0$) 꼴로 나타낼 수 있어요. 거꾸로 이 일차방정식이 나타내는 도형은 언제나 직선이에요.

- $b \\neq 0$이면 $y = -\\frac{a}{b}x - \\frac{c}{b}$예요. 기울기가 $-\\frac{a}{b}$인 직선이에요.
- $b = 0$이면 $x = -\\frac{c}{a}$예요. $y$축에 평행한 직선이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $3x + 2y - 6 = 0$의 기울기는 얼마일까요? (분수로 답해도 돼요.)",
            answer: -3 / 2,
            hints: ["$y$에 대하여 풀어 $y = mx + n$ 꼴로 고쳐요.", "$2y = -3x + 6$의 양변을 2로 나눠요."],
            explain: "$2y = -3x + 6$에서 $y = -\\frac{3}{2}x + 3$이에요. 기울기는 $-\\frac{3}{2}$이에요.",
          },
        },
      ],
    },
    {
      id: "satisfy",
      title: "식이 참이면 직선 위",
      blocks: [
        {
          type: "text",
          md: "직선 $x - 2y + 2 = 0$이에요. 탐색 점 P의 좌표를 좌변에 넣은 값을 보세요. 값이 0이면 P는 직선 위에 있어요. 직선의 이쪽과 저쪽에서는 값의 부호가 어떻게 다른가요?",
        },
        {
          type: "widget",
          widget: "LineConditionProbe",
          params: { mode: "general", coef: [1, -2, 2], probe: [3, 0], lock: ["coef"] },
          caption: "P가 직선에서 멀어질수록 넣은 값의 절댓값은 어떻게 변하나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선의 방정식은 **그 직선 위의 점들만 통과하는 검사**예요. 직선 위의 점의 좌표를 넣으면 식이 참이 되고, 식을 참이 되게 하는 점은 모두 그 직선 위에 있어요. 이렇게 도형을 식으로 나타낸 것을 **도형의 방정식**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(k, 2)$가 직선 $2x - 3y + 4 = 0$ 위에 있을 때, $k$의 값은 얼마일까요?",
            answer: 1,
            hints: ["점의 좌표를 식에 넣으면 참이 돼요.", "$2k - 3 \\times 2 + 4 = 0$을 풀어요."],
            explain: "$x = k$, $y = 2$를 넣으면 $2k - 6 + 4 = 0$이에요. $2k = 2$, $k = 1$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-new-form",
      question: "중학교에서 y = ax + b를 배웠는데 왜 새 꼴을 또 배워요?",
      answer: [
        {
          type: "text",
          md: "두 가지 이유가 있어요. 첫째, 문제는 흔히 $y$절편이 아니라 **지나는 점**을 알려 줘요. $y - y_1 = m(x - x_1)$은 그 정보를 바로 받아써요. 둘째, $y = ax + b$로는 $y$축에 평행한 직선을 쓸 수 없어요. $ax + by + c = 0$은 그런 직선까지 모두 담아요.",
        },
      ],
      children: [
        {
          id: "why-function-vs-figure",
          question: "일차함수의 그래프와 직선은 같은 거 아니에요?",
          answer: [
            {
              type: "text",
              md: "일차함수 $y = ax + b$ ($a \\neq 0$)의 그래프는 모두 직선이에요. 하지만 모든 직선이 일차함수의 그래프인 것은 아니에요. $y = 3$은 일차함수가 아니고, $x = 3$은 함수조차 아니에요. 고등학교에서는 직선을 함수의 그래프가 아니라 **도형**으로 보고, 어떤 직선이든 식으로 써요.",
            },
          ],
          leadsTo: "m2-linear-function-equation",
        },
      ],
    },
    {
      id: "why-multiplied",
      question: "왜 분수 꼴로 두지 않고 y − y₁ = m(x − x₁)로 써요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{y - y_1}{x - x_1} = m$에는 점 A 자신을 넣을 수 없어요. $x = x_1$이면 분모가 0이 되니까요. 양변에 $x - x_1$을 곱한 꼴에는 A를 넣어도 $0 = 0$으로 참이에요. 곱한 꼴이라야 A까지 포함한 직선 전체를 나타내요.",
        },
      ],
      children: [
        {
          id: "why-slope-constant",
          question: "직선 위 어느 점을 잡아도 기울기가 같다는 건 왜 그래요?",
          answer: [
            {
              type: "text",
              md: "직선 위의 두 점으로 만든 계단은 크기가 달라도 모두 닮은 직각삼각형이에요. 닮은 삼각형에서 대응하는 변의 길이의 비는 같으니, 위로 간 만큼을 옆으로 간 만큼으로 나눈 값이 늘 같아요.",
            },
          ],
          leadsTo: "m2-slope",
        },
      ],
    },
    {
      id: "why-vertical",
      question: "x = 3에는 y가 없는데 왜 직선의 방정식이에요?",
      answer: [
        {
          type: "text",
          md: "$x = 3$은 \"$x$좌표가 3이고 $y$좌표는 무엇이든 된다\"는 조건이에요. $(3, 0)$, $(3, 1)$, $(3, -5)$가 모두 이 조건을 만족해요. 이런 점을 다 모으면 $y$축에 평행한 직선이 돼요. $ax + by + c = 0$에서 $b = 0$인 경우라서 $y$가 보이지 않을 뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-no-slope",
          question: "그 직선은 왜 기울기가 없어요? 아주 큰 것 아니에요?",
          answer: [
            {
              type: "text",
              md: "기울기는 $y$의 값의 증가량을 $x$의 값의 증가량으로 나눈 값이에요. $y$축에 평행한 직선에서는 $x$의 값의 증가량이 0이에요. 0으로는 나눌 수 없으니 기울기를 정할 수 없어요. 아주 큰 수가 아니라, 값 자체가 없는 거예요.",
            },
          ],
          leadsTo: "m2-slope",
        },
      ],
    },
    {
      id: "why-same-line",
      question: "x + 2y − 3 = 0과 2x + 4y − 6 = 0은 다른 직선이에요?",
      answer: [
        {
          type: "text",
          md: "같은 직선이에요. 등식의 양변에 0이 아닌 같은 수를 곱해도 등식은 그대로 성립해요. 앞의 식을 만족시키는 점은 뒤의 식도 만족시키고, 그 반대도 마찬가지예요. 그래서 한 직선을 나타내는 방정식은 여러 개예요. 보통 계수가 가장 간단한 정수가 되게 써요.",
        },
      ],
      leadsTo: "m1-equation-and-solution",
    },
    {
      id: "why-figure-equation",
      question: "도형을 식으로 나타낸다는 생각은 누가 했어요?",
      answer: [
        {
          type: "callout",
          tone: "history",
          md: "17세기 프랑스의 데카르트와 페르마가 비슷한 때에 각자 이 생각에 이르렀어요. 점의 자리를 수의 쌍으로 나타내면 도형은 그 수들이 만족하는 식이 되고, 도형에 관한 문제를 식의 계산으로 풀 수 있어요. 이 분야를 해석기하학이라고 해요.",
        },
      ],
      leadsTo: "m1-coordinate-plane",
    },
  ],

  challenges: [
    {
      id: "point-slope-intercept",
      title: "한 점과 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 $(-1, 4)$를 지나고 기울기가 $-2$인 직선의 $y$절편은 얼마일까요?",
        answer: 2,
        hints: ["$y - 4 = -2\\{x - (-1)\\}$로 식을 세워요."],
        explain: "$y - 4 = -2(x + 1)$에서 $y = -2x + 2$예요. $y$절편은 2예요.",
      },
    },
    {
      id: "two-point-line",
      title: "두 점을 지나는 직선",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 $(-1, -1)$, $(2, 5)$를 지나는 직선의 방정식은 무엇일까요?",
        choices: ["$y = 2x + 1$", "$y = 2x - 1$", "$y = \\frac{1}{2}x - \\frac{1}{2}$", "$y = 3x + 2$"],
        answer: 0,
        hints: ["기울기는 $\\frac{5 - (-1)}{2 - (-1)}$이에요."],
        explain: "기울기는 $\\frac{6}{3} = 2$예요. $y - (-1) = 2\\{x - (-1)\\}$에서 $y = 2x + 1$이에요. $(2, 5)$를 넣으면 $2 \\times 2 + 1 = 5$로 맞아요.",
      },
    },
    {
      id: "through-two-marks",
      title: "두 표시 점 꿰기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 A를 옮기고 기울기 $m$을 바꿔, 표시해 둔 두 점 $(-4, -1)$, $(4, 3)$을 모두 지나는 직선을 만들어 보세요. (식은 가려 두었어요.)",
        widget: "LineConditionProbe",
        params: { a: [1, -2], m: -1, noProbe: true, targets: [[-4, -1], [4, 3]], showEquation: false },
        goal: (s) => {
          const g = probe(s);
          return !!g && g.hits === 2;
        },
        hints: ["기울기는 $\\frac{3 - (-1)}{4 - (-4)}$이에요.", "기울기를 맞춘 뒤 점 A를 표시 점 하나에 올려놓아요."],
        explain: "기울기는 $\\frac{4}{8} = \\frac{1}{2}$이에요. A를 $(4, 3)$에 놓으면 $y - 3 = \\frac{1}{2}(x - 4)$, 곧 $y = \\frac{1}{2}x + 1$이에요. A를 $(0, 1)$이나 $(-2, 0)$에 놓아도 같은 직선이에요.",
      },
    },
    {
      id: "intercepts-k",
      title: "두 절편으로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x$절편이 3, $y$절편이 $-2$인 직선이 점 $(9, k)$를 지날 때, $k$의 값은 얼마일까요?",
        answer: 4,
        hints: ["직선은 두 점 $(3, 0)$, $(0, -2)$를 지나요.", "기울기를 구해 $y = mx - 2$ 꼴로 써요."],
        explain: "기울기는 $\\frac{-2 - 0}{0 - 3} = \\frac{2}{3}$이고 $y$절편이 $-2$이니 $y = \\frac{2}{3}x - 2$예요. $x = 9$를 넣으면 $k = 6 - 2 = 4$예요. $\\frac{x}{3} + \\frac{y}{-2} = 1$에 넣어도 $3 - \\frac{k}{2} = 1$에서 $k = 4$예요.",
      },
    },
    {
      id: "vertical-by-coefficients",
      title: "계수로 세로 직선 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "계수 $a$, $b$, $c$를 바꿔, 표시해 둔 두 점 $(3, -2)$, $(3, 4)$를 모두 지나는 직선 $ax + by + c = 0$을 만들어 보세요.",
        widget: "LineConditionProbe",
        params: { mode: "general", coef: [1, 1, -2], noProbe: true, targets: [[3, -2], [3, 4]] },
        goal: (s) => {
          const g = probe(s);
          return !!g && g.hits === 2 && g.vertical;
        },
        hints: ["두 점의 $x$좌표가 같아요. 이 직선의 방정식은 $x = 3$이에요.", "$x = 3$을 $ax + by + c = 0$ 꼴로 쓰면 $y$의 계수는 얼마여야 할까요?"],
        explain: "두 점의 $x$좌표가 모두 3이니 직선은 $x = 3$, 곧 $x - 3 = 0$이에요. $a = 1$, $b = 0$, $c = -3$으로 놓으면 돼요. $a = 2$, $b = 0$, $c = -6$도 같은 직선이에요.",
      },
    },
    {
      id: "halve-triangle",
      title: "넓이를 반으로 가르는 직선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 $\\mathrm{A}(2, 6)$, $\\mathrm{B}(-2, 0)$, $\\mathrm{C}(4, -2)$를 꼭짓점으로 하는 삼각형 ABC가 있어요. 점 A를 지나고 삼각형 ABC의 넓이를 이등분하는 직선의 $y$절편은 얼마일까요?",
        answer: -8,
        hints: ["꼭짓점 A를 지나며 넓이를 이등분하는 직선은 변 BC의 어느 점을 지날까요?", "변 BC의 중점 M을 구해 두 점 A, M을 지나는 직선의 방정식을 세워요."],
        explain: "밑변의 길이가 같고 높이가 같으면 넓이가 같으니, 구하는 직선은 변 BC의 중점 $\\mathrm{M}\\left(\\frac{-2 + 4}{2}, \\frac{0 + (-2)}{2}\\right) = (1, -1)$을 지나요. 두 점 A, M으로 구한 기울기는 $\\frac{6 - (-1)}{2 - 1} = 7$이에요. $y - 6 = 7(x - 2)$에서 $y = 7x - 8$이고, $y$절편은 $-8$이에요.",
      },
    },
  ],
};

export default lesson;
