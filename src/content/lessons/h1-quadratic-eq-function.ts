/**
 * 이차방정식과 이차함수(고1, 공통수학1).
 * 그림 비유: "만나는 점 = 두 그래프의 높이가 같은 곳". 색: 포물선 파랑, 직선·x축 보라, 만나는 점 초록, 높이 차이 금색.
 * 흐름: x축과 만나는 점 = 방정식의 해 → 점의 개수 = 판별식의 부호 → 직선과 만나는 점 = 높이가 같은 곳
 *       → 높이 차이(차이 포물선)로 x축 문제로 바꾸기 → 접하는 직선을 손으로 만들기.
 * 위젯: QuadLineMeetLab
 */
import type { Lesson } from "@/content/types";
import type { QuadLineMeetLabState } from "@/widgets/QuadLineMeetLab";

const meet = (s: unknown): QuadLineMeetLabState | null =>
  s && typeof s === "object" && "count" in s && "m" in s && "n" in s ? (s as QuadLineMeetLabState) : null;

const lesson: Lesson = {
  conceptId: "h1-quadratic-eq-function",

  hook: {
    title: "공과 드론은 몇 번 마주칠까요?",
    comic: [
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy" }],
        prop: { item: "graph", label: "$y = -x^{2} + 4x$" },
        lines: [
          { who: "doyun", text: "던진 공의 높이는 이렇게 포물선을 그려." },
          { who: "minseo", text: "내 드론은 같은 높이로 옆으로만 날아가." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "공은 올라갔다 내려오니까 드론이랑 늘 두 번 마주치지!" },
          { who: "harin", text: "드론이 5 m로 날아도? 공이 거기까지 올라가?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "worried" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "높이를 바꿀 때마다 그려 보긴 힘들어." },
          { who: "pago", text: "그리지 않고 식만으로 마주치는 횟수를 알 수 있을까요?" },
        ],
      },
    ],
    md: "보라 점을 위아래로 끌어 드론의 높이를 3 m, 4 m, 5 m로 바꿔 보세요. 공의 길과 몇 번 마주치나요?",
    widget: {
      widget: "QuadLineMeetLab",
      params: {
        a: -1,
        b: 4,
        c: 0,
        m: 0,
        n: 3,
        lock: ["a", "b", "c", "m"],
        nRange: [0, 5.5, 0.5],
        showD: false,
        curveName: "공의 높이",
        lineName: "드론의 높이",
        view: [-1, 5, -1, 6],
      },
    },
  },

  steps: [
    {
      id: "x-axis-roots",
      title: "x축과 만나는 점이 곧 방정식의 해",
      blocks: [
        {
          type: "text",
          md: "먼저 그림부터 봐요. 파란 곡선은 $y = x^2 - 2x - 3$의 그래프, 굵은 보라 선은 $x$축이에요. 초록 점이 둘이 만나는 곳이에요.\n\n'높이 차이 막대 보기'를 켜 보세요. 금색 막대는 각 $x$에서 곡선이 $x$축에서 얼마나 떨어져 있는지, 곧 $y$의 값을 보여 줘요.",
        },
        {
          type: "widget",
          widget: "QuadLineMeetLab",
          params: { line: false, a: 1, b: -2, c: -3, lock: ["a", "b", "c"], gaps: false, showD: false, view: [-4, 6, -5, 7] },
          caption: "초록 점이 있는 곳에서 금색 막대의 길이는 얼마인가요?",
        },
        {
          type: "text",
          md: "$x$축 위의 점은 높이가 0이에요(중학교에서 배운 '$x$축 위의 점은 $y$좌표가 0'). 그래서 초록 점은 $x^2 - 2x - 3$의 값이 0이 되는 $x$, 곧 이차방정식 $x^2 - 2x - 3 = 0$의 해예요.",
        },
        { type: "math", tex: "x^2 - 2x - 3 = (x + 1)(x - 3) = 0" },
        { type: "math", tex: "x = -1 \\ \\text{또는}\\ x = 3" },
        {
          type: "callout",
          tone: "idea",
          title: "그림에 이름 붙이기",
          md: "이차함수 $y = ax^2 + bx + c$의 그래프가 $x$축과 만나는 **초록 점의 $x$좌표**는 이차방정식 $ax^2 + bx + c = 0$의 **실근**(실수인 근)이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = x^2 - 4x + 3$의 그래프는 $x$축과 두 점에서 만나요. 한 점의 $x$좌표가 1일 때, 다른 한 점의 $x$좌표는 얼마일까요?",
            answer: 3,
            hints: ["$x^2 - 4x + 3 = 0$을 풀면 돼요.", "곱해서 3, 더해서 $-4$가 되는 두 수를 찾아 인수분해해요."],
            explain: "$x^2 - 4x + 3 = (x - 1)(x - 3) = 0$이니 $x = 1$ 또는 $x = 3$이에요. 다른 한 점의 $x$좌표는 3이에요.",
          },
        },
      ],
    },
    {
      id: "count-meet",
      title: "만나는 점의 개수와 판별식",
      blocks: [
        {
          type: "text",
          md: "이번에는 $c$ 슬라이더로 포물선을 위아래로 옮겨 보세요. 초록 점이 2개 → 1개 → 0개로 바뀌는 순간을 찾아요. 그때마다 맨 아래 '판별식' 칸의 색(초록·금색·빨강)이 어떻게 바뀌는지도 같이 보세요.",
        },
        {
          type: "widget",
          widget: "QuadLineMeetLab",
          params: { line: false, a: 1, b: -2, c: -3, lock: ["a", "b"], cRange: [-5, 4, 1], showD: true, view: [-4, 6, -5, 7] },
          caption: "c = 1일 때 포물선은 x축에 어떻게 닿나요? c = 2이면요?",
        },
        {
          type: "text",
          md: "초록 점의 개수는 방정식 $x^2 - 2x + c = 0$의 실근의 개수와 같아요. 그 '판별식' 칸의 수가 바로 판별식, 곧 근의 공식에서 √ 안에 들어가는 수 $D = b^2 - 4ac$예요. 칸의 색이 초록 점의 개수와 늘 함께 바뀌었지요? $D$의 부호가 실근의 개수를 알려 주기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "- $D > 0$ (초록): $x$축과 서로 다른 **두 점**에서 만나요.\n- $D = 0$ (금색): $x$축과 **한 점**에서 만나요. 이때 그래프가 $x$축에 **접한다**고 해요.\n- $D < 0$ (빨강): $x$축과 **만나지 않아요**.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차함수 $y = x^2 + 2x + 3$의 그래프와 $x$축이 만나는 점은 몇 개일까요?",
            choices: ["0개", "1개", "2개"],
            answer: 0,
            hints: ["$D = b^2 - 4ac$에 $a = 1$, $b = 2$, $c = 3$을 넣어 보세요."],
            explain: "$D = 2^2 - 4 \\times 1 \\times 3 = 4 - 12 = -8 < 0$이에요. 그래서 그래프는 $x$축과 만나지 않아요. 실제로 $y = (x + 1)^2 + 2$라서 가장 낮은 곳의 높이가 2예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$D < 0$이면 그래프가 $x$축과 만나지 않지만, 방정식의 해가 **아예 없는 것은 아니에요.** 서로 다른 두 허근이 있어요. 허수는 좌표평면에 점으로 찍을 수 없어서 그림에 보이지 않을 뿐이에요. 그래서 그림의 초록 점은 '실근'만 보여 줘요.",
        },
      ],
    },
    {
      id: "line-meet",
      title: "직선과 만나는 점은 높이가 같은 곳",
      blocks: [
        {
          type: "text",
          md: "$x$축 대신 비스듬한 직선이 오면 어떨까요? 파란 포물선 $y = x^2 - 1$과 보라 직선 $y = x + 1$이에요. 금색 막대는 같은 $x$에서 **직선과 포물선의 높이 차이**예요.",
        },
        {
          type: "widget",
          widget: "QuadLineMeetLab",
          params: { a: 1, b: 0, c: -1, m: 1, n: 1, lock: ["a", "b", "c"], gaps: true, showD: false, view: [-4, 5, -3, 7] },
          caption: "보라 점을 위아래로 끌거나 m을 바꿔 보세요. 초록 점은 늘 금색 막대가 사라지는 곳에 있나요?",
        },
        {
          type: "text",
          md: "만나는 점에서는 두 그래프의 높이($y$의 값)가 같아요. 그래서 두 식을 등호로 이으면, 만나는 점의 $x$좌표를 구하는 방정식이 돼요.",
        },
        { type: "math", tex: "x^2 - 1 = x + 1" },
        { type: "math", tex: "x^2 - x - 2 = (x + 1)(x - 2) = 0" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "포물선 $y = x^2 - 1$과 직선 $y = x + 1$이 만나는 두 점 중 $x$좌표가 더 큰 점의 $y$좌표는 얼마일까요?",
            answer: 3,
            hints: ["위에서 구한 두 $x$좌표 중 큰 것을 직선의 식에 넣어 보세요."],
            explain: "$x^2 - x - 2 = 0$에서 $x = -1$ 또는 $x = 2$예요. 큰 쪽 $x = 2$를 $y = x + 1$에 넣으면 $y = 3$이에요. 포물선에 넣어도 $2^2 - 1 = 3$으로 같아요. 높이가 같은 곳이니까요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "포물선 $y = ax^2 + bx + c$와 직선 $y = mx + n$이 만나는 점의 $x$좌표는 이차방정식 $ax^2 + bx + c = mx + n$의 실근이에요.",
        },
      ],
    },
    {
      id: "diff-parabola",
      title: "높이 차이를 그리면 다시 x축 문제",
      blocks: [
        {
          type: "text",
          md: "'차이 포물선 보기'가 켜져 있어요. 금색 점선은 **(포물선의 높이) − (직선의 높이)**, 곧 금색 막대의 길이를 그대로 옮겨 그린 곡선이에요. 이 점선이 $x$축과 만나는 곳을 초록 점과 견주어 보세요.",
        },
        {
          type: "widget",
          widget: "QuadLineMeetLab",
          params: { a: 1, b: 0, c: -1, m: 1, n: 1, lock: ["a", "b", "c"], gaps: true, diff: true, view: [-4, 5, -4, 7] },
          caption: "보라 점을 끌어 초록 점이 1개가 되게 해 보세요. 그때 금색 점선은 x축에 어떻게 닿나요?",
        },
        {
          type: "anim",
          anim: "H1GapBarsToAxis",
          caption: "직선이 x축에 눕도록 금색 막대를 내려요. 초록 점은 어디로 가나요?",
        },
        {
          type: "text",
          md: "위의 경우 차이 포물선은 $(x^2 - 1) - (x + 1)$, 곧 $y = x^2 - x - 2$예요. 그래서 '포물선과 직선이 몇 번 만나나'는 '차이 포물선이 $x$축과 몇 번 만나나'와 같은 질문이 되고, 앞에서 본 판별식으로 답할 수 있어요.\n\n어떤 포물선 $y = ax^2 + bx + c$와 직선 $y = mx + n$이라도 똑같아요. 포물선의 식에서 직선의 식을 빼면 차이 포물선이 되고, 그것이 $x$축과 만나는 곳은 아래 방정식의 해예요.",
        },
        { type: "math", tex: "ax^2 + (b - m)x + (c - n) = 0" },
        {
          type: "callout",
          tone: "idea",
          md: "위 방정식의 판별식을 $D$라 하면\n\n- $D > 0$: 서로 다른 두 점에서 만나요.\n- $D = 0$: 한 점에서 만나요(직선이 포물선에 **접해요**).\n- $D < 0$: 만나지 않아요.",
        },
        {
          type: "check",
          key: "diff-parabola.5",
          question: {
            kind: "choice",
            prompt: "포물선 $y = x^2$과 직선 $y = 2x - 1$은 어떤 관계일까요?",
            choices: ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요"],
            answer: 1,
            hints: ["$x^2 = 2x - 1$을 정리해 판별식을 구해 보세요."],
            explain: "$x^2 - 2x + 1 = 0$의 판별식은 $D = (-2)^2 - 4 \\times 1 \\times 1 = 0$이에요. 그래서 한 점에서 만나요. 실제로 $(x - 1)^2 = 0$이라 접점은 $(1, 1)$이에요.",
          },
        },
      ],
    },
    {
      id: "tangent-line",
      title: "접하는 직선을 손으로 만들기",
      blocks: [
        {
          type: "text",
          md: "이제 '접한다'를 직접 만들어 봐요. 포물선 $y = x^2$에 기울기가 2인 직선 $y = 2x + n$을 위아래로 옮겨, **딱 한 점**에서만 닿게 해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "보라 점(또는 $n$ 슬라이더)으로 직선 $y = 2x + n$을 옮겨 포물선 $y = x^2$에 접하게 만들어 보세요.",
            widget: "QuadLineMeetLab",
            params: { a: 1, b: 0, c: 0, m: 2, n: 2, lock: ["a", "b", "c", "m"], diff: true, nRange: [-4, 4, 0.25], view: [-3, 4, -4, 8] },
            goal: (s) => {
              const g = meet(s);
              return !!g && g.m === 2 && g.count === 1;
            },
            hints: ["초록 점 두 개가 점점 가까워지다가 하나로 합쳐지는 순간을 찾아요.", "두 식을 같다고 놓으면 $x^2 - 2x - n = 0$이에요. 이 방정식의 판별식이 0이 되는 $n$은 무엇일까요?"],
            explain: "$x^2 = 2x + n$에서 $x^2 - 2x - n = 0$이고, 판별식 $D = 4 + 4n = 0$이니 $n = -1$이에요. 이때 $(x - 1)^2 = 0$이라 접점은 $(1, 1)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선이 포물선에 접한다 ⇔ 두 식을 같다고 놓은 이차방정식이 **중근**(같은 수가 겹친 근)을 가진다 ⇔ 그 방정식의 판별식 $D = 0$.",
        },
        {
          type: "callout",
          tone: "story",
          md: "컴퓨터 게임에서 날아가는 공이 벽이나 선에 닿는지 확인할 때도 이런 계산을 해요. 공의 길(곡선)과 벽(직선)의 식을 같다고 놓고, 해가 있는지부터 따져 보면 '닿는다·스친다·비켜 간다'를 바로 알 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-axis-root",
      question: "왜 x축과 만나는 점이 방정식의 해예요?",
      answer: [
        {
          type: "text",
          md: "그래프 위의 점은 $(x,\\ x^2 - 2x - 3)$처럼 생겼어요. 이 점이 $x$축 위에 있으려면 높이가 0이어야 하니 $x^2 - 2x - 3 = 0$이어야 해요. 그래서 초록 점의 $x$좌표가 곧 방정식의 해예요.",
        },
      ],
      children: [
        {
          id: "why-y-zero",
          question: "x축 위의 점은 왜 y좌표가 0이에요?",
          answer: [
            {
              type: "text",
              md: "점 $(x, y)$에서 $y$는 $x$축에서 위(양수)나 아래(음수)로 얼마나 떨어져 있는지를 나타내요. $x$축에 딱 붙어 있으면 떨어진 거리가 없으니 $y = 0$이에요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
        {
          id: "why-graph-point",
          question: "'그래프 위의 점'이라는 건 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "$x$에 어떤 수를 넣어 나온 $y$의 값을 짝지은 점 $(x, y)$들을 모두 찍은 것이 그래프예요. 예를 들어 $x = 3$을 넣으면 $y = 9 - 6 - 3 = 0$이니 점 $(3, 0)$이 그래프 위에 있어요.",
            },
          ],
          leadsTo: "m3-quadratic-function",
        },
      ],
    },
    {
      id: "why-d-negative",
      question: "D < 0이면 방정식의 해가 아예 없는 거예요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 실수인 해(실근)가 없을 뿐, 허수인 해(허근)가 두 개 있어요. 그래프는 실근만 보여 주기 때문에 $x$축과 만나지 않는 것으로 보여요.",
        },
      ],
      leadsTo: "h1-discriminant",
      children: [
        {
          id: "why-imaginary-invisible",
          question: "허근은 왜 그래프에 안 보여요?",
          answer: [
            {
              type: "text",
              md: "좌표평면의 $x$축 눈금은 모두 실수예요. $1 + 2i$ 같은 허수는 $x$축 위 어디에도 자리가 없어서 점으로 찍을 수 없어요.",
            },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
    {
      id: "why-equal-heights",
      question: "두 그래프가 만나는 점은 왜 두 식을 같다고 놓아 구해요?",
      answer: [
        {
          type: "text",
          md: "만나는 점은 두 그래프에 **동시에** 있는 점이에요. 같은 $x$에서 포물선의 높이와 직선의 높이가 같아야 하니, 두 식의 값이 같다고 놓아요. 그림에서는 금색 막대가 0이 되는 곳이에요.",
        },
      ],
      children: [
        {
          id: "why-two-lines",
          question: "중학교 때 두 직선이 만나는 점도 이렇게 구했어요?",
          answer: [
            {
              type: "text",
              md: "네. 두 일차함수의 그래프가 만나는 점의 좌표는 두 식을 연립한 방정식의 해였어요. 이번에는 한쪽이 포물선이라 정리하면 이차방정식이 나올 뿐, 생각은 똑같아요.",
            },
          ],
          leadsTo: "m2-graph-simultaneous",
        },
      ],
    },
    {
      id: "why-tangent",
      question: "'접한다'는 건 정확히 무슨 뜻이에요?",
      answer: [
        {
          type: "text",
          md: "$y = mx + n$ 꼴의 직선이 포물선과 **딱 한 점**에서만 만나는 거예요. 그 점에서 직선은 포물선을 뚫고 들어가지 않고 스치기만 해요. 그림에서는 초록 점 두 개가 가까워지다 하나로 겹친 모습이에요.",
        },
      ],
      children: [
        {
          id: "why-double-root",
          question: "두 점이 겹치면 왜 '중근'이라고 해요?",
          answer: [
            {
              type: "text",
              md: "$(x - 1)^2 = 0$은 $(x - 1)(x - 1) = 0$이라 근 $x = 1$이 두 번 겹쳐 나와요. 이렇게 두 근이 같은 수로 겹친 것을 중근이라 해요. 초록 점 두 개가 한 자리에 겹친 것과 같아요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'두 관계가 같아지는 곳'을 찾을 때 써요. 공이 그물 높이를 지나는 곳, 게임에서 공이 벽에 닿는지, 두 요금제의 요금이 같아지는 곳 같은 것이요. 그래프로 보면 몇 번 만나는지 계산하기 전에 감이 오고, 판별식으로 확인할 수 있어요. 다음에 배울 이차부등식도 이 그림에서 출발해요.",
        },
      ],
      children: [
        {
          id: "why-ball-parabola",
          question: "던진 공의 높이는 왜 포물선이 돼요?",
          answer: [
            {
              type: "text",
              md: "공기의 저항을 무시하면, 공은 중력 때문에 위로 올라가는 빠르기가 일정하게 줄어들어요. 그러면 높이가 시간(또는 옆으로 간 거리)의 이차식으로 나타나서 그래프가 포물선이 돼요.",
            },
          ],
          leadsTo: "m3-quadratic-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "dist-two-roots",
      title: "두 점 사이의 거리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = x^2 - 6x + 8$의 그래프가 $x$축과 만나는 두 점 사이의 거리는 얼마일까요?",
        answer: 2,
        hints: ["$x$축과 만나는 점의 $x$좌표는 $x^2 - 6x + 8 = 0$의 해예요.", "곱해서 8, 더해서 $-6$이 되는 두 수로 인수분해해요."],
        explain: "$x^2 - 6x + 8 = (x - 2)(x - 4) = 0$이니 두 점은 $(2, 0)$, $(4, 0)$이에요. 두 점 사이의 거리는 $4 - 2 = 2$예요.",
      },
    },
    {
      id: "count-touch",
      title: "x축과 만나는 점의 개수",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차함수 $y = x^2 - 4x + 4$의 그래프와 $x$축이 만나는 점은 몇 개일까요?",
        choices: ["0개", "1개", "2개"],
        answer: 1,
        hints: ["$D = b^2 - 4ac$를 구해 보세요. 또는 식을 인수분해해 보세요."],
        explain: "$D = (-4)^2 - 4 \\times 1 \\times 4 = 0$이에요. 실제로 $x^2 - 4x + 4 = (x - 2)^2$이라 그래프는 점 $(2, 0)$에서 $x$축에 접해요. 만나는 점은 1개예요.",
      },
    },
    {
      id: "rotate-touch",
      title: "원점을 지나는 접선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원점을 지나는 직선 $y = mx$의 기울기 $m$을 바꿔 포물선 $y = x^2 + 1$에 **접하게** 만들어 보세요.",
        widget: "QuadLineMeetLab",
        params: { a: 1, b: 0, c: 1, m: 0, n: 0, lock: ["a", "b", "c", "n"], mRange: [-4, 4, 0.5], view: [-4, 4, -3, 7] },
        goal: (s) => {
          const g = meet(s);
          return !!g && g.n === 0 && g.count === 1;
        },
        hints: ["직선을 조금씩 기울이며 초록 점이 생기기 직전, 한 점만 닿는 순간을 찾아요.", "$x^2 + 1 = mx$를 정리하면 $x^2 - mx + 1 = 0$이에요. 판별식이 0이 되려면?"],
        explain: "$x^2 - mx + 1 = 0$의 판별식은 $D = m^2 - 4$예요. $D = 0$이면 $m = 2$ 또는 $m = -2$예요. $m = 2$이면 접점은 $(1, 2)$, $m = -2$이면 $(-1, 2)$예요. 접선이 두 개 있는 셈이에요.",
      },
    },
    {
      id: "no-meet-max-k",
      title: "만나지 않게 하는 k",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "포물선 $y = x^2 + 2x$와 직선 $y = x + k$가 만나지 않도록 하는 정수 $k$ 중 가장 큰 값은 얼마일까요?",
        answer: -1,
        hints: ["두 식을 같다고 놓고 정리하면 $x^2 + x - k = 0$이에요.", "만나지 않으려면 판별식이 0보다 작아야 해요."],
        explain: "$x^2 + x - k = 0$의 판별식 $D = 1 + 4k < 0$이어야 하니 $k < -\\frac{1}{4}$이에요. 이 범위의 정수 중 가장 큰 것은 $-1$이에요.",
      },
    },
    {
      id: "tangent-point-sum",
      title: "접점 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "직선 $y = x + k$가 포물선 $y = x^2 - 3x + 5$에 접하고, 그 접점을 $(p, q)$라 할 때, $k + p + q$의 값은 얼마일까요?",
        answer: 6,
        hints: ["두 식을 같다고 놓으면 $x^2 - 4x + 5 - k = 0$이에요.", "접하려면 판별식이 0이에요. 그때 중근이 접점의 $x$좌표예요."],
        explain: "$x^2 - 4x + (5 - k) = 0$의 판별식 $D = 16 - 4(5 - k) = 4k - 4 = 0$이니 $k = 1$이에요. 그러면 $x^2 - 4x + 4 = (x - 2)^2 = 0$이라 $p = 2$, $q = 2 + 1 = 3$이에요. 그래서 $k + p + q = 1 + 2 + 3 = 6$이에요.",
      },
    },
    {
      id: "meet-x-axis-a",
      title: "x축과 만나는 조건",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = x^2 + 2(a - 1)x + a^2$의 그래프가 $x$축과 만나도록 하는 실수 $a$의 최댓값은 얼마일까요?",
        answer: 1 / 2,
        hints: ["'만난다'는 한 점에서 접하는 경우도 들어가요. 판별식이 어떤 조건이어야 할까요?", "$x$의 계수가 짝수이니 $\\frac{D}{4} = (a - 1)^2 - a^2$을 쓰면 편해요."],
        explain: "만나려면 $D \\ge 0$이어야 해요. $\\frac{D}{4} = (a - 1)^2 - a^2 = -2a + 1 \\ge 0$이니 $a \\le \\frac{1}{2}$이에요. 그래서 $a$의 최댓값은 $\\frac{1}{2}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "minseo", text: "$-x^{2} + 4x = 5$로 놓고 정리하면 $D < 0$이야." },
        { who: "junho", text: "그럼 5 m에서는 아예 안 마주치는구나!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "4 m에서는 $D = 0$이라 딱 한 번 스치고." },
        { who: "pago", text: "맞아요. 두 식을 같다고 놓으면 판별식이 답해 줘요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1GapBarsToAxis" },
    tex: "ax^{2} + (b - m)x + (c - n) = 0",
    line: "포물선과 직선이 만나는 점의 개수는 두 식을 같다고 놓은 이차방정식의 판별식으로 알 수 있어요.",
  },
};

export default lesson;
