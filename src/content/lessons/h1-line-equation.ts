/**
 * 직선의 방정식(고1 공통수학2).
 * 레슨 내내 쓰는 그림: 직선 위를 걷는 "계단" — 주황 가로 걸음, 보라 세로 걸음, 파란 직선.
 * 기울기 m = 오른쪽으로 1칸 갈 때 위로 m칸. 직선 위 어느 두 점 사이든 '세로 ÷ 가로 = m'이 그대로 식이 된다.
 * 위젯: CoordLineBuilder(pointSlope: 한 점 + 기울기, 따라가는 점 Q / twoPoints: 두 점, 세로선, 일반형)
 */
import type { Lesson } from "@/content/types";
import type { CoordLineBuilderState } from "@/widgets/CoordLineBuilder";

const st = (s: unknown): CoordLineBuilderState | null => (s && typeof s === "object" && "mode" in s && "hits" in s ? (s as CoordLineBuilderState) : null);

const lesson: Lesson = {
  conceptId: "h1-line-equation",

  hook: {
    title: "점 하나와 걸음 하나",
    comic: [
      {
        scene: "shop",
        narration: "쇼핑몰의 긴 에스컬레이터",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "이거 하나면 3층까지 쭉 곧게 올라가!" },
          { who: "harin", text: "그럼 타는 곳이랑 기울기, 둘만 알면 길이 다\u00a0정해지는 걸까?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "근데 멀리 갈수록 높이가 쑥쑥 커지네. 기울기도 점점 커지겠다!" },
          { who: "minseo", text: "높이만 커졌을까? 앞으로 간 거리도 봐야지." },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "neutral", pose: "think" }],
        lines: [{ who: "doyun", text: "높이도 거리도 자꾸 커지는데, 끝까지 그대로인 건 뭘까?" }],
      },
    ],
    md: "아래 파란 직선은 점 A를 지나요. 청록 점 Q를 직선을 따라 끌어 보며 A에서 Q까지의 계단(주황 가로, 보라 세로)이 어떻게 바뀌는지 보세요.",
    widget: { widget: "CoordLineBuilder", params: { A: [-1, 0], m: 0.5, lock: ["m"], equation: false } },
  },

  steps: [
    {
      id: "slope-step",
      title: "기울기 = 한 칸 걸음의 높이",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineBuilder",
          params: { A: [0, 1], m: 2, follower: false, equation: false },
          caption: "기울기 m을 바꿔 보세요. 오른쪽으로 1칸(주황) 갈 때 보라 세로 걸음은 어떻게 변하나요? m이 음수이면요?",
        },
        {
          type: "text",
          md: `중2에서 기울기는 $\\frac{(y\\text{의 값의 증가량})}{(x\\text{의 값의 증가량})}$이라고 배웠어요. 그림으로 말하면 **오른쪽으로 1칸 갈 때 위로 몇 칸**인지예요.

- $m = 2$: 오른쪽 1칸, 위로 2칸
- $m = -\\frac{1}{2}$: 오른쪽 1칸, **아래로** $\\frac{1}{2}$칸
- $m = 0$: 오른쪽 1칸, 높이 그대로(가로선)`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "기울기가 $-3$인 직선 위에서 오른쪽으로 2칸 가면 어떻게 될까요?",
            choices: ["아래로 6칸", "위로 6칸", "아래로 3칸", "아래로 $\\frac{2}{3}$칸"],
            answer: 0,
            hints: ["오른쪽 1칸마다 아래로 3칸이에요.", "그것을 두 번 해요."],
            explain: "1칸마다 $-3$칸이니 2칸이면 $2 \\times (-3) = -6$, 곧 아래로 6칸이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "세로 걸음 = 기울기 × 가로 걸음. 주황 가로가 $k$칸이면 보라 세로는 $mk$칸이에요.",
        },
      ],
    },
    {
      id: "point-slope",
      title: "한 점과 기울기로 직선의 방정식 세우기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineBuilder",
          params: { A: [1, 2], m: 2, lock: ["m"], view: [-4, 6, -4, 7] },
          caption: "Q를 직선 위 여기저기로 끌어 보세요. '세로 ÷ 가로'는 늘 얼마인가요?",
        },
        {
          type: "anim",
          anim: "H1LinePointSlope",
          caption: "직선 위의 점과 직선 밖의 점에서 계단의 세로와 가로를 견주어 보세요.",
        },
        {
          type: "check",
          key: "point-slope.see",
          question: {
            kind: "choice",
            prompt: "그림의 파란 직선을 위쪽으로 더 길게 늘였어요. 이 직선 위에 있는 점은 어느 것일까요?",
            choices: ["$(7, 10)$", "$(7, 6)$", "$(7, 11)$", "$(7, 14)$"],
            answer: 2,
            hints: ["A$(2, 1)$에서 이 점들까지 가로는 모두 몇 칸인가요?", "세로는 가로의 2배예요. A의 높이에서 그만큼 올라가요."],
            explain: "A에서 가로 $7 - 2 = 5$칸이니 세로는 $2 \\times 5 = 10$칸이어야 해요. A의 높이 $1$에서 $10$칸 올라가면 $11$이라 $(7, 11)$이에요. $(7, 10)$은 A의 높이를 빠뜨린 점이에요.",
          },
        },
        {
          type: "text",
          md: `직선 위의 **아무 점**이나 $(x, y)$라고 불러요. 지나는 점 A를 $(x_1, y_1)$이라 하면 A에서 $(x, y)$까지의 계단은

- 주황 가로 $= x - x_1$
- 보라 세로 $= y - y_1$

이고, 세로 = 기울기 × 가로예요. 이것을 그대로 쓴 것이 직선의 방정식이에요.`,
        },
        { type: "math", tex: "y - y_1 = m(x - x_1)" },
        {
          type: "check",
          key: "point-slope.3",
          question: {
            kind: "numeric",
            prompt: "점 $(2, 1)$을 지나고 기울기가 $3$인 직선을 $y = 3x + n$ 꼴로 쓸 때, $n$의 값은 얼마일까요?",
            answer: -5,
            hints: ["$y - 1 = 3(x - 2)$로 세워요.", "괄호를 풀고 $-1$을 오른쪽으로 옮겨요."],
            explain: "$y - 1 = 3(x - 2) = 3x - 6$이므로 $y = 3x - 5$예요. 그래서 $n = -5$예요. $x = 2$를 넣으면 $y = 1$이 나오는지 확인해 봐요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 $(x_1, y_1)$을 지나고 기울기가 $m$인 직선: $y - y_1 = m(x - x_1)$\n'보라 세로 = 기울기 × 주황 가로'를 기호로 쓴 것이에요.",
        },
      ],
    },
    {
      id: "two-points",
      title: "두 점으로 직선의 방정식 세우기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineBuilder",
          params: { mode: "twoPoints", A: [-2, -1], B: [2, 1] },
          caption: "두 점을 끌어 보세요. 계단의 가로·세로로 기울기를 먼저 구하고, 식이 어떻게 바뀌는지 보세요.",
        },
        {
          type: "text",
          md: `두 점 $(x_1, y_1)$, $(x_2, y_2)$를 알면 두 단계로 해요.

1. 두 점 사이의 계단으로 **기울기**를 구해요: $m = \\frac{y_2 - y_1}{x_2 - x_1}$ (보라 ÷ 주황)
2. 두 점 중 아무 점 하나와 그 기울기로 $y - y_1 = m(x - x_1)$을 세워요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 점 $(1, 2)$, $(3, 8)$을 지나는 직선의 $y$절편은 얼마일까요?",
            answer: -1,
            hints: ["기울기부터: 가로 $3 - 1$, 세로 $8 - 2$예요.", "$y - 2 = 3(x - 1)$을 $y = \\square x + \\square$ 꼴로 바꿔요."],
            explain: "기울기는 $\\frac{8 - 2}{3 - 1} = 3$이에요. $y - 2 = 3(x - 1)$에서 $y = 3x - 1$이니 $y$절편은 $-1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "짝을 맞춰 빼요",
          md: "기울기를 구할 때 위와 아래에서 **같은 점부터** 빼요. $\\frac{8 - 2}{3 - 1}$은 맞지만 $\\frac{8 - 2}{1 - 3}$처럼 섞으면 부호가 뒤집혀요.",
        },
      ],
    },
    {
      id: "vertical",
      title: "세로선과 가로선",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineBuilder",
          params: { mode: "twoPoints", A: [2, -2], B: [3, 3] },
          caption: "B를 A 바로 위(x좌표가 같은 곳)로 옮겨 보세요. 기울기와 식은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `두 점의 $x$좌표가 같으면 주황 가로가 **0칸**이에요. 기울기 $\\frac{\\text{세로}}{0}$은 0으로 나누는 것이라 정할 수 없어요.

그래도 직선은 있어요. 그 위의 모든 점이 $x$좌표가 $2$라서, 식은 $x = 2$예요. 거꾸로 $y$좌표가 모두 같은 가로선은 $y = k$(기울기 0)예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(-3, 4)$를 지나고 $y$축에 평행한 직선의 방정식은 무엇일까요?",
            choices: ["$x = -3$", "$y = 4$", "$y = -3$", "$x = 4$"],
            answer: 0,
            hints: ["$y$축에 평행하면 세로선이에요.", "세로선 위의 점들은 무엇이 모두 같나요?"],
            explain: "$y$축에 평행한 세로선 위의 점은 $x$좌표가 모두 $-3$이에요. 그래서 $x = -3$이에요. $y = 4$는 $x$축에 평행한 가로선이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "세로선: $x = k$ (기울기를 정할 수 없어요)\n가로선: $y = k$ (기울기 0)",
        },
      ],
    },
    {
      id: "general",
      title: "모든 직선의 이름표: 일반형",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineBuilder",
          params: { mode: "twoPoints", A: [0, 3], B: [4, 0], general: true },
          caption: "두 점을 끌어 세로선도 만들어 보세요. 일반형 줄은 세로선일 때도 식을 보여 주나요?",
        },
        {
          type: "text",
          md: `$y = mx + n$ 꼴로는 세로선 $x = 2$를 쓸 수 없어요. 그래서 모든 직선을 한 모양으로 쓰는 $x$, $y$에 대한 **일차방정식** 꼴을 써요. 흔히 **일반형**이라고 불러요.`,
        },
        { type: "math", tex: "ax + by + c = 0" },
        {
          type: "text",
          md: `($a$, $b$가 둘 다 0은 아니에요.) 예를 들어 $y = 2x + 1$은 $2x - y + 1 = 0$, 세로선 $x = 2$는 $x - 2 = 0$이에요.

위 그림의 직선은 x축과 $(4, 0)$, y축과 $(0, 3)$에서 만나요. 기울기는 $-\\frac{3}{4}$, 식은 $y = -\\frac{3}{4}x + 3$이고, 4를 곱해 정리하면 $3x + 4y - 12 = 0$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $2x + 3y - 6 = 0$의 기울기는 얼마일까요?",
            answer: -2 / 3,
            hints: ["$y$만 왼쪽에 남기도록 고쳐요: $3y = -2x + 6$.", "양변을 $3$으로 나눠요."],
            explain: "$3y = -2x + 6$, $y = -\\frac{2}{3}x + 2$이므로 기울기는 $-\\frac{2}{3}$이에요. 일반형에서 $b \\neq 0$이면 기울기는 $-\\frac{a}{b}$예요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 절편으로 바로 쓰기",
          blocks: [
            {
              type: "text",
              md: "x절편이 $p$, y절편이 $q$인 직선(둘 다 0이 아님)은 $\\frac{x}{p} + \\frac{y}{q} = 1$로 바로 쓸 수 있어요. 위 그림은 $\\frac{x}{4} + \\frac{y}{3} = 1$이에요. 양변에 12를 곱하면 $3x + 4y = 12$, 곧 같은 직선이에요.",
            },
          ],
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-any-point",
      question: "직선 위의 점을 왜 그냥 (x, y)라고 써도 돼요?",
      answer: [
        {
          type: "text",
          md: "$y - y_1 = m(x - x_1)$은 '점 $(x, y)$가 이 직선 위에 있을 조건'이에요. 직선 위의 점은 모두 이 식을 만족하고, 이 식을 만족하는 점은 모두 직선 위에 있어요. 그래서 이 식이 곧 직선이에요.",
        },
      ],
      children: [
        {
          id: "why-equation-graph",
          question: "식이 곧 그래프라는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "식을 참이 되게 하는 $(x, y)$를 전부 좌표평면에 찍으면 그림이 생겨요. 그 그림이 식의 그래프예요. 중2에서 $x + y = 3$을 만족하는 점들을 찍으면 직선이 되는 것을 봤어요.",
            },
          ],
          leadsTo: "m2-linear-function-equation",
        },
      ],
    },
    {
      id: "why-same-slope",
      question: "왜 직선 위 어디서 재도 '세로 ÷ 가로'가 같아요?",
      answer: [
        {
          type: "text",
          md: "직선 위에 그린 계단(직각삼각형)들은 크기만 다르고 모양이 같은 **닮은 도형**이에요. 닮은 도형은 변의 길이 비가 같으니, 세로 : 가로도 늘 같아요. 그 비가 기울기예요.",
        },
      ],
      children: [
        {
          id: "why-similar",
          question: "그 계단들이 왜 닮음이에요?",
          answer: [
            {
              type: "text",
              md: "모두 직각이 하나씩 있고, 직선이 가로선과 이루는 각도 똑같아요. 두 각이 같은 삼각형은 닮음이에요(AA 닮음).",
            },
          ],
          leadsTo: "m2-triangle-similarity",
        },
      ],
      leadsTo: "m2-slope",
    },
    {
      id: "why-vertical",
      question: "세로선은 왜 기울기가 없어요? 엄청 큰 수 아니에요?",
      answer: [
        {
          type: "text",
          md: "기울기를 키우면 직선이 점점 세로에 가까워지지만, 몇을 넣어도 딱 세로선이 되지는 않아요. 세로선은 가로가 0칸이라 '세로 ÷ 0'을 해야 하는데, 0으로 나누는 것은 할 수 없어요. 그래서 '정할 수 없다'고 해요.",
        },
      ],
      children: [
        {
          id: "why-divide-zero",
          question: "0으로 나누면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$6 \\div 2 = 3$은 '$2 \\times 3 = 6$'이라서 맞아요. $6 \\div 0 = \\square$라면 $0 \\times \\square = 6$이어야 하는데, 0에 무엇을 곱해도 0이에요. 그런 수가 없어요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
        {
          id: "why-not-function",
          question: "세로선은 일차함수가 아니에요?",
          answer: [
            {
              type: "text",
              md: "네, 함수가 아니에요. 함수는 $x$ 하나에 $y$가 **하나**씩 정해져야 해요. 세로선 $x = 2$는 $x = 2$ 하나에 $y$가 무수히 많아요. 그래서 '직선의 방정식'이 '일차함수'보다 넓은 이름이에요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 일차함수랑 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "그림은 같은 직선이지만, 이제는 직선을 **도형**으로 다뤄요. 세로선도 포함하고, 두 점만 주어져도 식을 만들어요. 게임에서 레이저가 날아가는 길, 지도에서 두 장소를 잇는 길을 식으로 쓰는 방법이에요. 다음 레슨의 평행·수직, 점과 직선 사이의 거리가 모두 이 식에서 시작해요.",
        },
      ],
      children: [
        {
          id: "why-linear-function-recall",
          question: "y = ax + b에서 a, b는 그림에서 무엇이었죠?",
          answer: [
            {
              type: "text",
              md: "$a$는 기울기(오른쪽 1칸에 위로 몇 칸), $b$는 $y$절편(직선이 $y$축과 만나는 높이)이에요. 그래서 $y = ax + b$는 '$y$축 위의 한 점 $(0, b)$와 기울기 $a$'로 만든 직선의 방정식이에요. $y - b = a(x - 0)$을 정리한 것과 같아요.",
            },
          ],
          leadsTo: "m2-linear-function-expression",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-point-slope",
      title: "몸풀기: 한 점과 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 $(1, 4)$를 지나고 기울기가 $-2$인 직선의 $y$절편은 얼마일까요?",
        answer: 6,
        hints: ["$y - 4 = -2(x - 1)$로 세워요.", "그림으로: $(1, 4)$에서 왼쪽으로 1칸 가면 $y$축이에요. 왼쪽으로 가면 높이는 어떻게 변하나요?"],
        explain: "$y - 4 = -2(x - 1)$에서 $y = -2x + 6$이니 $y$절편은 $6$이에요. 그림으로는 왼쪽으로 1칸 가면 위로 2칸이라 $4 + 2 = 6$이에요.",
      },
    },
    {
      id: "warmup-two-points",
      title: "몸풀기: 두 점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 $(0, 1)$, $(2, 5)$를 지나는 직선의 방정식은 무엇일까요?",
        choices: ["$y = 2x + 1$", "$y = x + 1$", "$y = 2x + 5$", "$y = \\frac{1}{2}x + 1$"],
        answer: 0,
        hints: ["가로 $2$칸, 세로 $4$칸이에요.", "$(0, 1)$은 $y$축 위의 점이니 $y$절편이 바로 보여요."],
        explain: "기울기 $\\frac{5 - 1}{2 - 0} = 2$, $y$절편 $1$이므로 $y = 2x + 1$이에요.",
      },
    },
    {
      id: "two-stars",
      title: "별 두 개를 잇는 직선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 A를 끌고 기울기 $m$을 바꿔서, 파란 직선이 **별(★) 두 개를 모두** 지나게 해 보세요.",
        widget: "CoordLineBuilder",
        params: { A: [0, 0], m: 1, follower: false, targets: [[-1, 4], [2, -2]] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "pointSlope" && t.hits === 2;
        },
        hints: ["두 별 사이의 계단을 세요. 가로 몇 칸, 세로 몇 칸인가요?", "기울기를 맞춘 다음, A를 별 하나 위에 올려요."],
        explain: "두 별 사이는 가로 $3$칸, 세로 $-6$칸이니 기울기는 $-2$예요. A를 별 위에 두면 직선은 $y = -2x + 2$가 되어 두 별을 모두 지나요.",
      },
    },
    {
      id: "x-intercept",
      title: "x절편 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 점 $(-1, 5)$, $(3, -3)$을 지나는 직선의 $x$절편은 얼마일까요?",
        answer: 3 / 2,
        hints: ["기울기는 $\\frac{-3 - 5}{3 - (-1)}$이에요.", "식을 세운 다음 $y = 0$을 넣어요."],
        explain: "기울기는 $\\frac{-8}{4} = -2$예요. $y - 5 = -2(x + 1)$에서 $y = -2x + 3$이에요. $y = 0$이면 $x = \\frac{3}{2}$이에요.",
      },
    },
    {
      id: "boss-collinear",
      title: "보스: 한 직선 위의 세 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 A$(1, 2)$, B$(3, 6)$, C$(k, -4)$가 한 직선 위에 있을 때, $k$의 값은 얼마일까요?",
        figure: {
          anim: "H1FigLinePoints",
          params: { mode: "collinear" },
          alt: "오른쪽 위로 올라가는 직선 위에 세 점이 있어요. 아래에서부터 C(k, 마이너스 4), A(1, 2), B(3, 6) 차례예요.",
        },
        answer: -2,
        hints: ["한 직선 위에 있으면 A에서 B로 가는 계단과 A에서 C로 가는 계단의 기울기가 같아요.", "직선 AB의 식을 먼저 구하고 C를 넣어도 돼요."],
        explain: "직선 AB의 기울기는 $\\frac{6 - 2}{3 - 1} = 2$이고, 식은 $y - 2 = 2(x - 1)$, 곧 $y = 2x$예요. C가 이 위에 있으려면 $-4 = 2k$, $k = -2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      prop: { item: "paper", label: "세로 ÷ 가로 = 기울기" },
      lines: [
        { who: "doyun", text: "끝까지 그대로인 건 세로\u00a0÷\u00a0가로, 기울기였어." },
        { who: "junho", text: "난 높이만 봤네. 앞으로도 그만큼 갔는데!" },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "happy" }, { who: "minseo", mood: "proud", pose: "point" }],
      lines: [
        { who: "harin", text: "그래서 타는 곳이랑 기울기만 알면 길이 정해지는구나." },
        { who: "minseo", text: "세로 = 기울기 × 가로, 식으로는 $y - y_1 = m(x - x_1)$이야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1LinePointSlope" },
    tex: "y - y_1 = m(x - x_1)",
    line: "직선 위의 점까지 그린 계단은 늘 세로\u00a0=\u00a0기울기\u00a0×\u00a0가로예요.",
  },
};

export default lesson;
