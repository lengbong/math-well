/**
 * 원의 방정식(고1 공통수학2).
 * 위젯: CircleLocusEquation(중심에서 거리가 r인 격자점을 하나씩 찾아 원을 만들고, 중심·반지름과 표준형·일반형 식을 견준다)
 */
import type { Lesson } from "@/content/types";
import type { CircleLocusEquationState } from "@/widgets/CircleLocusEquation";

const cl = (s: unknown): CircleLocusEquationState | null => (s && typeof s === "object" && "found" in s && "throughMarks" in s ? (s as CircleLocusEquationState) : null);

const lesson: Lesson = {
  conceptId: "h1-circle-equation",

  hook: {
    title: "줄 하나로 그리는 원",
    md: `운동장 한가운데에 말뚝을 박고 5 m짜리 줄을 묶어요. 줄을 팽팽하게 당긴 채 한 바퀴 돌면 발자국이 원을 그려요. 원은 **한 점에서 같은 거리에 있는 점들의 모임**이니까요.

좌표평면에서 말뚝은 원점이에요. 점 P를 끌어 원점에서 거리가 꼭 5인 자리를 찾아보세요. 그런 자리의 좌표 $x$, $y$ 사이에는 어떤 관계가 있을까요?`,
    widget: { widget: "CircleLocusEquation", params: { mode: "locus", r: 5, P: [2, 1], lock: ["r"] } },
  },

  steps: [
    {
      id: "locus",
      title: "거리가 같은 점들을 식으로",
      blocks: [
        {
          type: "text",
          md: "원점 O와 점 $\\mathrm{P}(x, y)$ 사이의 거리는 $\\sqrt{x^2 + y^2}$이에요. 위젯은 이 값의 제곱 $x^2 + y^2$을 보여 줘요. 그 값이 $5^2 = 25$가 되는 자리마다 초록 점이 남아요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 옮겨 원점에서 거리가 5인 격자점을 **8개 이상** 찾아보세요.",
            widget: "CircleLocusEquation",
            params: { mode: "locus", r: 5, P: [2, 1], lock: ["r", "circle"] },
            goal: (s) => {
              const t = cl(s);
              return !!t && t.mode === "locus" && t.found >= 8;
            },
            hints: ["축 위에 있는 점부터 찾아보세요. (5, 0)은 어떤가요?", "제곱해서 더하면 25가 되는 두 자연수를 떠올려 보세요. 9 + 16 = 25예요."],
            explain: "$(\\pm 5, 0)$, $(0, \\pm 5)$, $(\\pm 3, \\pm 4)$, $(\\pm 4, \\pm 3)$까지 모두 12개예요. 어느 점이든 $x^2 + y^2 = 25$를 만족하고, 이 점들은 원 모양으로 늘어서요.",
          },
        },
        {
          type: "text",
          md: "격자점이 아닌 점까지 모두 모으면 원이 돼요. 원 위의 점은 모두 $\\sqrt{x^2 + y^2} = 5$를 만족하고, 양변을 제곱하면 다음과 같아요.",
        },
        { type: "math", tex: "x^2 + y^2 = 25" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 원 $x^2 + y^2 = 25$ **위에 있지 않은** 점은 어느 것일까요?",
            choices: ["$(-4, 3)$", "$(0, -5)$", "$(2, 4)$", "$(-3, -4)$"],
            answer: 2,
            hints: ["좌표를 식의 좌변에 넣어 25가 나오는지 확인해요."],
            explain: "$2^2 + 4^2 = 20$이라 25가 아니에요. $(2, 4)$는 원점에서 거리가 $\\sqrt{20}$으로 5보다 가까워서 원 안쪽에 있어요. 나머지는 모두 제곱의 합이 25예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중심이 원점이고 반지름의 길이가 $r$인 원의 방정식은 $x^2 + y^2 = r^2$이에요. **원 위의 점은 이 식을 만족하고, 이 식을 만족하는 점은 원 위에 있어요.**",
        },
      ],
    },
    {
      id: "standard",
      title: "중심이 (a, b)인 원",
      blocks: [
        {
          type: "text",
          md: "중심이 원점이 아니어도 생각은 같아요. 중심 $\\mathrm{C}(a, b)$와 점 $\\mathrm{P}(x, y)$ 사이의 거리가 $r$이면 돼요. 두 점 사이의 거리를 쓰고 양변을 제곱해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sqrt{(x - a)^2 + (y - b)^2} = r \\\\ (x - a)^2 + (y - b)^2 = r^2 \\end{gathered}",
        },
        {
          type: "widget",
          widget: "CircleLocusEquation",
          params: { mode: "build", center: [0, 0], r: 3, form: "standard" },
          caption: "중심을 (2, −3)으로 옮겨 보세요. 식의 어느 자리가 바뀌나요? 반지름을 바꾸면요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원 $(x - 2)^2 + (y + 3)^2 = 16$의 중심의 좌표는 무엇일까요?",
            choices: ["$(2, 3)$", "$(-2, 3)$", "$(2, -3)$", "$(-2, -3)$"],
            answer: 2,
            hints: ["$y + 3$을 $y - (\\;)$ 꼴로 고쳐 써 보세요."],
            explain: "$y + 3 = y - (-3)$이니 $b = -3$이에요. 중심은 $(2, -3)$이에요. 괄호 안이 0이 되게 하는 값이 중심의 좌표예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $(x - 2)^2 + (y + 3)^2 = 16$의 반지름의 길이는 얼마일까요?",
            answer: 4,
            hints: ["우변은 반지름의 길이가 아니라 그 제곱이에요."],
            explain: "$r^2 = 16$이고 $r > 0$이므로 $r = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "원의 방정식의 표준형",
          md: "중심이 $(a, b)$이고 반지름의 길이가 $r$인 원의 방정식은 $(x - a)^2 + (y - b)^2 = r^2$이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "부호와 제곱",
          md: "$(x + 1)^2 + (y - 4)^2 = 9$의 중심을 $(1, -4)$, 반지름을 9라고 읽기 쉬워요. 식은 $x - a$ 꼴이라 중심은 $(-1, 4)$이고, 우변은 $r^2$이라 반지름의 길이는 3이에요.",
        },
      ],
    },
    {
      id: "general",
      title: "펼친 식에서 원 찾기",
      blocks: [
        {
          type: "text",
          md: "표준형의 괄호를 풀어 정리하면 $x^2 + y^2 + Ax + By + C = 0$ 꼴이 돼요. 이 꼴을 원의 방정식의 **일반형**이라고 해요. 중심과 반지름을 바꾸며 펼친 식의 계수를 살펴보세요.",
        },
        {
          type: "widget",
          widget: "CircleLocusEquation",
          params: { mode: "build", center: [2, -3], r: 5, form: "both" },
          caption: "중심의 x좌표를 1 늘리면 x의 계수는 얼마나 바뀌나요? 반지름만 바꾸면 어느 항이 바뀌나요?",
        },
        {
          type: "text",
          md: "거꾸로 일반형에서 중심과 반지름을 찾으려면 $x$끼리, $y$끼리 모아 **완전제곱식**으로 고쳐요. 좌변에 더한 수는 우변에도 더해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^2 + y^2 - 4x + 6y - 12 = 0 \\\\ (x^2 - 4x + 4) + (y^2 + 6y + 9) \\\\ = 12 + 4 + 9 \\\\ (x - 2)^2 + (y + 3)^2 = 25 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 + 6x - 2y - 6 = 0$의 반지름의 길이는 얼마일까요?",
            answer: 4,
            hints: ["$x^2 + 6x$와 $y^2 - 2y$를 각각 완전제곱식으로 만들려면 무엇을 더해야 하나요?", "9와 1을 양변에 더해요."],
            explain: "$(x^2 + 6x + 9) + (y^2 - 2y + 1) = 6 + 9 + 1$이므로 $(x + 3)^2 + (y - 1)^2 = 16$이에요. 중심은 $(-3, 1)$, 반지름의 길이는 4예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "방정식 $x^2 + y^2 - 2x + 4y - 4 = 0$이 나타내는 원을 만들어 보세요. 중심을 끌고 반지름을 맞춰요.",
            widget: "CircleLocusEquation",
            params: { mode: "build", center: [0, 0], r: 2, showEquation: false },
            goal: (s) => {
              const t = cl(s);
              return !!t && t.mode === "build" && t.a === 1 && t.b === -2 && t.r === 3;
            },
            hints: ["$x^2 - 2x$와 $y^2 + 4y$를 완전제곱식으로 고쳐 보세요.", "양변에 1과 4를 더하면 우변은 얼마가 되나요?"],
            explain: "$(x^2 - 2x + 1) + (y^2 + 4y + 4) = 4 + 1 + 4$이므로 $(x - 1)^2 + (y + 2)^2 = 9$예요. 중심은 $(1, -2)$, 반지름의 길이는 3이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일반형 $x^2 + y^2 + Ax + By + C = 0$은 완전제곱식으로 고쳐 표준형으로 바꾸면 중심과 반지름이 보여요.",
        },
      ],
    },
    {
      id: "conditions",
      title: "언제나 원일까요",
      blocks: [
        {
          type: "text",
          md: "$x^2 + y^2 + Ax + By + C = 0$ 꼴이라고 모두 원은 아니에요. 완전제곱식으로 고쳤을 때 우변이 **양수**여야 반지름이 있어요. 예를 들어 $x^2 + y^2 - 2x + 5 = 0$을 고치면 다음과 같아요.",
        },
        { type: "math", tex: "(x - 1)^2 + y^2 = -4" },
        {
          type: "text",
          md: "제곱의 합은 음수가 될 수 없으니 이 식을 만족하는 점은 없어요. 우변이 0이면 점 하나만 남아요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "방정식 $x^2 + y^2 - 4x + 2y + k = 0$이 원을 나타내려면 $k$는 어떤 범위에 있어야 할까요?",
            choices: ["$k < 5$", "$k > 5$", "$k < -5$", "$k > -5$"],
            answer: 0,
            hints: ["완전제곱식으로 고치면 우변은 $k$에 대한 식이 돼요.", "양변에 4와 1을 더하면 우변은 $5 - k$예요."],
            explain: "$(x - 2)^2 + (y + 1)^2 = 5 - k$예요. 우변이 양수여야 하므로 $5 - k > 0$, 곧 $k < 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원을 정하는 것은 **중심과 반지름** 두 가지예요. 문제의 조건(지름의 양 끝, 축에 접한다, 지나는 점)을 중심과 반지름으로 바꾸면 식을 세울 수 있어요.",
        },
        {
          type: "callout",
          tone: "history",
          title: "도형을 식으로",
          md: "도형을 좌표와 식으로 다루는 방법은 17세기 프랑스의 데카르트가 1637년에 펴낸 『기하학』에서 널리 알려졌어요. 그 뒤로 원이나 직선에 대한 문제를 계산으로 풀 수 있게 됐어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-r-squared",
      question: "왜 우변이 r이 아니라 r²이에요?",
      answer: [
        {
          type: "text",
          md: "원래 조건은 '거리 $= r$', 곧 $\\sqrt{(x - a)^2 + (y - b)^2} = r$이에요. 근호가 있으면 계산이 번거로워서 양변을 제곱해요. 그래서 우변이 $r^2$이 돼요.",
        },
      ],
      children: [
        {
          id: "why-squaring-safe",
          question: "양변을 제곱하면 없던 점이 끼어들지 않나요?",
          answer: [
            {
              type: "text",
              md: "일반적으로는 제곱하면 $A = -B$인 경우도 섞여 들어와요. 여기서는 양변이 모두 0 이상(거리와 반지름)이라 그럴 일이 없어요. 0 이상인 두 수는 제곱이 같으면 서로 같아요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
        {
          id: "why-distance-formula",
          question: "두 점 사이의 거리는 왜 그런 식이에요?",
          answer: [
            {
              type: "text",
              md: "중심 C와 점 P를 빗변의 양 끝으로 하는 직각삼각형을 그리면 두 변의 길이가 $|x - a|$, $|y - b|$예요. 피타고라스 정리로 빗변의 길이의 제곱은 $(x - a)^2 + (y - b)^2$이에요. 위젯의 점선이 바로 그 두 변이에요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-minus-a",
      question: "식에는 x − a인데 왜 중심의 x좌표는 +a예요?",
      answer: [
        {
          type: "text",
          md: "$x - a$는 점 P가 중심에서 가로로 얼마나 떨어졌는지를 나타내요. 중심에서는 떨어진 거리가 0이니 $x - a = 0$, 곧 $x = a$예요. 그래서 괄호 안을 0으로 만드는 값이 중심의 좌표예요.",
        },
      ],
      children: [
        {
          id: "why-like-parabola",
          question: "포물선 y = (x − p)²에서도 비슷한 걸 봤는데요?",
          answer: [
            {
              type: "text",
              md: "같은 원리예요. $y = (x - p)^2$의 꼭짓점이 $x = p$인 것처럼, 식의 $x - a$는 도형이 x축 방향으로 $a$만큼 옮겨진 것을 뜻해요. 원 $x^2 + y^2 = r^2$을 옮긴 것이 $(x - a)^2 + (y - b)^2 = r^2$이에요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
    {
      id: "why-not-function",
      question: "원은 왜 y = (x에 대한 식) 꼴로 쓰지 않아요?",
      answer: [
        {
          type: "text",
          md: "$x^2 + y^2 = 25$에서 $x = 3$이면 $y = 4$도 되고 $y = -4$도 돼요. $x$ 하나에 $y$가 둘이라 함수가 아니에요. $y$에 대해 풀면 $y = \\sqrt{25 - x^2}$(위쪽 반원)과 $y = -\\sqrt{25 - x^2}$(아래쪽 반원) 두 개로 갈라져요. 그래서 원은 $x$, $y$가 함께 들어 있는 **방정식**으로 나타내요.",
        },
      ],
      children: [
        {
          id: "why-function-one-value",
          question: "함수는 왜 y가 하나여야 해요?",
          answer: [
            {
              type: "text",
              md: "함수는 $x$의 값이 정해지면 $y$의 값이 **오직 하나** 정해지는 관계예요. 세로선을 그었을 때 그래프와 두 점에서 만나면 함수의 그래프가 아니에요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-complete-square",
      question: "일반형을 고칠 때 왜 4나 9 같은 수를 더해요?",
      answer: [
        {
          type: "text",
          md: "$x^2 - 4x$는 $(x - 2)^2 = x^2 - 4x + 4$에서 4가 모자란 식이에요. 4를 더해 주면 완전제곱식이 돼요. 더할 수는 **일차항 계수의 절반의 제곱**이에요. 등식이 유지되도록 같은 수를 우변에도 더해요.",
        },
      ],
      children: [
        {
          id: "why-half-square",
          question: "왜 계수의 절반의 제곱이에요?",
          answer: [
            {
              type: "text",
              md: "$(x + k)^2 = x^2 + 2kx + k^2$이에요. 일차항의 계수가 $2k$이니 그 절반이 $k$이고, 상수항은 $k^2$이에요. 이차방정식을 완전제곱식으로 풀 때와 같은 방법이에요.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-radius",
      title: "식에서 반지름 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원 $(x + 4)^2 + (y - 1)^2 = 36$의 반지름의 길이는 얼마일까요?",
        answer: 6,
        hints: ["우변은 반지름의 길이의 제곱이에요."],
        explain: "$r^2 = 36$이므로 $r = 6$이에요. 중심은 $(-4, 1)$이에요.",
      },
    },
    {
      id: "write-standard",
      title: "중심과 반지름으로 식 쓰기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "중심이 $(3, -2)$이고 반지름의 길이가 4인 원의 방정식은 무엇일까요?",
        choices: ["$(x + 3)^2 + (y - 2)^2 = 16$", "$(x - 3)^2 + (y + 2)^2 = 4$", "$(x - 3)^2 + (y + 2)^2 = 16$", "$(x - 3)^2 + (y - 2)^2 = 16$"],
        answer: 2,
        hints: ["$(x - a)^2 + (y - b)^2 = r^2$에 $a = 3$, $b = -2$, $r = 4$를 넣어요."],
        explain: "$y - (-2) = y + 2$이고 $r^2 = 16$이므로 $(x - 3)^2 + (y + 2)^2 = 16$이에요.",
      },
    },
    {
      id: "general-radius",
      title: "일반형에서 반지름 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 - 8x + 2y + 8 = 0$의 반지름의 길이는 얼마일까요?",
        answer: 3,
        hints: ["$x^2 - 8x$에는 16을, $y^2 + 2y$에는 1을 더하면 완전제곱식이 돼요."],
        explain: "$(x^2 - 8x + 16) + (y^2 + 2y + 1) = -8 + 16 + 1$이므로 $(x - 4)^2 + (y + 1)^2 = 9$예요. 반지름의 길이는 3이에요.",
      },
    },
    {
      id: "diameter-ends",
      title: "지름의 양 끝",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 점 $\\mathrm{A}(-1, 2)$, $\\mathrm{B}(5, -6)$을 **지름의 양 끝**으로 하는 원을 만들어 보세요.",
        widget: "CircleLocusEquation",
        params: { mode: "build", center: [0, 0], r: 3, marks: [[-1, 2], [5, -6]], form: "standard" },
        goal: (s) => {
          const t = cl(s);
          return !!t && t.mode === "build" && t.throughMarks && t.r === 5;
        },
        hints: ["지름의 한가운데에 원의 중심이 있어요. 선분 AB의 중점을 구해 보세요.", "반지름의 길이는 중심에서 A까지의 거리예요."],
        explain: "중심은 선분 AB의 중점 $\\left(\\frac{-1 + 5}{2}, \\frac{2 - 6}{2}\\right) = (2, -2)$예요. 반지름의 길이는 $\\sqrt{(2 + 1)^2 + (-2 - 2)^2} = 5$이므로 원의 방정식은 $(x - 2)^2 + (y + 2)^2 = 25$예요.",
      },
    },
    {
      id: "touch-x-axis",
      title: "x축에 접하는 원",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "중심이 $(3, -4)$이고 x축에 접하는 원의 반지름의 길이는 얼마일까요?",
        answer: 4,
        hints: ["원이 x축에 접하면 중심에서 x축까지의 거리가 반지름의 길이와 같아요.", "점 $(3, -4)$에서 x축까지의 거리는 y좌표의 절댓값이에요."],
        explain: "중심에서 x축까지의 거리는 $|-4| = 4$예요. 접하려면 이 거리가 반지름의 길이와 같아야 하니 $r = 4$이고, 원의 방정식은 $(x - 3)^2 + (y + 4)^2 = 16$이에요.",
      },
    },
    {
      id: "three-points",
      title: "세 점을 지나는 원",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 $(0, 0)$, $(6, 0)$, $(0, 8)$을 지나는 원의 반지름의 길이는 얼마일까요?",
        answer: 5,
        hints: ["원의 방정식을 $x^2 + y^2 + Ax + By + C = 0$으로 놓고 세 점의 좌표를 넣어 보세요.", "$(0, 0)$을 넣으면 $C = 0$이에요. 나머지 두 점에서 $A$, $B$를 구해요."],
        explain: "$(0, 0)$에서 $C = 0$, $(6, 0)$에서 $36 + 6A = 0$이므로 $A = -6$, $(0, 8)$에서 $64 + 8B = 0$이므로 $B = -8$이에요. $x^2 + y^2 - 6x - 8y = 0$을 고치면 $(x - 3)^2 + (y - 4)^2 = 25$이므로 반지름의 길이는 5예요.",
      },
    },
  ],
};

export default lesson;
