/**
 * 반비례(중1, 좌표평면과 그래프). 2022 개정: '함수'라는 말 없이 반비례 관계로 다룬다.
 * 위젯: ConstantAreaRect(넓이가 일정한 직사각형), GraphPlotter(inverse)
 * 레슨 내내 한 그림: 반비례 = 넓이가 같은 직사각형(1 × 1 칸 12개를 모양만 바꿔 늘어놓기).
 * 가로(x)는 늘 주황, 세로(y)는 늘 파랑으로 말하고 칠한다. 정비례 레슨과 같은 색 약속이다.
 */
import type { Lesson } from "@/content/types";
import type { ConstantAreaRectState } from "@/widgets/ConstantAreaRect";

const rect = (s: unknown): ConstantAreaRectState | null =>
  s && typeof s === "object" && "keep" in s && "product" in s ? (s as ConstantAreaRectState) : null;
type Plot = { mode: string; a: number; throughMarks: boolean };
const plot = (s: unknown): Plot | null => (s && typeof s === "object" && "throughMarks" in s && "a" in s ? (s as Plot) : null);

const lesson: Lesson = {
  conceptId: "m1-inverse-proportion",

  hook: {
    title: "넓이가 12인 텃밭",
    comic: [
      {
        scene: "outdoors",
        narration: "학교 옥상 텃밭",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo" }],
        prop: { item: "paper", label: "2 m × 6 m" },
        lines: [
          { who: "doyun", text: "텃밭 넓이는 12 m²로 정해졌대. 모양은 마음대로래." },
          { who: "minseo", text: "지금 설계도는 가로 2 m, 세로 6 m야. 좀 길쭉하네." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", pose: "point" }, { who: "minseo", mood: "surprised" }],
        prop: { item: "paper", label: "4 m × 4 m" },
        lines: [
          { who: "junho", text: "가로를 2 m 늘리고 세로를 2 m 줄이면 되지! 4 m, 4 m!" },
          { who: "minseo", text: "$4 \\times 4 = 16$이라서 넓이가 16 m²야. 12 m²가 아니야." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking" }, { who: "pago", pose: "peek" }],
        lines: [
          { who: "harin", text: "늘린 만큼 줄였는데 왜 넓이가 달라져?" },
          { who: "pago", text: "가로가 2배가 되면, 세로는 몇 배여야 넓이가 그대로일까요?" },
        ],
      },
    ],
    md: "아래 직사각형의 꼭짓점을 끌어 넓이가 12인 여러 모양을 만들어 보세요. **주황 변**이 가로, **파란 변**이 세로이고, 모눈 한 칸이 1 m²예요.",
    widget: { widget: "ConstantAreaRect", params: { total: 12, x: 2, unit: "m", trail: false } },
  },

  steps: [
    {
      id: "double-half",
      title: "가로가 2배이면 세로는 ½배",
      blocks: [
        {
          type: "text",
          md: "꼭짓점을 끌면 넓이 12를 지키면서 가로(**주황**)와 세로(**파랑**)가 바뀌어요. 한 번 끌 때마다 가로와 세로가 각각 몇 배가 되었는지 값 표시줄에 나와요.",
        },
        {
          type: "widget",
          widget: "ConstantAreaRect",
          params: { total: 12, x: 2, trail: false },
          caption: "가로를 2에서 4로, 2에서 6으로 늘려 보세요. 세로는 몇 배가 되나요?",
        },
        {
          type: "anim",
          anim: "M1TwelveTiles",
          caption: "칸 12개를 자르고 옆에 붙여 모양만 바꿔요. 가로가 2배, 3배가 될 때 세로가 몇 배가 되는지 보세요.",
        },
        {
          type: "check",
          key: "double-half.2",
          question: {
            kind: "numeric",
            prompt: "넓이가 12 cm²인 직사각형의 가로가 2 cm일 때 세로는 6 cm예요. 가로가 4배인 8 cm가 되면 세로는 몇 cm일까요?",
            answer: 1.5,
            unit: "cm",
            hints: ["가로가 4배가 되면 세로는 몇 배가 될까요?", "6 cm의 $\\frac{1}{4}$배를 구해요."],
            explain: "가로가 4배가 되면 세로는 $\\frac{1}{4}$배가 돼요. $6 \\times \\frac{1}{4} = 1.5$이니 1.5 cm예요. $8 \\times 1.5 = 12$로 넓이도 그대로예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "반비례",
          md: "두 변수 $x$, $y$에서 $x$의 값이 2배, 3배, 4배, …로 변함에 따라 $y$의 값은 $\\frac{1}{2}$배, $\\frac{1}{3}$배, $\\frac{1}{4}$배, …로 변하는 관계가 있으면 **$y$는 $x$에 반비례한다**고 해요.",
        },
      ],
    },
    {
      id: "product-constant",
      title: "곱이 일정하다: y = a/x",
      blocks: [
        {
          type: "widget",
          widget: "ConstantAreaRect",
          params: { total: 12, x: 3 },
          caption: "가로가 1이 되면 세로는 얼마인가요? 가로를 12까지 늘리면요? 어떤 모양이든 가로 × 세로는 얼마인가요?",
        },
        {
          type: "text",
          md: "모양이 아무리 바뀌어도 칸 수는 12칸이에요. 가로를 $x$, 세로를 $y$라 하면 늘 $x \\times y = 12$, 곧 세로는 $y = \\frac{12}{x}$예요. '곡선 보기'를 켜면 꼭짓점이 늘 이 곡선 위에 있는 것을 볼 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: `$y$가 $x$에 반비례하면 $x$와 $y$ 사이의 관계를 식으로 나타낼 수 있어요.

$y = \\frac{a}{x}$ $(a \\neq 0)$

이때 $x$와 $y$의 **곱 $xy$는 늘 $a$로 일정**해요. 거꾸로 $xy$의 값이 일정하면 $y$는 $x$에 반비례해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$y$가 $x$에 반비례하고, $x = 3$일 때 $y = 8$이에요. $x = 6$일 때 $y$의 값은 얼마일까요?",
            answer: 4,
            hints: ["$xy$의 값이 일정해요. $3 \\times 8$을 먼저 구해요.", "$6 \\times y = 24$를 만족하는 $y$를 찾아요."],
            explain: "$a = xy = 3 \\times 8 = 24$이니 $y = \\frac{24}{x}$예요. $x = 6$이면 $y = \\frac{24}{6} = 4$예요. $x$가 2배가 되어 $y$는 $\\frac{1}{2}$배가 된 것과도 맞아요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "톱니가 24개인 톱니바퀴 A와 톱니가 $x$개인 톱니바퀴 B가 맞물려 돌아요. A가 5바퀴 도는 동안 B가 $y$바퀴 돈다면, B의 톱니가 40개일 때 B는 몇 바퀴 돌까요?",
            answer: 3,
            unit: "바퀴",
            hints: ["A가 5바퀴 도는 동안 맞물린 톱니는 모두 몇 개일까요?", "맞물린 톱니 수는 B에서도 같아요: $x \\times y = 24 \\times 5$"],
            explain: "맞물려 지나간 톱니 수는 $24 \\times 5 = 120$개로 같아요. 그래서 $xy = 120$, 곧 $y = \\frac{120}{x}$이고, $x = 40$이면 $y = 3$이에요.",
          },
        },
      ],
    },
    {
      id: "sum-constant",
      title: "한쪽이 늘면 다른 쪽이 준다고 다 반비례일까?",
      blocks: [
        {
          type: "text",
          md: "이번에는 **넓이 대신 둘레가 일정한** 직사각형이에요. 가로와 세로의 합이 12로 정해져 있어요. 가로를 늘리면 세로가 줄어드는 건 같아요. 그런데 가로를 2배로 하면 세로가 ½배가 될까요?",
        },
        {
          type: "widget",
          widget: "ConstantAreaRect",
          params: { keep: "sum", total: 12, x: 2, step: 1 },
          caption: "가로를 2에서 4로 2배 하면 세로는 몇 배가 되나요? 넓이는 그대로인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "가로와 세로의 합이 12인 직사각형에서 가로를 2에서 4로 2배 하면 세로는 어떻게 될까요?",
            choices: ["10에서 5로, $\\frac{1}{2}$배가 돼요", "10에서 8로, $\\frac{1}{2}$배가 아니에요", "10에서 20으로, 2배가 돼요", "그대로 10이에요"],
            answer: 1,
            hints: ["세로 = 12 − 가로예요. 가로가 2일 때와 4일 때를 각각 계산해 봐요."],
            explain: "가로가 2이면 세로는 10, 가로가 4이면 세로는 8이에요. $8 \\div 10 = \\frac{4}{5}$배라서 $\\frac{1}{2}$배가 아니에요. 그래서 $y = 12 - x$는 반비례가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "\"하나가 늘면 다른 것이 준다\"만으로는 반비례라고 할 수 없어요. $x$가 2배일 때 $y$가 꼭 $\\frac{1}{2}$배인지, 곧 **곱 $xy$가 일정한지** 확인해야 해요.",
        },
      ],
    },
    {
      id: "inverse-graph",
      title: "반비례의 그래프: 매끄러운 곡선 한 쌍",
      blocks: [
        {
          type: "text",
          md: "직사각형 꼭짓점이 지나간 자리를 모으면 곡선이 보였어요. 이번에는 $x$에 음수도 넣어 $y = \\frac{12}{x}$의 그래프 전체를 그려 봐요. 표의 칸을 눌러 점을 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { mode: "inverse", a: 12, aRange: [-12, 12, 1], view: [-13, 13, -13, 13], tableX: [-6, -4, -3, -2, 2, 3, 4, 6], lock: ["a"] },
          caption: "x가 음수일 때 y는 어떤 수인가요? 곡선이 x축이나 y축과 만나는 곳이 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x$의 값의 범위가 0을 제외한 수 전체일 때, 반비례 관계 $y = \\frac{a}{x}$ $(a \\neq 0)$의 그래프는 **좌표축에 한없이 가까워지는 한 쌍의 매끄러운 곡선**이에요. $x = 0$일 때는 $y$의 값이 없어서 그래프가 $y$축과 만나지 않아요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "반비례 그래프의 두 곡선을 가운데에서 이어 그리면 안 돼요. 이어 그리면 $x = 0$인 점이 생기는데, $\\frac{12}{0}$는 없는 수예요.",
        },
      ],
    },
    {
      id: "sign-and-size-of-a",
      title: "a에 따라 달라지는 곡선",
      blocks: [
        {
          type: "text",
          md: "$a$ 슬라이더를 움직여 보세요. $a$가 양수일 때와 음수일 때, 그리고 $a$의 절댓값이 커질 때 곡선이 어떻게 바뀌나요?",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { mode: "inverse", a: 2, table: false },
          caption: "a를 2에서 6으로 키우면 곡선은 원점에서 가까워지나요, 멀어지나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `반비례 관계 $y = \\frac{a}{x}$의 그래프는

- $a > 0$이면 제1사분면과 제3사분면을 지나요. 각 곡선에서 $x$의 값이 커지면 $y$의 값은 작아져요.
- $a < 0$이면 제2사분면과 제4사분면을 지나요. 각 곡선에서 $x$의 값이 커지면 $y$의 값도 커져요.
- $a$의 절댓값이 클수록 곡선은 원점에서 멀어져요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "초록 고리의 점 $(2, 3)$을 지나는 반비례 그래프를 만들어 보세요.",
            widget: "GraphPlotter",
            params: { mode: "inverse", a: 1, table: false, marks: [[2, 3]] },
            goal: (s) => {
              const g = plot(s);
              return !!g && g.mode === "inverse" && g.throughMarks;
            },
            hints: ["반비례에서는 $xy$가 일정해요.", "$a = xy$이니 $a = 2 \\times 3$이에요."],
            explain: "$a = 2 \\times 3 = 6$이에요. $y = \\frac{6}{x}$의 그래프는 점 $(2, 3)$과 $(3, 2)$, $(-2, -3)$ 등을 지나요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "반비례는 어디에 써요? 왜 배워요?",
      answer: [
        {
          type: "text",
          md: "**전체가 정해진 것을 나눌 때** 자주 나와요. 피자 12조각을 나눠 먹는 사람 수와 한 사람 몫, 같은 길을 가는 빠르기와 걸리는 시간, 일을 나눠 하는 사람 수와 걸리는 날수가 모두 반비례예요. '곱이 일정하다'는 것을 알면 한쪽이 바뀔 때 다른 쪽이 얼마가 되는지 바로 구할 수 있어요.",
        },
      ],
    },
    {
      id: "why-no-zero",
      question: "왜 x에 0을 넣으면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$y = \\frac{12}{x}$에 $x = 0$을 넣으면 $12 \\div 0$이 되는데, 이 값은 없어요. 직사각형으로 생각해도 가로가 0이면 넓이가 0이라서 넓이 12를 만들 수 없지요. 그래서 반비례에서 $x$는 0이 될 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-divide-by-zero",
          question: "왜 0으로 나눌 수 없어요?",
          answer: [
            {
              type: "text",
              md: "$12 \\div 0 = □$라면 $□ \\times 0 = 12$여야 해요. 그런데 어떤 수에 0을 곱해도 0이라서 12가 될 수 없어요. 그런 □가 없으니 0으로 나누는 것은 정하지 않아요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-never-touch",
      question: "왜 곡선이 축에 닿지 않아요?",
      answer: [
        {
          type: "text",
          md: "곡선이 $x$축에 닿으려면 $y = 0$이어야 해요. 그런데 $x \\times 0 = 0$이라서 $xy = 12$가 될 수 없어요. $x$를 아무리 크게 해도 $y = \\frac{12}{x}$는 0에 가까워질 뿐 0이 되지는 않아요. 같은 까닭으로 $y$축($x = 0$)에도 닿지 않아요.",
        },
        {
          type: "widget",
          widget: "ConstantAreaRect",
          params: { total: 12, x: 6, view: 24, step: 1, curve: true },
          caption: "가로를 24 가까이까지 늘려 보세요. 세로가 0이 되나요?",
        },
      ],
    },
    {
      id: "why-curve-not-line",
      question: "왜 반비례 그래프는 직선이 아니라 곡선이에요?",
      answer: [
        {
          type: "text",
          md: "$x$가 1씩 늘 때 $y$가 줄어드는 양이 매번 달라요. $y = \\frac{12}{x}$에서 $x$가 1에서 2로 가면 $y$는 12에서 6으로 6만큼, 2에서 3으로 가면 6에서 4로 2만큼, 3에서 4로 가면 4에서 3으로 1만큼 줄어요. 줄어드는 양이 점점 작아지니 선이 점점 완만하게 휘어요.",
        },
      ],
      children: [
        {
          id: "why-line-equal-steps",
          question: "직선은 어떻게 달라요?",
          answer: [
            {
              type: "text",
              md: "정비례 $y = ax$에서는 $x$가 1씩 늘 때마다 $y$가 늘 $a$씩 똑같이 변해요. 같은 걸음으로 같은 만큼 올라가니 곧은 직선이 돼요.",
            },
          ],
          leadsTo: "m1-direct-proportion",
        },
      ],
    },
    {
      id: "why-two-pieces",
      question: "반비례 그래프는 왜 두 조각이에요?",
      answer: [
        {
          type: "text",
          md: "$x = 0$에서 끊기기 때문이에요. 0보다 큰 $x$들이 만드는 곡선 하나, 0보다 작은 $x$들이 만드는 곡선 하나가 생겨요. $a > 0$일 때 $x$가 음수이면 $y = \\frac{a}{x}$도 음수라서, 그 조각은 제3사분면에 놓여요.",
        },
      ],
      children: [
        {
          id: "why-negative-quotient",
          question: "양수를 음수로 나누면 왜 음수예요?",
          answer: [
            {
              type: "text",
              md: "$12 \\div (-3) = □$이면 $□ \\times (-3) = 12$여야 해요. $(-4) \\times (-3) = 12$이니 $□ = -4$예요. 부호가 다른 두 수의 나눗셈은 음수가 돼요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-minus-x-not",
      question: "y = 12 − x도 x가 커지면 y가 작아지는데 왜 반비례가 아니에요?",
      answer: [
        {
          type: "text",
          md: "반비례는 '작아짐'이 아니라 '**$\\frac{1}{2}$배, $\\frac{1}{3}$배로** 변함'이에요. $y = 12 - x$에서 $x$가 2에서 4로 2배가 되면 $y$는 10에서 8로 $\\frac{4}{5}$배가 돼요. 곱 $xy$도 20, 32로 달라져요. 늘 **빼는** 관계라서 곱이 일정한 관계와 달라요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-inverse",
      title: "반비례를 찾아라",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 $y$가 $x$에 반비례하는 것은 무엇일까요?",
        choices: ["$y = \\frac{x}{6}$", "$y = \\frac{6}{x}$", "$y = 6 - x$", "$y = 6x$"],
        answer: 1,
        hints: ["$xy$의 값이 일정한 것을 찾아봐요.", "$y = \\frac{x}{6}$은 $y = \\frac{1}{6}x$와 같아요. 이것은 어떤 관계일까요?"],
        explain: "$y = \\frac{6}{x}$이면 $xy = 6$으로 일정하니 반비례예요. $y = \\frac{x}{6} = \\frac{1}{6}x$와 $y = 6x$는 정비례이고, $y = 6 - x$는 둘 다 아니에요.",
      },
    },
    {
      id: "find-y",
      title: "y의 값 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$y$가 $x$에 반비례하고, $x = 2$일 때 $y = 9$예요. $x = 6$일 때 $y$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$xy$의 값을 먼저 구해요."],
        explain: "$xy = 2 \\times 9 = 18$이니 $y = \\frac{18}{x}$예요. $x = 6$이면 $y = 3$이에요.",
      },
    },
    {
      id: "three-times-taller",
      title: "세로가 가로의 3배",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "넓이가 12인 직사각형이에요. 꼭짓점을 끌어 **세로가 가로의 3배**인 직사각형을 만들어 보세요.",
        widget: "ConstantAreaRect",
        params: { total: 12, x: 4, trail: false },
        goal: (s) => {
          const r = rect(s);
          return !!r && r.keep === "area" && Math.abs(r.y - 3 * r.x) < 1e-9;
        },
        hints: ["가로가 2배, 3배일 때 세로가 얼마인지 여러 개 만들어 봐요.", "가로를 □라 하면 세로는 3 × □이고, 넓이는 □ × 3 × □ = 12예요."],
        explain: "가로 2, 세로 6이면 넓이가 12이고 세로가 가로의 3배예요. $2 \\times 6 = 12$, $6 = 3 \\times 2$로 확인할 수 있어요.",
      },
    },
    {
      id: "through-second-quadrant",
      title: "제2사분면을 지나는 곡선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "초록 고리의 점 $(-2, 3)$을 지나는 반비례 그래프를 만들어 보세요.",
        widget: "GraphPlotter",
        params: { mode: "inverse", a: 4, marks: [[-2, 3]] },
        goal: (s) => {
          const g = plot(s);
          return !!g && g.mode === "inverse" && g.throughMarks;
        },
        hints: ["점 $(-2, 3)$은 제2사분면에 있어요. $a$는 양수일까요, 음수일까요?", "$a = xy$를 계산해요."],
        explain: "$a = (-2) \\times 3 = -6$이에요. $y = -\\frac{6}{x}$의 그래프는 제2사분면과 제4사분면을 지나고, 점 $(3, -2)$도 지나요.",
      },
    },
    {
      id: "sum-seven",
      title: "둘레까지 맞추기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "넓이가 12인 직사각형 가운데 **가로와 세로의 합이 7**인 것을 찾아 만들어 보세요.",
        widget: "ConstantAreaRect",
        params: { total: 12, x: 6, step: 0.5 },
        goal: (s) => {
          const r = rect(s);
          return !!r && r.keep === "area" && Math.abs(r.x + r.y - 7) < 1e-9;
        },
        hints: ["곱이 12인 두 수의 짝을 떠올려 봐요: 1과 12, 2와 6, …", "그 짝들 가운데 합이 7인 것은 무엇일까요?"],
        explain: "곱이 12인 자연수의 짝은 (1, 12), (2, 6), (3, 4)이고 합은 13, 8, 7이에요. 가로 3, 세로 4(또는 가로 4, 세로 3)이면 돼요.",
      },
    },
    {
      id: "lattice-points",
      title: "정수 좌표 점 세기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "반비례 관계 $y = \\frac{a}{x}$의 그래프가 점 $(2, 3)$을 지나요. 이 그래프 위의 점 가운데 $x$좌표와 $y$좌표가 **모두 정수**인 점은 모두 몇 개일까요?",
        answer: 8,
        unit: "개",
        hints: ["먼저 $a$를 구하면 $xy = 6$이에요.", "곱이 6인 정수의 짝을 모두 찾아요. 음수끼리 곱해도 6이 돼요."],
        explain: "$xy = 6$인 정수 $x$는 6의 약수와 그 음수인 $\\pm1, \\pm2, \\pm3, \\pm6$의 8개예요. 각각에 $y$가 하나씩 정해지니 $(1, 6), (2, 3), (3, 2), (6, 1)$과 $(-1, -6), (-2, -3), (-3, -2), (-6, -1)$의 8개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [
        { who: "junho", mood: "surprised" },
        { who: "doyun", mood: "happy" },
      ],
      lines: [
        { who: "junho", text: "세로에서 2 m를 빼는 게 아니라 반으로 나눠야 했구나! 4 m, 3 m!" },
        { who: "doyun", text: "$4 \\times 3 = 12$, 칸이 딱 12개야. 가로가 6 m면 세로는 2 m고." },
      ],
      prop: { item: "paper", label: "4 m × 3 m" },
    },
    {
      scene: "outdoors",
      actors: [
        { who: "minseo", mood: "happy" },
        { who: "pago", mood: "proud", pose: "point" },
      ],
      lines: [
        { who: "minseo", text: "칸 12개를 잘라 옆에 붙이니까 모양만 바뀌고 넓이는 그대로야." },
        { who: "pago", text: "$x$가 2배, 3배가 될 때 $y$가 $\\frac{1}{2}$배, $\\frac{1}{3}$배가 되면 반비례예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M1TwelveTiles" },
    tex: "y = \\frac{a}{x} \\quad (a \\neq 0)",
    line: "$x$가 2배, 3배가 될 때 $y$가 $\\frac{1}{2}$배, $\\frac{1}{3}$배가 되는 관계가 반비례예요.",
  },
};

export default lesson;
