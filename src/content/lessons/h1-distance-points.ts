/**
 * 두 점 사이의 거리(고1, 공통수학2 평면좌표).
 * 흐름: 수직선 위의 거리 → 직각삼각형을 세워 좌표평면 위의 거리 → 빼는 순서와 원점 → 같은 거리에 있는 점 → 거리로 도형 판별.
 * 위젯: CoordDistanceTriangle(두 점 / 셋째 점 P), PythagorasSquares(왜?)
 */
import type { Lesson } from "@/content/types";
import type { CoordDistanceTriangleState } from "@/widgets/CoordDistanceTriangle";

const tri = (s: unknown): CoordDistanceTriangleState | null => (s && typeof s === "object" && "d2" in s && "dx" in s && "dy" in s ? (s as CoordDistanceTriangleState) : null);

const lesson: Lesson = {
  conceptId: "h1-distance-points",

  hook: {
    title: "자로 잴 수 없는 거리",
    md: `지도 앱에서 두 곳을 찍으면 직선거리가 바로 나와요. 앱은 자를 대지 않아요. 두 곳의 **좌표**만 알고 있어요.

좌표평면 위에 두 점 A, B가 있어요. 가로나 세로로 나란하면 칸을 세면 되지만, 비스듬하면 셀 수 없어요. 두 점을 끌어 보세요. 선분 AB 옆에 늘 따라다니는 도형이 있어요. 무엇인가요?`,
    widget: { widget: "CoordDistanceTriangle", params: { a: [-2, -1], b: [2, 2] } },
  },

  steps: [
    {
      id: "on-number-line",
      title: "수직선 위의 두 점",
      blocks: [
        {
          type: "text",
          md: "쉬운 경우부터 봐요. 두 점이 $x$축 위에 나란히 있어요. 점 A, B를 끌어 자리를 서로 바꿔 보세요. 거리가 음수가 되는 일이 있나요?",
        },
        {
          type: "widget",
          widget: "CoordDistanceTriangle",
          params: { a: [-3, 0], b: [4, 0], view: [-6, 6, -3, 3], lock: ["triangle"] },
          caption: "B가 A의 왼쪽에 있을 때 x좌표의 차는 어떻게 계산되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "수직선 위의 두 점 사이의 거리",
          md: `수직선 위의 두 점 $\\mathrm{A}(x_1)$, $\\mathrm{B}(x_2)$ 사이의 거리는

$\\overline{\\mathrm{AB}} = |x_2 - x_1|$

이에요. 큰 수에서 작은 수를 뺀 값이고, 절댓값 기호가 그 일을 대신해 줘요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "수직선 위의 두 점 $\\mathrm{A}(-3)$, $\\mathrm{B}(4)$ 사이의 거리는 얼마일까요?",
            answer: 7,
            hints: ["$|4 - (-3)|$을 계산해요."],
            explain: "$|4 - (-3)| = |7| = 7$이에요. 순서를 바꿔 $|-3 - 4| = |-7| = 7$로 계산해도 같아요.",
          },
        },
      ],
    },
    {
      id: "build-triangle",
      title: "직각삼각형을 세워요",
      blocks: [
        {
          type: "text",
          md: "이제 비스듬한 선분이에요. 선분 AB를 **빗변**으로 하는 직각삼각형을 세우면, 직각을 낀 두 변은 가로와 세로로 놓여요. 그 길이는 앞에서 본 좌표의 차예요. 두 점을 끌며 거리가 자연수가 되는 자리를 찾아보세요.",
        },
        {
          type: "widget",
          widget: "CoordDistanceTriangle",
          params: { a: [-3, -2], b: [2, 1] },
          caption: "x좌표의 차가 3, y좌표의 차가 4이면 거리는 얼마인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "좌표평면 위의 두 점 사이의 거리",
          md: `두 점 $\\mathrm{A}(x_1, y_1)$, $\\mathrm{B}(x_2, y_2)$ 사이의 거리는 피타고라스 정리에서

$\\overline{\\mathrm{AB}} = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$

이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 점 $\\mathrm{A}(1, 2)$, $\\mathrm{B}(4, 6)$ 사이의 거리는 얼마일까요?",
            answer: 5,
            hints: ["$x$좌표의 차와 $y$좌표의 차를 먼저 구해요.", "$\\sqrt{3^2 + 4^2}$을 계산해요."],
            explain: "$x$좌표의 차는 $4 - 1 = 3$, $y$좌표의 차는 $6 - 2 = 4$예요. $\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$예요.",
          },
        },
      ],
    },
    {
      id: "order-and-origin",
      title: "빼는 순서와 원점",
      blocks: [
        {
          type: "text",
          md: "좌표의 차는 **제곱**해서 쓰니, 어느 점에서 어느 점을 빼도 결과가 같아요. $(-6)^2$과 $6^2$은 둘 다 36이에요. 그래서 공식에는 절댓값 기호가 없어도 돼요.",
        },
        {
          type: "text",
          md: "한 점이 원점 $\\mathrm{O}(0, 0)$이면 더 간단해요. 원점과 점 $\\mathrm{A}(x_1, y_1)$ 사이의 거리는 다음과 같아요.",
        },
        { type: "math", tex: "\\overline{\\mathrm{OA}} = \\sqrt{x_1^2 + y_1^2}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 $\\mathrm{A}(-2, 3)$, $\\mathrm{B}(4, -1)$ 사이의 거리는 얼마일까요?",
            choices: ["$2\\sqrt{5}$", "$2\\sqrt{13}$", "$\\sqrt{10}$", "$10$"],
            answer: 1,
            hints: ["음수를 뺄 때는 괄호를 써요. $4 - (-2)$와 $-1 - 3$을 구해요.", "$\\sqrt{6^2 + (-4)^2}$을 계산하고 근호 안을 간단히 해요."],
            explain: "$\\sqrt{\\{4 - (-2)\\}^2 + (-1 - 3)^2} = \\sqrt{36 + 16} = \\sqrt{52} = 2\\sqrt{13}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\sqrt{6^2 + 4^2}$을 $6 + 4 = 10$으로 계산하면 틀려요. 근호는 덧셈 위로 나눠 씌울 수 없어요. 직각삼각형에서 빗변은 다른 두 변의 길이의 합보다 늘 짧아요. 또 $4 - (-2)$를 $4 - 2$로 쓰는 부호 실수도 잦아요.",
        },
      ],
    },
    {
      id: "equidistant",
      title: "같은 거리에 있는 점",
      blocks: [
        {
          type: "text",
          md: "두 마을 A, B에서 같은 거리에 있는 곳에 정류장을 세우려고 해요. 정류장은 도로($x$축) 위에만 세울 수 있어요. 점 P를 $x$축을 따라 끌어 두 선분의 길이가 같아지는 곳을 찾아보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 $x$축 위에서 옮겨 두 점 $\\mathrm{A}(-2, 1)$, $\\mathrm{B}(3, 4)$에서 같은 거리에 있게 해 보세요.",
            widget: "CoordDistanceTriangle",
            params: { a: [-2, 1], b: [3, 4], third: "x", p: [-4, 0], lock: ["a", "b"] },
            goal: (s) => {
              const g = tri(s);
              return !!g && g.p != null && g.pa2 != null && g.pa2 === g.pb2;
            },
            hints: ["P가 A에 가까우면 오른쪽으로, B에 가까우면 왼쪽으로 옮겨요.", "P의 좌표를 $(a, 0)$으로 놓고 $\\overline{\\mathrm{PA}}^2 = \\overline{\\mathrm{PB}}^2$으로 식을 세워 봐요."],
            explain: "$\\mathrm{P}(a, 0)$으로 놓으면 $(a + 2)^2 + 1 = (a - 3)^2 + 16$이에요. 전개하면 $a^2 + 4a + 5 = a^2 - 6a + 25$, $10a = 20$, $a = 2$예요. $\\mathrm{P}(2, 0)$에서 두 거리는 모두 $\\sqrt{17}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "거리가 같다는 조건은 **거리의 제곱이 같다**로 바꿔 써요. 그러면 근호가 사라지고, 양변의 이차항도 지워져서 일차방정식만 남아요.",
        },
      ],
    },
    {
      id: "shape-by-distance",
      title: "거리로 도형의 모양 알아내기",
      blocks: [
        {
          type: "text",
          md: "세 꼭짓점의 좌표를 알면 세 변의 길이를 모두 구할 수 있어요. 그러면 그림을 그리지 않고도 어떤 삼각형인지 알 수 있어요.",
        },
        {
          type: "text",
          md: `- 두 변의 길이가 같으면 **이등변삼각형**이에요.
- 가장 긴 변의 길이의 제곱이 나머지 두 변의 길이의 제곱의 합과 같으면 **직각삼각형**이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 점 $\\mathrm{A}(-1, 1)$, $\\mathrm{B}(3, -1)$, $\\mathrm{C}(2, 2)$를 꼭짓점으로 하는 삼각형 ABC는 어떤 삼각형일까요?",
            choices: ["정삼각형", "$\\angle \\mathrm{A} = 90°$인 직각삼각형", "$\\angle \\mathrm{C} = 90°$인 직각이등변삼각형", "직각이 없는 이등변삼각형"],
            answer: 2,
            hints: ["세 변의 길이의 제곱을 각각 구해요.", "$\\overline{\\mathrm{AB}}^2 = 20$이에요. 나머지 둘도 구해 견주어 봐요."],
            explain: "$\\overline{\\mathrm{AB}}^2 = 4^2 + (-2)^2 = 20$, $\\overline{\\mathrm{BC}}^2 = (-1)^2 + 3^2 = 10$, $\\overline{\\mathrm{CA}}^2 = (-3)^2 + (-1)^2 = 10$이에요. $\\overline{\\mathrm{BC}} = \\overline{\\mathrm{CA}}$이고 $\\overline{\\mathrm{BC}}^2 + \\overline{\\mathrm{CA}}^2 = \\overline{\\mathrm{AB}}^2$이니, 빗변이 AB인 직각이등변삼각형이에요. 직각은 빗변과 마주 보는 $\\angle \\mathrm{C}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "도형의 성질을 좌표의 **계산**으로 확인하는 것이 이 단원 전체의 생각이에요. 두 점 사이의 거리는 그 첫 도구예요. 다음 단원의 원의 방정식도 이 공식에서 바로 나와요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-triangle",
      question: "왜 굳이 직각삼각형을 그려요? 그냥 칸을 세면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "가로나 세로로 놓인 선분은 칸을 세면 돼요. 하지만 비스듬한 선분은 칸을 대각선으로 가로질러서 셀 수가 없어요. 그래서 셀 수 있는 가로 변과 세로 변을 먼저 구하고, 피타고라스 정리로 빗변의 길이를 알아내요.",
        },
      ],
      children: [
        {
          id: "why-pythagoras",
          question: "피타고라스 정리는 왜 성립해요?",
          answer: [
            {
              type: "text",
              md: "직각을 낀 두 변 위에 그린 정사각형의 넓이의 합이 빗변 위에 그린 정사각형의 넓이와 같아요. 두 변의 길이를 바꿔 가며 세 넓이를 견주어 보세요.",
            },
            { type: "widget", widget: "PythagorasSquares", params: { a: 4, b: 3 } },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-order",
      question: "왜 빼는 순서를 바꿔도 답이 같아요?",
      answer: [
        {
          type: "text",
          md: "$x_2 - x_1$과 $x_1 - x_2$는 부호만 반대인 수예요. 부호만 다른 두 수는 제곱하면 같아져요. $(-6)^2 = 36 = 6^2$이에요. 공식에서는 좌표의 차를 제곱해서 쓰니 순서가 결과에 영향을 주지 않아요.",
        },
      ],
      children: [
        {
          id: "why-negative-square",
          question: "음수를 제곱하면 왜 양수가 돼요?",
          answer: [
            {
              type: "text",
              md: "음수에 음수를 곱하면 양수가 되기 때문이에요. $(-6) \\times (-6) = +36$이에요. 부호가 같은 두 수의 곱은 늘 양수예요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-absolute",
      question: "수직선에서는 절댓값을 쓰는데, 좌표평면 공식에는 왜 절댓값이 없어요?",
      answer: [
        {
          type: "text",
          md: "수직선에서는 차를 그대로 쓰니 음수가 나오지 않게 절댓값을 씌워요. 좌표평면에서는 차를 제곱하니 이미 음수가 될 수 없어요. 실제로 두 점의 $y$좌표가 같으면 공식은 $\\sqrt{(x_2 - x_1)^2}$이 되고, 이것은 $|x_2 - x_1|$과 같아요. 수직선의 공식은 좌표평면 공식의 특별한 경우예요.",
        },
      ],
      children: [
        {
          id: "why-root-of-square",
          question: "왜 $\\sqrt{a^2}$은 $a$가 아니라 $|a|$예요?",
          answer: [
            {
              type: "text",
              md: "근호는 제곱근 가운데 **음이 아닌** 것을 뜻해요. $a = -3$이면 $\\sqrt{(-3)^2} = \\sqrt{9} = 3$이에요. $-3$이 아니에요. $a$가 음수일 때는 부호를 바꾼 $-a$가 답이니, 한꺼번에 $|a|$라고 써요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
        {
          id: "why-abs-meaning",
          question: "절댓값이 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "수직선에서 원점과 그 수를 나타내는 점 사이의 거리예요. 거리이니 음수가 될 수 없어요. $|-7| = 7$, $|7| = 7$이에요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-square-equation",
      question: "거리가 같은 점을 찾을 때 왜 제곱해서 식을 세워요?",
      answer: [
        {
          type: "text",
          md: "거리는 음이 아닌 수예요. 음이 아닌 두 수는 제곱이 같으면 원래 수도 같아요. 그러니 $\\overline{\\mathrm{PA}} = \\overline{\\mathrm{PB}}$ 대신 $\\overline{\\mathrm{PA}}^2 = \\overline{\\mathrm{PB}}^2$을 풀어도 돼요. 제곱하면 근호가 없어져 계산이 훨씬 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-linear-left",
          question: "제곱했는데 왜 이차방정식이 아니라 일차방정식이 돼요?",
          answer: [
            {
              type: "text",
              md: "$(a + 2)^2 + 1 = (a - 3)^2 + 16$을 전개하면 양변에 똑같이 $a^2$이 생겨요. 양변에서 $a^2$을 빼면 일차항과 상수항만 남아요. 그래서 답이 하나로 정해져요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-map",
      question: "지도 앱은 정말 이 공식으로 거리를 구해요?",
      answer: [
        {
          type: "callout",
          tone: "story",
          md: "동네처럼 좁은 범위에서는 땅을 평면으로 보아도 차이가 거의 없어서 이 공식과 같은 생각으로 계산할 수 있어요. 하지만 지구는 둥글어요. 나라와 나라 사이처럼 먼 거리는 공 모양의 겉면을 따라 재야 해서 다른 공식을 써요. 그 공식도 출발점은 좌표로 거리를 계산한다는 같은 생각이에요.",
        },
      ],
      leadsTo: "m1-coordinate-plane",
    },
  ],

  challenges: [
    {
      id: "basic-distance",
      title: "두 점 사이의 거리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 점 $\\mathrm{A}(2, -1)$, $\\mathrm{B}(-4, 7)$ 사이의 거리는 얼마일까요?",
        answer: 10,
        hints: ["$x$좌표의 차는 $-4 - 2$, $y$좌표의 차는 $7 - (-1)$이에요."],
        explain: "$\\sqrt{(-4 - 2)^2 + \\{7 - (-1)\\}^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$이에요.",
      },
    },
    {
      id: "radical-distance",
      title: "근호가 남는 거리",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 $\\mathrm{A}(1, -2)$, $\\mathrm{B}(3, 4)$ 사이의 거리는 얼마일까요?",
        choices: ["$8$", "$2\\sqrt{10}$", "$4\\sqrt{2}$", "$2\\sqrt{2}$"],
        answer: 1,
        hints: ["$\\sqrt{2^2 + 6^2}$을 계산해요.", "$40 = 4 \\times 10$이에요."],
        explain: "$\\sqrt{(3 - 1)^2 + \\{4 - (-2)\\}^2} = \\sqrt{4 + 36} = \\sqrt{40} = 2\\sqrt{10}$이에요.",
      },
    },
    {
      id: "make-five",
      title: "거리가 5인 비스듬한 선분",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 $\\mathrm{A}(-3, -2)$는 고정되어 있어요. 점 B를 옮겨 선분 AB의 길이가 정확히 5가 되게 해 보세요. 단, 선분 AB는 가로나 세로로 놓이면 안 돼요. (거리 계산은 가려 두었어요.)",
        widget: "CoordDistanceTriangle",
        params: { a: [-3, -2], b: [1, 2], lock: ["a"], showLength: false },
        goal: (s) => {
          const g = tri(s);
          return !!g && g.d2 === 25 && g.dx !== 0 && g.dy !== 0;
        },
        hints: ["제곱해서 더하면 25가 되는 두 자연수를 찾아요.", "$3^2 + 4^2 = 25$예요. 가로로 3칸, 세로로 4칸 떨어진 곳을 찾아보세요."],
        explain: "$3^2 + 4^2 = 25$이니 좌표의 차가 3과 4이면 돼요. 예를 들어 B를 $(0, 2)$에 놓으면 $x$좌표의 차가 3, $y$좌표의 차가 4여서 $\\sqrt{9 + 16} = 5$예요. $(1, 1)$, $(-6, 2)$ 같은 자리도 돼요.",
      },
    },
    {
      id: "find-coordinate",
      title: "빠진 좌표",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 점 $\\mathrm{A}(a, 1)$, $\\mathrm{B}(2, 5)$ 사이의 거리가 5일 때, 양수 $a$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$(a - 2)^2 + (1 - 5)^2 = 25$로 식을 세워요.", "$(a - 2)^2 = 9$를 만족시키는 $a$는 두 개예요. 그 가운데 양수를 골라요."],
        explain: "$(a - 2)^2 + 16 = 25$에서 $(a - 2)^2 = 9$, $a - 2 = \\pm 3$이에요. $a = 5$ 또는 $a = -1$이고, 양수는 $a = 5$예요.",
      },
    },
    {
      id: "equidistant-y-axis",
      title: "y축 위의 같은 거리",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P를 $y$축 위에서 옮겨 두 점 $\\mathrm{A}(-2, 3)$, $\\mathrm{B}(4, 1)$에서 같은 거리에 있게 해 보세요.",
        widget: "CoordDistanceTriangle",
        params: { a: [-2, 3], b: [4, 1], third: "y", p: [0, 4], lock: ["a", "b"] },
        goal: (s) => {
          const g = tri(s);
          return !!g && g.p != null && g.pa2 != null && g.pa2 === g.pb2;
        },
        hints: ["P의 좌표를 $(0, b)$로 놓아요.", "$(0 + 2)^2 + (b - 3)^2 = (0 - 4)^2 + (b - 1)^2$을 풀어요."],
        explain: "$\\mathrm{P}(0, b)$로 놓으면 $4 + (b - 3)^2 = 16 + (b - 1)^2$이에요. 전개하면 $b^2 - 6b + 13 = b^2 - 2b + 17$, $-4b = 4$, $b = -1$이에요. $\\mathrm{P}(0, -1)$에서 두 거리는 모두 $\\sqrt{20} = 2\\sqrt{5}$예요.",
      },
    },
    {
      id: "on-line-y-equals-x",
      title: "직선 y = x 위의 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "직선 $y = x$ 위의 점 $\\mathrm{P}(a, a)$가 두 점 $\\mathrm{A}(-1, 2)$, $\\mathrm{B}(3, 4)$에서 같은 거리에 있을 때, $a$의 값은 얼마일까요? (분수로 답해도 돼요.)",
        answer: 5 / 3,
        hints: ["$\\overline{\\mathrm{PA}}^2 = \\overline{\\mathrm{PB}}^2$으로 식을 세워요.", "$(a + 1)^2 + (a - 2)^2 = (a - 3)^2 + (a - 4)^2$을 전개해요."],
        explain: "$(a + 1)^2 + (a - 2)^2 = 2a^2 - 2a + 5$이고 $(a - 3)^2 + (a - 4)^2 = 2a^2 - 14a + 25$예요. 두 식이 같으니 $-2a + 5 = -14a + 25$, $12a = 20$, $a = \\frac{5}{3}$예요.",
      },
    },
  ],
};

export default lesson;
