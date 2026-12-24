/**
 * 일차함수의 기울기(중2, 일차함수와 그래프).
 * 흐름: 계단의 크기를 바꿔도 비율은 같다 → 부호와 크기 → 두 점으로 구하기 → 평행 → 기울기와 y절편으로 그리기.
 * 위젯: SlopeRiseRun(onLine / free)
 */
import type { Lesson } from "@/content/types";
import type { SlopeRiseRunState } from "@/widgets/SlopeRiseRun";

const rise = (s: unknown): SlopeRiseRunState | null => (s && typeof s === "object" && "dx" in s && "dy" in s && "p" in s ? (s as SlopeRiseRunState) : null);

const lesson: Lesson = {
  conceptId: "m2-slope",

  hook: {
    title: "얼마나 가파른가요?",
    comic: [
      {
        scene: "park",
        narration: "놀이터",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
        prop: { item: "ruler" },
        lines: [
          { who: "minseo", text: "큰 미끄럼틀은 높이 3 m, 옆으로 6 m야." },
          { who: "junho", text: "작은 건 높이 2 m, 옆으로 2 m!" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "neutral", pose: "point" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "harin", text: "큰 게 더 가파르지. 1 m나 더 높이 올라가잖아." },
          { who: "doyun", text: "난 작은 것 같아. 타 보면 그쪽이 더 아찔하던데?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "junho", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "높이도, 옆으로 간 길이도 둘이 다 달라." },
          { who: "junho", text: "그럼 가파른 정도는 무슨 수로 견줘?" },
        ],
      },
    ],
    md: "직선 위의 두 점 P, Q를 끌어 계단을 크게도, 작게도 만들어 보세요. 계단의 크기가 바뀌어도 변하지 않는 것이 있나요?",
    widget: { widget: "SlopeRiseRun", params: { a: 2, b: 0, lock: ["a"], px: 0, qx: 1 } },
  },

  steps: [
    {
      id: "same-ratio",
      title: "계단을 바꿔도 변하지 않는 것",
      blocks: [
        {
          type: "text",
          md: "일차함수 $y = 2x + 1$의 그래프예요. 점 P, Q를 직선을 따라 끌면 금색 선($x$의 값의 증가량)과 초록 선($y$의 값의 증가량)이 바뀌어요. 값 표시줄의 **분수**가 어떻게 되는지 지켜보세요.",
        },
        {
          type: "widget",
          widget: "SlopeRiseRun",
          params: { a: 2, b: 1, lock: ["a"], px: -1, qx: 0 },
          caption: "x의 값의 증가량이 1, 2, 3일 때 y의 값의 증가량은 각각 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "일차함수 $y = 2x + 1$에서 $x$의 값이 1에서 4까지 증가할 때, $y$의 값의 증가량은 얼마일까요?",
            answer: 6,
            hints: ["$x = 1$일 때와 $x = 4$일 때의 $y$의 값을 각각 구해 빼요."],
            explain: "$x = 1$이면 $y = 3$, $x = 4$이면 $y = 9$예요. $y$의 값의 증가량은 $9 - 3 = 6$이에요. $x$의 값의 증가량 3의 2배예요.",
          },
        },
        {
          type: "anim",
          anim: "M2SlopeStairs",
          caption: "작은 계단과 큰 계단에서 $y$의 값의 증가량은 $x$의 값의 증가량의 몇 배인가요?",
        },
        {
          type: "check",
          key: "same-ratio.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 $y = 4x - 3$의 그래프에 계단을 그려요. $x$의 값의 증가량이 5일 때, $y$의 값의 증가량은 얼마일까요?",
            answer: 20,
            hints: ["$x$의 값이 1 증가하면 $4x$는 얼마 커지나요?", "옆으로 1인 작은 계단 5개를 모아 봐요."],
            explain: "$x$의 값이 1 증가할 때마다 $4x$가 4 커지고 $-3$은 그대로예요. 계단 5개를 모으면 $4 \\times 5 = 20$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "기울기",
          md: `일차함수 $y = ax + b$에서 $x$의 값의 증가량에 대한 $y$의 값의 증가량의 비율은 늘 일정하고, 그 값은 $x$의 계수 $a$와 같아요. 이 값 $a$를 그래프의 **기울기**라고 해요.

$(\\text{기울기}) = \\frac{(y\\text{의 값의 증가량})}{(x\\text{의 값의 증가량})} = a$`,
        },
      ],
    },
    {
      id: "sign-and-size",
      title: "기울기의 부호와 크기",
      blocks: [
        {
          type: "text",
          md: "이번에는 $a$를 바꿀 수 있어요. $a$를 양수에서 음수로, 작은 수에서 큰 수로 바꾸며 계단의 초록 선이 위로 가는지 아래로 가는지 보세요.",
        },
        {
          type: "widget",
          widget: "SlopeRiseRun",
          params: { a: 1, b: 0, px: 0, qx: 2 },
          caption: "a가 음수일 때 y의 값의 증가량의 부호는 어떻게 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- 기울기가 **양수**이면 $x$의 값이 증가할 때 $y$의 값도 증가해요. 그래프는 오른쪽 위로 향해요.
- 기울기가 **음수**이면 $x$의 값이 증가할 때 $y$의 값은 감소해요. 그래프는 오른쪽 아래로 향해요.
- 기울기의 **절댓값이 클수록** 그래프는 $y$축에 가까워져요(더 가팔라요).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 일차함수 가운데 그래프가 가장 가파른($y$축에 가장 가까운) 것은 무엇일까요?",
            choices: ["$y = 2x + 5$", "$y = -3x + 1$", "$y = \\frac{1}{2}x - 4$", "$y = -x$"],
            answer: 1,
            hints: ["가파른 정도는 기울기의 절댓값으로 비교해요."],
            explain: "기울기의 절댓값은 차례로 2, 3, $\\frac{1}{2}$, 1이에요. 절댓값이 가장 큰 $y = -3x + 1$의 그래프가 가장 가팔라요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "\"$-3$은 $2$보다 작으니 기울기 $-3$인 직선이 더 완만하다\"고 하면 틀려요. 부호는 **방향**(오른쪽 위인지 아래인지)을, 절댓값은 **가파른 정도**를 알려 줘요. 둘을 따로 읽어요.",
        },
      ],
    },
    {
      id: "from-two-points",
      title: "두 점으로 기울기 구하기",
      blocks: [
        {
          type: "text",
          md: "식을 몰라도 그래프 위의 두 점만 알면 기울기를 구할 수 있어요. 두 점 P, Q를 아무 데나 옮겨 보세요. 계단의 두 변이 곧 좌표의 차예요.",
        },
        {
          type: "widget",
          widget: "SlopeRiseRun",
          params: { mode: "free", p: [-1, -2], q: [3, 4] },
          caption: "P와 Q의 자리를 서로 바꾸면 기울기가 달라지나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `서로 다른 두 점 $(x_1, y_1)$, $(x_2, y_2)$를 지나는 일차함수의 그래프의 기울기는

$\\frac{y_2 - y_1}{x_2 - x_1}$ (단, $x_1 \\neq x_2$)

이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 점 $(1, 5)$, $(4, -1)$을 지나는 일차함수의 그래프의 기울기는 얼마일까요?",
            answer: -2,
            hints: ["$x$의 값의 증가량과 $y$의 값의 증가량을 같은 순서로 빼서 구해요.", "$\\frac{-1 - 5}{4 - 1}$을 계산해요."],
            explain: "$\\frac{-1 - 5}{4 - 1} = \\frac{-6}{3} = -2$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "빼는 **순서**를 섞으면 부호가 틀려요. 분자를 $y_2 - y_1$로 뺐다면 분모도 $x_2 - x_1$로 빼야 해요. 그리고 $x$의 값의 증가량이 **분모**예요. 위아래를 뒤집지 않도록 해요.",
        },
      ],
    },
    {
      id: "parallel",
      title: "기울기가 같으면 평행",
      blocks: [
        {
          type: "text",
          md: "점선은 $y = 2x - 1$의 그래프예요. 점 P, Q를 옮겨 점선과 **만나지 않는** 직선을 만들어 보세요. 그때 기울기는 얼마인가요?",
        },
        {
          type: "widget",
          widget: "SlopeRiseRun",
          params: { mode: "free", ref: [2, -1], p: [-2, 1], q: [1, 2] },
          caption: "평행한 직선을 여러 개 만들어 보세요. 기울기와 y절편 가운데 무엇이 같고 무엇이 다른가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `두 일차함수의 그래프에서

- 기울기가 같고 $y$절편이 다르면 두 직선은 **평행**해요.
- 기울기가 같고 $y$절편도 같으면 두 직선은 **일치**해요.

거꾸로, 평행한 두 일차함수의 그래프는 기울기가 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P$(-1, 2)$는 고정되어 있어요. 점 Q를 옮겨 점선 $y = 2x - 1$과 평행한 직선을 만들어 보세요.",
            widget: "SlopeRiseRun",
            params: { mode: "free", ref: [2, -1], p: [-1, 2], q: [3, 3], lock: ["p"] },
            goal: (s) => {
              const g = rise(s);
              return !!g && g.parallel && g.dy === 2 * g.dx && g.dx !== 0;
            },
            hints: ["평행하려면 기울기가 점선과 같아야 해요.", "P에서 오른쪽으로 1칸 갈 때 위로 2칸 간 곳에 Q를 놓아 보세요."],
            explain: "점선의 기울기는 2예요. P$(-1, 2)$에서 $x$가 1 늘 때 $y$가 2 늘어난 $(0, 4)$나 $(1, 6)$에 Q를 놓으면 기울기가 2인 직선 $y = 2x + 4$가 돼요. $y$절편이 달라서 점선과 평행해요.",
          },
        },
      ],
    },
    {
      id: "draw-with-slope",
      title: "기울기와 y절편으로 그래프 그리기",
      blocks: [
        {
          type: "text",
          md: "$y$절편은 출발점을, 기울기는 가는 방향을 알려 줘요. $y = \\frac{3}{2}x - 1$이면 점 $(0, -1)$에서 출발해 오른쪽으로 2칸, 위로 3칸 간 점 $(2, 2)$를 찍고 두 점을 이으면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "두 점을 옮겨 일차함수 $y = -\\frac{2}{3}x + 2$의 그래프를 그려 보세요. (식은 가려 두었어요.)",
            widget: "SlopeRiseRun",
            params: { mode: "free", p: [-3, -2], q: [1, 1], showEquation: false },
            goal: (s) => {
              const g = rise(s);
              // 기울기 −2/3, 점 (0, 2)를 지남: (2 − Py)·dx = dy·(0 − Px)
              return !!g && g.dx !== 0 && 3 * g.dy === -2 * g.dx && (2 - g.p[1]) * g.dx === g.dy * (0 - g.p[0]);
            },
            hints: ["먼저 한 점을 $y$절편인 $(0, 2)$에 놓아 보세요.", "기울기 $-\\frac{2}{3}$는 오른쪽으로 3칸 갈 때 아래로 2칸 간다는 뜻이에요."],
            explain: "$y$절편이 2이니 점 $(0, 2)$를 지나요. 기울기가 $-\\frac{2}{3}$이니 거기서 오른쪽으로 3, 아래로 2만큼 간 점 $(3, 0)$도 지나요. 두 점 $(0, 2)$, $(3, 0)$을 이으면 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차함수 $y = ax + b$의 그래프는 **$y$절편 $b$**로 한 점을 찍고, **기울기 $a$**로 또 한 점을 찾아 이으면 그릴 수 있어요. 기울기가 분수 $\\frac{q}{p}$이면 오른쪽으로 $p$칸, 위로 $q$칸 가면 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-constant",
      question: "왜 어느 두 점을 잡아도 기울기가 똑같아요?",
      answer: [
        {
          type: "text",
          md: "$y = 2x + 1$에서 $x$가 1 늘면 $y$는 **언제나** 2 늘어요. 어디에서 출발하든 그래요. 그러니 $x$가 3 늘면 $y$는 2씩 세 번, 곧 6 늘어요. 증가량끼리의 비율은 $\\frac{2}{1} = \\frac{6}{3} = 2$로 늘 같아요.",
        },
      ],
      children: [
        {
          id: "why-constant-algebra",
          question: "문자로도 보일 수 있어요?",
          answer: [
            {
              type: "text",
              md: "$x$의 값이 $x_1$에서 $x_2$로 변하면 $y$의 값은 $ax_1 + b$에서 $ax_2 + b$로 변해요. $y$의 값의 증가량은 $(ax_2 + b) - (ax_1 + b) = a(x_2 - x_1)$이에요. 이것을 $x$의 값의 증가량 $x_2 - x_1$로 나누면 $a$만 남아요. $b$는 빼는 과정에서 사라져요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
      ],
    },
    {
      id: "why-y-over-x",
      question: "왜 y의 증가량을 x의 증가량으로 나눠요? 반대로 나누면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "기울기는 \"$x$가 1만큼 늘 때 $y$가 얼마나 변하는가\"를 나타내려는 수예요. 그러려면 $y$의 변화를 $x$의 변화로 나눠야 해요. 이렇게 하면 가파를수록 수가 커져서 느낌과도 잘 맞아요. 반대로 나누면 가파를수록 수가 작아져요.",
        },
      ],
      children: [
        {
          id: "why-ratio-meaning",
          question: "'비율'이 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "비율은 기준량에 대한 비교하는 양의 크기예요. (비교하는 양) ÷ (기준량)으로 구해요. 기울기에서는 $x$의 값의 증가량이 기준량, $y$의 값의 증가량이 비교하는 양이에요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-same-slope-parallel",
      question: "기울기가 같으면 왜 만나지 않아요?",
      answer: [
        {
          type: "text",
          md: "$y = 2x + 4$와 $y = 2x - 1$을 같은 $x$에서 비교하면 앞의 것이 언제나 5만큼 커요. $x$가 변해도 두 직선은 똑같은 빠르기로 올라가니 이 차이 5가 줄어들지 않아요. 차이가 0이 되는 곳이 없으니 만나지 않아요.",
        },
      ],
      children: [
        {
          id: "why-parallel-angle",
          question: "평행한 것을 각으로도 설명할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 기울기가 같은 두 직선은 $x$축과 만나서 생기는 각의 크기가 같아요. $x$축을 두 직선과 만나는 한 직선으로 보면 이 두 각은 동위각이에요. 동위각의 크기가 같으면 두 직선은 평행해요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-vertical-no-slope",
      question: "똑바로 선 세로 직선의 기울기는 얼마예요?",
      answer: [
        {
          type: "text",
          md: "세로 직선 위의 두 점은 $x$좌표가 같아서 $x$의 값의 증가량이 0이에요. 0으로는 나눌 수 없으니 기울기를 정할 수 없어요. 위젯에서 P와 Q를 위아래로 나란히 놓으면 확인할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-vertical-not-function",
          question: "세로 직선도 일차함수의 그래프예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 세로 직선에서는 $x$의 값 하나에 $y$의 값이 수없이 많이 대응해요. $y$가 하나로 정해지지 않으니 함수가 아니에요. 그래서 일차함수의 그래프 가운데에는 세로 직선이 없어요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-road-percent",
      question: "도로 표지판의 '경사 10%'도 기울기예요?",
      answer: [
        {
          type: "callout",
          tone: "story",
          md: "네, 같은 생각이에요. 경사 10%는 수평으로 100 m 갈 때 높이가 10 m 변한다는 뜻이에요. 비율로 쓰면 $\\frac{10}{100} = 0.1$이고, 이것을 백분율로 나타낸 것이 10%예요.",
        },
      ],
      leadsTo: "e6-percent",
    },
  ],

  challenges: [
    {
      id: "y-increase",
      title: "y의 값의 증가량",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "일차함수 $y = -3x + 2$에서 $x$의 값이 2만큼 증가할 때, $y$의 값의 증가량은 얼마일까요?",
        answer: -6,
        hints: ["기울기는 $x$가 1 늘 때 $y$가 변하는 양이에요."],
        explain: "기울기가 $-3$이니 $\\frac{(y\\text{의 값의 증가량})}{2} = -3$이에요. $y$의 값의 증가량은 $-6$이에요. $y$의 값이 6만큼 감소한다는 뜻이에요.",
      },
    },
    {
      id: "slope-two-points",
      title: "두 점의 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 점 $(-1, 3)$, $(2, 9)$를 지나는 일차함수의 그래프의 기울기는 얼마일까요?",
        answer: 2,
        hints: ["$\\frac{9 - 3}{2 - (-1)}$을 계산해요."],
        explain: "$\\frac{9 - 3}{2 - (-1)} = \\frac{6}{3} = 2$예요.",
      },
    },
    {
      id: "make-slope",
      title: "기울기 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P$(-2, 3)$은 고정되어 있어요. 점 Q를 옮겨 기울기가 $-\\frac{3}{2}$인 직선을 만들어 보세요.",
        widget: "SlopeRiseRun",
        params: { mode: "free", p: [-2, 3], q: [1, 1], lock: ["p"], showEquation: false },
        goal: (s) => {
          const g = rise(s);
          return !!g && g.dx !== 0 && 2 * g.dy === -3 * g.dx;
        },
        hints: ["기울기 $-\\frac{3}{2}$은 $x$가 2 늘 때 $y$가 3 줄어든다는 뜻이에요.", "P에서 오른쪽으로 2칸, 아래로 3칸 간 곳을 찾아보세요."],
        explain: "P$(-2, 3)$에서 $x$가 2 늘고 $y$가 3 줄어든 점은 $(0, 0)$이에요. Q를 $(0, 0)$이나 $(2, -3)$, $(-4, 6)$에 놓으면 기울기가 $\\frac{-3}{2}$이에요.",
      },
    },
    {
      id: "find-k",
      title: "빠진 좌표",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 점 $(2, k)$, $(5, 1)$을 지나는 직선의 기울기가 $-2$일 때, $k$의 값은 얼마일까요?",
        answer: 7,
        hints: ["$\\frac{1 - k}{5 - 2} = -2$로 식을 세워요."],
        explain: "$\\frac{1 - k}{3} = -2$에서 $1 - k = -6$, $k = 7$이에요.",
      },
    },
    {
      id: "pick-parallel",
      title: "평행한 직선 고르기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "다음 중 그래프가 일차함수 $y = 2x - 3$의 그래프와 평행한 것은 무엇일까요?",
        choices: ["$y = -2x - 3$", "$y = \\frac{1}{2}x - 3$", "$y = 2(x + 1) + 3$", "$y = 2x - 3$"],
        answer: 2,
        hints: ["기울기가 같고 $y$절편이 달라야 평행해요.", "괄호를 풀어 $y = ax + b$ 꼴로 고쳐 봐요."],
        explain: "$y = 2(x + 1) + 3 = 2x + 5$는 기울기가 2로 같고 $y$절편이 5로 달라서 평행해요. $y = 2x - 3$은 기울기와 $y$절편이 모두 같아 일치해요. 일치하는 것은 평행하다고 하지 않아요.",
      },
    },
    {
      id: "collinear",
      title: "한 직선 위의 세 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 $(-1, -2)$, $(1, 4)$, $(3, k)$가 한 직선 위에 있을 때, $k$의 값은 얼마일까요?",
        answer: 10,
        hints: ["한 직선 위에 있으면 어느 두 점으로 구해도 기울기가 같아요.", "앞의 두 점으로 기울기를 구한 뒤, 뒤의 두 점의 기울기와 같다고 놓아요."],
        explain: "앞의 두 점의 기울기는 $\\frac{4 - (-2)}{1 - (-1)} = \\frac{6}{2} = 3$이에요. 뒤의 두 점의 기울기도 3이어야 하니 $\\frac{k - 4}{3 - 1} = 3$, $k - 4 = 6$, $k = 10$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      prop: { item: "paper", label: "$3 \\div 6 = 0.5 \\qquad 2 \\div 2 = 1$" },
      lines: [
        { who: "harin", text: "높이만 볼 게 아니었네! 옆으로 1 m 갈 때 얼마나 오르는지 봐야 해." },
        { who: "doyun", text: "큰 건 0.5 m, 작은 건 1 m씩 올라. 작은 게 더 가팔라!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "junho", mood: "happy" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "올라간 만큼을 옆으로 간 만큼으로 나누면 끝이네." },
        { who: "minseo", text: "직선에서는 그 비율이 기울기야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2SlopeStairs" },
    tex: "(\\text{기울기}) = \\frac{(y\\text{의 값의 증가량})}{(x\\text{의 값의 증가량})}",
    line: "일차함수 $y = ax + b$의 그래프에서 증가량의 비율은 늘 $a$로 일정해요. 이 $a$가 기울기예요.",
  },
};

export default lesson;
