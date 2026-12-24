/**
 * 일차함수와 일차방정식의 관계(중2, 일차함수와 그래프).
 * 흐름: 해를 점으로 찍으면 직선 → y에 대하여 풀면 일차함수 → x = p, y = q의 그래프 → 방정식에서 바로 그래프 그리기.
 * 위젯: EquationSolutionDots(해 찾아 점 모으기), LineShiftIntercepts(intercepts), GraphPlotter(linear)
 */
import type { Lesson } from "@/content/types";
import type { EquationSolutionDotsState } from "@/widgets/EquationSolutionDots";
import type { LineShiftInterceptsState } from "@/widgets/LineShiftIntercepts";

const dots = (s: unknown): EquationSolutionDotsState | null =>
  s && typeof s === "object" && "foundCount" in s && "probe" in s ? (s as EquationSolutionDotsState) : null;
const cuts = (s: unknown): LineShiftInterceptsState | null =>
  s && typeof s === "object" && "yIntercept" in s && "mode" in s ? (s as LineShiftInterceptsState) : null;
type Plot = { mode: string; a: number; b: number };
const plot = (s: unknown): Plot | null => (s && typeof s === "object" && "throughMarks" in s && "a" in s ? (s as unknown as Plot) : null);

const lesson: Lesson = {
  conceptId: "m2-linear-function-equation",

  hook: {
    title: "합이 4인 두 수",
    comic: [
      {
        scene: "classroom",
        narration: "쉬는 시간, 수수께끼",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "junho", mood: "happy" },
        ],
        lines: [
          { who: "doyun", text: "두 수 $x$, $y$를 더하면 4야. 어떤 수일까?" },
          { who: "junho", text: "1이랑 3! 2랑 2도 돼." },
        ],
        prop: { item: "paper", label: "$x + y = 4$" },
      },
      {
        scene: "classroom",
        actors: [
          { who: "junho", mood: "proud", pose: "cheer" },
          { who: "harin", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "junho", text: "0과 4부터 4와 0까지, 다섯 쌍 다 찾았다!" },
          { who: "harin", text: "왜 다섯 쌍뿐이야? 6이랑 $-2$도 더하면 4인데." },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "junho", mood: "surprised" },
          { who: "pago", pose: "peek" },
        ],
        lines: [{ who: "pago", text: "이런 쌍을 모두 점으로 찍으면 어떤 모양이 될까요?" }],
      },
    ],
    md: "금색 점을 끌어 방정식 $x + y = 4$가 참이 되는 자리를 찾아보세요. 찾은 자리에는 초록 점이 남아요.",
    widget: { widget: "EquationSolutionDots", params: { equations: [[1, 1, -4]], rhs: true, start: [0, 0] } },
  },

  steps: [
    {
      id: "solutions-make-line",
      title: "해를 모두 찍으면",
      blocks: [
        {
          type: "text",
          md: "미지수가 2개인 일차방정식 $2x + y = 4$예요. 점을 옮길 때마다 값 표시줄에서 좌표를 식에 넣은 결과가 보여요. 해를 3개 넘게 찾으면 '수 전체로 넓히기'를 켤 수 있어요.",
        },
        {
          type: "widget",
          widget: "EquationSolutionDots",
          params: { equations: [[2, 1, -4]], rhs: true, start: [0, 0] },
          caption: "찾은 초록 점들은 어떻게 놓여 있나요? x가 1 커질 때 y는 얼마씩 변하나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "일차방정식 $2x + y = 4$의 해 가운데 $x = 3$인 것의 $y$의 값은 얼마일까요?",
            answer: -2,
            hints: ["$x = 3$을 넣으면 $y$에 대한 일차방정식이 돼요."],
            explain: "$2 \\times 3 + y = 4$에서 $y = 4 - 6 = -2$예요. 점 $(3, -2)$도 같은 줄 위에 있어요.",
          },
        },
        {
          type: "anim",
          anim: "M2SolutionDotsLine",
          caption: "도입의 $x + y = 4$예요. 해를 점점 촘촘히 찍어 가면 점들은 어떤 모양이 되나요?",
        },
        {
          type: "check",
          key: "solutions-make-line.see",
          question: {
            kind: "choice",
            prompt: "그림의 직선을 화면 밖까지 길게 늘였어요. 다음 중 이 직선 위에 있지 **않은** 점은 무엇일까요?",
            choices: ["$(10, -6)$", "$(2.25, 1.75)$", "$(-5, 9)$", "$(7, 3)$"],
            answer: 3,
            hints: ["직선 위의 점은 $x + y = 4$를 참이 되게 해요.", "점마다 두 좌표를 더해 봐요."],
            explain: "$(7, 3)$은 $7 + 3 = 10$이라 해가 아니에요. 나머지는 두 좌표의 합이 4예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "일차방정식의 그래프",
          md: "$x$, $y$의 값의 범위가 수 전체일 때, 일차방정식 $ax + by + c = 0$ ($a \\neq 0$ 또는 $b \\neq 0$)의 해는 무수히 많고, 그 해를 좌표평면 위에 모두 나타내면 **직선**이 돼요. 이 직선을 일차방정식의 그래프라 하고, 이런 방정식을 **직선의 방정식**이라고 해요.",
        },
      ],
    },
    {
      id: "solve-for-y",
      title: "y에 대하여 풀면 일차함수",
      blocks: [
        {
          type: "text",
          md: "이번 방정식은 $2x - y + 3 = 0$이에요. 해를 찾아 직선을 그린 뒤, 값 표시줄에 나타나는 '$y$에 대하여 풀면'을 보세요. 어디서 본 꼴인가요?",
        },
        {
          type: "widget",
          widget: "EquationSolutionDots",
          params: { equations: [[2, -1, 3]], start: [1, 1], lineAfter: 2 },
          caption: "직선의 기울기와 y절편을 그래프에서 읽어, 풀어 쓴 식과 견주어 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: `$2x - y + 3 = 0$에서 $-y$를 이항하면 $y = 2x + 3$이에요. 같은 관계를 두 가지로 쓴 것이니 그래프도 같아요.

일차방정식 $ax + by + c = 0$ ($a \\neq 0$, $b \\neq 0$)의 그래프는 일차함수 $y = -\\frac{a}{b}x - \\frac{c}{b}$의 그래프와 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "일차방정식 $3x + y - 6 = 0$의 그래프의 기울기는 얼마일까요?",
            answer: -3,
            hints: ["$y$만 좌변에 남기고 나머지를 이항해요."],
            explain: "$y = -3x + 6$이에요. 기울기는 $-3$, $y$절편은 6이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "일차방정식 $x - 2y + 4 = 0$의 그래프의 $y$절편은 얼마일까요?",
            answer: 2,
            hints: ["$y$절편은 $x = 0$일 때의 $y$의 값이에요. 풀어 쓰지 않고 바로 넣어도 돼요."],
            explain: "$x = 0$을 넣으면 $-2y + 4 = 0$, $y = 2$예요. $y$에 대하여 풀어도 $y = \\frac{1}{2}x + 2$로 $y$절편이 2예요.",
          },
        },
      ],
    },
    {
      id: "vertical-horizontal",
      title: "x = p, y = q의 그래프",
      blocks: [
        {
          type: "text",
          md: "$x = 3$도 방정식이에요. $y$가 보이지 않지만 $x + 0 \\times y = 3$으로 생각할 수 있어요. 두 방정식 $x = 3$과 $y = -2$의 해를 각각 찾아 점을 모아 보세요. $x = 3$에서는 $y$좌표가 무엇이든 상관이 있나요?",
        },
        {
          type: "widget",
          widget: "EquationSolutionDots",
          params: { equations: [[1, 0, -3], [0, 1, 2]], rhs: true, start: [0, 0] },
          caption: "x = 3의 해를 이은 직선은 어느 축과 나란한가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- 방정식 $x = p$의 그래프는 점 $(p, 0)$을 지나고 **$y$축에 평행한** 직선이에요.
- 방정식 $y = q$의 그래프는 점 $(0, q)$를 지나고 **$x$축에 평행한** 직선이에요.

특히 $x = 0$의 그래프는 $y$축, $y = 0$의 그래프는 $x$축이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(-2, 5)$를 지나고 $x$축에 평행한 직선의 방정식은 무엇일까요?",
            choices: ["$x = -2$", "$x = 5$", "$y = -2$", "$y = 5$"],
            answer: 3,
            hints: ["$x$축에 평행한 직선 위의 점들은 무엇이 모두 같을까요?"],
            explain: "$x$축에 평행한 직선 위의 점은 $y$좌표가 모두 같아요. 점 $(-2, 5)$를 지나니 $y$좌표가 늘 5인 $y = 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x = 3$이라는 식에 $x$가 있다고 해서 $x$축에 평행한 것이 아니에요. $x = 3$은 '$x$좌표가 늘 3'이라는 뜻이라, 점들이 위아래로 늘어서요. 그래서 **$y$축에 평행**하고 $x$축에는 수직이에요.",
        },
      ],
    },
    {
      id: "graph-from-equation",
      title: "방정식에서 바로 그래프 그리기",
      blocks: [
        {
          type: "text",
          md: "직선은 두 점이면 그릴 수 있어요. 일차방정식 $3x + 2y - 6 = 0$에 $y = 0$을 넣으면 $x$절편이, $x = 0$을 넣으면 $y$절편이 나와요. $y$에 대하여 풀지 않아도 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "두 축 위의 점을 옮겨 일차방정식 $3x + 2y - 6 = 0$의 그래프를 그려 보세요.",
            widget: "LineShiftIntercepts",
            params: { mode: "intercepts", xi: -2, yi: -3, showEquation: false },
            goal: (s) => {
              const g = cuts(s);
              return !!g && g.mode === "intercepts" && g.xIntercept === 2 && g.yIntercept === 3;
            },
            hints: ["$y = 0$을 넣으면 $3x - 6 = 0$이에요.", "$x = 0$을 넣으면 $2y - 6 = 0$이에요."],
            explain: "$y = 0$이면 $3x = 6$, $x = 2$이니 $x$절편은 2예요. $x = 0$이면 $2y = 6$, $y = 3$이니 $y$절편은 3이에요. 두 점 $(2, 0)$, $(0, 3)$을 이은 직선이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "방정식 $ax + by + c = 0$과 일차함수 $y = mx + n$은 **같은 직선을 보는 두 가지 눈**이에요. 방정식은 '참이 되게 하는 점들의 모임'으로, 함수는 '$x$를 정하면 $y$가 정해지는 규칙'으로 봐요. 문제에 따라 편한 쪽을 골라 써요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-line",
      question: "왜 해를 다 찍으면 하필 직선이 돼요?",
      answer: [
        {
          type: "text",
          md: "$2x + y = 4$에서 $x$를 1 늘리면 $2x$가 2 커지니, 합이 4로 유지되려면 $y$는 2 줄어야 해요. 어느 해에서 출발해도 '오른쪽으로 1, 아래로 2'를 가면 다음 해가 나와요. 늘 같은 비율로 변하는 점들은 한 직선 위에 놓여요.",
        },
      ],
      children: [
        {
          id: "why-not-always-line",
          question: "해를 찍으면 곡선이 되는 방정식도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $xy = 12$의 해를 찍으면 반비례 관계의 그래프처럼 매끄러운 곡선이 돼요. 이 식은 $x$와 $y$가 곱해져 있어서 일차방정식이 아니에요. 직선이 되는 것은 **일차**방정식일 때예요.",
            },
          ],
          leadsTo: "m1-inverse-proportion",
        },
      ],
    },
    {
      id: "why-x-equals-p-line",
      question: "x = 3에는 y가 없는데 왜 점 하나가 아니라 직선이에요?",
      answer: [
        {
          type: "text",
          md: "수직선에서는 $x = 3$이 점 하나예요. 하지만 좌표평면에서는 점마다 $y$좌표도 있어요. $x = 3$은 $y$에 대해 아무 조건도 걸지 않으니, $x$좌표가 3이기만 하면 $(3, -1)$, $(3, 0)$, $(3, 2.5)$ 모두 해예요. 이 점들을 모으면 세로 직선이 돼요.",
        },
      ],
      children: [
        {
          id: "why-x-equals-p-not-function",
          question: "그럼 x = 3도 함수예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $x = 3$에서는 $x$의 값 3 하나에 $y$의 값이 수없이 많이 대응해요. $y$가 하나로 정해지지 않으니 함수가 아니에요. 한편 $y = -2$는 $x$가 무엇이든 $y$가 $-2$ 하나로 정해지니 함수예요. 다만 $x$의 일차항이 없어서 일차함수는 아니에요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-two-views",
      question: "방정식과 함수는 뭐가 달라요? 같은 식 아닌가요?",
      answer: [
        {
          type: "text",
          md: "식은 같아도 **묻는 것**이 달라요. 방정식 $2x - y + 3 = 0$은 \"이 식을 참이 되게 하는 $x$, $y$는 무엇인가?\"를 묻고, 함수 $y = 2x + 3$은 \"$x$를 정하면 $y$는 얼마가 되는가?\"를 말해요. 답을 모두 모으면 같은 직선이 나오니 둘은 이어져 있어요.",
        },
      ],
      leadsTo: "m2-two-variable-equation",
    },
    {
      id: "why-a-or-b-nonzero",
      question: "왜 'a ≠ 0 또는 b ≠ 0'이라는 조건이 붙어요?",
      answer: [
        {
          type: "text",
          md: "$a$와 $b$가 모두 0이면 식에서 $x$, $y$가 다 사라져 $c = 0$만 남아요. $c$가 0이면 $0 = 0$이라 모든 점이 해가 되고, $c$가 0이 아니면 해가 하나도 없어요. 어느 쪽이든 직선이 아니에요. $a$, $b$ 가운데 하나라도 0이 아니어야 직선이 돼요.",
        },
      ],
      children: [
        {
          id: "why-b-zero-cannot-solve",
          question: "b = 0이면 왜 y에 대하여 풀 수 없어요?",
          answer: [
            {
              type: "text",
              md: "$y$에 대하여 풀려면 마지막에 양변을 $y$의 계수 $b$로 나눠야 해요. $b = 0$이면 0으로 나누게 되어 풀 수 없어요. 이때는 식에 $y$가 아예 없어서 $x = p$ 꼴이 되고, 그래프는 $y$축에 평행한 직선이에요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "point-on-graph",
      title: "그래프 위의 점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 일차방정식 $2x + y - 5 = 0$의 그래프 위에 있는 점은 무엇일까요?",
        choices: ["$(2, 2)$", "$(1, 3)$", "$(0, -5)$", "$(3, 1)$"],
        answer: 1,
        hints: ["각 점의 좌표를 식에 넣어 0이 되는지 확인해요."],
        explain: "$(1, 3)$을 넣으면 $2 + 3 - 5 = 0$으로 참이에요. $(2, 2)$는 1, $(0, -5)$는 $-10$, $(3, 1)$은 2가 되어 0이 아니에요.",
      },
    },
    {
      id: "slope-from-equation",
      title: "방정식에서 기울기 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "일차방정식 $4x - 2y + 6 = 0$의 그래프의 기울기는 얼마일까요?",
        answer: 2,
        hints: ["$y$에 대하여 풀어 $y = ax + b$ 꼴로 고쳐요."],
        explain: "$2y = 4x + 6$이니 $y = 2x + 3$이에요. 기울기는 2예요.",
      },
    },
    {
      id: "find-four-solutions",
      title: "해 네 개 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "일차방정식 $x + 2y - 6 = 0$의 해를 좌표평면에서 **4개** 찾아 초록 점으로 남겨 보세요.",
        widget: "EquationSolutionDots",
        params: { equations: [[1, 2, -6]], start: [0, 0], line: false },
        goal: (s) => {
          const g = dots(s);
          return !!g && g.foundCount >= 4;
        },
        hints: ["$y$에 정수를 하나 넣고 $x$를 구해 보세요. 예를 들어 $y = 3$이면 $x$는 얼마일까요?", "해 하나를 찾았다면, 거기서 오른쪽으로 2칸, 아래로 1칸 간 곳도 해예요."],
        explain: "$x = 6 - 2y$이니 $y = 3, 2, 1, 0$을 넣으면 $(0, 3)$, $(2, 2)$, $(4, 1)$, $(6, 0)$이 해예요. $(-2, 4)$, $(-4, 5)$, $(-6, 6)$도 해예요. 모두 한 직선 위에 있어요.",
      },
    },
    {
      id: "draw-general-form",
      title: "방정식의 그래프 그리기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "슬라이더를 움직여 일차방정식 $x - 2y - 4 = 0$의 그래프를 그려 보세요.",
        widget: "GraphPlotter",
        params: { a: 1, b: 1, table: false },
        goal: (s) => {
          const g = plot(s);
          return !!g && g.mode === "linear" && g.a === 0.5 && g.b === -2;
        },
        hints: ["먼저 $y$에 대하여 풀어요.", "$2y = x - 4$의 양변을 2로 나눠요."],
        explain: "$-2y = -x + 4$, 곧 $2y = x - 4$이니 $y = \\frac{1}{2}x - 2$예요. 기울기 $\\frac{1}{2}$, $y$절편 $-2$로 맞추면 돼요.",
      },
    },
    {
      id: "vertical-through-points",
      title: "두 점을 지나는 직선",
      level: 2,
      question: {
        kind: "choice",
        prompt: "두 점 $(4, -1)$, $(4, 3)$을 지나는 직선의 방정식은 무엇일까요?",
        choices: ["$y = 4$", "$x = 4$", "$y = 4x$", "$x + y = 4$"],
        answer: 1,
        hints: ["두 점에서 같은 것은 $x$좌표일까요, $y$좌표일까요?"],
        explain: "두 점의 $x$좌표가 모두 4예요. $x$좌표가 늘 4인 점들의 모임은 $x = 4$이고, $y$축에 평행한 직선이에요.",
      },
    },
    {
      id: "find-a-then-intercept",
      title: "숨은 계수와 x절편",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "일차방정식 $ax + 2y - 8 = 0$의 그래프가 점 $(2, 1)$을 지나요. 이 그래프의 $x$절편은 얼마일까요? (분수로 답해도 돼요.)",
        answer: 8 / 3,
        hints: ["점 $(2, 1)$을 넣어 $a$를 먼저 구해요.", "$x$절편은 $y = 0$을 넣어 구해요."],
        explain: "$2a + 2 - 8 = 0$에서 $a = 3$이에요. $3x + 2y - 8 = 0$에 $y = 0$을 넣으면 $3x = 8$, $x = \\frac{8}{3}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [
        { who: "junho", mood: "surprised", pose: "point" },
        { who: "harin", mood: "happy" },
      ],
      lines: [
        { who: "junho", text: "음수랑 소수까지 넣으니까 끝이 없어. 점 사이에도 해가 있네!" },
        { who: "harin", text: "$x$가 1 커지면 $y$가 1 작아지니까 모두 한 줄 위에 있구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [
        { who: "doyun", mood: "happy" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "doyun", text: "해를 다 찍으면 빈틈없는 직선이 되는 거였어." },
        { who: "pago", text: "그 직선이 일차방정식 $x + y = 4$의 그래프예요." },
      ],
      prop: { item: "paper", label: "$x + y = 4$" },
    },
  ],

  summary: {
    picture: { anim: "M2SolutionDotsLine" },
    line: "일차방정식의 해를 모두 좌표평면에 찍으면 직선이에요. 식에 $x$, $y$가 다 있으면 일차함수의 그래프와 같아요.",
  },
};

export default lesson;
