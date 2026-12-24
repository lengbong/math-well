/**
 * 이차함수의 최대·최소(고1, 공통수학1).
 * 그림 비유: "x의 범위 = 창문". 창문 안에서 가장 높은 곳(금색 ▲ = 최댓값)과 가장 낮은 곳(보라 ▼ = 최솟값)을 찾고,
 *   후보는 '왼쪽 끝, 오른쪽 끝, 창문 안의 꼭짓점' 셋뿐이라는 것을 막대로 비교한다.
 * 흐름: 범위가 없을 때(꼭짓점) → 꼭짓점이 창문 안 → 꼭짓점이 창문 밖 → 일반형은 꼭짓점부터 → 울타리 문제.
 * 위젯: QuadWindowPeakFinder, FenceRectAreaGrower
 */
import type { Lesson } from "@/content/types";
import type { QuadWindowPeakFinderState } from "@/widgets/QuadWindowPeakFinder";
import type { FenceRectAreaGrowerState } from "@/widgets/FenceRectAreaGrower";

const win = (s: unknown): QuadWindowPeakFinderState | null =>
  s && typeof s === "object" && "lo" in s && "hi" in s && "max" in s && "min" in s ? (s as QuadWindowPeakFinderState) : null;
const fence = (s: unknown): FenceRectAreaGrowerState | null =>
  s && typeof s === "object" && "area" in s && "L" in s && "wall" in s ? (s as FenceRectAreaGrowerState) : null;

