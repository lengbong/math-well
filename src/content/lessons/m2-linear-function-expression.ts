/**
 * 일차함수의 식 구하기와 활용(중2, 일차함수와 그래프).
 * 흐름: 기울기와 y절편 → 기울기와 한 점(y축까지 걸어가기) → 두 점 → 두 절편 → 실생활 예측.
 * 위젯: GraphPlotter(linear), LineEquationWalker(pointSlope / twoPoints), LineShiftIntercepts(intercepts)
 */
import type { Lesson } from "@/content/types";
import type { LineEquationWalkerState } from "@/widgets/LineEquationWalker";

const walk = (s: unknown): LineEquationWalkerState | null =>
  s && typeof s === "object" && "arrived" in s && "steps" in s ? (s as LineEquationWalkerState) : null;

/** 양초: 4분 뒤 22 cm, 10분 뒤 10 cm → y = −2x + 30 */
const CANDLE = {
  mode: "twoPoints",
  p: [4, 22],
  q: [10, 10],
  lock: ["p", "q"],
  view: [-1, 20, -3, 37],
  aspect: 0.72,
  snapY: 2,
  names: { x: "시간(분)", y: "길이(cm)" },
};

const lesson: Lesson = {
  conceptId: "m2-linear-function-expression",

  hook: {
    title: "양초는 처음에 얼마나 길었을까",
    comic: [
      {
        scene: "lab",
        narration: "과학 시간, 양초 실험",
        actors: [
          { who: "minseo", pose: "point" },
          { who: "doyun", mood: "worried" },
        ],
        lines: [
          { who: "minseo", text: "불을 붙이고 4분 뒤엔 22 cm, 10분 뒤엔 10 cm였어." },
          { who: "doyun", text: "앗, 처음 길이를 안 재고 불부터 붙였네." },
        ],
        prop: { item: "clock" },
      },
      {
        scene: "lab",
        actors: [
          { who: "junho", mood: "proud", pose: "point" },
          { who: "minseo", mood: "thinking" },
        ],
        lines: [
          { who: "junho", text: "6분에 12 cm 탔으니까 22에 12를 더하면 처음 길이야!" },
          { who: "minseo", text: "22 cm를 잰 건 불을 붙이고 4분 뒤였는데?" },
        ],
        prop: { item: "paper", label: "$22 + 12 = 34$" },
      },
      {
        scene: "lab",
        actors: [
          { who: "harin", mood: "thinking", pose: "think" },
          { who: "pago", pose: "peek" },
        ],
        lines: [
          { who: "harin", text: "안 잰 길이를 정말 알아낼 수 있을까?" },
          { who: "pago", text: "불을 붙인 0분에는 몇 cm였을까요?" },
        ],
      },
    ],
    md: "그래프의 두 점이 두 번 잰 길이예요. 점 P에서 $y$축(0분) 쪽으로 한 걸음씩 걸어가 보세요.",
    widget: { widget: "LineEquationWalker", params: CANDLE },
  },

  steps: [
    {
      id: "slope-and-intercept",
      title: "기울기와 y절편을 알 때",
      blocks: [
        {
          type: "text",
          md: "가장 쉬운 경우부터 봐요. 기울기가 $a$이고 $y$절편이 $b$인 직선을 그리는 일차함수의 식은 바로 $y = ax + b$예요. 슬라이더로 기울기와 $y$절편을 정하면 식이 곧바로 정해져요.",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { a: 1, b: 0, table: false },
          caption: "기울기가 −2이고 y절편이 3인 직선을 만들어 식을 읽어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "기울기가 $-2$이고 $y$절편이 $5$인 직선을 그래프로 하는 일차함수의 식은 무엇일까요?",
            choices: ["$y = 5x - 2$", "$y = -2x + 5$", "$y = -2x - 5$", "$y = 2x + 5$"],
            answer: 1,
            hints: ["$y = ax + b$에서 $a$가 기울기, $b$가 $y$절편이에요."],
            explain: "$a = -2$, $b = 5$를 넣으면 $y = -2x + 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차함수의 식을 구한다는 것은 $y = ax + b$의 **$a$(기울기)와 $b$($y$절편)**, 두 수를 찾는 일이에요. 주어진 조건이 달라져도 목표는 늘 이 두 수예요.",
        },
      ],
    },
    {
      id: "slope-and-point",
      title: "기울기와 한 점을 알 때",
      blocks: [
        {
          type: "text",
          md: "기울기가 2이고 점 P$(3, 4)$를 지나는 직선이에요. $y$절편은 아직 몰라요. 기울기가 2이니 **왼쪽으로 1칸 가면 아래로 2칸** 가요. '걸음 수'를 늘려 $y$축에 닿을 때까지 걸어가 보세요.",
        },
        {
          type: "widget",
          widget: "LineEquationWalker",
          params: { mode: "pointSlope", p: [3, 4], a: 2 },
          caption: "기울기나 점 P를 바꾼 뒤 다시 걸어가 보세요. y축에 닿은 곳의 y좌표가 무엇이 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `걸어간 것을 계산으로 하면 이래요. 기울기가 2이니 식은 $y = 2x + b$예요. 점 $(3, 4)$를 지나니 $x = 3$, $y = 4$를 넣으면

$4 = 2 \\times 3 + b$, $b = -2$

그래서 식은 $y = 2x - 2$예요. **기울기를 넣고, 점의 좌표를 넣어 $b$를 구해요.**`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "기울기가 3이고 점 $(2, 1)$을 지나는 직선을 그래프로 하는 일차함수의 식을 $y = 3x + b$라 할 때, $b$의 값은 얼마일까요?",
            answer: -5,
            hints: ["$x = 2$, $y = 1$을 식에 넣어요."],
            explain: "$1 = 3 \\times 2 + b$에서 $b = 1 - 6 = -5$예요. 식은 $y = 3x - 5$예요.",
          },
        },
      ],
    },
    {
      id: "two-points",
      title: "두 점을 알 때",
      blocks: [
        {
          type: "text",
          md: "이번에는 기울기도 주어지지 않았어요. 하지만 두 점이 있으면 기울기를 구할 수 있어요. 두 점 P, Q를 옮겨 보고, 기울기가 정해지면 다시 $y$축까지 걸어가 보세요.",
        },
        {
          type: "widget",
          widget: "LineEquationWalker",
          params: { mode: "twoPoints", p: [4, 3], q: [2, -1] },
          caption: "두 점을 정하면 직선이 몇 개 그려지나요?",
        },
        {
          type: "anim",
          anim: "M2CandleLine",
          caption: "도입의 양초예요. 두 번 잰 길이로 기울기와 처음 길이를 어떤 순서로 구하나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `서로 다른 두 점을 지나는 직선을 그래프로 하는 일차함수의 식은 두 단계로 구해요.

- ① 두 점으로 **기울기**를 구해요.
- ② 한 점의 좌표를 넣어 **$y$절편**을 구해요.`,
        },
        {
          type: "check",
          key: "two-points.3",
          question: {
            kind: "numeric",
            prompt: "두 점 $(1, 2)$, $(3, 8)$을 지나는 직선을 그래프로 하는 일차함수의 식에서 $y$절편은 얼마일까요?",
            answer: -1,
            hints: ["먼저 기울기 $\\frac{8 - 2}{3 - 1}$을 구해요.", "$y = 3x + b$에 점 $(1, 2)$를 넣어요."],
            explain: "기울기는 $\\frac{8 - 2}{3 - 1} = 3$이에요. $y = 3x + b$에 $(1, 2)$를 넣으면 $2 = 3 + b$, $b = -1$이에요. 식은 $y = 3x - 1$이고, $(3, 8)$을 넣어도 $8 = 9 - 1$로 맞아요.",
          },
        },
      ],
    },
    {
      id: "two-intercepts",
      title: "x절편과 y절편을 알 때",
      blocks: [
        {
          type: "text",
          md: "$x$절편이 $m$, $y$절편이 $n$이라는 것은 두 점 $(m, 0)$, $(0, n)$을 지난다는 말이에요. 두 점을 아는 경우와 같은데, $y$절편을 이미 알고 있으니 더 쉬워요. 두 축 위의 점을 옮기며 식을 살펴보세요.",
        },
        {
          type: "widget",
          widget: "LineShiftIntercepts",
          params: { mode: "intercepts", xi: 2, yi: 4 },
          caption: "x절편이 2, y절편이 4일 때 기울기는 얼마인가요? 두 절편으로 어떻게 계산할 수 있을까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x$절편이 4, $y$절편이 $-2$인 직선을 그래프로 하는 일차함수의 식에서 기울기는 얼마일까요?",
            answer: 0.5,
            hints: ["두 점 $(4, 0)$, $(0, -2)$를 지나요.", "$\\frac{-2 - 0}{0 - 4}$을 계산해요."],
            explain: "두 점 $(4, 0)$, $(0, -2)$를 지나니 기울기는 $\\frac{-2 - 0}{0 - 4} = \\frac{-2}{-4} = \\frac{1}{2}$이에요. 식은 $y = \\frac{1}{2}x - 2$예요.",
          },
        },
      ],
    },
    {
      id: "predict",
      title: "식으로 앞날을 예측하기",
      blocks: [
        {
          type: "text",
          md: "처음의 양초로 돌아가요. $y$축까지 걸어가 식을 완성하면 '시간(분)의 값' 슬라이더가 생겨요. 재지 않은 시각의 길이를 읽어 보세요. 양초는 언제 다 탈까요?",
        },
        {
          type: "widget",
          widget: "LineEquationWalker",
          params: { ...CANDLE, probe: true, probeX: 6, probeRange: [0, 16] },
          caption: "길이가 0이 되는 시간은 그래프에서 무엇에 해당하나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이 양초가 모두 타는 것은 불을 붙이고 몇 분 뒤일까요?",
            answer: 15,
            unit: "분",
            hints: ["식 $y = -2x + 30$에서 길이 $y$가 0이 되는 $x$를 구해요."],
            explain: "기울기는 $\\frac{10 - 22}{10 - 4} = -2$이고, $22 = -2 \\times 4 + b$에서 $b = 30$이에요. $y = -2x + 30$에 $y = 0$을 넣으면 $x = 15$예요. 처음 길이는 30 cm, 다 타는 데 15분이 걸려요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "식 $y = -2x + 30$에 $x = 20$을 넣으면 $y = -10$이 나와요. 하지만 길이가 $-10$ cm인 양초는 없어요. 실생활 문제에서는 **$x$가 뜻을 가지는 범위**(여기서는 0분부터 15분까지)를 함께 생각해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-determined",
      question: "왜 기울기와 점 하나만 있으면 직선이 딱 하나로 정해져요?",
      answer: [
        {
          type: "text",
          md: "점은 **어디에서 출발하는지**를, 기울기는 **어느 쪽으로 얼마나 기울여 가는지**를 정해 줘요. 출발점과 방향이 정해지면 길은 하나뿐이에요. 기울기만 알면 평행한 직선이 수없이 많고, 점 하나만 알면 그 점을 지나는 직선이 수없이 많아요.",
        },
      ],
      children: [
        {
          id: "why-two-points-one-line",
          question: "두 점을 지나는 직선은 정말 하나뿐이에요?",
          answer: [
            {
              type: "text",
              md: "네. 서로 다른 두 점을 지나는 직선은 오직 하나예요. 자를 두 점에 대면 자가 놓이는 방법이 한 가지뿐인 것과 같아요. 그래서 두 번만 재도 일차함수의 식이 하나로 정해져요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-substitute-point",
      question: "왜 점의 좌표를 식에 넣어도 돼요?",
      answer: [
        {
          type: "text",
          md: "그래프는 식을 참이 되게 하는 점 $(x, y)$를 모두 모은 것이에요. 그러니 '그래프가 점 $(3, 4)$를 지난다'는 말은 '$x = 3$, $y = 4$를 넣으면 식이 참이 된다'는 말과 같아요.",
        },
      ],
      children: [
        {
          id: "why-b-is-equation",
          question: "그럼 b를 구하는 건 방정식을 푸는 건가요?",
          answer: [
            {
              type: "text",
              md: "맞아요. $4 = 2 \\times 3 + b$는 $b$에 대한 일차방정식이에요. 6을 이항하면 $b = 4 - 6 = -2$예요. 위젯에서 $y$축까지 걸어간 것은 이 계산을 그림으로 한 것이에요.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-either-point",
      question: "두 점 가운데 어느 점을 넣어도 b가 같아요?",
      answer: [
        {
          type: "text",
          md: "네. 두 점 모두 같은 직선 위에 있으니까요. 두 점 $(1, 2)$, $(3, 8)$을 지나는 직선 $y = 3x + b$에서 $(1, 2)$를 넣으면 $2 = 3 + b$로 $b = -1$, $(3, 8)$을 넣어도 $8 = 9 + b$로 $b = -1$이에요. 계산이 쉬운 점을 골라 넣고, 다른 점으로 검산하면 좋아요.",
        },
      ],
      leadsTo: "m2-slope",
    },
    {
      id: "why-real-candle",
      question: "진짜 양초도 정확히 직선으로 줄어들어요?",
      answer: [
        {
          type: "text",
          md: "꼭 그렇지는 않아요. 문제에서는 '일정한 빠르기로 탄다'고 **가정**했어요. 일정한 빠르기로 변한다는 것은 $x$가 1 늘 때 $y$가 늘 같은 만큼 변한다는 뜻이고, 그러면 기울기가 일정한 일차함수가 돼요. 실제 변화가 이 가정에 가까울수록 예측도 잘 맞아요.",
        },
      ],
      children: [
        {
          id: "why-constant-rate-line",
          question: "일정하게 변하지 않으면 그래프가 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "직선이 아니라 꺾이거나 휘어진 그래프가 돼요. 빨리 변하는 구간은 가파르고, 천천히 변하는 구간은 완만해요. 그래프의 모양을 보고 변화의 빠르기를 읽는 연습을 중학교 1학년 때 했어요.",
            },
          ],
          leadsTo: "m1-graph-reading",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "slope-intercept-form",
      title: "기울기와 y절편으로",
      level: 1,
      question: {
        kind: "choice",
        prompt: "기울기가 4이고 $y$절편이 $-1$인 직선을 그래프로 하는 일차함수의 식은 무엇일까요?",
        choices: ["$y = -x + 4$", "$y = 4x + 1$", "$y = 4x - 1$", "$y = -4x - 1$"],
        answer: 2,
        hints: ["$y = ax + b$에 $a$와 $b$를 넣어요."],
        explain: "$a = 4$, $b = -1$이니 $y = 4x - 1$이에요.",
      },
    },
    {
      id: "point-slope-b",
      title: "한 점으로 b 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "기울기가 $-2$이고 점 $(1, 5)$를 지나는 직선의 $y$절편은 얼마일까요?",
        answer: 7,
        hints: ["$y = -2x + b$에 $x = 1$, $y = 5$를 넣어요."],
        explain: "$5 = -2 \\times 1 + b$에서 $b = 7$이에요. 식은 $y = -2x + 7$이에요.",
      },
    },
    {
      id: "walk-to-five",
      title: "y절편이 5가 되게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P$(2, 1)$은 고정되어 있어요. 기울기를 알맞게 정한 뒤 $y$축까지 걸어가서, **$y$절편이 5**인 직선을 완성해 보세요.",
        widget: "LineEquationWalker",
        params: { mode: "pointSlope", p: [2, 1], a: 1, lock: ["p"] },
        goal: (s) => {
          const g = walk(s);
          return !!g && g.arrived && g.b === 5 && g.slope === -2;
        },
        hints: ["P에서 $y$축까지는 왼쪽으로 2걸음이에요. 그동안 $y$가 1에서 5까지 올라가야 해요.", "왼쪽으로 갈 때 올라가려면 기울기의 부호는 무엇이어야 할까요?"],
        explain: "두 점 $(2, 1)$, $(0, 5)$를 지나야 하니 기울기는 $\\frac{5 - 1}{0 - 2} = -2$예요. 기울기를 $-2$로 놓고 왼쪽으로 두 걸음 걸으면 $(1, 3)$, $(0, 5)$에 닿아요. 식은 $y = -2x + 5$예요.",
      },
    },
    {
      id: "two-points-value",
      title: "두 점에서 함숫값까지",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 점 $(-2, 7)$, $(2, -1)$을 지나는 직선을 그래프로 하는 일차함수에서 $x = 5$일 때 $y$의 값은 얼마일까요?",
        answer: -7,
        hints: ["기울기를 구하고, 한 점을 넣어 $y$절편을 구해요.", "식 $y = -2x + 3$에 $x = 5$를 넣어요."],
        explain: "기울기는 $\\frac{-1 - 7}{2 - (-2)} = \\frac{-8}{4} = -2$예요. $y = -2x + b$에 $(2, -1)$을 넣으면 $-1 = -4 + b$, $b = 3$이에요. $y = -2x + 3$에 $x = 5$를 넣으면 $y = -7$이에요.",
      },
    },
    {
      id: "heating-water",
      title: "물 데우기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "온도가 20 ℃인 물을 데우면 온도가 1분에 6 ℃씩 일정하게 올라가요. 데우기 시작한 지 $x$분 뒤의 온도를 $y$ ℃라 할 때, 물의 온도가 80 ℃가 되는 것은 몇 분 뒤일까요?",
        answer: 10,
        unit: "분",
        hints: ["처음 온도가 $y$절편, 1분마다 오르는 온도가 기울기예요.", "$y = 6x + 20$에서 $y = 80$일 때의 $x$를 구해요."],
        explain: "$y = 6x + 20$이에요. $80 = 6x + 20$에서 $6x = 60$, $x = 10$이에요. 10분 뒤예요.",
      },
    },
    {
      id: "spring",
      title: "용수철저울",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "용수철에 추를 달면 용수철의 길이가 추의 무게에 따라 일정하게 늘어나요. 10 g짜리 추를 달았을 때 길이가 22 cm, 30 g짜리 추를 달았을 때 26 cm였어요. 용수철의 길이가 40 cm가 되는 것은 몇 g짜리 추를 달았을 때일까요?",
        answer: 100,
        unit: "g",
        hints: ["추의 무게를 $x$ g, 용수철의 길이를 $y$ cm라 하면 두 점 $(10, 22)$, $(30, 26)$을 지나요.", "기울기는 $\\frac{26 - 22}{30 - 10}$이에요. 그다음 $y$절편(추를 달지 않았을 때의 길이)을 구해요."],
        explain: "기울기는 $\\frac{26 - 22}{30 - 10} = \\frac{4}{20} = \\frac{1}{5}$이에요. $y = \\frac{1}{5}x + b$에 $(10, 22)$를 넣으면 $22 = 2 + b$, $b = 20$이에요. $y = \\frac{1}{5}x + 20$에 $y = 40$을 넣으면 $\\frac{1}{5}x = 20$, $x = 100$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "lab",
      actors: [
        { who: "junho", mood: "surprised", pose: "point" },
        { who: "doyun", mood: "happy" },
      ],
      lines: [
        { who: "junho", text: "22 cm는 4분 뒤였지! 6분이 아니라 4분만 거슬러 가면 돼." },
        { who: "doyun", text: "1분에 2 cm씩 타니까 4분이면 8 cm, 처음엔 30 cm야." },
      ],
      prop: { item: "paper", label: "$22 + 2 \\times 4 = 30$" },
    },
    {
      scene: "lab",
      actors: [
        { who: "harin", mood: "happy" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "harin", text: "두 점으로 기울기를 구하고, 한 점에서 거슬러 가면 식이 나오는구나." },
        { who: "pago", text: "두 점만 알아도 일차함수의 식을 구할 수 있어요." },
      ],
      prop: { item: "paper", label: "$y = -2x + 30$" },
    },
  ],

  summary: {
    picture: { anim: "M2CandleLine" },
    line: "두 점으로 기울기 $a$를 구하고, 한 점의 좌표를 넣어 $y$절편 $b$를 구해요.",
  },
};

export default lesson;
