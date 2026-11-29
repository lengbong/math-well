/**
 * 평행이동과 대칭이동(고1 공통수학2 도형의 이동).
 * 위젯: FigureShiftSubstitute(도형을 옮기고 새 도형 위의 점을 되돌려 x − a가 들어가는 까닭을 본다),
 *       FigureMirrorFlip(x축·y축·원점·직선 y = x에 대한 대칭이동),
 *       ParabolaShifter(중3 되짚기: 포물선의 평행이동)
 */
import type { Lesson } from "@/content/types";
import type { FigureShiftSubstituteState } from "@/widgets/FigureShiftSubstitute";
import type { FigureMirrorFlipState } from "@/widgets/FigureMirrorFlip";

const fs = (s: unknown): FigureShiftSubstituteState | null => (s && typeof s === "object" && "onTarget" in s && "pre" in s ? (s as FigureShiftSubstituteState) : null);
const fm = (s: unknown): FigureMirrorFlipState | null => (s && typeof s === "object" && "mirror" in s && "image" in s ? (s as FigureMirrorFlipState) : null);

const lesson: Lesson = {
  conceptId: "h1-figure-transform",

  hook: {
    title: "오른쪽으로 옮겼는데 왜 빼기일까?",
    md: `지도 앱에서 화면을 끌면 건물도 길도 모양은 그대로인 채 자리만 바뀌어요. 이렇게 도형을 모양과 크기는 그대로 두고 일정한 방향으로 일정한 거리만큼 옮기는 것을 **평행이동**이라고 해요.

원 $x^2 + y^2 = 5$를 끌어 오른쪽으로 3만큼 옮겨 보세요. 새 식에는 $x + 3$이 아니라 $x - 3$이 나타나요. 오른쪽으로 갔는데 왜 빼기일까요?`,
    widget: { widget: "FigureShiftSubstitute", params: { figure: "circle", probe: false } },
  },

  steps: [
    {
      id: "point-shift",
      title: "점의 평행이동",
      blocks: [
        {
          type: "text",
          md: "먼저 점 하나를 옮겨요. 점 P를 끌거나 슬라이더를 움직이며 좌표가 어떻게 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "FigureShiftSubstitute",
          params: { figure: "point", point: [1, 2] },
          caption: "x축 방향으로 3, y축 방향으로 −2만큼 옮기면 좌표는 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(-2, 5)$를 x축 방향으로 3만큼, y축 방향으로 $-4$만큼 평행이동한 점의 좌표는 무엇일까요?",
            choices: ["$(1, 1)$", "$(-5, 9)$", "$(1, 9)$", "$(-5, 1)$"],
            answer: 0,
            hints: ["x좌표에는 3을, y좌표에는 $-4$를 더해요."],
            explain: "$(-2 + 3, 5 - 4) = (1, 1)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 $(x, y)$를 x축 방향으로 $a$만큼, y축 방향으로 $b$만큼 평행이동한 점은 $(x + a, y + b)$예요. 'x축 방향으로 $-2$'는 왼쪽으로 2만큼이라는 뜻이에요.",
        },
      ],
    },
    {
      id: "figure-shift",
      title: "도형의 평행이동",
      blocks: [
        {
          type: "text",
          md: "도형을 옮기면 식이 어떻게 바뀔까요? 원을 옮긴 다음, **새 원 위의 점 Q**를 골라 보세요. Q를 옮긴 만큼 되돌리면 처음 원 위의 점이 돼요.",
        },
        {
          type: "widget",
          widget: "FigureShiftSubstitute",
          params: { figure: "circle", a: 3, b: 1 },
          caption: "Q를 원을 따라 옮겨 보세요. 되돌린 점의 좌표는 Q의 좌표에서 어떻게 계산되나요?",
        },
        {
          type: "text",
          md: "새 원 위의 점 $\\mathrm{Q}(x, y)$를 되돌린 점은 $(x - a, y - b)$예요. 이 점이 처음 원 $x^2 + y^2 = 5$ 위에 있으니 좌표를 넣으면 성립해요. 그 식이 바로 새 원의 방정식이에요.",
        },
        { type: "math", tex: "(x - a)^2 + (y - b)^2 = 5" },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "원 $x^2 + y^2 = 5$를 평행이동해서 방정식이 $(x + 2)^2 + (y - 3)^2 = 5$인 원을 만들어 보세요.",
            widget: "FigureShiftSubstitute",
            params: { figure: "circle", showEquation: false, probe: false },
            goal: (s) => {
              const t = fs(s);
              return !!t && t.figure === "circle" && t.a === -2 && t.b === 3;
            },
            hints: ["$x + 2 = x - (-2)$예요. x축 방향으로 얼마만큼 옮긴 걸까요?", "새 원의 중심이 어디인지 생각해도 돼요."],
            explain: "$x$ 대신 $x - (-2)$, $y$ 대신 $y - 3$이 들어갔으니 x축 방향으로 $-2$만큼, y축 방향으로 3만큼 옮긴 거예요. 중심이 $(0, 0)$에서 $(-2, 3)$으로 갔어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "도형의 평행이동",
          md: "방정식 $f(x, y) = 0$이 나타내는 도형을 x축 방향으로 $a$만큼, y축 방향으로 $b$만큼 평행이동한 도형의 방정식은 $f(x - a, y - b) = 0$이에요. **$x$ 대신 $x - a$, $y$ 대신 $y - b$**를 넣어요.",
        },
      ],
    },
    {
      id: "any-figure",
      title: "직선도 포물선도 같은 규칙",
      blocks: [
        {
          type: "text",
          md: "이 규칙은 원뿐 아니라 어떤 도형에도 통해요. 중학교에서 본 포물선 $y = x^2$의 평행이동을 다시 볼까요? $y = (x - p)^2 + q$는 $y - q = (x - p)^2$, 곧 $x$ 대신 $x - p$, $y$ 대신 $y - q$를 넣은 식이에요.",
        },
        {
          type: "widget",
          widget: "ParabolaShifter",
          params: { a: 1, lock: ["a"], p: 2, q: 1, probe: true, probeX: 3, arrows: [] },
          caption: "꼭짓점을 옮겨 보세요. Q가 온 자리의 x좌표는 왜 x − p인가요?",
        },
        {
          type: "text",
          md: "직선도 마찬가지예요. 직선 $2x - y + 1 = 0$을 옮기며 새 식과 정리한 식을 견주어 보세요.",
        },
        {
          type: "widget",
          widget: "FigureShiftSubstitute",
          params: { figure: "line", line: [2, -1, 1], a: 2, b: 0 },
          caption: "x축 방향으로 1, y축 방향으로 2만큼 옮기면 직선이 어디로 가나요? 왜 그럴까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $2x - y + 1 = 0$을 x축 방향으로 3만큼, y축 방향으로 $-1$만큼 평행이동한 직선의 방정식을 $2x - y + c = 0$으로 쓸 때, $c$의 값은 얼마일까요?",
            answer: -6,
            hints: ["$x$ 대신 $x - 3$, $y$ 대신 $y + 1$을 넣어요.", "$2(x - 3) - (y + 1) + 1 = 0$을 정리해요."],
            explain: "$2(x - 3) - (y + 1) + 1 = 0$을 정리하면 $2x - y - 6 = 0$이에요. $c = -6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "점과 식은 부호가 반대",
          md: "점을 옮길 때는 좌표에 **더하고**($x + a$), 도형의 방정식에서는 **빼요**($x - a$). 점의 좌표는 '어디로 갔는지'를, 식은 새 도형 위의 점이 '어디에서 왔는지'를 따지기 때문이에요.",
        },
      ],
    },
    {
      id: "mirror-point",
      title: "점의 대칭이동",
      blocks: [
        {
          type: "text",
          md: "거울에 비춘 것처럼 도형을 한 직선이나 한 점에 대하여 뒤집는 것을 **대칭이동**이라고 해요. 점 P를 끌고 대칭의 기준을 바꾸며 좌표의 어느 부분이 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "FigureMirrorFlip",
          params: { figure: "point", point: [3, 1] },
          caption: "x축에 대칭이동하면 바뀌는 좌표는 어느 것인가요? 직선 y = x에 대칭이동하면요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(2, -5)$를 원점에 대하여 대칭이동한 점의 좌표는 무엇일까요?",
            choices: ["$(2, 5)$", "$(-2, -5)$", "$(-2, 5)$", "$(-5, 2)$"],
            answer: 2,
            hints: ["원점에 대하여 대칭이동하면 x좌표와 y좌표의 부호가 모두 바뀌어요."],
            explain: "$(x, y) \\to (-x, -y)$이므로 $(-2, 5)$예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 옮겨, 직선 $y = x$에 대하여 대칭이동한 점 P′의 좌표가 $(-2, 4)$가 되게 해 보세요.",
            widget: "FigureMirrorFlip",
            params: { figure: "point", point: [3, 1], mirror: "yx", lock: ["mirror"] },
            goal: (s) => {
              const t = fm(s);
              return !!t && t.mirror === "yx" && t.image[0] === -2 && t.image[1] === 4;
            },
            hints: ["직선 $y = x$에 대칭이동하면 x좌표와 y좌표가 서로 바뀌어요.", "P′에서 거꾸로 생각해요. $(-2, 4)$의 두 좌표를 바꾸면?"],
            explain: "$(x, y) \\to (y, x)$이므로 P는 $(4, -2)$여야 해요. 대칭이동을 한 번 더 하면 제자리로 돌아오니, P′을 다시 대칭이동해서 P를 찾을 수 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "점의 대칭이동",
          md: `점 $(x, y)$를 대칭이동하면

- x축에 대하여: $(x, -y)$
- y축에 대하여: $(-x, y)$
- 원점에 대하여: $(-x, -y)$
- 직선 $y = x$에 대하여: $(y, x)$`,
        },
      ],
    },
    {
      id: "mirror-figure",
      title: "도형의 대칭이동",
      blocks: [
        {
          type: "text",
          md: "도형의 방정식은 어떻게 바뀔까요? 평행이동 때와 같은 생각이에요. 새 도형 위의 점 $(x, y)$를 되돌린 점이 처음 식을 만족해요. x축에 대한 대칭이동이면 되돌린 점이 $(x, -y)$이니 **$y$ 대신 $-y$**를 넣으면 돼요.",
        },
        {
          type: "widget",
          widget: "FigureMirrorFlip",
          params: { figure: "circle", circle: [3, 1, 2] },
          caption: "원의 중심은 점의 대칭이동과 똑같이 움직이나요? 반지름은 바뀌나요?",
        },
        {
          type: "widget",
          widget: "FigureMirrorFlip",
          params: { figure: "line", line: [1, -2, 2], mirror: "yx" },
          caption: "대칭의 기준을 바꿀 때마다 직선의 식에서 어느 계수가 바뀌나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "직선 $2x + y - 3 = 0$을 직선 $y = x$에 대하여 대칭이동한 직선의 방정식은 무엇일까요?",
            choices: ["$2x - y - 3 = 0$", "$x + 2y - 3 = 0$", "$2x + y + 3 = 0$", "$x - 2y + 3 = 0$"],
            answer: 1,
            hints: ["식에서 $x$와 $y$를 서로 바꿔 써요.", "$2y + x - 3 = 0$을 정리해요."],
            explain: "$x$와 $y$를 바꾸면 $2y + x - 3 = 0$, 곧 $x + 2y - 3 = 0$이에요. 처음 직선 위의 점 $(0, 3)$이 $(3, 0)$으로 옮겨지는 것으로 확인할 수 있어요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $(x - 3)^2 + (y + 1)^2 = 4$를 y축에 대하여 대칭이동한 원의 중심의 x좌표는 얼마일까요?",
            answer: -3,
            hints: ["$x$ 대신 $-x$를 넣어요. $(-x - 3)^2 = (x + 3)^2$이에요."],
            explain: "$(-x - 3)^2 + (y + 1)^2 = 4$, 곧 $(x + 3)^2 + (y + 1)^2 = 4$예요. 중심은 $(-3, -1)$이에요. 중심 $(3, -1)$을 y축에 대하여 대칭이동한 점과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "도형의 대칭이동",
          md: `방정식 $f(x, y) = 0$이 나타내는 도형을 대칭이동한 도형의 방정식은

- x축에 대하여: $f(x, -y) = 0$
- y축에 대하여: $f(-x, y) = 0$
- 원점에 대하여: $f(-x, -y) = 0$
- 직선 $y = x$에 대하여: $f(y, x) = 0$`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-minus",
      question: "오른쪽으로 a만큼 옮겼는데 왜 식에는 x − a가 들어가요?",
      answer: [
        {
          type: "text",
          md: "새 도형의 방정식은 **새 도형 위의 점 $(x, y)$**가 만족하는 식이에요. 그런데 우리가 아는 것은 처음 도형의 식뿐이에요. 그래서 새 점을 옮긴 만큼 되돌려 처음 도형 위의 점 $(x - a, y - b)$로 만든 다음 처음 식에 넣어요. 되돌리는 계산이 빼기라서 $x - a$가 나타나요.",
        },
      ],
      children: [
        {
          id: "why-point-plus",
          question: "그럼 점을 옮길 때는 왜 더해요?",
          answer: [
            {
              type: "text",
              md: "점의 평행이동은 처음 점이 '어디로 갔는지'를 묻는 것이라 $x + a$예요. 식은 거꾸로 새 점이 '어디에서 왔는지'를 물어요. 묻는 방향이 반대라서 부호가 반대예요.",
            },
          ],
        },
        {
          id: "why-parabola-same",
          question: "y = (x − p)² + q도 같은 이야기예요?",
          answer: [
            {
              type: "text",
              md: "네. $q$를 좌변으로 옮기면 $y - q = (x - p)^2$이에요. $y = x^2$에서 $x$ 대신 $x - p$, $y$ 대신 $y - q$를 넣은 식이에요. 중학교에서는 $y$에 대해 푼 모양으로 써서 $+q$로 보였을 뿐이에요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
    {
      id: "why-shape-same",
      question: "평행이동해도 도형의 모양과 크기가 정말 그대로예요?",
      answer: [
        {
          type: "text",
          md: "모든 점이 똑같은 방향으로 똑같은 거리만큼 움직이니 두 점 사이의 거리가 바뀌지 않아요. 원으로 보면 $(x - a)^2 + (y - b)^2 = r^2$에서 바뀐 것은 중심뿐이고 $r$은 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-line-slope-same",
          question: "직선은 옮기면 무엇이 그대로예요?",
          answer: [
            {
              type: "text",
              md: "$A(x - a) + B(y - b) + C = 0$을 정리해도 $x$, $y$의 계수 $A$, $B$는 그대로이고 상수항만 바뀌어요. 그래서 기울기가 같아요. 옮긴 직선은 처음 직선과 평행하거나 일치해요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
      ],
    },
    {
      id: "why-swap",
      question: "직선 y = x에 대칭이동하면 왜 x좌표와 y좌표가 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "점 $\\mathrm{P}(a, b)$와 $\\mathrm{P'}(b, a)$를 보면 두 가지가 성립해요. 선분 PP′의 중점 $\\left(\\frac{a + b}{2}, \\frac{a + b}{2}\\right)$는 x좌표와 y좌표가 같으니 직선 $y = x$ 위에 있어요. 또 직선 PP′의 기울기는 $\\frac{a - b}{b - a} = -1$이라 기울기가 1인 직선 $y = x$와 수직이에요. 직선 $y = x$가 선분 PP′을 수직이등분하니 두 점은 이 직선에 대하여 대칭이에요.",
        },
      ],
      children: [
        {
          id: "why-perp-bisector",
          question: "수직이등분하면 왜 대칭이에요?",
          answer: [
            {
              type: "text",
              md: "직선에 대하여 대칭이라는 것은 그 직선을 접는 선으로 종이를 접었을 때 두 점이 겹친다는 뜻이에요. 그러려면 두 점을 이은 선분이 접는 선과 수직이고, 접는 선이 그 선분의 한가운데를 지나야 해요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
      ],
    },
    {
      id: "why-origin-two-flips",
      question: "원점에 대한 대칭이동은 다른 대칭이동과 어떤 사이예요?",
      answer: [
        {
          type: "text",
          md: "x축에 대하여 대칭이동한 다음 y축에 대하여 대칭이동한 것과 같아요. $(x, y) \\to (x, -y) \\to (-x, -y)$이니까요. 순서를 바꿔도 결과가 같아요. 그림으로는 원점을 중심으로 180° 돌린 것이에요.",
        },
      ],
      leadsTo: "m1-coordinate-plane",
    },
  ],

  challenges: [
    {
      id: "shift-point",
      title: "점 옮기기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "점 $(4, -1)$을 x축 방향으로 $-3$만큼, y축 방향으로 5만큼 평행이동한 점의 좌표는 무엇일까요?",
        choices: ["$(7, -6)$", "$(1, 4)$", "$(7, 4)$", "$(1, -6)$"],
        answer: 1,
        hints: ["x좌표에 $-3$을, y좌표에 5를 더해요."],
        explain: "$(4 - 3, -1 + 5) = (1, 4)$예요.",
      },
    },
    {
      id: "flip-point",
      title: "점 뒤집기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "점 $(-2, 3)$을 x축에 대하여 대칭이동한 점의 좌표는 무엇일까요?",
        choices: ["$(2, 3)$", "$(-2, -3)$", "$(2, -3)$", "$(3, -2)$"],
        answer: 1,
        hints: ["x축에 대하여 대칭이동하면 y좌표의 부호만 바뀌어요."],
        explain: "$(x, y) \\to (x, -y)$이므로 $(-2, -3)$이에요.",
      },
    },
    {
      id: "slide-line",
      title: "직선을 옆으로만",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 $2x - y + 1 = 0$을 **x축 방향으로만** 평행이동해서 직선 $2x - y - 5 = 0$과 겹치게 해 보세요.",
        widget: "FigureShiftSubstitute",
        params: { figure: "line", line: [2, -1, 1], lock: ["b"], showEquation: false, probe: false, target: [3, 0] },
        goal: (s) => {
          const t = fs(s);
          return !!t && t.figure === "line" && t.b === 0 && t.C === -5;
        },
        hints: ["x축 방향으로 $a$만큼 옮긴 직선은 $2(x - a) - y + 1 = 0$이에요.", "정리하면 상수항이 $1 - 2a$예요. 이 값이 $-5$가 되게 해요."],
        explain: "$2(x - a) - y + 1 = 0$을 정리하면 $2x - y + 1 - 2a = 0$이에요. $1 - 2a = -5$에서 $a = 3$, 곧 x축 방향으로 3만큼 옮기면 돼요.",
      },
    },
    {
      id: "shift-circle-center",
      title: "옮긴 원의 중심",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 - 4x + 2y - 4 = 0$을 x축 방향으로 $-3$만큼, y축 방향으로 4만큼 평행이동한 원의 중심을 $(p, q)$라고 할 때, $p + q$의 값은 얼마일까요?",
        answer: 2,
        hints: ["먼저 완전제곱식으로 고쳐 처음 원의 중심을 찾아요.", "중심은 점의 평행이동처럼 움직여요."],
        explain: "$(x - 2)^2 + (y + 1)^2 = 9$이므로 처음 중심은 $(2, -1)$이에요. 옮기면 $(2 - 3, -1 + 4) = (-1, 3)$이고 $p + q = 2$예요.",
      },
    },
    {
      id: "mirror-circle",
      title: "거울 속의 원",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "반지름의 길이가 1인 원 C가 있어요. 원 C를 **직선 $y = x$에 대하여** 대칭이동한 원의 방정식이 $(x + 2)^2 + (y - 3)^2 = 1$이 되도록, 대칭의 기준을 고르고 원 C의 중심을 옮겨 보세요.",
        widget: "FigureMirrorFlip",
        params: { figure: "circle", circle: [1, 1, 1], mirror: "x", showEquation: false },
        goal: (s) => {
          const t = fm(s);
          return !!t && t.figure === "circle" && t.mirror === "yx" && t.image[0] === -2 && t.image[1] === 3;
        },
        hints: ["대칭이동한 원의 중심은 $(-2, 3)$이에요.", "직선 $y = x$에 대하여 대칭이동하면 $(-2, 3)$이 되는 점은 어디인가요?"],
        explain: "대칭이동한 원의 중심이 $(-2, 3)$이니 처음 중심은 좌표를 서로 바꾼 $(3, -2)$예요. 원 C는 $(x - 3)^2 + (y + 2)^2 = 1$이에요.",
      },
    },
    {
      id: "flip-then-shift",
      title: "뒤집고 옮기기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "직선 $x - 2y + 4 = 0$을 직선 $y = x$에 대하여 대칭이동한 다음, x축 방향으로 $a$만큼 평행이동했더니 원점을 지났어요. $a$의 값은 얼마일까요?",
        answer: -2,
        hints: ["먼저 $x$와 $y$를 서로 바꿔 대칭이동한 직선을 구해요.", "$2x - y - 4 = 0$에서 $x$ 대신 $x - a$를 넣고, $(0, 0)$을 대입해요."],
        explain: "대칭이동하면 $y - 2x + 4 = 0$, 곧 $2x - y - 4 = 0$이에요. 평행이동하면 $2(x - a) - y - 4 = 0$이고, 원점을 지나므로 $-2a - 4 = 0$, $a = -2$예요.",
      },
    },
  ],
};

export default lesson;
