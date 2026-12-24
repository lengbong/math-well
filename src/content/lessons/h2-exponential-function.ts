/**
 * 지수함수와 그 그래프(고2 대수, 지수함수와 로그함수).
 * 그림 언어: "한 칸마다 a배" 막대 계단. 파란 막대·곡선 = y = aˣ, 보라 화살 = ×a, 주황 점선 = 점근선, 초록 고리 = 지나야 할 점.
 * 흐름: 한 칸마다 2배(정수 x) → 칸 사이 채우기(실수 x, 곡선) → 밑 a에 따라 증가·감소 → 대칭이동 → 평행이동
 * 위젯: H2ExpFnGrowthBars
 */
import type { Lesson } from "@/content/types";
import type { H2ExpFnGrowthBarsState } from "@/widgets/H2ExpFnGrowthBars";

const bars = (s: unknown): H2ExpFnGrowthBarsState | null =>
  s && typeof s === "object" && "throughMarks" in s && "reflect" in s && "isExp" in s ? (s as H2ExpFnGrowthBarsState) : null;

const lesson: Lesson = {
  conceptId: "h2-exponential-function",

  hook: {
    title: "종이를 42번 접으면",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "surprised" }],
        prop: { item: "paper", label: "0.1mm" },
        lines: [
          { who: "doyun", text: "두께 0.1mm 종이는 접을 때마다 두께가 2배가 돼." },
          { who: "harin", text: "그럼 42번 접으면 얼마나 두꺼워져?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "junho", mood: "neutral" }],
        lines: [
          { who: "harin", text: "2배씩 42번이니까 $42 \\times 2 = 84$배. 겨우 8.4mm네!" },
          { who: "junho", text: "그렇게 얇다고? 직접 접어 볼게." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "worried" }],
        prop: { item: "paper", label: "3번 → 8겹" },
        lines: [
          { who: "junho", text: "세 번 접었더니 8겹이야. $3 \\times 2 = 6$이 아닌데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "접을 때마다 2배면, 42번 접은 두께는 몇 배일까?" },
        ],
      },
    ],
    md: `아래 막대는 접은 횟수마다의 두께예요(처음 두께를 1로). 한 칸 갈 때마다 막대가 어떻게 자라나요?`,
    widget: { widget: "H2ExpFnGrowthBars", params: { a: 2, bases: [2], curve: false, view: [-0.5, 3.5, -1, 9] } },
  },

  steps: [
    {
      id: "double-each-step",
      title: "한 칸마다 2배",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnGrowthBars",
          params: { a: 2, bases: [2], curve: false, view: [-3.5, 3.5, -1, 9] },
          caption: "파란 막대는 x가 한 칸 커질 때마다 몇 배가 되나요? 왼쪽으로 가면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "오른쪽으로 한 칸 갈 때마다 보라 화살 '×2'처럼 막대가 **2배**가 돼요. $x = 0$에서 높이가 1이니, $x = 3$에서는 1에 2를 세 번 곱한 $2^3 = 8$이에요.\n\n왼쪽으로 한 칸 가면 거꾸로 **반**이 돼요. $x = -1$에서 $\\frac{1}{2}$, $x = -2$에서 $\\frac{1}{4}$이에요. 지수의 확장에서 배운 $2^{-1} = \\frac{1}{2}$, $2^0 = 1$과 꼭 맞아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "지수함수",
          md: "$a > 0$, $a \\ne 1$일 때 $y = a^x$를 $a$를 **밑**으로 하는 **지수함수**라고 해요. $x$가 1만큼 커질 때마다 $y$는 $a$배가 돼요. 밑에 이런 조건이 붙는 까닭은 3단계에서 그림으로 봐요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "지수함수 $y = 2^x$에서 $x = -2$일 때 $y$의 값은 얼마일까요?",
            answer: 1 / 4,
            hints: ["$x = 0$에서 높이 1이에요. 왼쪽으로 한 칸 갈 때마다 반이 돼요.", "1의 반의 반이에요."],
            explain: "$2^{-2} = \\frac{1}{2^2} = \\frac{1}{4}$이에요. 막대로 보면 1 → $\\frac{1}{2}$ → $\\frac{1}{4}$로 두 번 반이 됐어요.",
          },
        },
      ],
    },
    {
      id: "fill-between",
      title: "칸 사이도 채우기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnGrowthBars",
          params: { a: 2, bases: [2], probe: true, probeX: 0.5, jumps: false, asymptote: true },
          caption: "x 슬라이더로 칸 사이(0.5, 1.5, −0.5 …)를 짚어 보세요. 파란 점은 어디에 놓이나요? x를 왼쪽 끝으로 보내면 높이는 얼마에 가까워지나요?",
        },
        {
          type: "anim",
          anim: "H2ExpFillBetween",
          caption: "반 칸, 반의반 칸에도 '한 칸마다 2배' 규칙이 지켜지게 막대를 채워 가요. 막대 끝이 어떤 모양이 되는지 보세요.",
        },
        {
          type: "check",
          key: "fill-between.3",
          question: {
            kind: "choice",
            prompt: "$2^{1.5}$의 값에 가장 가까운 것은 무엇일까요? (그림에서 $x = 1.5$를 짚어 보세요.)",
            choices: ["1.5", "2.83", "3", "4"],
            answer: 1,
            hints: ["$x = 1$에서 2, $x = 2$에서 4예요. 그 사이 어디쯤일까요?", "$2^{1.5} = 2^1 \\times 2^{0.5}$이에요."],
            explain: "$2^{1.5} = 2 \\times 2^{0.5} = 2\\sqrt{2} \\approx 2.83$이에요. 2와 4의 한가운데인 3보다 조금 작아요. 곡선이 두 막대 꼭대기 $(1, 2)$, $(2, 4)$를 잇는 직선보다 아래로 처져 있기 때문이에요.",
          },
        },
        {
          type: "text",
          md: "$x = 0.5$이면 $2^{0.5} = \\sqrt{2} \\approx 1.41$이에요. '반 칸'만큼 가면 1과 2 사이, 막대 꼭대기를 잇는 곡선 위에 놓여요. 지수가 실수 전체로 넓혀졌으니 **$x$에 어떤 실수를 넣어도** 값이 하나 정해져요.\n\n왼쪽으로 갈수록 높이는 반, 또 반이 되어 0에 끝없이 가까워지지만 **0이 되거나 음수가 되지는 않아요.** 그래서 곡선은 주황 점선인 $x$축에 닿지 않고 다가가기만 해요. 이런 직선을 **점근선**이라고 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = aˣ의 그래프",
          md: "정의역은 실수 전체, 치역은 양의 실수 전체 $\\{y \\mid y > 0\\}$이에요. 그래프는 늘 점 $(0, 1)$을 지나고, $x$축이 점근선이에요.",
        },
      ],
    },
    {
      id: "base-a",
      title: "밑 a를 바꾸면",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnGrowthBars",
          params: { a: 2, bases: [1 / 3, 1 / 2, 1, 2, 3] },
          caption: "밑 a를 3, 2, 1, 1/2, 1/3로 바꿔 보세요. 그래프가 오르막이 될 때와 내리막이 될 때는 언제인가요? 모든 그래프가 지나는 점이 있나요?",
        },
        {
          type: "text",
          md: "$a = 3$이면 한 칸마다 3배라 더 가파르게 올라가요. $a = \\frac{1}{2}$이면 한 칸마다 **반**이 되니 오른쪽으로 갈수록 내려가요.\n\n$a = 1$이면 몇 번 곱해도 1이라 그래프가 가로선이 돼요. 그래서 지수함수에서는 $a = 1$을 빼요. 그리고 $a$가 무엇이든 $a^0 = 1$이라 모든 그래프가 **점 $(0, 1)$**을 지나요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 1$이면 $x$가 커질 때 $y$도 커지는 **증가함수**, $0 < a < 1$이면 $x$가 커질 때 $y$는 작아지는 **감소함수**예요. 그래서 $a > 1$일 때 $x_1 < x_2 \\iff a^{x_1} < a^{x_2}$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $x$의 값이 커질 때 $y$의 값이 **작아지는** 함수는 무엇일까요?",
            choices: ["$y = 3^{x}$", "$y = \\left(\\frac{3}{2}\\right)^{x}$", "$y = \\left(\\frac{2}{5}\\right)^{x}$", "$y = \\left(\\frac{1}{2}\\right)^{-x}$"],
            answer: 2,
            hints: ["밑이 1보다 큰지 작은지 봐요.", "$\\left(\\frac{1}{2}\\right)^{-x}$는 지수의 성질로 $2^x$와 같아요."],
            explain: "$\\frac{2}{5}$는 0과 1 사이라 $y = \\left(\\frac{2}{5}\\right)^x$는 감소해요. $\\left(\\frac{1}{2}\\right)^{-x} = (2^{-1})^{-x} = 2^x$라 마지막 것은 증가해요.",
          },
        },
      ],
    },
    {
      id: "reflect",
      title: "거울에 비추기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnGrowthBars",
          params: { a: 2, bases: [2], reflect: true, jumps: false, view: [-3.5, 3.5, -8.8, 8.8] },
          caption: "'y축 대칭'을 고르면 어떤 식이 되나요? 오른쪽으로 한 칸 갈 때 몇 배가 되나요? 'x축 대칭'도 골라 보세요.",
        },
        {
          type: "text",
          md: "$y = 2^x$를 $y$축에 대하여 대칭이동하면 $x$ 자리에 $-x$가 들어가 $y = 2^{-x}$가 돼요. $2^{-x} = \\left(\\frac{1}{2}\\right)^x$이니, 오른쪽으로 한 칸마다 **반**이 되는 그래프예요.\n\n$x$축에 대하여 대칭이동하면 $y$ 자리에 $-y$가 들어가 $y = -2^x$, 막대가 아래로 뒤집혀요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = a^x$와 $y = \\left(\\frac{1}{a}\\right)^x$의 그래프는 **$y$축에 대하여 대칭**이에요. $y = a^x$와 $y = -a^x$는 $x$축에 대하여 대칭이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = 3^x$의 그래프를 **원점**에 대하여 대칭이동한 그래프의 식은 무엇일까요?",
            choices: ["$y = 3^{-x}$", "$y = -3^{x}$", "$y = -3^{-x}$", "$y = \\left(\\frac{1}{3}\\right)^{-x}$"],
            answer: 2,
            hints: ["원점 대칭은 $x$ 대신 $-x$, $y$ 대신 $-y$를 함께 넣어요.", "$-y = 3^{-x}$을 $y$에 대하여 정리해요."],
            explain: "$x$ 대신 $-x$, $y$ 대신 $-y$를 넣으면 $-y = 3^{-x}$, 곧 $y = -3^{-x}$예요. 위젯에서 '원점 대칭'을 골라 확인해 보세요.",
          },
        },
      ],
    },
    {
      id: "translate",
      title: "통째로 옮기기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnGrowthBars",
          params: { a: 2, bases: [2], shift: true, view: [-3.5, 4.5, -4, 9] },
          caption: "m과 n을 바꿔 보세요. 점 (0, 1)과 주황 점근선은 어디로 가나요? 막대는 이제 어디에서부터 재나요?",
        },
        {
          type: "text",
          md: "$y = 2^{x - m} + n$은 $y = 2^x$의 그래프를 $x$축 방향으로 $m$만큼, $y$축 방향으로 $n$만큼 평행이동한 것이에요. 점 $(0, 1)$은 $(m, 1 + n)$으로, 점근선 $y = 0$은 **$y = n$**으로 옮겨 가요.\n\n막대를 점근선에서부터 재면 여전히 한 칸마다 2배예요. 모양은 그대로고 자리만 바뀐 거예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = a^{x - m} + n$의 그래프: 점 $(m, 1 + n)$을 지나고, 점근선은 직선 $y = n$, 치역은 $\\{y \\mid y > n\\}$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $y = 2^{x - 1} + 3$의 그래프의 점근선이 직선 $y = p$이고, 그래프가 점 $(3, q)$를 지나요. $p + q$의 값은 얼마일까요?",
            answer: 10,
            hints: ["점근선은 $y = 2^x$의 점근선 $y = 0$을 위로 3만큼 옮긴 것이에요.", "$q = 2^{3 - 1} + 3$이에요."],
            explain: "점근선은 $y = 3$이니 $p = 3$, $q = 2^2 + 3 = 7$이에요. $p + q = 10$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "지수함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**일정한 비율로** 늘거나 주는 것은 모두 지수함수예요. 해마다 5%씩 이자가 붙는 예금($1.05^x$배), 일정한 시간마다 2배가 되는 세균, 일정한 시간마다 반으로 줄어드는 방사성 물질이 그래요. '한 칸마다 a배'라는 그림이 그대로 들어맞아요.",
        },
      ],
      children: [
        {
          id: "why-half-life",
          question: "반감기는 지수함수와 무슨 관계예요?",
          answer: [
            {
              type: "text",
              md: "반감기는 양이 반으로 줄어드는 데 걸리는 시간이에요. 탄소-14의 반감기는 약 5730년이라, 처음 양을 1로 하면 반감기를 $t$번 지난 뒤의 양은 $\\left(\\frac{1}{2}\\right)^t$이에요. 밑이 $\\frac{1}{2}$인 감소하는 지수함수죠. 남은 양을 재면 거꾸로 몇 년이 지났는지 알 수 있어요.",
            },
          ],
          leadsTo: "h2-rational-exponent",
        },
      ],
    },
    {
      id: "why-base-condition",
      question: "밑 a는 왜 양수이고 1이 아니어야 해요?",
      answer: [
        {
          type: "text",
          md: "$a = 1$이면 $1^x = 1$이라 늘 1인 상수함수예요. 한 칸마다 '1배'라 변하는 게 없어서 지수함수로 따로 다룰 까닭이 없어요.\n\n$a$가 음수이면 $(-2)^{\\frac{1}{2}}$처럼 실수로 정해지지 않는 값이 생겨요. 그래서 실수 지수는 밑이 양수일 때만 뜻을 정했어요.",
        },
      ],
      children: [
        {
          id: "why-negative-base",
          question: "(−8)의 세제곱근은 −2인데, (−8)^(1/3) = −2라고 하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "그렇게 정하면 지수법칙이 깨져요. $\\frac{1}{3} = \\frac{2}{6}$이니 $(-8)^{\\frac{2}{6}} = \\sqrt[6]{(-8)^2} = \\sqrt[6]{64} = 2$가 되어, 같은 수인데 값이 $-2$와 2로 갈려요. 그래서 유리수 지수 $a^{\\frac{m}{n}}$은 $a > 0$일 때만 정의해요.",
            },
          ],
          leadsTo: "h2-rational-exponent",
        },
      ],
    },
    {
      id: "why-never-zero",
      question: "그래프는 왜 x축에 닿지 않아요? 아주 왼쪽에서는 0이 되지 않아요?",
      answer: [
        {
          type: "text",
          md: "왼쪽으로 한 칸 갈 때마다 높이가 **반**이 돼요. 양수를 반으로 나누면 여전히 양수예요. 몇 번을 반으로 나눠도 0이 되지 않으니, 그래프는 $x$축에 끝없이 다가가기만 해요. $2^{-10} = \\frac{1}{1024}$처럼 아주 작아질 뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-asymptote-name",
          question: "점근선은 유리함수에서도 봤는데, 같은 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "네. 곡선이 한없이 가까워지는 직선을 점근선이라고 해요. $y = \\frac{1}{x}$이 $x$가 커질수록 $x$축에 다가가듯, $y = 2^x$은 $x$가 작아질수록 $x$축에 다가가요. 다만 지수함수의 점근선은 한쪽($x$가 작아지는 쪽)에만 있어요.",
            },
          ],
          leadsTo: "h1-rational-function",
        },
      ],
    },
    {
      id: "why-through-01",
      question: "왜 모든 지수함수의 그래프가 점 (0, 1)을 지나요?",
      answer: [
        {
          type: "text",
          md: "$x = 0$이면 '한 번도 곱하지 않은' 상태라 처음 높이 1 그대로예요. 식으로는 밑이 무엇이든 $a^0 = 1$이기 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-zero-exponent",
          question: "a의 0제곱은 왜 1이에요? 0이 아니고요?",
          answer: [
            {
              type: "text",
              md: "지수법칙 $a^m \\div a^n = a^{m - n}$이 늘 맞도록 정했어요. $a^3 \\div a^3$은 같은 수끼리 나눈 것이라 1인데, 지수법칙으로는 $a^{3 - 3} = a^0$이에요. 그러니 $a^0 = 1$이어야 해요. 막대로 보면 $x = 1$의 높이 $a$에서 한 칸 왼쪽으로 가며 $a$로 나눈 것이에요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-y-axis-mirror",
      question: "y = (1/2)ˣ은 왜 y = 2ˣ과 y축에 대하여 대칭이에요?",
      answer: [
        {
          type: "text",
          md: "$\\left(\\frac{1}{2}\\right)^x = 2^{-x}$이에요. 그래서 $y = 2^x$ 위의 점 $(p, q)$가 있으면, $x = -p$를 넣은 $\\left(\\frac{1}{2}\\right)^{-p} = 2^p = q$이니 점 $(-p, q)$가 $y = \\left(\\frac{1}{2}\\right)^x$ 위에 있어요. 좌우만 바뀐 점이에요.",
        },
      ],
      children: [
        {
          id: "why-reflect-rule",
          question: "y축 대칭이면 왜 x 대신 −x를 넣어요?",
          answer: [
            {
              type: "text",
              md: "$y$축에 대하여 대칭이동하면 점 $(x, y)$가 $(-x, y)$로 가요. 옮겨 간 점이 원래 식을 만족하려면 원래 식의 $x$ 자리에 $-x$를 넣어야 해요. 도형의 이동에서 배운 규칙이에요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-read-value",
      title: "막대 하나 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "지수함수 $y = 3^x$에서 $x = -1$일 때 $y$의 값은 얼마일까요?",
        answer: 1 / 3,
        hints: ["$x = 0$에서 1이에요.", "왼쪽으로 한 칸 가면 3으로 나눠요."],
        explain: "$3^{-1} = \\frac{1}{3}$이에요. 1에서 왼쪽으로 한 칸 가며 3으로 나눴어요.",
      },
    },
    {
      id: "hit-nine",
      title: "높이 9에 닿게",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "밑 $a$를 골라 $y = a^x$의 그래프가 초록 점 $(2, 9)$를 지나게 해 보세요.",
        widget: "H2ExpFnGrowthBars",
        params: { a: 2, bases: [1 / 2, 2, 3, 4], marks: [[2, 9]], view: [-2.5, 3.5, -1, 12] },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.throughMarks;
        },
        hints: ["$x = 2$는 1에서 오른쪽으로 두 칸이에요. 같은 수를 두 번 곱해 9가 되려면?", "$a \\times a = 9$인 양수 $a$예요."],
        explain: "$a^2 = 9$이고 $a > 0$이니 $a = 3$이에요. 막대가 1 → 3 → 9로 한 칸마다 3배가 돼요.",
      },
    },
    {
      id: "order-powers",
      title: "크기 줄 세우기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "세 수 $A = \\sqrt{2}$, $B = \\sqrt[3]{4}$, $C = 2^{0.8}$의 크기를 바르게 비교한 것은 무엇일까요?",
        choices: ["$A < B < C$", "$A < C < B$", "$B < A < C$", "$C < B < A$"],
        answer: 0,
        hints: ["세 수를 모두 밑이 2인 거듭제곱으로 나타내요.", "$y = 2^x$는 증가함수라 지수가 클수록 커요."],
        explain: "$A = 2^{\\frac{1}{2}}$, $B = 2^{\\frac{2}{3}}$, $C = 2^{0.8}$이고 $\\frac{1}{2} < \\frac{2}{3} < 0.8$이에요. $y = 2^x$는 증가함수이므로 $A < B < C$예요.",
      },
    },
    {
      id: "move-to-rings",
      title: "두 고리를 지나게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = 2^{x - m} + n$의 그래프가 초록 점 두 개 $(1, 0)$, $(3, 3)$을 모두 지나게 $m$과 $n$을 정해 보세요.",
        widget: "H2ExpFnGrowthBars",
        params: { a: 2, bases: [2], shift: true, jumps: false, marks: [[1, 0], [3, 3]], view: [-2.5, 4.5, -3, 6] },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.throughMarks;
        },
        hints: ["두 점은 오른쪽으로 2칸 떨어져 있어요. 점근선에서 잰 높이는 2칸 동안 $2 \\times 2 = 4$배가 돼요.", "점근선을 $y = n$이라 하면 $3 - n = 4(0 - n)$이에요."],
        explain: "점근선에서 잰 높이가 $0 - n$에서 $3 - n$으로 4배가 되니 $3 - n = -4n$, $n = -1$이에요. 그러면 $(1, 0)$은 점근선보다 1 높으니 $(0, 1)$이 옮겨 간 점이고 $m = 1$이에요. $y = 2^{x - 1} - 1$이에요.",
      },
    },
    {
      id: "boss-max-min",
      title: "닫힌 구간의 최댓값과 최솟값",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$-1 \\le x \\le 2$에서 함수 $y = \\left(\\frac{1}{3}\\right)^{x - 1} + k$의 최댓값이 10일 때, 최솟값은 얼마일까요? (단, $k$는 상수)",
        answer: 4 / 3,
        hints: ["밑이 $\\frac{1}{3}$이라 감소함수예요. 최댓값은 구간의 어느 끝에서 나올까요?", "$x = -1$에서 $\\left(\\frac{1}{3}\\right)^{-2} = 9$예요."],
        explain: "감소함수라 $x = -1$에서 최대, $x = 2$에서 최소예요. 최댓값 $\\left(\\frac{1}{3}\\right)^{-2} + k = 9 + k = 10$에서 $k = 1$이고, 최솟값은 $\\left(\\frac{1}{3}\\right)^{1} + 1 = \\frac{4}{3}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "2에 42를 곱하는 게 아니라 2를 42번 곱한 $2^{42}$배였어!" },
        { who: "minseo", text: "약 44만 km! 달까지 거리보다 두꺼워." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "junho", text: "접은 횟수가 $x$면 두께는 $2^{x}$배, 이게 지수함수구나." },
        { who: "harin", text: "한 칸마다 곱해지니 이렇게 빨리 커지는구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2ExpFillBetween" },
    tex: "y = a^{x} \\quad (a > 0,\\ a \\neq 1)",
    line: "x가 1 커질 때마다 y가 a배가 되는 함수예요. 그래프는 점 (0, 1)을 지나고 x축에 닿지 않아요.",
  },
};

export default lesson;
