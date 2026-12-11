/**
 * 정비례(중1, 좌표평면과 그래프). 2022 개정: '함수'라는 말 없이 정비례 관계로 다룬다.
 * 위젯: ProportionScaler(몇 배 실험), M1GraphStairs(정비례 계단), GraphPlotter(linear, b = 0 잠금)
 * 레슨 내내 한 그림: 정비례 = 같은 계단으로 올라가는 점들. 가로로 1칸(주황) 갈 때마다 세로로 a칸(파랑).
 * x는 늘 주황, y는 늘 파랑으로 말하고 칠한다.
 */
import type { Lesson } from "@/content/types";
import type { M1GraphStairsState } from "@/widgets/M1GraphStairs";

type Plot = { mode: string; a: number; b: number; throughMarks: boolean };
const plot = (s: unknown): Plot | null => (s && typeof s === "object" && "throughMarks" in s && "a" in s ? (s as Plot) : null);
const stairs = (s: unknown): M1GraphStairsState | null =>
  s && typeof s === "object" && "throughMarks" in s && "a" in s && !("mode" in s) ? (s as M1GraphStairsState) : null;

const MARBLE = { x: "구슬 수", xUnit: "개", y: "무게", yUnit: "g" };
/** y = ax 만 다루도록 b를 0에 잠근 GraphPlotter */
const LINE = { mode: "linear", b: 0, lock: ["b"], triangle: false, tableX: [-2, -1, 0, 1, 2] };