const lesson: Lesson = {
  conceptId: "h1-quadratic-max-min",

  hook: {
    title: "울타리 12 m로 가장 넓은 밭은?",
    comic: [
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "neutral" }],
        prop: { item: "ruler", label: "울타리 12 m" },
        lines: [{ who: "doyun", text: "할머니 텃밭에 울타리 12 m로 직사각형을 두를 거야." }],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "어떻게 둘러도 12 m니까 밭 넓이는 똑같아. 아무렇게나 하자!" },
          { who: "junho", text: "그런가? 길쭉한 밭은 왠지 좁아 보이는데?" },
        ],
      },
      {
        scene: "outdoors",
        narration: "바닥에 1 m 칸을 그려 봤어요",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "doyun", mood: "surprised" }],
        prop: { item: "paper", label: "$1 \\times 5$, $2 \\times 4$" },
        lines: [
          { who: "junho", text: "하나는 5칸, 하나는 8칸이야!" },
          { who: "doyun", text: "어? 둘 다 12 m를 둘렀는데?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [{ who: "pago", text: "그럼 가로를 몇\u00a0m로 하면 가장 넓을까요?" }],
      },
    ],
    md: "슬라이더로 가로를 바꾸며 초록 타일의 수를 세어 보고, 아래 그래프에 찍히는 점이 어떤 모양으로 늘어서는지 보세요.",
    widget: { widget: "FenceRectAreaGrower", params: { L: 12, wall: false, x: 1 } },
  },

  steps: [
    {
      id: "no-range",
      title: "범위가 없으면 꼭짓점이 답",
      blocks: [
        {
          type: "text",
          md: "파란 포물선의 꼭짓점을 끌어 옮겨 보세요. 아래로 볼록한 포물선에서 가장 낮은 곳은 어디인가요? 가장 높은 곳도 있나요?",
        },
        {
          type: "widget",
          widget: "QuadWindowPeakFinder",
          params: { range: false, a: 1, p: 2, q: 1, lock: [], view: [-3, 6, -6, 7] },
          caption: "a를 음수로 바꾸면 무엇이 달라지나요?",
        },
        {
          type: "text",
          md: "함수의 값 중에서 가장 큰 값을 **최댓값**, 가장 작은 값을 **최솟값**이라고 해요. 그림에서는 금색 ▲가 최댓값, 보라 ▼가 최솟값이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x$의 범위가 실수 전체일 때, $y = a(x - p)^2 + q$는\n\n- $a > 0$ (아래로 볼록): $x = p$에서 **최솟값 $q$**, 최댓값은 없어요.\n- $a < 0$ (위로 볼록): $x = p$에서 **최댓값 $q$**, 최솟값은 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = x^2 - 4x + 7$의 최솟값은 얼마일까요?",
            answer: 3,
            hints: ["완전제곱식으로 고쳐 꼭짓점을 찾아요. $x$의 계수 $-4$의 절반은 $-2$예요."],
            explain: "$y = (x^2 - 4x + 4) - 4 + 7 = (x - 2)^2 + 3$이에요. 아래로 볼록하니 꼭짓점 $(2, 3)$에서 가장 낮아요. 최솟값은 3이에요.",
          },
        },
      ],
    },
    {
      id: "vertex-inside",
      title: "범위는 창문: 꼭짓점이 창문 안에 있을 때",
      blocks: [
        {
          type: "text",
          md: "이번에는 $x$의 범위가 $0 \\le x \\le 3$으로 정해져 있어요. 청록 띠가 **창문**이에요. 창문 안에서만 포물선을 볼 수 있다고 생각해요. 아래 손잡이를 끌어 창문을 옮기며 금색 ▲와 보라 ▼가 어디에 생기는지 보세요.",
        },
        {
          type: "widget",
          widget: "QuadWindowPeakFinder",
          params: { a: 1, p: 1, q: -2, lo: 0, hi: 3, lock: ["a", "vertex"], view: [-3, 6, -6, 7] },
          caption: "창문 안의 세로 막대(후보)는 몇 개인가요? 가장 긴 막대와 가장 짧은 막대는 어디에 있나요?",
        },
        {
          type: "anim",
          anim: "H1WindowCandidates",
          caption: "점이 창문 안을 걸어요. 가장 높은 곳과 낮은 곳이 왜 세 후보 중에 있는지 보세요.",
        },
        {
          type: "check",
          key: "vertex-inside.4",
          question: {
            kind: "numeric",
            prompt: "$-2 \\le x \\le 2$에서 이차함수 $y = (x - 1)^2 - 2$의 최댓값은 얼마일까요?",
            answer: 7,
            hints: ["후보는 $x = -2$, $x = 2$, 그리고 범위 안의 꼭짓점 $x = 1$이에요.", "양 끝 중 축 $x = 1$에서 더 먼 끝은 어느 쪽인가요?"],
            explain: "꼭짓점 $(1, -2)$는 범위 안에 있어 최솟값은 $-2$예요. 양 끝을 넣으면 $x = -2$일 때 $9 - 2 = 7$, $x = 2$일 때 $1 - 2 = -1$이에요. 그래서 최댓값은 축에서 더 먼 $x = -2$에서의 7이에요.",
          },
        },
        {
          type: "text",
          md: "후보(세로 막대)는 많아야 세 개예요. 창문의 **왼쪽 끝**, **오른쪽 끝**, 그리고 창문 안에 들어온 **꼭짓점**. 포물선은 꼭짓점의 한쪽에서는 계속 올라가거나 계속 내려가기만 하니, 가장 높은 곳과 가장 낮은 곳은 이 세 후보 중에 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼭짓점이 범위 안에 있고 $a > 0$이면\n\n- 최솟값 = 꼭짓점의 $y$좌표\n- 최댓값 = 양 끝의 함숫값 중 큰 것(축에서 **더 먼** 끝)",
        },
      ],
    },
    {
      id: "vertex-outside",
      title: "꼭짓점이 창문 밖에 있을 때",
      blocks: [
        {
          type: "text",
          md: "이번에는 위로 볼록한 포물선 $y = -(x - 1)^2 + 4$예요. 창문을 오른쪽으로 옮겨 꼭짓점이 창문 **밖**으로 나가게 해 보세요. 세로 막대는 몇 개로 줄어드나요?",
        },
        {
          type: "widget",
          widget: "QuadWindowPeakFinder",
          params: { a: -1, p: 1, q: 4, lo: 0, hi: 2, lock: ["a", "vertex"], view: [-3, 6, -6, 7] },
          caption: "범위를 2 ≤ x ≤ 4로 만들어 보세요. 최댓값은 꼭짓점의 높이 4인가요?",
        },
        {
          type: "callout",
          tone: "warn",
          md: "꼭짓점의 $y$좌표를 무조건 최댓값(최솟값)으로 쓰면 틀려요. 꼭짓점이 범위 밖에 있으면 그 점은 창문으로 보이지 않으니 **후보가 아니에요.** $2 \\le x \\le 4$에서 $y = -(x - 1)^2 + 4$의 최댓값은 4가 아니라 $x = 2$일 때의 3이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼭짓점이 범위 밖에 있으면 **양 끝의 함숫값 두 개만** 비교해요. 큰 쪽이 최댓값, 작은 쪽이 최솟값이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$1 \\le x \\le 3$에서 이차함수 $y = -(x + 1)^2 + 5$의 최솟값은 얼마일까요?",
            answer: -11,
            hints: ["꼭짓점의 $x$좌표 $-1$은 범위 안에 있나요?", "범위 밖이면 $x = 1$, $x = 3$일 때의 값만 비교해요."],
            explain: "꼭짓점 $(-1, 5)$는 범위 밖이에요. $x = 1$이면 $-4 + 5 = 1$, $x = 3$이면 $-16 + 5 = -11$이에요. 그래서 최댓값은 1, 최솟값은 $-11$이에요.",
          },
        },
      ],
    },
    {
      id: "general-form",
      title: "식이 펼쳐져 있으면 꼭짓점부터",
      blocks: [
        {
          type: "text",
          md: "식이 $y = x^2 - 6x + 5$처럼 펼쳐져 있으면 꼭짓점이 어디인지 식만 봐서는 안 보여요. 그림 바로 아래 처음 두 칸의 식은 **같은 파란 포물선**을 두 가지로 쓴 거예요. 첫째 칸의 식에서 꼭짓점 $(3, -4)$가 바로 읽히는지 보세요.",
        },
        {
          type: "widget",
          widget: "QuadWindowPeakFinder",
          params: { a: 1, p: 3, q: -4, lo: 1, hi: 4, lock: ["a", "vertex"], form: "both", view: [-1, 7, -6, 7] },
          caption: "1 ≤ x ≤ 4에서 세 후보(왼쪽 끝, 오른쪽 끝, 꼭짓점)의 막대 높이를 비교해 보세요.",
        },
        {
          type: "text",
          md: "펼친 식을 꼭짓점이 보이는 식(완전제곱식)으로 바꾸려면, $x$의 계수 $-6$의 절반 $-3$을 제곱한 9를 더하고 빼요. 더하고 빼니 식의 값은 그대로예요.",
        },
        { type: "math", tex: "y = (x^2 - 6x + 9) - 9 + 5" },
        { type: "math", tex: "y = (x - 3)^2 - 4" },
        {
          type: "callout",
          tone: "idea",
          title: "순서",
          md: "1. 완전제곱식으로 고쳐 꼭짓점을 찾아요.\n2. 꼭짓점이 범위 안에 있는지 봐요.\n3. 후보(양 끝 + 범위 안의 꼭짓점)의 함숫값을 비교해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$1 \\le x \\le 4$에서 이차함수 $y = x^2 - 6x + 5$의 최댓값과 최솟값의 합은 얼마일까요?",
            answer: -4,
            hints: ["$y = (x - 3)^2 - 4$이고 꼭짓점은 범위 안에 있어요.", "양 끝 $x = 1$, $x = 4$의 함숫값을 구해 꼭짓점의 값과 비교해요."],
            explain: "꼭짓점 $(3, -4)$가 범위 안에 있어 최솟값은 $-4$예요. $x = 1$이면 $0$, $x = 4$이면 $-3$이니 최댓값은 0이에요. 합은 $0 + (-4) = -4$예요.",
          },
        },
      ],
    },
    {
      id: "fence",
      title: "울타리 문제: 식을 세우고 범위를 정하기",
      blocks: [
        {
          type: "text",
          md: "처음의 울타리 문제를 이번에는 **벽**을 이용해 풀어 봐요. 울타리 12 m로 벽에 붙은 직사각형 밭을 만들어요. 벽 쪽에는 울타리가 필요 없어요. 벽에 수직인 변의 길이를 $x$ m라 해요.",
        },
        {
          type: "widget",
          widget: "FenceRectAreaGrower",
          params: { L: 12, wall: true, x: 1, showFormula: true },
          caption: "x를 1부터 5까지 바꿔 보세요. 아래 점들은 어떤 모양으로 늘어서나요? 가장 높은 점은 어디인가요?",
        },
        {
          type: "text",
          md: "벽과 나란한 변은 $12 - 2x$ m이니 넓이는 $x(12 - 2x)$예요. 변의 길이는 0보다 커야 하니 $x > 0$, $12 - 2x > 0$에서 범위는 $0 < x < 6$이에요.",
        },
        { type: "math", tex: "y = -2x^2 + 12x" },
        { type: "math", tex: "y = -2(x - 3)^2 + 18" },
        {
          type: "text",
          md: "꼭짓점 $x = 3$이 범위 안에 있으니, 벽에 수직인 변이 3 m, 나란한 변이 6 m일 때 넓이가 최대 18 m²예요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번에는 울타리가 16 m예요. 벽을 이용해 가장 넓은 밭을 만들어 보세요.",
            widget: "FenceRectAreaGrower",
            params: { L: 16, wall: true, x: 2 },
            goal: (s) => {
              const g = fence(s);
              return !!g && g.L === 16 && g.wall && g.area === 32;
            },
            hints: ["점을 여러 개 찍어 가장 높은 점을 찾아요. 양옆의 점이 같은 높이라면 꼭짓점은 그 가운데에 있어요.", "넓이는 $x(16 - 2x) = -2x^2 + 16x$예요. 완전제곱식으로 고쳐 보세요."],
            explain: "넓이는 $x(16 - 2x) = -2x^2 + 16x = -2(x - 4)^2 + 32$예요. 범위 $0 < x < 8$ 안의 꼭짓점 $x = 4$에서 최대 32 m²예요. 이때 벽과 나란한 변은 8 m예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "가게에서 값을 올리면 하나당 이익은 늘지만 사는 사람이 줄어요. 이런 관계를 식으로 쓰면 이차함수가 되는 경우가 많아서, '이익이 가장 큰 값'을 꼭짓점과 범위로 찾을 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-candidates",
      question: "왜 최댓값·최솟값은 꼭짓점이나 양 끝에서만 나와요?",
      answer: [
        {
          type: "text",
          md: "포물선은 축(꼭짓점을 지나는 세로선)의 한쪽에서는 계속 올라가고, 다른 쪽에서는 계속 내려가요. 그래서 범위를 꼭짓점에서 둘로 나누면, 각 조각에서 가장 높은 곳과 가장 낮은 곳은 조각의 끝이에요. 조각의 끝은 '범위의 끝' 아니면 '꼭짓점'이에요.",
        },
      ],
      children: [
        {
          id: "why-one-direction",
          question: "축의 한쪽에서는 왜 계속 한 방향으로만 가요?",
          answer: [
            {
              type: "text",
              md: "$y = (x - 1)^2$에서 $x$가 1보다 오른쪽으로 갈수록 $x - 1$이 1, 2, 3, …으로 커지니 제곱도 1, 4, 9, …로 계속 커져요. 왼쪽으로 가도 $x - 1$이 $-1, -2, -3, \\dots$이라 제곱은 똑같이 계속 커져요. 꼭짓점에서 멀어질수록 한 방향으로만 변해요.",
            },
          ],
          leadsTo: "m3-quadratic-function",
        },
      ],
    },
    {
      id: "why-no-max",
      question: "범위가 없으면 왜 최댓값이 없어요?",
      answer: [
        {
          type: "text",
          md: "$y = x^2$에서 $x = 10$이면 100, $x = 1000$이면 1000000이에요. 아무리 큰 값을 말해도 그보다 큰 값이 또 나와서 '가장 큰 값'을 정할 수 없어요. 대신 $x^2$은 0보다 작아질 수 없으니 최솟값 0은 있어요.",
        },
      ],
      children: [
        {
          id: "why-square-nonneg",
          question: "제곱한 수는 왜 음수가 될 수 없어요?",
          answer: [
            {
              type: "text",
              md: "같은 수를 두 번 곱하면 양수 × 양수 = 양수, 음수 × 음수 = 양수, 0 × 0 = 0이에요. 어느 경우에도 음수가 나오지 않아요. 그래서 $(x - p)^2 \\ge 0$이고, $x = p$일 때만 0이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-complete-square",
      question: "꼭짓점을 찾으려면 왜 완전제곱식으로 고쳐요?",
      answer: [
        {
          type: "text",
          md: "$y = a(x - p)^2 + q$ 꼴이면 $x = p$일 때 괄호가 0이 되어 $y = q$만 남아요. 그 점이 꼭짓점이라 한눈에 보여요. 펼친 식 $ax^2 + bx + c$에서는 그 자리가 보이지 않아요.",
        },
      ],
      leadsTo: "m3-quadratic-general-form",
      children: [
        {
          id: "why-half-square",
          question: "더하고 빼는 수는 어떻게 정해요?",
          answer: [
            {
              type: "text",
              md: "$x^2 - 6x$에서 $x$의 계수 $-6$의 절반은 $-3$이고, 그 제곱 9를 더하면 $x^2 - 6x + 9 = (x - 3)^2$이 돼요. 식의 값이 바뀌지 않도록 9를 다시 빼 줘요.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'가장 좋은 선택'을 찾을 때 써요. 같은 울타리로 가장 넓은 밭, 이익이 가장 큰 가격, 재료가 가장 적게 드는 크기, 공이 가장 높이 올라가는 곳 같은 것이요. 현실에는 늘 조건이 있어서(길이는 0보다 커야 해요) 범위 안에서 찾는 연습이 중요해요.",
        },
      ],
      children: [
        {
          id: "why-real-range",
          question: "실생활 문제에서는 범위를 어떻게 정해요?",
          answer: [
            {
              type: "text",
              md: "길이·넓이·개수처럼 음수가 될 수 없는 것은 0보다 크다는 조건을 써요. 울타리 문제에서는 두 변 $x$와 $12 - 2x$가 모두 0보다 커야 해서 $0 < x < 6$이 나왔어요. 이 범위 밖의 답은 실제로 만들 수 없는 밭이에요.",
            },
          ],
          leadsTo: "m3-quadratic-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "max-plain",
      title: "가장 높은 곳",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = -x^2 + 4x$의 최댓값은 얼마일까요?",
        answer: 4,
        hints: ["$-x^2 + 4x = -(x^2 - 4x)$로 묶은 다음, 괄호 안을 완전제곱식으로 만들어요."],
        explain: "$y = -(x^2 - 4x + 4) + 4 = -(x - 2)^2 + 4$예요. 위로 볼록하니 꼭짓점 $(2, 4)$에서 가장 높아요. 최댓값은 4예요.",
      },
    },
    {
      id: "range-max",
      title: "창문 속 최댓값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$0 \\le x \\le 3$에서 이차함수 $y = (x - 2)^2 - 1$의 최댓값은 얼마일까요?",
        answer: 3,
        hints: ["후보는 $x = 0$, $x = 3$, 그리고 범위 안의 꼭짓점 $x = 2$예요.", "세 후보의 함숫값을 구해 가장 큰 것을 골라요."],
        explain: "$x = 0$이면 $4 - 1 = 3$, $x = 3$이면 $1 - 1 = 0$, 꼭짓점 $x = 2$이면 $-1$이에요. 가장 큰 값은 3이에요. 축 $x = 2$에서 더 먼 끝 $x = 0$에서 나왔어요.",
      },
    },
    {
      id: "window-4-1",
      title: "창문 옮기기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "포물선 $y = -(x - 2)^2 + 5$ 위의 창문(범위)을 옮겨 **최댓값이 4, 최솟값이 1**이 되게 해 보세요.",
        widget: "QuadWindowPeakFinder",
        params: { a: -1, p: 2, q: 5, lo: -1, hi: 1, lock: ["a", "vertex"], view: [-2, 6, -5, 7] },
        goal: (s) => {
          const g = win(s);
          return !!g && g.range && g.max === 4 && g.min === 1;
        },
        hints: ["꼭짓점이 창문 안에 있으면 최댓값은 5가 돼요. 꼭짓점을 창문 밖에 두어야 해요.", "높이가 4인 곳과 1인 곳의 $x$좌표를 찾아 그 둘을 창문의 양 끝으로 삼아요."],
        explain: "$-(x - 2)^2 + 5 = 4$이면 $x = 1$ 또는 $x = 3$, $= 1$이면 $x = 0$ 또는 $x = 4$예요. 꼭짓점을 빼고 이 높이를 양 끝으로 하는 범위는 $0 \\le x \\le 1$ 또는 $3 \\le x \\le 4$예요.",
      },
    },
    {
      id: "max-plus-min",
      title: "최댓값과 최솟값의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$0 \\le x \\le 3$에서 이차함수 $y = x^2 - 4x + 1$의 최댓값과 최솟값의 합은 얼마일까요?",
        answer: -2,
        hints: ["$y = (x - 2)^2 - 3$으로 고쳐요. 꼭짓점은 범위 안에 있나요?"],
        explain: "$y = (x - 2)^2 - 3$이고 꼭짓점 $(2, -3)$이 범위 안에 있어 최솟값은 $-3$이에요. $x = 0$이면 1, $x = 3$이면 $-2$이니 최댓값은 1이에요. 합은 $1 + (-3) = -2$예요.",
      },
    },
    {
      id: "fence-20",
      title: "철망 20 m로 만든 우리",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "길이가 20 m인 철망으로 한쪽 벽을 이용해 직사각형 모양의 우리를 만들려고 해요. 벽 쪽에는 철망을 치지 않을 때, 우리의 넓이의 최댓값은 몇 m²일까요?",
        answer: 50,
        unit: "m²",
        hints: ["벽에 수직인 변을 $x$ m라 하면 벽과 나란한 변은 $(20 - 2x)$ m예요.", "넓이 $x(20 - 2x)$를 완전제곱식으로 고치고, $x$의 범위도 확인해요."],
        explain: "넓이는 $x(20 - 2x) = -2x^2 + 20x = -2(x - 5)^2 + 50$이고, 범위는 $0 < x < 10$이에요. 꼭짓점 $x = 5$가 범위 안에 있으니 최댓값은 50 m²예요(5 m × 10 m).",
      },
    },
    {
      id: "find-k-min",
      title: "최댓값으로 최솟값 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$-1 \\le x \\le 2$에서 이차함수 $y = -x^2 + 2x + k$의 최댓값이 5일 때, 최솟값은 얼마일까요? (단, $k$는 상수)",
        answer: 1,
        hints: ["$y = -(x - 1)^2 + 1 + k$예요. 꼭짓점은 범위 안에 있나요?", "최댓값으로 $k$를 구한 다음, 축에서 더 먼 끝의 값을 구해요."],
        explain: "$y = -(x - 1)^2 + 1 + k$이고 꼭짓점 $x = 1$이 범위 안에 있으니 최댓값은 $1 + k = 5$, $k = 4$예요. 위로 볼록하니 최솟값은 축에서 더 먼 끝 $x = -1$에서 나와요: $-1 - 2 + 4 = 1$. ($x = 2$이면 4예요.)",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "surprised", pose: "point" }, { who: "junho", mood: "happy" }],
      prop: { item: "paper", label: "$-(x - 3)^{2} + 9$" },
      lines: [
        { who: "doyun", text: "똑같지 않았어. $x(6 - x)$를 고치니 $x = 3$에서 제일 커!" },
        { who: "junho", text: "3 m × 3 m, 정사각형일 때 9 m²구나!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "할머니께 3 m × 3 m로 만들자고 해야겠다." },
        { who: "pago", text: "범위 $0 < x < 6$ 안에 꼭짓점이 있으니 가장 넓어요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1WindowCandidates" },
    line: "범위가 정해지면 양 끝과 범위 안의 꼭짓점, 세 후보의 값만 비교하면 돼요.",
  },
};

export default lesson;
