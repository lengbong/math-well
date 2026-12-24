/**
 * 일차함수와 그 그래프(중2, 일차함수와 그래프).
 * 흐름: 일차함수의 뜻 → y = ax를 y축 방향으로 평행이동 → x절편·y절편 → 두 절편으로 그래프 그리기.
 * 위젯: GraphPlotter(linear), LineShiftIntercepts(shift / intercepts)
 */
import type { Lesson } from "@/content/types";
import type { LineShiftInterceptsState } from "@/widgets/LineShiftIntercepts";

const shift = (s: unknown): LineShiftInterceptsState | null =>
  s && typeof s === "object" && "yIntercept" in s && "mode" in s ? (s as LineShiftInterceptsState) : null;

const lesson: Lesson = {
  conceptId: "m2-linear-function-graph",

  hook: {
    title: "물이 들어 있던 물통",
    comic: [
      {
        scene: "park",
        narration: "학교 텃밭",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
        lines: [
          { who: "minseo", text: "물통 두 개에 1분에 1 L씩 물을 받자." },
          { who: "junho", text: "이쪽 물통엔 아까 받은 물이 2 L 남아 있는데?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "2 L 앞서서 출발하니까 그래프도 더 가파르게 올라가겠네." },
          { who: "harin", text: "앞서 있으면 왜 더 빨리 늘어? 둘 다 1분에 1 L인데." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "neutral" }, { who: "pago", mood: "thinking", pose: "point" }],
        prop: { item: "paper", label: "$y = x \\qquad y = x + 2$" },
        lines: [{ who: "pago", text: "두 물통의 그래프는 서로 어떤 사이일까요?" }],
      },
    ],
    md: "$x$분 뒤 물의 양을 $y$ L라고 해요. 점선은 빈 물통의 그래프 $y = x$예요. $y$축 위의 점을 위로 끌어 물을 미리 채워 보세요.",
    widget: { widget: "LineShiftIntercepts", params: { a: 1, b: 0, lock: ["a"], showIntercepts: false, bRange: [-4, 4, 1] } },
  },

  steps: [
    {
      id: "what-is-linear",
      title: "일차함수란",
      blocks: [
        {
          type: "text",
          md: "$y = x + 2$처럼 $y$가 $x$에 대한 **일차식**으로 나타나는 함수가 있어요. 아래에서 $a$와 $b$를 바꾸며 식과 그래프가 어떻게 달라지는지 보세요. $a$를 0으로 만들면 식이 어떻게 되나요?",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { a: 1, b: 2, triangle: false },
          caption: "a = 0일 때의 식에는 x가 남아 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "일차함수",
          md: "함수 $y = f(x)$에서 $y$가 $x$에 대한 일차식 $y = ax + b$ ($a$, $b$는 수, $a \\neq 0$)로 나타날 때, 이 함수를 $x$에 대한 **일차함수**라고 해요. 정비례 관계 $y = ax$는 $b = 0$인 일차함수예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $y$가 $x$에 대한 일차함수인 것은 무엇일까요?",
            choices: ["$y = 6$", "$y = \\frac{6}{x}$", "$y = 6 - x$", "$y = x^2 + 6$"],
            answer: 2,
            hints: ["$y = ax + b$ $(a \\neq 0)$ 꼴로 고쳐 쓸 수 있는지 봐요."],
            explain: "$y = 6 - x$는 $y = -x + 6$으로 $a = -1$, $b = 6$인 일차함수예요. $y = 6$에는 $x$의 일차항이 없고, $y = \\frac{6}{x}$는 $x$가 분모에 있고, $y = x^2 + 6$은 $x$에 대한 이차식이에요.",
          },
        },
      ],
    },
    {
      id: "shift-up-down",
      title: "y = ax를 통째로 밀면",
      blocks: [
        {
          type: "text",
          md: "점선은 $y = 2x$의 그래프예요. $y$축 위의 점을 끌어 $b$를 바꿔 보세요. 금색 화살표는 점선 위의 점이 어디로 옮겨 갔는지 보여 줘요. 화살표의 길이는 자리마다 다른가요?",
        },
        {
          type: "widget",
          widget: "LineShiftIntercepts",
          params: { a: 2, b: 0, showIntercepts: false, arrows: [-2, -1, 1, 2] },
          caption: "b = 3일 때와 b = −3일 때, 직선은 각각 어느 쪽으로 얼마나 옮겨졌나요?",
        },
        {
          type: "anim",
          anim: "M2WaterTankShift",
          caption: "도입의 두 물통이에요. 어느 때든 2 L 차이 나는 두 물통의 그래프는 어떤 사이일까요?",
        },
        {
          type: "check",
          key: "shift-up-down.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 한 물통에 1 L, 다른 물통에 4 L를 미리 넣고 똑같이 1분에 1 L씩 받아요. 두 그래프에서 $x = 10$인 두 점의 $y$좌표의 차는 얼마일까요?",
            answer: 3,
            hints: ["처음에 두 물통은 몇 L 차이가 났나요?", "10분 동안 두 물통에 늘어난 양을 견주어 봐요."],
            explain: "10분 뒤 두 물통에는 $1 + 10 = 11$(L), $4 + 10 = 14$(L)가 있어요. 똑같이 늘었으니 처음의 차 3이 그대로예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "평행이동",
          md: "한 도형을 일정한 방향으로 일정한 거리만큼 옮기는 것을 **평행이동**이라고 해요. 일차함수 $y = ax + b$의 그래프는 $y = ax$의 그래프를 **$y$축의 방향으로 $b$만큼 평행이동**한 직선이에요. $b > 0$이면 위로, $b < 0$이면 아래로 옮겨져요.",
        },
        {
          type: "check",
          key: "shift-up-down.3",
          question: {
            kind: "numeric",
            prompt: "$y = 2x$의 그래프를 $y$축의 방향으로 $-3$만큼 평행이동한 그래프의 식을 $y = 2x + b$라 할 때, $b$의 값은 얼마일까요?",
            answer: -3,
            hints: ["모든 점의 $y$좌표가 3씩 작아져요."],
            explain: "$y$축의 방향으로 $-3$만큼 평행이동하면 같은 $x$에서 $y$의 값이 3만큼 작아져요. 식은 $y = 2x - 3$이니 $b = -3$이에요.",
          },
        },
      ],
    },
    {
      id: "intercepts",
      title: "축과 만나는 곳: x절편과 y절편",
      blocks: [
        {
          type: "text",
          md: "일차함수의 그래프는 $x$축, $y$축과 한 번씩 만나요. $a$와 $b$를 바꾸며 초록 점($x$축과 만나는 점)과 파란 점($y$축과 만나는 점)이 어디로 가는지 보세요.",
        },
        {
          type: "widget",
          widget: "LineShiftIntercepts",
          params: { a: 2, b: 4, arrows: [] },
          caption: "y절편은 식의 어느 수와 같은가요? x절편은 언제 양수가 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "x절편과 y절편",
          md: `- **$x$절편**: 그래프가 $x$축과 만나는 점의 $x$좌표예요. $y = 0$일 때의 $x$의 값이에요.
- **$y$절편**: 그래프가 $y$축과 만나는 점의 $y$좌표예요. $x = 0$일 때의 $y$의 값이에요.

일차함수 $y = ax + b$의 $y$절편은 $b$이고, $x$절편은 $0 = ax + b$를 풀어 구해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "일차함수 $y = 3x - 6$의 그래프의 $x$절편은 얼마일까요?",
            answer: 2,
            hints: ["$x$축 위의 점은 $y$좌표가 0이에요.", "$0 = 3x - 6$을 풀어요."],
            explain: "$y = 0$을 넣으면 $0 = 3x - 6$, $3x = 6$, $x = 2$예요. 그래프는 $x$축과 점 $(2, 0)$에서 만나요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "절편은 점이 아니라 **수**예요. $y = 3x - 6$의 $x$절편은 $(2, 0)$이 아니라 $2$, $y$절편은 $(0, -6)$이 아니라 $-6$이라고 답해요.",
        },
      ],
    },
    {
      id: "draw-with-intercepts",
      title: "두 절편으로 그래프 그리기",
      blocks: [
        {
          type: "text",
          md: "서로 다른 두 점을 지나는 직선은 하나뿐이에요. 그래서 $x$절편과 $y$절편만 알면 일차함수의 그래프를 그릴 수 있어요. 두 축 위의 점을 끌어 직선을 만들고 식이 어떻게 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "LineShiftIntercepts",
          params: { mode: "intercepts", xi: 3, yi: 3 },
          caption: "x절편과 y절편의 부호가 같을 때와 다를 때, 직선의 방향은 어떻게 다른가요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "두 축 위의 점을 옮겨 일차함수 $y = -2x + 4$의 그래프를 그려 보세요. (식은 가려 두었어요.)",
            widget: "LineShiftIntercepts",
            params: { mode: "intercepts", xi: -3, yi: 2, showEquation: false },
            goal: (s) => {
              const g = shift(s);
              return !!g && g.mode === "intercepts" && g.xIntercept === 2 && g.yIntercept === 4;
            },
            hints: ["$y$절편은 $x = 0$일 때의 $y$의 값이에요.", "$x$절편은 $0 = -2x + 4$를 풀어 구해요."],
            explain: "$x = 0$이면 $y = 4$이니 $y$절편은 4예요. $0 = -2x + 4$에서 $x = 2$이니 $x$절편은 2예요. 두 점 $(2, 0)$, $(0, 4)$를 이으면 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차함수의 그래프는 **직선**이에요. 그래서 그래프 위의 두 점만 찾으면 그릴 수 있어요. 그 두 점으로 $x$축, $y$축과 만나는 점을 고르면 계산이 가장 쉬워요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-shift-whole",
      question: "왜 b를 더하면 그래프가 '통째로' 올라가요?",
      answer: [
        {
          type: "text",
          md: "$y = 2x$와 $y = 2x + 3$을 같은 $x$에서 비교해 보세요. $x$가 얼마이든 뒤의 것이 **언제나 3만큼** 커요. 직선 위의 모든 점이 똑같이 3칸씩 위로 올라가니, 모양과 기울어진 정도는 그대로인 채 통째로 옮겨져요.",
        },
      ],
      children: [
        {
          id: "why-negative-b-down",
          question: "b가 음수이면 왜 아래로 내려가요?",
          answer: [
            {
              type: "text",
              md: "$y = 2x - 3$은 $y = 2x + (-3)$이에요. 음수를 더하면 값이 작아지니 모든 점의 $y$좌표가 3씩 작아져요. $y$좌표가 작아진다는 것은 좌표평면에서 아래로 내려간다는 뜻이에요. 그래서 '$y$축의 방향으로 $-3$만큼 평행이동'이라고 말해요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
    {
      id: "why-y-intercept-is-b",
      question: "왜 y절편은 계산하지 않아도 b예요?",
      answer: [
        {
          type: "text",
          md: "$y$축 위의 점은 모두 $x$좌표가 0이에요. $y = ax + b$에 $x = 0$을 넣으면 $y = a \\times 0 + b = b$예요. 그래서 그래프는 늘 점 $(0, b)$에서 $y$축과 만나요.",
        },
      ],
      children: [
        {
          id: "why-x-intercept-equation",
          question: "x절편은 왜 방정식을 풀어야 해요?",
          answer: [
            {
              type: "text",
              md: "$x$축 위의 점은 $y$좌표가 0이에요. 그래서 $y = 0$이 되는 $x$를 찾아야 하고, 그것이 일차방정식 $ax + b = 0$을 푸는 일이에요. $y = 3x - 6$이면 $3x - 6 = 0$을 풀어 $x = 2$를 얻어요.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-a-not-zero",
      question: "왜 a는 0이면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$a = 0$이면 $y = b$가 되어 $x$의 일차항이 사라져요. $y$가 $x$에 대한 일차식이 아니니 일차함수라고 부르지 않아요. 이때 그래프는 $x$축에 평행한 직선이고, $x$가 변해도 $y$는 변하지 않아요.",
        },
      ],
      leadsTo: "m1-linear-expression",
    },
    {
      id: "why-direct-proportion-related",
      question: "정비례와 일차함수는 어떤 사이예요?",
      answer: [
        {
          type: "text",
          md: "정비례 관계 $y = ax$는 $y = ax + b$에서 $b = 0$인 특별한 경우예요. 그래서 정비례는 모두 일차함수예요. 거꾸로 $y = 2x + 3$ 같은 일차함수는 원점을 지나지 않아서 정비례가 아니에요. $x$가 2배가 되어도 $y$는 2배가 되지 않아요.",
        },
      ],
      children: [
        {
          id: "why-shift-sideways",
          question: "y축 방향 말고 옆으로 밀면 다른 직선이 되나요?",
          answer: [
            {
              type: "text",
              md: "옆으로 밀어도 일차함수의 그래프가 돼요. $y = 2x$의 그래프를 오른쪽으로 1만큼 밀면 원점이 $(1, 0)$으로 가요. 기울어진 정도는 그대로이니 이 직선은 $y = 2x - 2$의 그래프예요. $y$축의 방향으로 $-2$만큼 민 것과 똑같은 직선이에요.",
            },
          ],
          leadsTo: "m1-direct-proportion",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "intercept-sum",
      title: "두 절편의 합",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "일차함수 $y = -4x + 8$의 그래프의 $x$절편과 $y$절편의 합은 얼마일까요?",
        answer: 10,
        hints: ["$y$절편은 $x = 0$일 때, $x$절편은 $y = 0$일 때의 값이에요."],
        explain: "$y$절편은 8이에요. $0 = -4x + 8$에서 $x = 2$이니 $x$절편은 2예요. 합은 $2 + 8 = 10$이에요.",
      },
    },
    {
      id: "shift-expression",
      title: "평행이동한 식",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$y = 3x$의 그래프를 $y$축의 방향으로 $-5$만큼 평행이동한 그래프의 식은 무엇일까요?",
        choices: ["$y = 3x + 5$", "$y = 3x - 5$", "$y = -5x + 3$", "$y = -2x$"],
        answer: 1,
        hints: ["평행이동해도 $x$의 계수는 변하지 않아요."],
        explain: "$y$축의 방향으로 $-5$만큼 평행이동하면 $y$의 값이 5씩 작아져요. 식은 $y = 3x - 5$예요.",
      },
    },
    {
      id: "shift-through-point",
      title: "초록 점까지 밀기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = -x$의 그래프(점선)를 $y$축의 방향으로 평행이동하여 초록 점 $(2, 1)$을 지나게 해 보세요.",
        widget: "LineShiftIntercepts",
        params: { a: -1, b: 0, lock: ["a"], marks: [[2, 1]], showIntercepts: false, arrows: [2] },
        goal: (s) => {
          const g = shift(s);
          return !!g && g.a === -1 && g.throughMarks;
        },
        hints: ["점선 위에서 $x = 2$인 점의 $y$좌표는 얼마인가요?", "$(2, -2)$를 $(2, 1)$까지 올리려면 몇 칸을 밀어야 할까요?"],
        explain: "$y = -x + b$에 $x = 2$, $y = 1$을 넣으면 $1 = -2 + b$, $b = 3$이에요. $y$축의 방향으로 3만큼 평행이동한 $y = -x + 3$의 그래프가 점 $(2, 1)$을 지나요.",
      },
    },
    {
      id: "find-b-from-x-intercept",
      title: "x절편에서 b 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "일차함수 $y = 2x + b$의 그래프의 $x$절편이 3일 때, $b$의 값은 얼마일까요?",
        answer: -6,
        hints: ["$x$절편이 3이면 그래프는 점 $(3, 0)$을 지나요."],
        explain: "$x = 3$, $y = 0$을 넣으면 $0 = 2 \\times 3 + b$, $b = -6$이에요.",
      },
    },
    {
      id: "shift-then-point",
      title: "밀고 나서 지나는 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "일차함수 $y = ax + 3$의 그래프를 $y$축의 방향으로 $-5$만큼 평행이동하였더니 점 $(2, 4)$를 지났어요. $a$의 값은 얼마일까요?",
        answer: 3,
        hints: ["평행이동한 그래프의 식을 먼저 써요. $y$절편만 달라져요.", "$y = ax - 2$에 $x = 2$, $y = 4$를 넣어요."],
        explain: "평행이동한 그래프의 식은 $y = ax + 3 - 5 = ax - 2$예요. 점 $(2, 4)$를 지나니 $4 = 2a - 2$, $2a = 6$, $a = 3$이에요.",
      },
    },
    {
      id: "triangle-area",
      title: "축과 만드는 삼각형",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "일차함수 $y = -\\frac{2}{3}x + 4$의 그래프와 $x$축, $y$축으로 둘러싸인 삼각형의 넓이는 얼마일까요?",
        answer: 12,
        hints: ["삼각형의 밑변과 높이는 두 절편에서 나와요.", "$x$절편은 $0 = -\\frac{2}{3}x + 4$를 풀어 구해요."],
        explain: "$y$절편은 4예요. $0 = -\\frac{2}{3}x + 4$에서 $\\frac{2}{3}x = 4$, $x = 6$이니 $x$절편은 6이에요. 밑변 6, 높이 4인 직각삼각형이니 넓이는 $\\frac{1}{2} \\times 6 \\times 4 = 12$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "doyun", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      prop: { item: "paper", label: "$y = x + 2$" },
      lines: [
        { who: "doyun", text: "앞서 있어도 더 가파르진 않네! 1분에 느는 양이 같으니까." },
        { who: "harin", text: "어느 때든 2 L 많으니까 직선이 통째로 2만큼 위에 있어." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "미리 있던 물은 출발하는 높이를 바꾼 거구나." },
        { who: "pago", text: "$y$축의 방향으로 $2$만큼 평행이동한 거예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2WaterTankShift" },
    tex: "y = ax + b",
    line: "$y = ax + b$의 그래프는 $y = ax$의 그래프를 $y$축의 방향으로 $b$만큼 평행이동한 직선이에요.",
  },
};

export default lesson;
