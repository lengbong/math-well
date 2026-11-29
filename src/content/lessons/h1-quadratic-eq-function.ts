/**
 * 이차방정식과 이차함수(고1, 공통수학1).
 * DiscriminantRootExplorer(graph)로 포물선을 위아래로 끌며 x축과 만나는 점의 개수가 판별식의 부호와 함께 바뀌는 것을,
 * ParabolaLineMeet로 직선을 끌며 포물선과 직선의 위치 관계가 연립한 이차방정식의 판별식으로 정해지는 것을 본다.
 * 이차부등식(그래프가 x축 위·아래에 있는 범위)은 다른 레슨에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { DiscriminantRootExplorerState } from "@/widgets/DiscriminantRootExplorer";
import type { ParabolaLineMeetState } from "@/widgets/ParabolaLineMeet";

const dre = (s: unknown): DiscriminantRootExplorerState | null =>
  s && typeof s === "object" && "D" in s && "kind" in s ? (s as DiscriminantRootExplorerState) : null;
const meet = (s: unknown): ParabolaLineMeetState | null =>
  s && typeof s === "object" && "m" in s && "n" in s && "count" in s ? (s as ParabolaLineMeetState) : null;

const lesson: Lesson = {
  conceptId: "h1-quadratic-eq-function",

  hook: {
    title: "포물선을 들어 올리면",
    md: `이차방정식 $x^2 - 2x - 3 = 0$의 근은 $-1$과 $3$이에요. 이차함수 $y = x^2 - 2x - 3$의 그래프를 그리면 포물선이 $x$축과 바로 그 두 곳에서 만나요. 우연일까요?

아래 포물선의 꼭짓점을 잡고 위아래로 끌어 보세요. $x$축과 만나는 점이 2개, 1개, 0개로 바뀌는 순간에 판별식 $D$는 어떤 값인가요?`,
    widget: { widget: "DiscriminantRootExplorer", params: { a: 1, b: -2, c: -3, lock: ["a", "b"], graph: true, formula: false } },
  },

  steps: [
    {
      id: "roots-are-intercepts",
      title: "실근은 x축과 만나는 점",
      blocks: [
        {
          type: "text",
          md: "이차함수 $y = x^2 - 2x - 3$의 그래프가 $x$축과 만나는 점에서는 $y = 0$이에요. 그러니 그 점의 $x$좌표는 이차방정식 $x^2 - 2x - 3 = 0$의 실근이에요.",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: -2, c: -3, graph: true, formula: false, lock: ["a"] },
          caption: "x축 위에 찍힌 점의 x좌표와 아래에 적힌 근을 비교해 보세요. b, c를 바꿔도 늘 같은가요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^2 - 2x - 3 = (x + 1)(x - 3) = 0 \\\\ x = -1 \\;\\text{또는}\\; x = 3 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = x^2 - 4x - 5$의 그래프가 $x$축과 만나는 두 점 사이의 거리를 구해 보세요.",
            answer: 6,
            hints: ["$x^2 - 4x - 5 = 0$을 풀어요.", "두 근은 $-1$과 $5$예요."],
            explain: "$(x + 1)(x - 5) = 0$에서 $x = -1$, $x = 5$예요. 두 점 $(-1, 0)$, $(5, 0)$ 사이의 거리는 $5 - (-1) = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이차함수 $y = ax^2 + bx + c$의 그래프와 $x$축이 만나는 점의 **$x$좌표**는 이차방정식 $ax^2 + bx + c = 0$의 **실근**이에요.",
        },
      ],
    },
    {
      id: "count-by-d",
      title: "판별식과 만나는 점의 개수",
      blocks: [
        {
          type: "text",
          md: "실근의 개수는 판별식이 알려 줬어요. 그렇다면 그래프와 $x$축이 만나는 점의 개수도 판별식으로 알 수 있어요. 꼭짓점을 끌거나 $c$를 바꿔 세 가지 경우를 모두 만들어 보세요. $a$를 음수로 바꿔도 같은 규칙인가요?",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: -4, c: 3, graph: true, formula: false, lock: ["b"], view: [-4, 8, -6, 6] },
          caption: "D > 0, D = 0, D < 0일 때 포물선은 x축과 각각 어떻게 놓이나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차함수 $y = x^2 - 6x + 9$의 그래프와 $x$축의 위치 관계는 무엇일까요?",
            choices: ["서로 다른 두 점에서 만난다", "한 점에서 만난다(접한다)", "만나지 않는다"],
            answer: 1,
            hints: ["$x^2 - 6x + 9 = 0$의 판별식을 구해요.", "$D = 36 - 36$"],
            explain: "$D = (-6)^2 - 4 \\times 9 = 0$이라서 한 점에서 만나요. $y = (x - 3)^2$이니 꼭짓점 $(3, 0)$이 $x$축 위에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "이차함수의 그래프와 x축의 위치 관계",
          md: `이차방정식 $ax^2 + bx + c = 0$의 판별식을 $D$라 하면

- $D > 0$: 서로 다른 두 점에서 만난다
- $D = 0$: 한 점에서 만난다(접한다)
- $D < 0$: 만나지 않는다`,
        },
      ],
    },
    {
      id: "condition-k",
      title: "위치 관계로 계수 찾기",
      blocks: [
        {
          type: "text",
          md: "$y = x^2 + 2x + k$의 그래프가 $x$축과 서로 다른 두 점에서 만나려면 $k$는 어떤 범위여야 할까요? 그래프를 그리지 않고 판별식으로 구해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\frac{D}{4} = 1^2 - k > 0 \\\\ k < 1 \\end{gathered}",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: 2, c: -2, graph: true, formula: false, lock: ["a", "b"] },
          caption: "c(= k)가 1보다 작을 때, 1일 때, 1보다 클 때를 각각 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = x^2 - 4x + k$의 그래프가 $x$축에 **접할** 때, $k$의 값을 구해 보세요.",
            answer: 4,
            hints: ["접하면 $D = 0$이에요.", "$\\frac{D}{4} = (-2)^2 - k$"],
            explain: "$\\frac{D}{4} = 4 - k = 0$에서 $k = 4$예요. 이때 $y = (x - 2)^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'$x$축과 **만난다**'는 두 점에서 만나는 경우와 접하는 경우를 모두 포함해서 $D \\ge 0$이에요. '서로 다른 두 점에서 만난다'일 때만 $D > 0$이에요.",
        },
      ],
    },
    {
      id: "parabola-and-line",
      title: "포물선과 직선이 만나는 점",
      blocks: [
        {
          type: "text",
          md: "$x$축 대신 다른 직선이라면 어떨까요? 포물선 $y = x^2$과 직선 $y = 2x + n$이 만나는 점에서는 두 식의 $y$값이 같아요. 그래서 $x^2 = 2x + n$, 곧 $x^2 - 2x - n = 0$의 실근이 만나는 점의 $x$좌표예요.",
        },
        {
          type: "widget",
          widget: "ParabolaLineMeet",
          params: { a: 1, b: 0, c: 0, m: 2, n: 3, lock: ["m"] },
          caption: "직선을 아래로 끌어내려 보세요. 만나는 점이 1개가 되는 순간, 연립한 식의 판별식은 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "포물선 $y = x^2$과 직선 $y = x + 2$가 만나는 두 점 중 $x$좌표가 **큰** 점의 $x$좌표를 구해 보세요.",
            answer: 2,
            hints: ["$x^2 = x + 2$를 풀어요.", "$x^2 - x - 2 = (x + 1)(x - 2)$"],
            explain: "$x^2 - x - 2 = 0$에서 $x = -1$ 또는 $x = 2$예요. 큰 쪽은 2이고, 그 점은 $(2, 4)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이차함수 $y = ax^2 + bx + c$의 그래프와 직선 $y = mx + n$이 만나는 점의 $x$좌표는 이차방정식 $ax^2 + bx + c = mx + n$의 실근이에요.",
        },
      ],
    },
    {
      id: "tangent-line",
      title: "접하는 직선",
      blocks: [
        {
          type: "text",
          md: "$ax^2 + bx + c = mx + n$을 정리한 $ax^2 + (b - m)x + (c - n) = 0$의 판별식 $D$의 부호가 위치 관계를 정해요. 이번에는 **기울기**를 바꿔 보세요. 원점을 지나는 직선이 포물선 $y = x^2 + 1$에 접하는 기울기는 몇 개인가요?",
        },
        {
          type: "widget",
          widget: "ParabolaLineMeet",
          params: { a: 1, b: 0, c: 1, m: 0, n: 0, lock: ["n"], view: [-5, 5, -3, 8] },
          caption: "기울기가 얼마일 때 접하나요? 양수 쪽과 음수 쪽에 하나씩 있나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^2 + 1 = mx \\;\\Rightarrow\\; x^2 - mx + 1 = 0 \\\\ D = m^2 - 4 = 0 \\\\ m = \\pm 2 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = x^2 - 2x + 3$의 그래프와 직선 $y = 2x + k$가 **접할** 때, $k$의 값을 구해 보세요.",
            answer: -1,
            hints: ["$x^2 - 2x + 3 = 2x + k$를 한쪽으로 정리해요.", "$x^2 - 4x + (3 - k) = 0$의 $\\frac{D}{4}$가 0이에요."],
            explain: "$\\frac{D}{4} = (-2)^2 - (3 - k) = 1 + k = 0$에서 $k = -1$이에요. 이때 $x^2 - 4x + 4 = 0$이라 접점의 $x$좌표는 2예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "이차함수의 그래프와 직선의 위치 관계",
          md: `두 식을 연립한 이차방정식 $ax^2 + (b - m)x + (c - n) = 0$의 판별식을 $D$라 하면

- $D > 0$: 서로 다른 두 점에서 만난다
- $D = 0$: 한 점에서 만난다(접한다)
- $D < 0$: 만나지 않는다`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-root-is-intersection",
      question: "방정식의 근이 왜 그래프가 만나는 점이에요?",
      answer: [
        {
          type: "text",
          md: "그래프 위의 점은 그 식을 만족하는 $(x, y)$예요. 두 그래프가 만나는 점은 **두 식을 동시에** 만족해요. $x$축의 식은 $y = 0$이니, $y = ax^2 + bx + c$와 $y = 0$을 동시에 만족하는 $x$는 $ax^2 + bx + c = 0$의 근이에요.",
        },
      ],
      children: [
        {
          id: "why-simultaneous-graph",
          question: "두 그래프의 교점이 연립방정식의 해라는 건 언제 배웠죠?",
          answer: [
            {
              type: "text",
              md: "중학교에서 두 일차함수의 그래프의 교점이 연립일차방정식의 해라는 것을 배웠어요. 직선 두 개가 직선과 포물선으로 바뀌었을 뿐 생각은 똑같아요.",
            },
          ],
          leadsTo: "m2-graph-simultaneous",
        },
      ],
    },
    {
      id: "why-imaginary-invisible",
      question: "허근은 그래프의 어디에 있어요?",
      answer: [
        {
          type: "text",
          md: "보이지 않아요. 좌표평면의 $x$축에는 실수만 놓여 있어서, 그래프에서 읽을 수 있는 것은 실근뿐이에요. $D < 0$일 때 포물선이 $x$축과 만나지 않는다는 것이 '실근이 없다, 곧 두 근이 모두 허근이다'라는 신호예요.",
        },
      ],
      children: [
        {
          id: "why-still-roots",
          question: "만나지 않는데도 근이 있다고 해요?",
          answer: [
            {
              type: "text",
              md: "네. 복소수 범위에서는 근이 있어요. 예를 들어 $y = x^2 + 1$의 그래프는 $x$축 위에 떠 있지만 $x^2 + 1 = 0$은 허근 $\\pm i$를 가져요. 그래프와 $x$축의 교점은 그중 **실근만** 보여 줘요.",
            },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
    {
      id: "why-tangent-d-zero",
      question: "접한다는 것이 왜 D = 0이에요?",
      answer: [
        {
          type: "text",
          md: "직선을 조금씩 옮기면 두 교점이 서로 가까워지다가 하나로 겹쳐요. 그 순간이 접하는 순간이에요. 두 교점의 $x$좌표는 이차방정식의 두 실근이었으니, 둘이 겹친다는 것은 **중근**이라는 뜻이고 그때 $D = 0$이에요.",
        },
        {
          type: "widget",
          widget: "ParabolaLineMeet",
          params: { a: 1, b: 0, c: 0, m: 0, n: 4, lock: ["m"], view: [-5, 5, -3, 8] },
          caption: "직선을 내리면 두 교점 사이의 거리는 어떻게 되나요?",
        },
      ],
      children: [
        {
          id: "why-like-circle-tangent",
          question: "원의 접선과 같은 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "비슷해요. 원의 접선은 원과 한 점에서만 만나는 직선이었어요. 포물선에서도 $y = mx + n$ 꼴의 직선이 한 점에서 만날 때 접한다고 해요. 다만 $y$축에 평행한 직선은 포물선과 한 점에서 만나지만 접선이 아니에요. 그 직선은 포물선을 뚫고 지나가요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-set-equal",
      question: "왜 두 식을 같다고 놓아요?",
      answer: [
        {
          type: "text",
          md: "만나는 점에서는 포물선의 $y$값과 직선의 $y$값이 같기 때문이에요. $y = ax^2 + bx + c$의 $y$ 자리에 $mx + n$을 넣으면 $y$가 사라지고 $x$만의 이차방정식이 남아요. 연립방정식의 대입법과 같아요.",
        },
      ],
      children: [
        {
          id: "why-substitution",
          question: "대입법이 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "한 방정식을 한 문자에 대해 푼 다음 다른 방정식에 넣어서 문자를 하나 없애는 방법이에요. 여기서는 두 식이 이미 $y = \\cdots$ 꼴이라서 바로 같다고 놓을 수 있어요.",
            },
          ],
          leadsTo: "m2-simultaneous-equations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "bigger-intercept",
      title: "x축과 만나는 점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = x^2 - x - 6$의 그래프가 $x$축과 만나는 두 점 중 $x$좌표가 **큰** 점의 $x$좌표를 구해 보세요.",
        answer: 3,
        hints: ["$x^2 - x - 6 = 0$을 인수분해해요."],
        explain: "$(x + 2)(x - 3) = 0$에서 $x = -2$ 또는 $x = 3$이에요. 큰 쪽은 3이에요.",
      },
    },
    {
      id: "position-x-axis",
      title: "위치 관계 판별",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차함수 $y = -x^2 + 2x - 3$의 그래프와 $x$축의 위치 관계는 무엇일까요?",
        choices: ["서로 다른 두 점에서 만난다", "한 점에서 만난다(접한다)", "만나지 않는다"],
        answer: 2,
        hints: ["$-x^2 + 2x - 3 = 0$의 판별식을 구해요.", "$D = 2^2 - 4 \\times (-1) \\times (-3)$"],
        explain: "$D = 4 - 12 = -8 < 0$이라서 만나지 않아요. $y = -(x - 1)^2 - 2$로 꼭짓점 $(1, -2)$가 $x$축 아래에 있고 위로 볼록해요.",
      },
    },
    {
      id: "touch-x-axis-puzzle",
      title: "x축에 접하게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "포물선 $y = x^2 - 4x + c$의 꼭짓점을 끌거나 $c$를 바꾸어, 그래프가 $x$축에 **접하게** 해 보세요.",
        widget: "DiscriminantRootExplorer",
        params: { a: 1, b: -4, c: 1, graph: true, formula: false, lock: ["a", "b"], view: [-4, 8, -6, 6] },
        goal: (s) => {
          const d = dre(s);
          return !!d && d.a === 1 && d.b === -4 && d.kind === "double";
        },
        hints: ["접하면 $D = 0$이에요.", "$D = 16 - 4c$"],
        explain: "$16 - 4c = 0$에서 $c = 4$예요. $y = x^2 - 4x + 4 = (x - 2)^2$의 꼭짓점 $(2, 0)$이 $x$축 위에 놓여요.",
      },
    },
    {
      id: "two-points-k",
      title: "두 점에서 만날 조건",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = x^2 - 2kx + k^2 + k - 2$의 그래프가 $x$축과 **서로 다른 두 점**에서 만나도록 하는 가장 큰 정수 $k$를 구해 보세요.",
        answer: 1,
        hints: ["$D > 0$이어야 해요.", "$\\frac{D}{4} = k^2 - (k^2 + k - 2)$"],
        explain: "$\\frac{D}{4} = k^2 - (k^2 + k - 2) = 2 - k > 0$에서 $k < 2$예요. 가장 큰 정수는 1이에요.",
      },
    },
    {
      id: "tangent-line-puzzle",
      title: "직선을 접하게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 $y = 2x + n$을 위아래로 끌어, 포물선 $y = x^2$에 **접하게** 해 보세요.",
        widget: "ParabolaLineMeet",
        params: { a: 1, b: 0, c: 0, m: 2, n: 3, lock: ["m"] },
        goal: (s) => {
          const p = meet(s);
          return !!p && p.m === 2 && p.count === 1;
        },
        hints: ["$x^2 = 2x + n$을 정리하면 $x^2 - 2x - n = 0$이에요.", "$\\frac{D}{4} = 1 + n$이 0이 되어야 해요."],
        explain: "$\\frac{D}{4} = 1 + n = 0$에서 $n = -1$이에요. $x^2 - 2x + 1 = 0$이라 접점은 $(1, 1)$이에요.",
      },
    },
    {
      id: "tangent-slope-puzzle",
      title: "원점을 지나는 접선",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "원점을 지나는 직선 $y = mx$의 기울기를 바꾸어, 포물선 $y = x^2 + 4$에 접하게 해 보세요. 단, 기울기는 **음수**여야 해요.",
        widget: "ParabolaLineMeet",
        params: { a: 1, b: 0, c: 4, m: 1, n: 0, mRange: [-6, 6, 1], lock: ["n"], view: [-5, 5, -3, 12] },
        goal: (s) => {
          const p = meet(s);
          return !!p && p.n === 0 && p.count === 1 && p.m < 0;
        },
        hints: ["$x^2 + 4 = mx$를 정리하면 $x^2 - mx + 4 = 0$이에요.", "$D = m^2 - 16 = 0$을 만족하는 $m$은 두 개예요."],
        explain: "$m^2 - 16 = 0$에서 $m = \\pm 4$이고, 음수는 $m = -4$예요. $x^2 + 4x + 4 = 0$이라 접점은 $(-2, 8)$이에요.",
      },
    },
  ],
};

export default lesson;