const lesson: Lesson = {
  conceptId: "m1-direct-proportion",

  hook: {
    title: "구슬 주머니의 무게",
    comic: [
      {
        scene: "lab",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo" }],
        prop: { item: "scale", label: "6 g" },
        lines: [
          { who: "doyun", text: "구슬 1개가 3 g이야. 주머니에 2개 넣으니 6 g!" },
          { who: "minseo", text: "구슬은 모두 무게가 똑같대." },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", pose: "point" }, { who: "minseo", mood: "surprised" }],
        prop: { item: "scale", label: "12 g" },
        lines: [
          { who: "junho", text: "2개 더 넣으면 무게도 2 g 늘겠지? 8 g!" },
          { who: "minseo", text: "어? 저울은 12 g인데? 6 g이나 늘었어." },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "harin", mood: "thinking" }, { who: "pago", pose: "peek" }],
        lines: [
          { who: "harin", text: "구슬은 2개 늘었는데, 무게는 왜 6 g이나 늘었지?" },
          { who: "pago", text: "구슬 수가 2배, 3배가 되면 무게는 어떻게 변할까요?" },
        ],
      },
    ],
    md: "아래에서 구슬 수를 ×2, ×3으로 바꿔 보며 무게가 몇 배가 되는지 짐작해 보세요.",
    widget: { widget: "ProportionScaler", params: { names: MARBLE, x: 1, ratio: false } },
  },

  steps: [
    {
      id: "double-triple",
      title: "2배, 3배가 되면 함께 2배, 3배",
      blocks: [
        {
          type: "text",
          md: "구슬 수(**주황**)를 ×2, ×3, ×½ 단추로 바꿔 보세요. 그때마다 무게(**파랑**)가 몇 배가 되는지 그래프 바로 아래 값 표시줄에 나타나요.",
        },
        {
          type: "widget",
          widget: "ProportionScaler",
          params: { names: MARBLE, x: 1, ratio: false },
          caption: "x를 2에서 6으로 바꾸면 y는 몇 배가 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "구슬이 2개일 때 무게는 6 g이에요. 구슬 수가 4배인 8개가 되면 무게는 몇 g일까요?",
            answer: 24,
            unit: "g",
            hints: ["구슬 수가 4배가 되면 무게도 몇 배가 될까요?", "6 g의 4배를 구해요."],
            explain: "구슬 수가 4배가 되면 무게도 4배가 돼요. $6 \\times 4 = 24$이니 24 g이에요. 구슬 하나가 3 g이니 $3 \\times 8 = 24$로 확인할 수도 있어요.",
          },
        },
        {
          type: "anim",
          anim: "M1MarbleStairs",
          caption: "구슬이 하나 늘 때마다 똑같은 계단이 하나씩 쌓여요. 구슬 수를 2배, 3배로 하면 계단이 어떻게 되는지 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "정비례",
          md: "구슬 수를 $x$개, 무게를 $y$ g이라 해요. 이처럼 두 변수 $x$, $y$에서 $x$의 값이 2배, 3배, 4배, …로 변함에 따라 $y$의 값도 2배, 3배, 4배, …로 변하는 관계가 있으면 **$y$는 $x$에 정비례한다**고 해요.",
        },
      ],
    },
    {
      id: "not-proportional",
      title: "함께 늘어난다고 다 정비례일까?",
      blocks: [
        {
          type: "text",
          md: "형은 나보다 늘 2살 많아요. 내 나이가 늘면 형의 나이도 함께 늘어나요. 그럼 정비례일까요? 아래에서 내 나이(**주황**)에 ×2를 눌러 형의 나이(**파랑**)도 2배가 되는지 보세요.",
        },
        {
          type: "widget",
          widget: "ProportionScaler",
          params: { rules: [{ kind: "times", k: 3 }, { kind: "plus", k: 2 }], rule: 1, x: 2, ratio: false },
          caption: "내 나이를 x살, 형의 나이를 y살이라 하면 y = x + 2예요. x를 2배로 하면 y도 2배가 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = x + 2$에서 $x$가 2에서 4로 2배가 될 때, $y$는 어떻게 될까요?",
            choices: ["4에서 8로 2배가 돼요", "4에서 6으로, 2배가 아니에요", "4에서 4로 그대로예요", "2에서 4로 2배가 돼요"],
            answer: 1,
            hints: ["$x = 2$일 때와 $x = 4$일 때 $y$의 값을 각각 구해 봐요."],
            explain: "$x = 2$이면 $y = 4$, $x = 4$이면 $y = 6$이에요. $6 \\div 4 = \\frac{3}{2}$이니 $y$는 $\\frac{3}{2}$배가 됐어요. 2배가 아니므로 $y = x + 2$는 정비례가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "\"하나가 늘면 다른 것도 늘어난다\"만으로는 정비례라고 할 수 없어요. **몇 배가 되는지**를 확인해야 해요. $x$가 2배일 때 $y$도 꼭 2배여야 정비례예요.",
        },
      ],
    },
    {
      id: "y-equals-ax",
      title: "식으로 쓰면 y = ax",
      blocks: [
        {
          type: "text",
          md: "이번에는 표 맨 아래 줄 **$y \\div x$**를 보면서 $x$를 여러 번 바꿔 보세요. 두 규칙에서 이 값이 어떻게 다른가요?",
        },
        {
          type: "widget",
          widget: "ProportionScaler",
          params: { rules: [{ kind: "times", k: 3 }, { kind: "plus", k: 2 }], x: 1 },
          caption: "y = 3x에서 y ÷ x는 늘 얼마인가요? y = x + 2에서는요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `$y$가 $x$에 정비례하면 $x$와 $y$ 사이의 관계를 식으로 나타낼 수 있어요.

$y = ax$ $(a \\neq 0)$

이때 $x \\neq 0$이면 $\\frac{y}{x}$의 값은 늘 $a$로 **일정**해요. 거꾸로 $\\frac{y}{x}$의 값이 일정하면 $y$는 $x$에 정비례해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$y$가 $x$에 정비례하고, $x = 4$일 때 $y = 20$이에요. $x = 7$일 때 $y$의 값은 얼마일까요?",
            answer: 35,
            hints: ["$y = ax$에 $x = 4$, $y = 20$을 넣어 $a$를 먼저 구해요.", "$\\frac{y}{x} = \\frac{20}{4}$이 늘 일정해요."],
            explain: "$\\frac{20}{4} = 5$이니 $a = 5$, 곧 $y = 5x$예요. $x = 7$이면 $y = 5 \\times 7 = 35$예요.",
          },
        },
      ],
    },
    {
      id: "points-in-a-line",
      title: "점들이 한 줄로 늘어선다",
      blocks: [
        {
          type: "text",
          md: "$x$를 1부터 8까지 여러 값으로 바꿔 점을 많이 모은 뒤 '점 잇기'를 켜 보세요. 점선은 $x = 0$일 때의 점까지 이어 줘요.",
        },
        {
          type: "widget",
          widget: "ProportionScaler",
          params: { rules: [{ kind: "times", k: 3 }, { kind: "plus", k: 2 }], x: 1, ratio: false },
          caption: "y = 3x의 점들을 이으면 어디를 지나나요? y = x + 2와 비교해 보세요.",
        },
        {
          type: "text",
          md: "왜 한 줄로 설까요? 이웃한 점끼리 **계단**으로 이어 보면 보여요. 아래는 $y = 2x$의 점들이에요. $x$에 음수도 넣어 왼쪽까지 점을 찍었어요.",
        },
        {
          type: "widget",
          widget: "M1GraphStairs",
          params: { a: 2, lock: true },
          caption: "주황 계단(가로)과 파란 계단(세로)의 길이가 어디서나 같나요? 계단이 x = 0에서 어느 점을 밟나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "정비례 $y = 2x$에서는 가로로 **1칸**(주황) 갈 때마다 세로로 늘 **2칸**(파랑)씩 가요. 계단이 모두 똑같으니 점들이 **한 줄**로 서고, $x = 0$이면 $y = 2 \\times 0 = 0$이라 계단이 **원점**을 밟아요. 점 사이의 $x$(0.5, 1.5, …)도 넣으며 $x$의 값의 범위를 **수 전체**로 넓히면 점이 빈틈없이 이어져, 그래프는 **원점을 지나는 직선**이 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "정비례 관계 $y = 5x$의 그래프 위에서 $x$가 1만큼 커질 때마다 $y$는 얼마만큼씩 커질까요?",
            answer: 5,
            hints: ["계단으로 생각해요. 가로로 1칸 가면 세로로 몇 칸 갈까요?", "$x = 1$일 때와 $x = 2$일 때의 $y$를 비교해 봐요."],
            explain: "$x = 1$이면 $y = 5$, $x = 2$이면 $y = 10$이에요. 가로로 1칸 갈 때마다 세로로 늘 **5칸**씩, 똑같은 계단이에요.",
          },
        },
      ],
    },
    {
      id: "sign-and-size-of-a",
      title: "a에 따라 달라지는 직선",
      blocks: [
        {
          type: "text",
          md: "이번에는 계단 높이 $a$를 직접 바꿔 보세요. 파란 점을 위아래로 끌거나 슬라이더를 움직여, $a$를 큰 수, 작은 수, 그리고 **음수**로도 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "M1GraphStairs",
          params: { a: 1, line: true, table: false },
          caption: "a가 음수가 되면 파란 계단은 어느 쪽으로 가나요? 직선은 어느 사분면을 지나나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `정비례 관계 $y = ax$의 그래프는

- $a > 0$이면 계단이 올라가서 오른쪽 위로 향하는 직선이고, 제1사분면과 제3사분면을 지나요. $x$의 값이 커지면 $y$의 값도 커져요.
- $a < 0$이면 계단이 내려가서 오른쪽 아래로 향하는 직선이고, 제2사분면과 제4사분면을 지나요. $x$의 값이 커지면 $y$의 값은 작아져요.
- $a$의 절댓값이 클수록 계단이 높아서(가팔라서) 직선은 $y$축에 가까워져요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "계단 높이를 바꿔 초록 고리의 점 $(2, 6)$을 지나는 정비례 그래프를 만들어 보세요.",
            widget: "M1GraphStairs",
            params: { a: 1, line: true, table: false, marks: [[2, 6]] },
            goal: (s) => {
              const g = stairs(s);
              return !!g && g.throughMarks && g.a === 3;
            },
            hints: ["원점에서 가로로 2칸 가는 동안 세로로 6칸 올라가야 해요. 계단은 2개예요.", "계단 2개로 6칸을 올라가려면 계단 하나의 높이는 몇 칸일까요?"],
            explain: "가로 2칸에 세로 6칸이니 계단 하나의 높이는 $6 \\div 2 = 3$, 곧 $a = 3$이에요. 식으로는 $6 = a \\times 2$에서 $a = 3$이고, $y = 3x$의 그래프는 원점과 점 $(2, 6)$을 지나요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "정비례는 어디에 써요? 왜 배워요?",
      answer: [
        {
          type: "text",
          md: "물건 값(개수 × 한 개 값), 일정한 빠르기로 간 거리(시간 × 1시간에 가는 거리), 수도에서 받은 물(시간 × 1분에 나오는 양)처럼 **'하나에 얼마'가 정해진 상황**은 모두 정비례예요. $y = ax$ 하나만 알면 표를 끝없이 만들지 않아도 어떤 $x$에서든 $y$를 바로 구하고, 거꾸로 $y$에서 $x$도 구할 수 있어요. 중학교 2학년에 배우는 일차함수도 이 직선에서 출발해요.",
        },
      ],
    },
    {
      id: "why-through-origin",
      question: "왜 정비례 그래프는 꼭 원점을 지나요?",
      answer: [
        {
          type: "text",
          md: "$y = ax$에 $x = 0$을 넣으면 $y = a \\times 0 = 0$이에요. 그래서 점 $(0, 0)$, 곧 원점이 늘 그래프 위에 있어요. 구슬이 0개이면 무게도 0 g인 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-plus-misses-origin",
          question: "그럼 y = x + 2의 직선은 어디를 지나요?",
          answer: [
            {
              type: "text",
              md: "$x = 0$을 넣으면 $y = 2$예요. 그래서 원점이 아니라 점 $(0, 2)$를 지나요. 직선 그래프라도 원점을 지나지 않으면 정비례가 아니에요. 위젯에서 '점 잇기'를 켜면 빨간 고리로 이 점이 보여요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-plus-not",
      question: "y = x + 2도 같이 늘어나는데 왜 정비례가 아니에요?",
      answer: [
        {
          type: "text",
          md: "정비례는 '같이 늘어남'이 아니라 '**같은 배수로** 변함'이에요. $y = x + 2$에서 $x$가 1에서 2로 2배가 되면 $y$는 3에서 4로 $\\frac{4}{3}$배밖에 안 돼요. 늘 2를 **더하는** 관계라서, 곱해서 몇 배가 되는 관계와 달라요.",
        },
      ],
      children: [
        {
          id: "why-ratio-view",
          question: "비로 보면 어떻게 달라요?",
          answer: [
            {
              type: "text",
              md: "정비례에서는 $x : y$의 비율이 늘 같아요. $y = 3x$이면 $1 : 3 = 2 : 6 = 4 : 12$처럼요. 그래서 비례식을 세워 모르는 값을 구할 수 있어요. $y = x + 2$에서는 $1 : 3$과 $2 : 4$의 비율이 달라서 비례식이 성립하지 않아요.",
            },
          ],
          leadsTo: "e6-proportion",
        },
      ],
    },
    {
      id: "why-negative-a",
      question: "a가 음수이면 y가 작아지는데, 그래도 정비례예요?",
      answer: [
        {
          type: "text",
          md: "네. 정비례의 뜻은 '$x$가 2배, 3배가 되면 $y$도 2배, 3배'예요. $y = -2x$에서 $x$가 1에서 2로 2배가 되면 $y$는 $-2$에서 $-4$로 **2배**가 돼요. 값은 작아졌지만 2배인 것은 맞아요.",
        },
      ],
      children: [
        {
          id: "why-minus-times",
          question: "−2의 2배가 왜 −4예요?",
          answer: [
            {
              type: "text",
              md: "$(-2) \\times 2 = -4$예요. 음수에 양수 2를 곱하면 절댓값은 2배가 되고 부호는 그대로 음수예요. 수직선에서 원점의 왼쪽으로 2만큼 간 것을 두 번 하면 왼쪽으로 4만큼 간 셈이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-ratio-constant",
      question: "왜 y ÷ x가 일정하면 정비례예요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{y}{x}$가 늘 $a$라는 것은 $y$가 언제나 $x$의 $a$배라는 뜻이에요. 곧 $y = ax$예요. 그러면 $x$를 2배로 하면 $a \\times (2x) = 2 \\times (ax)$이니 $y$도 2배가 돼요.",
        },
      ],
      children: [
        {
          id: "why-letter-a",
          question: "a처럼 문자를 쓰는 게 왜 편해요?",
          answer: [
            {
              type: "text",
              md: "구슬 하나가 3 g이든 5 g이든, '하나의 무게 × 개수'라는 규칙은 같아요. 그 공통된 모양을 문자 $a$로 한 번에 쓴 것이 $y = ax$예요. $a$에 3을 넣으면 $y = 3x$, 5를 넣으면 $y = 5x$가 돼요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
    {
      id: "why-steeper",
      question: "a가 클수록 왜 직선이 y축에 가까워져요?",
      answer: [
        {
          type: "text",
          md: "$x$가 1만큼 늘 때 $y$는 $a$만큼 늘어요. 계단으로 보면 가로 1칸마다 세로 $a$칸이에요. $a$가 클수록 오른쪽으로 조금만 가도 위로 많이 올라가니 직선이 가파르게 서서 $y$축 쪽으로 다가가요. $a$가 음수일 때도 절댓값이 클수록 아래로 빠르게 내려가서 가팔라져요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-proportional",
      title: "정비례를 찾아라",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 $y$가 $x$에 정비례하는 것은 무엇일까요?",
        choices: ["$y = x + 4$", "$y = 4x$", "$y = 4 - x$", "$y = x \\times x$"],
        answer: 1,
        hints: ["$x$를 1에서 2로 2배 했을 때 $y$도 2배가 되는지 각각 확인해 봐요."],
        explain: "$y = 4x$는 $y = ax$ 꼴이에요. $x$가 1에서 2가 되면 $y$는 4에서 8로 2배가 돼요. 나머지는 $x$가 2배일 때 $y$가 2배가 되지 않아요.",
      },
    },
    {
      id: "find-y",
      title: "y의 값 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$y$가 $x$에 정비례하고, $x = 3$일 때 $y = 12$예요. $x = 5$일 때 $y$의 값은 얼마일까요?",
        answer: 20,
        hints: ["$\\frac{y}{x}$의 값을 먼저 구해 봐요."],
        explain: "$\\frac{12}{3} = 4$이니 $y = 4x$예요. $x = 5$이면 $y = 20$이에요.",
      },
    },
    {
      id: "through-negative-point",
      title: "제2사분면의 점을 지나는 직선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "초록 고리의 점 $(-2, 3)$을 지나는 정비례 그래프를 만들어 보세요.",
        widget: "GraphPlotter",
        params: { ...LINE, a: 1, marks: [[-2, 3]] },
        goal: (s) => {
          const g = plot(s);
          return !!g && g.throughMarks && g.b === 0;
        },
        hints: ["점 $(-2, 3)$은 제2사분면에 있어요. $a$는 양수일까요, 음수일까요?", "$3 = a \\times (-2)$를 만족하는 $a$를 찾아요. 분수나 소수일 수도 있어요."],
        explain: "$3 = a \\times (-2)$이니 $a = -\\frac{3}{2}$예요. $y = -\\frac{3}{2}x$의 그래프는 오른쪽 아래로 향하고 제2사분면과 제4사분면을 지나요.",
      },
    },
    {
      id: "faucet-time",
      title: "물통을 채우는 시간",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "1분에 4 L씩 물이 나오는 수도로 빈 물통에 물을 받아요. $x$분 동안 받은 물의 양을 $y$ L라 할 때, 물 60 L를 받는 데 몇 분이 걸릴까요?",
        answer: 15,
        unit: "분",
        hints: ["$x$와 $y$ 사이의 관계를 식으로 나타내 봐요.", "$y = 4x$에서 $y = 60$일 때의 $x$를 구해요."],
        explain: "$y = 4x$이고, $60 = 4 \\times x$이니 $x = 15$예요. 15분이 걸려요.",
      },
    },
    {
      id: "point-on-graph",
      title: "그래프 위의 점",
      level: 3,
      question: {
        kind: "choice",
        prompt: "정비례 관계 $y = ax$의 그래프가 점 $(3, -6)$을 지나요. 다음 중 이 그래프 위에 있는 점은 무엇일까요?",
        choices: ["$(2, 4)$", "$(-1, 2)$", "$(-2, -4)$", "$(1, 2)$"],
        answer: 1,
        hints: ["먼저 $-6 = a \\times 3$에서 $a$를 구해요.", "구한 식에 각 점의 $x$좌표를 넣어 $y$좌표가 맞는지 봐요."],
        explain: "$a = -2$이니 $y = -2x$예요. $x = -1$이면 $y = 2$이므로 $(-1, 2)$가 그래프 위에 있어요. 나머지 점은 $y$좌표가 맞지 않아요.",
      },
    },
    {
      id: "find-x",
      title: "거꾸로 x 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$y$가 $x$에 정비례하고, 그래프가 점 $(-4, 6)$을 지나요. $y = -9$일 때 $x$의 값은 얼마일까요?",
        answer: 6,
        hints: ["$\\frac{y}{x} = \\frac{6}{-4}$로 $a$를 구해요.", "$-9 = a \\times x$에서 $x$를 구해요. 부호에 주의해요."],
        explain: "$a = \\frac{6}{-4} = -\\frac{3}{2}$이니 $y = -\\frac{3}{2}x$예요. $-9 = -\\frac{3}{2}x$에서 $x = 6$이에요. 점 $(6, -9)$는 제4사분면에 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "lab",
      actors: [
        { who: "junho", mood: "surprised" },
        { who: "harin", mood: "happy" },
      ],
      lines: [
        { who: "junho", text: "구슬 2개를 더 넣으면 3 g짜리가 2개, 6 g이 늘어나는 거였어!" },
        { who: "harin", text: "구슬이 2배면 무게도 2배, 3배면 무게도 3배구나." },
      ],
      prop: { item: "scale", label: "12 g" },
    },
    {
      scene: "lab",
      actors: [
        { who: "minseo", mood: "happy" },
        { who: "pago", mood: "proud", pose: "point" },
      ],
      lines: [
        { who: "minseo", text: "6 g짜리 계단 덩어리를 2번, 3번 이어 붙인 셈이야." },
        { who: "pago", text: "$x$가 2배, 3배가 될 때 $y$도 2배, 3배가 되면 정비례예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M1MarbleStairs" },
    tex: "y = ax \\quad (a \\neq 0)",
    line: "$x$가 2배, 3배가 될 때 $y$도 2배, 3배가 되는 관계가 정비례예요.",
  },
};

export default lesson;
