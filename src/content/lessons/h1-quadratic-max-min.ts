/**
 * 이차함수의 최대·최소(고1, 공통수학1).
 * RangeMaxMin으로 x의 범위의 양 끝을 끌며, 꼭짓점이 범위 안에 있으면 꼭짓점에서,
 * 밖에 있으면 양 끝에서 최댓값·최솟값이 생기는 것을 알아챈다. 실수 전체에서의 최대·최소는
 * 중3 위젯 ParabolaCoeffReader를 다시 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { RangeMaxMinState } from "@/widgets/RangeMaxMin";

const rng = (s: unknown): RangeMaxMinState | null =>
  s && typeof s === "object" && "maxAt" in s && "minAt" in s ? (s as RangeMaxMinState) : null;

/** 울타리 문제: 넓이 y = x(10 − x) = −(x − 5)² + 25 */
const FENCE = { a: -1, p: 5, q: 25, view: [-1, 11, -4, 28], aspect: 0.72, bounds: [0, 10] };

const lesson: Lesson = {
  conceptId: "h1-quadratic-max-min",

  hook: {
    title: "울타리 20 m로 가장 넓은 밭",
    md: `길이 20 m인 울타리로 직사각형 모양의 밭을 두르려고 해요. 가로를 $x$ m라 하면 세로는 $(10 - x)$ m이고, 넓이는 $y = x(10 - x)$예요. 가로와 세로가 같은 정사각형일 때 가장 넓다는 것은 짐작할 수 있어요.

그런데 옆에 창고가 있어서 가로를 **1 m 이상 4 m 이하**로만 잡을 수 있다면 어떨까요? 아래에서 범위의 양 끝을 끌어 보세요. 가장 넓은 밭은 언제 만들어지나요?`,
    widget: { widget: "RangeMaxMin", params: { ...FENCE, s: 1, t: 4 } },
  },

  steps: [
    {
      id: "whole-range",
      title: "범위가 없을 때의 최대·최소",
      blocks: [
        {
          type: "text",
          md: "함숫값 중에서 가장 큰 값을 **최댓값**, 가장 작은 값을 **최솟값**이라고 해요. 먼저 $x$가 모든 실수일 때를 봐요. 아래에서 $a$의 부호를 바꿔 보세요. 그래프에 가장 낮은 점, 가장 높은 점이 있나요?",
        },
        {
          type: "widget",
          widget: "ParabolaCoeffReader",
          params: { a: 1, b: -4, c: 1, pair: false, view: [-4, 8, -6, 6] },
          caption: "a > 0일 때 가장 높은 점이 있나요? a < 0일 때는 어떤가요?",
        },
        {
          type: "text",
          md: "$y = a(x - p)^2 + q$에서 $(x - p)^2 \\ge 0$이에요. 그래서 $a > 0$이면 $y \\ge q$로 $x = p$에서 최솟값 $q$를 갖고, 위로는 끝없이 커져서 최댓값은 없어요. $a < 0$이면 반대예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = 2x^2 - 8x + 5$의 최솟값을 구해 보세요.",
            answer: -3,
            hints: ["$y = a(x - p)^2 + q$ 꼴로 고쳐요.", "$2(x^2 - 4x) + 5 = 2(x - 2)^2 - 8 + 5$"],
            explain: "$y = 2(x - 2)^2 - 3$이라서 $x = 2$에서 최솟값 $-3$을 가져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x$가 모든 실수일 때 $y = a(x - p)^2 + q$는 $a > 0$이면 $x = p$에서 **최솟값** $q$(최댓값은 없음), $a < 0$이면 $x = p$에서 **최댓값** $q$(최솟값은 없음)를 가져요.",
        },
      ],
    },
    {
      id: "vertex-inside",
      title: "꼭짓점이 범위 안에 있을 때",
      blocks: [
        {
          type: "text",
          md: "이제 $x$의 범위를 제한해요. 그래프에서 범위 안의 부분만 진하게 남아요. 큰 점 두 개 가운데 붉은 점이 최댓값, 청록색 점이 최솟값이 생기는 곳이에요. 꼭짓점이 범위 안에 있도록 양 끝을 이리저리 옮겨 보세요.",
        },
        {
          type: "widget",
          widget: "RangeMaxMin",
          params: { a: 1, p: 1, q: -2, s: -1, t: 2 },
          caption: "꼭짓점이 범위 안에 있는 동안 최솟값은 어디에서 생기나요? 최댓값은 어느 쪽 끝에서 생기나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$-1 \\le x \\le 4$일 때, 이차함수 $y = (x - 1)^2 - 2$의 **최댓값**을 구해 보세요.",
            answer: 7,
            hints: ["양 끝에서의 함숫값을 각각 구해요.", "$x = -1$일 때 2, $x = 4$일 때는 얼마인가요?"],
            explain: "꼭짓점 $x = 1$이 범위 안에 있어서 최솟값은 $-2$예요. 양 끝의 값은 $f(-1) = 2$, $f(4) = 7$이라서 최댓값은 7이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼭짓점의 $x$좌표가 범위 안에 있으면, 최댓값과 최솟값 중 하나는 **꼭짓점**에서, 다른 하나는 **양 끝 중 축에서 더 먼 쪽**에서 생겨요.",
        },
      ],
    },
    {
      id: "vertex-outside",
      title: "꼭짓점이 범위 밖에 있을 때",
      blocks: [
        {
          type: "text",
          md: "이번에는 범위를 옮겨 꼭짓점이 범위 밖으로 나가게 해 보세요. 진하게 남은 부분은 오르기만 하거나 내리기만 해요. 최댓값과 최솟값은 어디에서 생기나요?",
        },
        {
          type: "widget",
          widget: "RangeMaxMin",
          params: { a: 1, p: 1, q: -2, s: 0, t: 3 },
          caption: "왼쪽 끝을 2로 옮겨 보세요. 최솟값이 여전히 −2인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3 \\le x \\le 5$일 때, 이차함수 $y = -(x - 2)^2 + 5$의 **최댓값**을 구해 보세요.",
            answer: 4,
            hints: ["꼭짓점의 $x$좌표 2가 범위 안에 있나요?", "범위에서 그래프는 계속 내려가요. 왼쪽 끝의 값을 구해요."],
            explain: "꼭짓점 $x = 2$는 범위 밖이에요. $f(3) = 4$, $f(5) = -4$라서 최댓값은 4, 최솟값은 $-4$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "범위를 확인하지 않고 꼭짓점의 $y$좌표를 답으로 쓰는 실수가 가장 많아요. 위 문제에서 5는 답이 아니에요. $x = 2$가 범위에 없어서 함수가 5라는 값을 갖지 못해요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼭짓점의 $x$좌표가 범위 밖에 있으면, 최댓값과 최솟값은 **양 끝**에서 하나씩 생겨요.",
        },
      ],
    },
    {
      id: "procedure",
      title: "구하는 순서",
      blocks: [
        {
          type: "text",
          md: "식이 $y = ax^2 + bx + c$ 꼴로 주어지면 먼저 $y = a(x - p)^2 + q$ 꼴로 고쳐 꼭짓점을 찾아요. $0 \\le x \\le 3$에서 $y = x^2 - 4x + 1$의 최대·최소를 구해 봐요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} y = (x - 2)^2 - 3 \\\\ f(0) = 1, \\quad f(2) = -3, \\quad f(3) = -2 \\end{gathered}",
        },
        {
          type: "widget",
          widget: "RangeMaxMin",
          params: { a: 1, p: 2, q: -3, s: 0, t: 3, general: true, view: [-3, 7, -5, 7] },
          caption: "세 값 1, −3, −2 가운데 가장 큰 것과 가장 작은 것이 그래프의 어느 점인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$-1 \\le x \\le 2$일 때, 이차함수 $y = -x^2 + 2x + 3$의 **최솟값**을 구해 보세요.",
            answer: 0,
            hints: ["$y = -(x - 1)^2 + 4$예요. 꼭짓점은 범위 안에 있어요.", "위로 볼록하니 최솟값은 양 끝 중 한 곳이에요. $f(-1)$과 $f(2)$를 비교해요."],
            explain: "$y = -(x - 1)^2 + 4$에서 최댓값은 $f(1) = 4$예요. 양 끝은 $f(-1) = 0$, $f(2) = 3$이라서 최솟값은 0이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "제한된 범위에서의 최대·최소",
          md: `$s \\le x \\le t$에서 $f(x) = a(x - p)^2 + q$의 최대·최소는

- $p$가 범위 안에 있으면 $f(p)$, $f(s)$, $f(t)$ 가운데 가장 큰 값과 가장 작은 값
- $p$가 범위 밖에 있으면 $f(s)$, $f(t)$ 가운데 큰 값과 작은 값`,
        },
      ],
    },
    {
      id: "application",
      title: "가장 좋은 선택 찾기",
      blocks: [
        {
          type: "text",
          md: "처음의 밭 문제로 돌아가요. 넓이는 $y = x(10 - x) = -(x - 5)^2 + 25$예요. 가로와 세로는 모두 양수여야 하니 $0 < x < 10$이고, 제한이 없으면 $x = 5$일 때 넓이가 25 m²로 가장 커요.",
        },
        {
          type: "widget",
          widget: "RangeMaxMin",
          params: { ...FENCE, s: 1, t: 4 },
          caption: "가로를 1 m 이상 4 m 이하로만 잡을 수 있으면 최대 넓이는 얼마인가요? 범위를 5를 포함하게 넓히면요?",
        },
        {
          type: "text",
          md: "$1 \\le x \\le 4$에서는 꼭짓점 $x = 5$가 범위 밖이라, 가장 가까운 끝 $x = 4$에서 최댓값 $f(4) = 24$를 가져요. 실생활 문제에서는 **변수의 범위부터** 정하는 것이 중요해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "같은 밭에서 가로를 **6 m 이상 8 m 이하**로만 잡을 수 있다면, 넓이의 최댓값은 얼마일까요?",
            answer: 24,
            unit: "m²",
            hints: ["꼭짓점 $x = 5$는 범위 밖이에요.", "범위에서 넓이는 계속 줄어들어요. 왼쪽 끝의 값을 구해요."],
            explain: "$6 \\le x \\le 8$에서 $f(6) = 6 \\times 4 = 24$, $f(8) = 8 \\times 2 = 16$이라서 최댓값은 24 m²예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "정해진 재료로 가장 넓게, 정해진 값으로 가장 많이. 이런 '가장 좋은 선택'을 찾는 문제는 식을 세우면 함수의 최대·최소 문제가 돼요. 이때 실제로 가능한 범위가 답을 바꿔요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-only-candidates",
      question: "왜 꼭짓점과 양 끝만 보면 돼요? 중간에 더 큰 값이 있을 수도 있잖아요.",
      answer: [
        {
          type: "text",
          md: "포물선은 꼭짓점에서 **딱 한 번만** 방향을 바꿔요. 축의 한쪽에서는 계속 오르기만 하거나 계속 내리기만 해요. 계속 오르는 구간에서 가장 큰 값은 오른쪽 끝, 가장 작은 값은 왼쪽 끝일 수밖에 없어요. 그래서 중간에 숨은 최댓값은 있을 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-monotone",
          question: "축의 한쪽에서는 왜 계속 오르기만 해요?",
          answer: [
            {
              type: "text",
              md: "$y = a(x - p)^2 + q$에서 $(x - p)^2$은 $x$가 $p$에서 멀어질수록 커져요. $a > 0$이면 축에서 멀어질수록 $y$가 커지니, 축의 오른쪽에서는 오른쪽으로 갈수록 계속 올라가요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
    {
      id: "why-no-max",
      question: "범위가 없으면 왜 최댓값이 '없다'고 해요?",
      answer: [
        {
          type: "text",
          md: "$y = x^2$은 $x$를 크게 하면 얼마든지 커져요. 어떤 수를 최댓값 후보로 내놓아도 그보다 큰 함숫값이 있어요. 최댓값은 함수가 **실제로 갖는 값 중** 가장 큰 것이어야 하는데, 그런 값이 없는 거예요.",
        },
      ],
      children: [
        {
          id: "why-open-end",
          question: "범위가 0 < x < 3처럼 끝이 빠져 있으면요?",
          answer: [
            {
              type: "text",
              md: "그 끝에서의 값은 함수가 갖지 못해요. $0 < x < 3$에서 $y = x^2$은 9에 한없이 가까워지지만 9가 되지는 않아서 최댓값이 없어요. 0에도 가까워질 뿐이라 최솟값도 없어요. 끝이 포함되는지 꼭 확인해요.",
            },
          ],
          leadsTo: "m3-quadratic-function",
        },
      ],
    },
    {
      id: "why-vertex-form",
      question: "왜 꼭 y = a(x − p)² + q 꼴로 고쳐요?",
      answer: [
        {
          type: "text",
          md: "이 꼴에서는 '어떤 수의 제곱은 0 이상'이라는 사실을 바로 쓸 수 있어요. $(x - p)^2$이 0이 되는 $x = p$에서 $y = q$이고, 그 밖에서는 $a$의 부호에 따라 $q$보다 크거나 작아요. $y = ax^2 + bx + c$ 꼴에서는 이것이 보이지 않아요.",
        },
      ],
      children: [
        {
          id: "why-how-complete",
          question: "어떻게 고치는지 잊어버렸어요.",
          answer: [
            {
              type: "text",
              md: "$x^2$의 계수로 묶고, 괄호 안에 $x$의 계수의 절반의 제곱을 더하고 빼요. $y = 2x^2 - 8x + 5 = 2(x^2 - 4x + 4 - 4) + 5 = 2(x - 2)^2 - 3$이에요.",
            },
          ],
          leadsTo: "m3-quadratic-general-form",
        },
      ],
    },
    {
      id: "why-farther-end",
      question: "양 끝 중 어느 쪽 값이 더 큰지 계산 없이 알 수 있어요?",
      answer: [
        {
          type: "text",
          md: "알 수 있어요. 포물선은 축에 대하여 대칭이라서, 함숫값은 **축에서 얼마나 떨어져 있는지**만으로 정해져요. $a > 0$이면 축에서 더 먼 끝의 값이 더 크고, $a < 0$이면 더 먼 끝의 값이 더 작아요.",
        },
        {
          type: "widget",
          widget: "RangeMaxMin",
          params: { a: 1, p: 1, q: -2, s: -1, t: 3 },
          caption: "양 끝이 축 x = 1에서 같은 거리에 있으면 두 끝의 값은 어떤가요? 한쪽을 한 칸 더 멀리 옮기면요?",
        },
      ],
      children: [
        {
          id: "why-symmetric",
          question: "포물선은 왜 축에 대하여 대칭이에요?",
          answer: [
            {
              type: "text",
              md: "$x = p + k$와 $x = p - k$를 넣으면 둘 다 $(\\pm k)^2 = k^2$이라서 $y = ak^2 + q$로 같아요. 축에서 왼쪽과 오른쪽으로 같은 거리만큼 떨어진 두 점의 높이가 늘 같으니 대칭이에요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "min-inside",
      title: "꼭짓점이 범위 안",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$0 \\le x \\le 5$일 때, 이차함수 $y = (x - 3)^2 + 2$의 **최솟값**을 구해 보세요.",
        answer: 2,
        hints: ["꼭짓점의 $x$좌표 3이 범위 안에 있나요?"],
        explain: "꼭짓점 $x = 3$이 범위 안에 있고 아래로 볼록하니, 최솟값은 꼭짓점의 $y$좌표 2예요.",
      },
    },
    {
      id: "max-outside",
      title: "꼭짓점이 범위 밖",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$0 \\le x \\le 2$일 때, 이차함수 $y = -(x + 1)^2 + 4$의 **최댓값**을 구해 보세요.",
        answer: 3,
        hints: ["꼭짓점의 $x$좌표는 $-1$이에요. 범위 안에 있나요?", "범위에서 그래프는 계속 내려가요."],
        explain: "꼭짓점 $x = -1$은 범위 밖이에요. $f(0) = 3$, $f(2) = -5$라서 최댓값은 3이에요.",
      },
    },
    {
      id: "range-puzzle",
      title: "범위를 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이차함수 $y = (x - 1)^2 - 2$의 **최댓값이 7, 최솟값이 −1**이 되도록 범위의 양 끝을 옮겨 보세요.",
        widget: "RangeMaxMin",
        params: { a: 1, p: 1, q: -2, s: -1, t: 2 },
        goal: (s) => {
          const r = rng(s);
          return !!r && r.max === 7 && r.min === -1;
        },
        hints: ["최솟값이 $-2$가 아니니 꼭짓점은 범위 밖에 있어야 해요.", "$f(x) = 7$인 $x$와 $f(x) = -1$인 $x$를 찾아요."],
        explain: "$f(2) = -1$, $f(4) = 7$이라서 $2 \\le x \\le 4$로 맞추면 돼요. 대칭인 $-2 \\le x \\le 0$도 답이에요.",
      },
    },
    {
      id: "sum-max-min",
      title: "최댓값과 최솟값의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$1 \\le x \\le 4$일 때, 이차함수 $y = x^2 - 6x + 10$의 최댓값과 최솟값의 **합**을 구해 보세요.",
        answer: 6,
        hints: ["$y = (x - 3)^2 + 1$로 고쳐요.", "꼭짓점이 범위 안에 있어요. 양 끝의 값 $f(1)$, $f(4)$를 비교해요."],
        explain: "$y = (x - 3)^2 + 1$이라 최솟값은 $f(3) = 1$이에요. $f(1) = 5$, $f(4) = 2$라서 최댓값은 5예요. 합은 6이에요.",
      },
    },
    {
      id: "right-end-puzzle",
      title: "오른쪽 끝만 움직여서",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이차함수 $y = -(x - 2)^2 + 5$에서 범위의 **오른쪽 끝만** 옮겨, $0 \\le x \\le t$에서의 최솟값이 $-4$가 되게 해 보세요.",
        widget: "RangeMaxMin",
        params: { a: -1, p: 2, q: 5, s: 0, t: 3, lock: ["s"], view: [-3, 7, -6, 7] },
        goal: (s) => {
          const r = rng(s);
          return !!r && r.s === 0 && r.min === -4;
        },
        hints: ["왼쪽 끝의 값은 $f(0) = 1$이에요. 최솟값은 오른쪽 끝에서 생겨야 해요.", "$-(t - 2)^2 + 5 = -4$를 풀어요."],
        explain: "$(t - 2)^2 = 9$에서 $t = 5$ ($t > 0$)예요. $0 \\le x \\le 5$에서 $f(5) = -4$가 최솟값, $f(2) = 5$가 최댓값이에요.",
      },
    },
    {
      id: "find-k",
      title: "최댓값에서 거꾸로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$0 \\le x \\le 3$에서 이차함수 $y = x^2 - 2x + k$의 최댓값이 5일 때, 이 범위에서의 **최솟값**을 구해 보세요.",
        answer: 1,
        hints: ["$y = (x - 1)^2 + k - 1$이에요. 축 $x = 1$에서 더 먼 끝은 어디인가요?", "최댓값은 $f(3) = 3 + k$예요."],
        explain: "축 $x = 1$에서 더 먼 끝은 $x = 3$이라 최댓값은 $f(3) = 3 + k = 5$, $k = 2$예요. 최솟값은 꼭짓점에서 $f(1) = k - 1 = 1$이에요.",
      },
    },
  ],
};

export default lesson;
