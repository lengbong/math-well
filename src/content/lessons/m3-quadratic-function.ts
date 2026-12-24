/**
 * 이차함수 y = ax²의 그래프(중3, 이차함수와 그 그래프).
 * 흐름: 이차함수의 뜻 → 점을 촘촘히 찍어 y = x²의 그래프(포물선) → y축 대칭 → a의 부호와 크기 → y = −ax²와 x축 대칭.
 * 위젯: GraphPlotter(quadratic, 표), ParabolaShapeExplorer(dots / shape)
 */
import type { Lesson } from "@/content/types";
import type { ParabolaShapeExplorerState } from "@/widgets/ParabolaShapeExplorer";

const shape = (s: unknown): ParabolaShapeExplorerState | null =>
  s && typeof s === "object" && "a" in s && "throughMarks" in s && "spacing" in s ? (s as ParabolaShapeExplorerState) : null;

const lesson: Lesson = {
  conceptId: "m3-quadratic-function",

  hook: {
    title: "분수대 물줄기의 모양",
    comic: [
      {
        scene: "park",
        narration: "분수대 앞에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "물줄기가 솟았다가 둥글게 휘어서 떨어져." },
          { who: "harin", text: "비스듬히 던진 농구공도 저렇게 휘던데?" },
        ],
      },
      {
        scene: "classroom",
        narration: "교실로 돌아와서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        prop: { item: "paper", label: "$y = x^2$" },
        lines: [
          { who: "doyun", text: "$x = -2$부터 $2$까지 점을 찍고 자로 이으면 V자야." },
          { who: "harin", text: "맨\u00a0아래가 뾰족하다고? 물줄기는 둥글던데." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "점과 점 사이도 정말 곧은 선일까?" },
          { who: "pago", text: "점을 더 촘촘히 찍으면 어떤 모양이 될까요?" },
        ],
      },
    ],
    md: "아래에서 점 $(x, x^2)$ 사이의 간격을 좁혀 보세요. 맨 아래가 뾰족해지나요, 둥글어지나요?",
    widget: { widget: "ParabolaShapeExplorer", params: { mode: "dots", a: 1, lock: ["a"], spacing: 1, view: [-4, 4, -1, 9.5] } },
  },

  steps: [
    {
      id: "what-is-quadratic",
      title: "이차함수란",
      blocks: [
        {
          type: "text",
          md: "한 변의 길이가 $x$ cm인 정사각형의 넓이를 $y$ cm²라 하면 $y = x^2$이에요. 아래 표에서 $x$가 1씩 커질 때 $y$는 얼마씩 커지는지 보세요. 일차함수처럼 늘 같은 만큼 커지나요?",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { mode: "quadratic", a: 1, lock: ["a"], tableX: [0, 1, 2, 3, 4], view: [-4, 4, -1, 10] },
          caption: "y의 값은 1, 3, 5, 7, … 처럼 커져요. 증가량이 일정하지 않으면 그래프는 어떻게 될까요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "이차함수",
          md: "함수 $y = f(x)$에서 $y$가 $x$에 대한 이차식 $y = ax^2 + bx + c$ ($a$, $b$, $c$는 상수, $a \\neq 0$)로 나타날 때, 이 함수를 $x$에 대한 **이차함수**라고 해요. $y = x^2$은 $a = 1$, $b = 0$, $c = 0$인 이차함수예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $y$가 $x$에 대한 이차함수인 것은 무엇일까요?",
            choices: ["$y = 2x + 1$", "$y = x(x - 3)$", "$y = \\frac{1}{x^2}$", "$y = x^2 - (x + 1)^2$"],
            answer: 1,
            hints: ["식을 전개하고 정리해서 $y = ax^2 + bx + c$ ($a \\neq 0$) 꼴이 되는지 봐요.", "$x^2 - (x + 1)^2$을 전개하면 $x^2$이 남나요?"],
            explain: "$y = x(x - 3) = x^2 - 3x$는 $a = 1$인 이차함수예요. $y = 2x + 1$은 일차함수, $y = \\frac{1}{x^2}$은 $x$가 분모에 있어 이차식이 아니에요. $y = x^2 - (x + 1)^2 = -2x - 1$은 정리하면 $x^2$이 없어지는 일차함수예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "식에 $x^2$이 보인다고 모두 이차함수는 아니에요. $y = x^2 - (x + 1)^2$처럼 **정리하면 $x^2$항이 사라지는** 식이 있어요. 늘 먼저 전개하고 동류항을 정리한 다음 판단해요.",
        },
      ],
    },
    {
      id: "parabola",
      title: "점을 촘촘히 찍으면: 포물선",
      blocks: [
        {
          type: "text",
          md: "간격을 1 → 0.5 → 0.25 → 0.1로 좁혀 보세요. 점들이 꺾인 선이 아니라 **매끄럽게 휜 곡선**을 이뤄요. 다 찍은 뒤 '매끄러운 곡선으로 잇기'를 켜서 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShapeExplorer",
          params: { mode: "dots", a: 1, lock: ["a"], spacing: 1, view: [-4, 4, -1, 9.5] },
          caption: "가장 낮은 점은 어디인가요? 그 점의 왼쪽과 오른쪽에서 곡선은 어떻게 다른가요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "포물선",
          md: `$y = x^2$의 그래프처럼 생긴 곡선을 **포물선**이라고 해요. 포물선은 한 직선에 대칭인데, 이 직선을 포물선의 **축**, 포물선과 축이 만나는 점을 **꼭짓점**이라고 해요.

- $y = x^2$의 그래프는 원점을 꼭짓점으로 하고, $y$축을 축으로 하는 포물선이에요.
- 아래로 볼록한 곡선이에요.
- $x < 0$이면 $x$의 값이 증가할 때 $y$의 값은 감소하고, $x > 0$이면 $x$의 값이 증가할 때 $y$의 값도 증가해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(-3, k)$가 $y = x^2$의 그래프 위에 있을 때, $k$의 값은 얼마일까요?",
            answer: 9,
            hints: ["$x = -3$을 식에 넣어요. 음수를 제곱하면 부호는 어떻게 되나요?"],
            explain: "$k = (-3)^2 = 9$예요. 꼭짓점을 뺀 $y = x^2$의 그래프는 모두 $x$축보다 위에 있어요.",
          },
        },
      ],
    },
    {
      id: "symmetry",
      title: "y축을 접는 선으로",
      blocks: [
        {
          type: "text",
          md: "이번에는 $y = 2x^2$의 그래프예요. 곡선 위의 점 P를 끌어 보세요. 금색 고리 P′은 P와 높이가 같은 반대쪽 점이에요. 두 점의 좌표를 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShapeExplorer",
          params: { mode: "shape", a: 2, lock: ["a"], mirror: true, t: 1, view: [-4, 4, -1, 9] },
          caption: "P의 x좌표를 1, 1.5, 2로 바꿀 때 P′의 좌표는 어떻게 되나요? 두 점을 이은 선분의 가운데는 늘 어디에 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x$와 $-x$를 제곱하면 같은 값이 나와요. 그래서 $y = ax^2$의 그래프 위의 점 $(x, y)$에 대하여 점 $(-x, y)$도 늘 그래프 위에 있어요. 곧 $y = ax^2$의 그래프는 **$y$축에 대칭**이에요. $y$축을 따라 접으면 두 쪽이 꼭 겹쳐요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(3, 18)$은 $y = 2x^2$의 그래프 위에 있어요. 이 그래프 위에서 점 $(3, 18)$과 $y$축에 대칭인 점의 $x$좌표는 얼마일까요?",
            answer: -3,
            hints: ["$y$축에 대칭인 점은 $y$좌표가 같고 $x$좌표의 부호가 반대예요."],
            explain: "$y$축에 대칭인 점은 $(-3, 18)$이에요. 실제로 $2 \\times (-3)^2 = 18$이니 그래프 위에 있어요. $x$좌표는 $-3$이에요.",
          },
        },
      ],
    },
    {
      id: "sign-and-size",
      title: "a의 부호와 크기",
      blocks: [
        {
          type: "text",
          md: "회색 점선은 $y = x^2$의 그래프예요. $a$를 바꾸며 파란 곡선이 점선보다 좁아지는지 넓어지는지, 어느 쪽으로 볼록한지 보세요. $a$를 음수로도 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShapeExplorer",
          params: { mode: "shape", a: 1, ghosts: [1], view: [-5, 5, -6, 6] },
          caption: "a = 3과 a = 1/2 중 어느 그래프의 폭이 더 좁은가요? a = −3이면요?",
        },
        {
          type: "anim",
          anim: "M3ParabolaStretch",
          caption: "점마다 높이가 $a$배가 되면 폭과 볼록한 방향은 어떻게 바뀌나요?",
        },
        {
          type: "check",
          key: "sign-and-size.see",
          question: {
            kind: "choice",
            prompt: "$y = -\\frac{1}{4}x^2$의 그래프를 $y = x^2$의 그래프와 견주면 어떨까요?",
            choices: [
              "위로 볼록하고, 폭이 더 넓어요",
              "위로 볼록하고, 폭이 더 좁아요",
              "아래로 볼록하고, 폭이 더 넓어요",
              "아래로 볼록하고, 폭이 더 좁아요",
            ],
            answer: 0,
            hints: ["부호가 정하는 것과 절댓값이 정하는 것을 따로 봐요.", "$x = 2$일 때 두 그래프의 점은 $x$축에서 각각 몇 칸 떨어져 있나요?"],
            explain: "$a = -\\frac{1}{4}$은 음수라서 위로 볼록해요. 절댓값 $\\frac{1}{4}$은 $1$보다 작아서 같은 $x$에서 $x$축에 더 가깝고, 폭이 더 넓어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = ax²의 그래프",
          md: `- 꼭짓점은 원점, 축은 $y$축($x = 0$)인 포물선이에요.
- $a > 0$이면 **아래로 볼록**, $a < 0$이면 **위로 볼록**해요.
- $a$의 **절댓값이 클수록** 그래프의 폭이 좁아져요($y$축에 가까워져요).`,
        },
        {
          type: "check",
          key: "sign-and-size.3",
          question: {
            kind: "choice",
            prompt: "다음 이차함수 중 그래프의 폭이 가장 좁은 것은 무엇일까요?",
            choices: ["$y = -3x^2$", "$y = 2x^2$", "$y = \\frac{1}{2}x^2$", "$y = -x^2$"],
            answer: 0,
            hints: ["폭은 $a$의 부호가 아니라 절댓값으로 비교해요."],
            explain: "$a$의 절댓값은 차례로 $3$, $2$, $\\frac{1}{2}$, $1$이에요. 절댓값이 가장 큰 $y = -3x^2$의 그래프의 폭이 가장 좁아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$-3 < 2$라서 $y = -3x^2$의 폭이 더 넓다고 생각하기 쉬워요. 하지만 $a$의 부호는 **볼록한 방향**만 정하고, 폭은 **절댓값**이 정해요. $x = 1$일 때 $y = -3x^2$의 그래프는 $x$축에서 3칸 떨어진 점을 지나요. 2칸 떨어진 점을 지나는 $y = 2x^2$보다 더 가팔라요.",
        },
      ],
    },
    {
      id: "opposite",
      title: "y = ax²와 y = −ax²",
      blocks: [
        {
          type: "text",
          md: "금색 점선은 $a$의 부호만 바꾼 $y = -ax^2$의 그래프예요. $a$를 바꾸며 두 그래프가 어떤 사이인지 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShapeExplorer",
          params: { mode: "shape", a: 1, opposite: true, view: [-5, 5, -6, 6] },
          caption: "x축을 접는 선으로 삼으면 두 그래프는 어떻게 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 $x$에서 $ax^2$과 $-ax^2$은 부호만 달라요. 그래서 $y = ax^2$의 그래프와 $y = -ax^2$의 그래프는 **$x$축에 서로 대칭**이에요. 모양과 폭은 같고 볼록한 방향만 반대예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = ax^2$의 그래프가 $y = -\\frac{1}{2}x^2$의 그래프와 $x$축에 대칭일 때, $a$의 값은 얼마일까요?",
            answer: 1 / 2,
            hints: ["$x$축에 대칭이면 같은 $x$에서 $y$의 값의 부호가 반대예요."],
            explain: "$x$축에 대칭인 그래프는 $y = -\\left(-\\frac{1}{2}\\right)x^2 = \\frac{1}{2}x^2$이에요. 그래서 $a = \\frac{1}{2}$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-curved",
      question: "왜 일차함수처럼 곧은 직선이 아니라 휘어져요?",
      answer: [
        {
          type: "text",
          md: "직선은 $x$가 1씩 커질 때 $y$도 **늘 같은 만큼** 커져요. 그런데 $y = x^2$에서는 $x$가 0, 1, 2, 3, 4로 커질 때 $y$는 0, 1, 4, 9, 16이에요. 증가량이 1, 3, 5, 7로 점점 커지니 그래프는 갈수록 가팔라져 휘어요.",
        },
      ],
      children: [
        {
          id: "why-odd-increments",
          question: "증가량이 왜 1, 3, 5, 7처럼 홀수로 늘어요?",
          answer: [
            {
              type: "text",
              md: "$x$가 $n$에서 $n + 1$로 커질 때의 증가량은 $(n + 1)^2 - n^2$이에요. 곱셈 공식으로 전개하면 $n^2 + 2n + 1 - n^2 = 2n + 1$이에요. $n = 0, 1, 2, 3$을 넣으면 $1, 3, 5, 7$이 나와요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
      leadsTo: "m2-slope",
    },
    {
      id: "why-y-axis-symmetric",
      question: "왜 y = ax²의 그래프는 꼭 y축에 대칭이에요?",
      answer: [
        {
          type: "text",
          md: "$x = 2$일 때와 $x = -2$일 때를 비교해 보세요. $a \\times 2^2 = 4a$, $a \\times (-2)^2 = 4a$로 같아요. 어떤 $x$를 골라도 $x$와 $-x$의 제곱은 같으니, 높이가 같은 점이 $y$축 양쪽에 짝지어 있어요.",
        },
      ],
      children: [
        {
          id: "why-negative-squared",
          question: "음수를 제곱하면 왜 양수가 돼요?",
          answer: [
            {
              type: "text",
              md: "$(-2)^2 = (-2) \\times (-2)$이고, 음수끼리 곱하면 양수예요. 그래서 $(-2)^2 = 4 = 2^2$이에요. 부호만 다른 두 수는 제곱하면 언제나 같아져요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-round-vertex",
      question: "꼭짓점에서 왜 V자처럼 뾰족하지 않고 둥글어요?",
      answer: [
        {
          type: "text",
          md: "원점 가까이의 값을 보세요. $x = 0.1$이면 $y = 0.01$, $x = 0.01$이면 $y = 0.0001$이에요. 원점에 다가갈수록 $y$는 $x$보다 훨씬 빨리 0에 가까워져서 그래프가 거의 납작하게 누워요. 그래서 꺾인 곳 없이 둥글게 이어져요.",
        },
      ],
      children: [
        {
          id: "why-not-broken-line",
          question: "그래도 점을 이을 때 꺾은선으로 이으면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "점 사이에도 $x$의 값은 끝없이 있어요. $x = 0.5$, $x = 1.5$처럼 사이의 값을 넣으면 그 점은 꺾은선보다 **아래**에 있어요. 예를 들어 $(1, 1)$과 $(2, 4)$를 이은 선분의 가운데는 높이 2.5이지만, $x = 1.5$일 때 $y = 2.25$예요. 그래서 점을 매끄러운 곡선으로 이어요.",
            },
          ],
          leadsTo: "m1-graph-reading",
        },
      ],
    },
    {
      id: "why-a-size-width",
      question: "왜 a의 절댓값이 크면 폭이 좁아져요?",
      answer: [
        {
          type: "text",
          md: "같은 $x$에서 $y = 3x^2$의 값은 $y = x^2$의 값의 3배예요. 그래프를 세로로 3배 잡아 늘인 것이라 같은 높이에 더 빨리 닿아요. 그래서 $y$축 쪽으로 좁아 보여요. 거꾸로 $y = \\frac{1}{2}x^2$은 세로로 반만큼 눌러 놓은 모양이라 넓어요.",
        },
      ],
      children: [
        {
          id: "why-proportional-to-square",
          question: "'같은 x에서 3배'라는 건 정비례와 닮았어요?",
          answer: [
            {
              type: "text",
              md: "맞아요. $y = ax^2$에서 $y$는 $x$에 정비례하지는 않지만, **$x^2$에 정비례**해요. $x^2$을 하나의 수 $X$로 보면 $y = aX$예요. 그래서 $a$가 커지면 같은 $x$에서 $y$가 그만큼 배로 커져요.",
            },
          ],
          leadsTo: "m1-direct-proportion",
        },
      ],
    },
    {
      id: "why-a-not-zero",
      question: "왜 a는 0이면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$a = 0$이면 $y = 0 \\times x^2 + bx + c = bx + c$가 되어 $x^2$항이 사라져요. 그러면 일차함수이거나 $y = c$ 같은 함수이고, 그래프는 포물선이 아니라 직선이에요. 그래서 이차함수라고 부르려면 $a \\neq 0$이어야 해요.",
        },
      ],
      leadsTo: "m2-linear-function-graph",
    },
  ],

  challenges: [
    {
      id: "find-a-from-point",
      title: "지나는 점으로 a 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = ax^2$의 그래프가 점 $(2, 12)$를 지날 때, $a$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$x = 2$, $y = 12$를 식에 넣어요."],
        explain: "$12 = a \\times 2^2 = 4a$이니 $a = 3$이에요.",
      },
    },
    {
      id: "false-statement",
      title: "옳지 않은 설명",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차함수 $y = -2x^2$의 그래프에 대한 설명으로 옳지 **않은** 것은 무엇일까요?",
        choices: ["꼭짓점은 원점이에요.", "위로 볼록한 포물선이에요.", "$y$축에 대칭이에요.", "점 $(1, 2)$를 지나요."],
        answer: 3,
        hints: ["$x = 1$을 넣어 $y$의 값을 직접 구해 봐요."],
        explain: "$x = 1$이면 $y = -2 \\times 1^2 = -2$이니 그래프는 점 $(1, -2)$를 지나고, $(1, 2)$는 지나지 않아요. 나머지는 모두 맞아요. $a = -2 < 0$이라 위로 볼록해요.",
      },
    },
    {
      id: "puzzle-through-point",
      title: "초록 점을 지나는 포물선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$a$를 조절해 $y = ax^2$의 그래프가 초록 점 $(2, -2)$를 지나게 해 보세요.",
        widget: "ParabolaShapeExplorer",
        params: { mode: "shape", a: 1, marks: [[2, -2]], view: [-5, 5, -6, 6] },
        goal: (s) => {
          const g = shape(s);
          return !!g && g.mode === "shape" && g.throughMarks;
        },
        hints: ["초록 점은 $x$축 아래에 있어요. 그래프는 어느 쪽으로 볼록해야 할까요?", "$-2 = a \\times 2^2$을 만족하는 $a$를 찾아요."],
        explain: "$-2 = 4a$이니 $a = -\\frac{1}{2}$이에요. $y = -\\frac{1}{2}x^2$은 위로 볼록하고 폭이 $y = x^2$보다 넓은 포물선이에요.",
      },
    },
    {
      id: "symmetric-about-x-axis",
      title: "x축에 대칭인 그래프 위의 점",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = ax^2$의 그래프는 $y = 3x^2$의 그래프와 $x$축에 대칭이에요. 이 그래프가 점 $(-2, k)$를 지날 때, $k$의 값은 얼마일까요?",
        answer: -12,
        hints: ["먼저 $a$를 구해요. $x$축에 대칭이면 $a$의 부호만 바뀌어요.", "$y = -3x^2$에 $x = -2$를 넣어요."],
        explain: "$x$축에 대칭이니 $a = -3$이에요. $k = -3 \\times (-2)^2 = -3 \\times 4 = -12$예요.",
      },
    },
    {
      id: "two-symmetric-points",
      title: "y축에 대칭인 두 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = ax^2$의 그래프 위의 두 점 A, B는 $y$축에 대칭이고, 두 점의 $y$좌표는 3이에요. $\\overline{AB} = 6$일 때, $a$의 값은 얼마일까요?",
        answer: 1 / 3,
        hints: ["$y$축에 대칭인 두 점은 $y$축에서 같은 거리에 있어요. 각각 $y$축에서 얼마나 떨어져 있나요?", "한 점의 좌표는 $(3, 3)$이에요."],
        explain: "$\\overline{AB} = 6$이고 두 점은 $y$축에 대칭이니 A$(-3, 3)$, B$(3, 3)$이에요. $3 = a \\times 3^2 = 9a$이니 $a = \\frac{1}{3}$이에요.",
      },
    },
    {
      id: "triangle-area",
      title: "포물선 위 두 점과 원점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = ax^2$ ($a > 0$)의 그래프 위에 $y$축에 대칭인 두 점 A, B가 있어요. 점 B의 $x$좌표가 2이고, 삼각형 AOB의 넓이가 16일 때, $a$의 값은 얼마일까요? (O는 원점)",
        answer: 2,
        hints: ["A, B의 좌표를 $a$를 써서 나타내요. 밑변 AB의 길이는 얼마인가요?", "높이는 두 점의 $y$좌표 $4a$예요."],
        explain: "B$(2, 4a)$, A$(-2, 4a)$이니 $\\overline{AB} = 4$이고, 원점에서 선분 AB까지의 높이는 $4a$예요. 넓이는 $\\frac{1}{2} \\times 4 \\times 4a = 8a = 16$이니 $a = 2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$(1.5)^2 = 2.25$" },
      lines: [
        { who: "doyun", text: "$x = 1.5$면 $2.25$네. 자로\u00a0이은 선의 $2.5$보다 아래야!" },
        { who: "harin", text: "촘촘히 찍을수록 뾰족한\u00a0데\u00a0없이 매끄럽게 휘어." },
      ],
    },
    {
      scene: "park",
      narration: "다시 분수대 앞에서",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "분수 물줄기는 이런 곡선을 거꾸로 엎은 모양이구나." },
        { who: "pago", text: "맞아요. $a$가 음수인 포물선처럼 위로 볼록해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3ParabolaStretch" },
    line: "$y = ax^2$은 꼭짓점이 원점인 포물선이에요. $a$의 부호가 볼록한 방향을 정하고, $|a|$가 클수록 폭이 좁아요.",
  },
};

export default lesson;
