/**
 * 평균변화율(고2 미적분I, 미분).
 * 그림 언어: 그래프 위의 두 점 A, B와 직각삼각형. 초록 가로 막대 = x의 증가량, 보라 세로 막대 = y의 증가량,
 * 주황 직선 = 두 점을 잇는 직선. 평균변화율 = 보라 ÷ 초록 = 주황 직선의 기울기.
 * 흐름: 평균 속력 → 증가량 이름 붙이기 → 평균변화율 = 기울기 → 직선과 곡선 → 음수 평균변화율 → [a, a + h]로 일반화
 * 위젯: H2LimitSecantSlope
 */
import type { Lesson } from "@/content/types";
import type { H2LimitSecantSlopeState } from "@/widgets/H2LimitSecantSlope";

const sec = (s: unknown): H2LimitSecantSlopeState | null =>
  s && typeof s === "object" && "rate" in s && "dx" in s ? (s as H2LimitSecantSlopeState) : null;

const lesson: Lesson = {
  conceptId: "h2-average-rate",

  hook: {
    title: "떨어지는 공은 얼마나 빨랐을까?",
    comic: [
      {
        scene: "outdoors",
        narration: "$t$초 동안 떨어진 거리 $s = 5t^2$ m",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "ball", label: "1초 $5$ m · 3초 $45$ m" },
        lines: [
          { who: "doyun", text: "공을 떨어뜨리면 1초 동안 $5\\text{ m}$, 3초 동안 $45\\text{ m}$를 떨어진대." },
          { who: "junho", text: "갈수록 확 빨라지네! 1초\u00a0지나고부터는 얼마나 빠른 거지?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "happy" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "calculator", label: "$45 \\div 3 = 15$" },
        lines: [
          { who: "minseo", text: "3초에 $45\\text{ m}$니까 $45 \\div 3 = 15$. 1초에 평균 $15\\text{ m}$씩이야." },
          { who: "harin", text: "왜 $3$으로 나눠? 그럼 처음 1초까지 섞이는 거 아니야?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "minseo", mood: "surprised" }],
        lines: [{ who: "junho", text: "그럼 1초에서 3초까지만 재면, 1초에 평균 몇\u00a0m씩 떨어진 거야?" }],
      },
    ],
    md: "두 점 A, B를 끌어 보며 초록 막대(걸린 시간)와 보라 막대(떨어진 거리)를 비교해 보세요.",
    widget: { widget: "H2LimitSecantSlope", params: { fn: "fall", a: 1, b: 3, showRate: false, plain: true } },
  },

  steps: [
    {
      id: "average-speed",
      title: "평균 속력",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSecantSlope",
          params: { fn: "fall", a: 1, b: 3, plain: true },
          caption: "A는 1초, B는 3초예요. 초록 막대는 몇 초, 보라 막대는 몇 m인가요? B를 옮기면 무엇이 바뀌나요?",
        },
        {
          type: "text",
          md: "1초에서 3초까지 **2초** 동안(초록 막대) 공은 $45 - 5 = 40$ m(보라 막대)를 더 떨어졌어요. 그러니 1초에 평균 $\\frac{40}{2} = 20$ m씩 떨어졌어요.\n\n이것이 이 시간 동안의 **평균 속력**, 초속 20 m예요. 공이 그동안 늘 초속 20 m였다는 뜻은 아니에요. 처음엔 더 느리고 나중엔 더 빨랐지만, 고르게 나누면 20이라는 뜻이에요.",
        },
        {
          type: "anim",
          anim: "H2AverageRateGhostBall",
          caption: "떨어지는 공(파랑) 옆에 고르게 떨어지는 공(주황)을 나란히 놓았어요. 1초마다 떨어진 거리와 두 그래프를 비교해 보세요.",
        },
        {
          type: "check",
          key: "average-speed.3",
          question: {
            kind: "numeric",
            prompt: "같은 공이 0초에서 2초까지 떨어질 때의 평균 속력은 초속 몇 m일까요?",
            answer: 10,
            unit: "m/s",
            hints: ["$s(0) = 0$, $s(2) = 5 \\times 2^2$이에요."],
            explain: "$s(2) - s(0) = 20 - 0 = 20$ m를 2초 동안 떨어졌으니 $\\frac{20}{2} = 10$, 초속 10 m예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**평균 속력 = (움직인 거리) ÷ (걸린 시간)** = 보라 막대 ÷ 초록 막대예요.",
        },
      ],
    },
    {
      id: "increments",
      title: "증가량에 이름 붙이기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSecantSlope",
          params: { fn: "sq", a: 1, b: 3, showRate: false },
          caption: "이번엔 y = x²이에요. A와 B를 옮기며 초록 막대(Δx)와 보라 막대(Δy)의 길이를 읽어 보세요.",
        },
        {
          type: "text",
          md: "$x$의 값이 $a$에서 $b$로 변할 때 늘어난 양 $b - a$를 **$x$의 증가량**이라 하고 $\\Delta x$로 써요(초록 막대). 그때 $y$가 늘어난 양 $f(b) - f(a)$를 **$y$의 증가량** $\\Delta y$라 해요(보라 막대).\n\n$\\Delta$는 그리스 문자 '델타'로, 차이(difference)의 첫 글자 d에 해당해요. $\\Delta x$는 '$\\Delta$ 곱하기 $x$'가 아니라 한 덩어리 이름이에요.",
        },
        { type: "math", tex: "\\Delta x = b - a" },
        { type: "math", tex: "\\Delta y = f(b) - f(a)" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^2$에서 $x$의 값이 2에서 5로 변할 때 $y$의 증가량 $\\Delta y$는 얼마일까요?",
            answer: 21,
            hints: ["$f(5) - f(2)$를 계산해요."],
            explain: "$\\Delta y = f(5) - f(2) = 25 - 4 = 21$이에요. 이때 $\\Delta x = 5 - 2 = 3$이에요.",
          },
        },
      ],
    },
    {
      id: "rate-is-slope",
      title: "평균변화율은 기울기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSecantSlope",
          params: { fn: "sq", a: 1, b: 3 },
          caption: "주황 직선의 기울기와 '보라 ÷ 초록'을 비교해 보세요. B를 바꿔도 늘 같은가요?",
        },
        {
          type: "text",
          md: "보라 ÷ 초록, 곧 $\\frac{\\Delta y}{\\Delta x}$를 **평균변화율**이라 해요. 공의 평균 속력도 평균변화율이에요.\n\n그런데 초록 막대와 보라 막대는 주황 직선 아래에 생긴 직각삼각형의 두 변이에요. 중학교에서 기울기를 (세로 증가량) ÷ (가로 증가량)으로 구했지요? 그러니 평균변화율은 **두 점 A, B를 잇는 직선의 기울기**와 같아요.",
        },
        { type: "math", tex: "\\frac{\\Delta y}{\\Delta x} = \\frac{f(b) - f(a)}{b - a}" },
        {
          type: "callout",
          tone: "idea",
          title: "평균변화율",
          md: "함수 $y = f(x)$에서 $x$의 값이 $a$에서 $b$까지 변할 때의 평균변화율은 $\\frac{f(b) - f(a)}{b - a}$이고, 이것은 곡선 위의 두 점 $(a, f(a))$, $(b, f(b))$를 잇는 **직선의 기울기**예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^2$에서 $x$의 값이 1에서 4까지 변할 때의 평균변화율은 얼마일까요?",
            answer: 5,
            hints: ["$\\Delta y = 16 - 1$, $\\Delta x = 4 - 1$이에요."],
            explain: "$\\frac{f(4) - f(1)}{4 - 1} = \\frac{16 - 1}{3} = 5$예요. 두 점 $(1, 1)$, $(4, 16)$을 잇는 직선의 기울기도 5예요.",
          },
        },
      ],
    },
    {
      id: "line-vs-curve",
      title: "직선은 어디서나 같아요",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSecantSlope",
          params: { fn: "lin", a: 0, b: 2 },
          caption: "y = 2x + 1에서 A와 B를 어디로 옮겨도 평균변화율이 바뀌나요? 앞의 y = x²과 비교해 보세요.",
        },
        {
          type: "text",
          md: "직선 $y = 2x + 1$은 두 점을 어디에 찍어도 주황 직선이 그래프 자신과 겹쳐요. 그래서 평균변화율은 **늘 기울기 2**예요.\n\n하지만 $y = x^2$에서는 $[0, 1]$이면 1, $[1, 3]$이면 4, $[2, 4]$면 6처럼 **구간마다 달라요.** 곡선은 곳곳마다 가파른 정도가 다르기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차함수 $y = mx + n$의 평균변화율은 어느 구간에서나 기울기 $m$이에요. 곡선의 평균변화율은 구간에 따라 달라져요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$f(x) = -3x + 5$에서 $x$의 값이 10에서 100까지 변할 때의 평균변화율은 무엇일까요?",
            choices: ["$-3$", "$3$", "$5$", "$-270$"],
            answer: 0,
            hints: ["일차함수는 어느 구간에서나 평균변화율이 같아요."],
            explain: "일차함수라 평균변화율은 늘 기울기 $-3$이에요. 직접 해도 $\\frac{(-295) - (-25)}{90} = \\frac{-270}{90} = -3$이에요. $-270$은 $\\Delta y$예요.",
          },
        },
      ],
    },
    {
      id: "negative-rate",
      title: "내려가면 음수",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSecantSlope",
          params: { fn: "down", a: 1, b: 4 },
          caption: "보라 막대가 아래로 향하면 평균변화율의 부호는 어떻게 되나요? A와 B의 높이를 같게 하면요?",
        },
        {
          type: "text",
          md: "$f(x) = -x^2 + 4x$에서 $x$가 1에서 4로 가면 높이는 3에서 0으로 **줄어요.** $\\Delta y = -3$이 음수라 평균변화율 $\\frac{-3}{3} = -1$도 음수, 주황 직선도 오른쪽 아래로 기울어요.\n\n두 점의 높이가 같으면 $\\Delta y = 0$이라 평균변화율은 0, 주황 직선은 가로로 누워요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "B를 A보다 왼쪽에 두어도($b < a$) 평균변화율은 같아요. $\\Delta x$와 $\\Delta y$의 부호가 함께 바뀌니까요. 하지만 **A와 B가 겹치면($\\Delta x = 0$) 0으로 나누게 되어 구할 수 없어요.**",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = -x^2 + 4x$에서 $x$의 값이 2에서 4까지 변할 때의 평균변화율은 얼마일까요?",
            answer: -2,
            hints: ["$f(2) = 4$, $f(4) = 0$이에요."],
            explain: "$\\frac{f(4) - f(2)}{4 - 2} = \\frac{0 - 4}{2} = -2$예요. 높이가 줄었으니 음수예요.",
          },
        },
      ],
    },
    {
      id: "with-h",
      title: "a에서 a + h까지",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSecantSlope",
          params: { fn: "sq", a: 1, b: 3, lock: ["a"] },
          caption: "A를 x = 1에 고정했어요. B를 1.5, 2, 3, 4로 옮기며 평균변화율을 적어 보세요. 어떤 규칙이 보이나요?",
        },
        {
          type: "text",
          md: "B의 $x$를 $1 + h$로 쓰면($h$ = 초록 막대의 길이) 평균변화율은 $h = 0.5$일 때 2.5, $h = 1$일 때 3, $h = 2$일 때 4, $h = 3$일 때 5예요. **늘 $2 + h$**예요. 식으로도 확인할 수 있어요.",
        },
        { type: "math", tex: "\\frac{(1 + h)^2 - 1^2}{h} = \\frac{2h + h^2}{h}" },
        { type: "math", tex: "= 2 + h \\quad (h \\ne 0)" },
        {
          type: "callout",
          tone: "idea",
          md: "$x$의 값이 $a$에서 $a + h$까지 변할 때의 평균변화율은 $\\frac{f(a + h) - f(a)}{h}$예요. 다음 시간에는 이 $h$를 0에 한없이 가깝게 줄여 봐요. 그러면 '구간의 평균'이 '한 순간의 빠르기'가 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^2$에서 $x$의 값이 3에서 3.1까지 변할 때의 평균변화율은 얼마일까요?",
            answer: 6.1,
            hints: ["$a = 3$일 때 평균변화율은 $\\frac{(3 + h)^2 - 9}{h} = 6 + h$예요."],
            explain: "$\\frac{3.1^2 - 3^2}{0.1} = \\frac{9.61 - 9}{0.1} = 6.1$이에요. $6 + h$에 $h = 0.1$을 넣은 것과 같아요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "평균변화율은 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'얼마나 빨리 변했나'를 나타내는 수라서 곳곳에 쓰여요. 평균 속력, 한 해 동안의 인구 증가 속도, 1주일 동안 주가가 하루 평균 얼마나 올랐나 같은 것이 모두 평균변화율이에요. 그리고 이 생각을 한 순간으로 좁히면 **미분**이 돼요.",
        },
      ],
      children: [
        {
          id: "why-speed-formula",
          question: "속력은 왜 거리를 시간으로 나눠요?",
          answer: [
            {
              type: "text",
              md: "속력은 '1초(또는 1시간) 동안 움직인 거리'예요. 2초에 40 m를 갔다면 1초당 몇 m인지 알려면 40을 2로 똑같이 나누면 돼요. 기준량(시간)에 대한 비교하는 양(거리)의 비율이에요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-slope",
      question: "평균변화율이 왜 직선의 기울기랑 같아요?",
      answer: [
        {
          type: "text",
          md: "두 점 A, B를 잇는 직선에서 가로로 $\\Delta x$만큼 갈 때 세로로 $\\Delta y$만큼 올라가요. 직선의 기울기는 바로 (세로 증가량) ÷ (가로 증가량)이니까, 평균변화율의 계산과 똑같아요.",
        },
      ],
      children: [
        {
          id: "why-slope-def",
          question: "직선의 기울기는 왜 그렇게 정해요?",
          answer: [
            {
              type: "text",
              md: "직선은 어디서 재도 가로 1만큼 갈 때 세로로 같은 만큼 변해요. 그 '가로 1당 세로 변화량'을 기울기라고 정했어요. 그래서 기울기 = (세로 증가량) ÷ (가로 증가량)이에요.",
            },
          ],
          leadsTo: "m2-slope",
        },
      ],
    },
    {
      id: "why-later-minus-earlier",
      question: "왜 꼭 나중 값에서 처음 값을 빼요?",
      answer: [
        {
          type: "text",
          md: "'증가량'은 얼마나 **늘었는지**를 재는 것이라 (나중) − (처음)이에요. 줄었으면 음수가 나와요. 순서를 바꿔 빼면 늘었는데 음수가 되어 뜻이 거꾸로 돼요. 단, $\\Delta x$와 $\\Delta y$를 **둘 다** 같은 순서로 빼기만 하면 나눈 값은 같아요.",
        },
      ],
      children: [
        {
          id: "why-negative-sub",
          question: "0 − 4처럼 작은 수에서 큰 수를 빼면 왜 음수예요?",
          answer: [
            {
              type: "text",
              md: "수직선에서 4에서 0으로 가려면 왼쪽으로 4칸 가야 해요. 그래서 '늘어난 양'이 −4, 곧 4만큼 줄었다는 뜻이에요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
    {
      id: "why-average",
      question: "평균 속력이 20이면 그동안 계속 초속 20 m로 떨어진 거예요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 공은 점점 빨라져요. 1초에서 2초까지는 평균 15, 2초에서 3초까지는 평균 25예요. 둘을 합쳐 2초로 나누면 20이에요. 평균은 '고르게 나눴을 때의 값'이라 구간 안의 어느 순간과도 다를 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-mean-like",
          question: "그럼 '평균'은 성적 평균이랑 같은 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "비슷해요. 성적 평균은 점수를 모두 더해 과목 수로 고르게 나눈 값이고, 평균 속력은 거리 전체를 시간으로 고르게 나눈 값이에요. 둘 다 '울퉁불퉁한 것을 평평하게 고른 값'이에요.",
            },
          ],
          leadsTo: "e6-average",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-rate",
      title: "평균변화율 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^2 + 1$에서 $x$의 값이 1에서 3까지 변할 때의 평균변화율은 얼마일까요?",
        answer: 4,
        hints: ["$f(1) = 2$, $f(3) = 10$이에요."],
        explain: "$\\frac{f(3) - f(1)}{3 - 1} = \\frac{10 - 2}{2} = 4$예요.",
      },
    },
    {
      id: "same-height",
      title: "같은 높이의 두 점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$f(x) = -x^2 + 4x$에서 $x$의 값이 1에서 3까지 변할 때의 평균변화율은 무엇일까요?",
        choices: ["$-2$", "$0$", "$2$", "$4$"],
        answer: 1,
        hints: ["$f(1)$과 $f(3)$을 계산해 봐요. 두 점의 높이는 어떤가요?"],
        explain: "$f(1) = 3$, $f(3) = 3$으로 높이가 같아 $\\Delta y = 0$이에요. 평균변화율은 $\\frac{0}{2} = 0$이고, 두 점을 잇는 직선은 가로로 누워 있어요.",
      },
    },
    {
      id: "move-b",
      title: "기울기 5 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = x^2$에서 A는 $x = 1$에 고정돼 있어요. B를 옮겨 $x$의 값이 1에서 B까지 변할 때의 평균변화율이 **5**가 되게 해 보세요.",
        widget: "H2LimitSecantSlope",
        params: { fn: "sq", a: 1, b: 2, lock: ["a"], range: [-1, 4] },
        goal: (s) => {
          const m = sec(s);
          return !!m && m.fn === "sq" && m.a === 1 && m.rate === 5;
        },
        hints: ["B를 옮기며 평균변화율이 어떻게 바뀌는지 봐요.", "A가 $x = 1$이면 평균변화율은 $\\frac{b^2 - 1}{b - 1} = b + 1$이에요."],
        explain: "$\\frac{b^2 - 1}{b - 1} = \\frac{(b - 1)(b + 1)}{b - 1} = b + 1 = 5$에서 $b = 4$예요. 두 점 $(1, 1)$, $(4, 16)$을 잇는 직선의 기울기가 $\\frac{15}{3} = 5$예요.",
      },
    },
    {
      id: "one-second",
      title: "평균 속력 초속 25 m인 1초",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "떨어지는 공 $s = 5t^2$에서 **1초 동안**의 평균 속력이 **초속 25 m**인 구간을 찾아 A, B를 놓아 보세요.",
        widget: "H2LimitSecantSlope",
        params: { fn: "fall", a: 1, b: 3 },
        goal: (s) => {
          const m = sec(s);
          return !!m && m.fn === "fall" && Math.abs(m.dx) === 1 && m.rate === 25;
        },
        hints: ["초록 막대(걸린 시간)를 1초로 맞추고, 구간을 옮겨 가며 평균 속력을 봐요.", "$t$에서 $t + 1$까지의 평균 속력은 $5(t + 1)^2 - 5t^2 = 10t + 5$예요."],
        explain: "$t$초에서 $t + 1$초까지 평균 속력은 $\\frac{5(t + 1)^2 - 5t^2}{1} = 10t + 5$예요. $10t + 5 = 25$에서 $t = 2$, 곧 2초에서 3초까지예요. $\\frac{45 - 20}{1} = 25$로 확인돼요.",
      },
    },
    {
      id: "boss-shrink-h",
      title: "h를 얼마나 줄일까",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "떨어지는 공 $s = 5t^2$에서 $t = 2$초부터 $t = 2 + h$초까지의 평균 속력이 초속 21 m였어요. $h$의 값은 얼마일까요? ($h > 0$)",
        answer: 0.2,
        hints: ["$\\frac{5(2 + h)^2 - 5 \\times 2^2}{h}$를 정리해요.", "$5(4 + 4h + h^2) - 20 = 20h + 5h^2$이에요."],
        explain: "$\\frac{5(2 + h)^2 - 20}{h} = \\frac{20h + 5h^2}{h} = 20 + 5h$예요. $20 + 5h = 21$에서 $h = 0.2$예요. $h$를 더 줄이면 평균 속력은 20에 가까워져요.",
      },
    },
    {
      id: "boss-flat-chord",
      title: "가로로 눕는 직선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^3 - 3x$에서 $x$의 값이 $-1$에서 $b$까지 변할 때의 평균변화율이 0이에요. $b > -1$일 때 $b$의 값은 얼마일까요?",
        answer: 2,
        hints: ["평균변화율이 0이면 $f(b) = f(-1)$이에요.", "$f(-1) = 2$이니 $b^3 - 3b - 2 = 0$이에요. $b = -1$을 넣으면 0이 되니 $(b + 1)$로 나눠 봐요."],
        explain: "$f(b) = f(-1) = 2$에서 $b^3 - 3b - 2 = 0$, 곧 $(b + 1)^2(b - 2) = 0$이에요. $b > -1$이니 $b = 2$예요. 실제로 $f(2) = 8 - 6 = 2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy" }],
      prop: { item: "calculator", label: "$40 \\div 2 = 20$" },
      lines: [
        { who: "minseo", text: "1초부터 재면 2초 동안 $40\\text{ m}$네. 1초에 평균 $20\\text{ m}$씩이었어." },
        { who: "harin", text: "처음 1초의 $5\\text{ m}$를 빼고 재야 했구나." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "점점 빨라졌는데, 고르게 나누면 $20$이라는 거지?" },
        { who: "doyun", text: "응. 그래프에서는 두\u00a0점을 잇는 직선의 기울기야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2AverageRateGhostBall" },
    tex: "\\frac{\\Delta y}{\\Delta x} = \\frac{f(b) - f(a)}{b - a}",
    line: "평균변화율은 $\\frac{\\Delta y}{\\Delta x}$, 곧 두 점을 잇는 직선의 기울기예요.",
  },
};

export default lesson;
