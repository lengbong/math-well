/**
 * 무리식과 무리함수(고1, 공통수학2 유리함수와 무리함수).
 * 2022 개정: 무리식의 값이 실수가 되는 조건, 분모의 유리화, 무리함수 y = √(ax), y = √(a(x − p)) + q의 그래프.
 * y = √x는 y = x² (x ≥ 0)의 역함수로 이해한다.
 * 위젯: InverseGraphMirror(y = x 거울, square), RadicalGraphShifter(시작점 끌기)
 */
import type { Lesson } from "@/content/types";
import type { RadicalGraphShifterState } from "@/widgets/RadicalGraphShifter";

const rad = (s: unknown): RadicalGraphShifterState | null =>
  s && typeof s === "object" && "sign" in s && "a" in s && "throughMarks" in s ? (s as RadicalGraphShifterState) : null;

const lesson: Lesson = {
  conceptId: "h1-irrational-function",

  hook: {
    title: "두 배 높은 곳에서 떨어지면",
    md: `공을 가만히 놓으면 떨어진 거리는 시간의 **제곱**에 비례해요. 1초에 약 5 m, 2초에 약 20 m, 3초에 약 45 m예요. 그러면 거꾸로, 두 배 높은 곳에서 놓은 공은 떨어지는 데 시간이 두 배 걸릴까요?

"시간 → 거리"를 거꾸로 돌려 "거리 → 시간"으로 읽어야 해요. 아래는 $y = x^2$ $(x \\ge 0)$의 그래프예요. 점 P를 끌어 좌표를 맞바꾼 점 P′의 자취를 모아 보세요. 어떤 모양의 곡선이 생기나요?`,
    widget: { widget: "InverseGraphMirror", params: { kind: "square", px: 1, showEquation: false } },
  },

  steps: [
    {
      id: "irrational-expression",
      title: "무리식과 실수가 되는 조건",
      blocks: [
        {
          type: "text",
          md: "$\\sqrt{x + 3}$, $\\frac{1}{\\sqrt{x} - 1}$처럼 근호 안에 문자가 있고 유리식으로 나타낼 수 없는 식을 **무리식**이라고 해요. 아래는 $y = \\sqrt{x + 3}$의 그래프예요. 시작하는 점을 좌우로 끌며 근호 안의 식과 정의역이 어떻게 함께 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalGraphShifter",
          params: { a: 1, p: -3, q: 0, lock: ["a", "q", "sign"], ghost: false, form: "expanded" },
          caption: "그래프가 시작하는 곳에서 근호 안의 값은 얼마인가요? 그보다 왼쪽에는 왜 그래프가 없을까요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "무리식의 값이 실수가 되려면 **근호 안의 식의 값이 0 이상**이어야 해요. 분모에 근호가 있으면 분모가 0이 아니어야 한다는 조건도 붙어요. 무리식을 계산할 때는 이 범위에서만 생각해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{x + 3} + \\sqrt{5 - x}$의 값이 실수가 되도록 하는 정수 $x$는 모두 몇 개일까요?",
            answer: 9,
            unit: "개",
            hints: ["$x + 3 \\ge 0$이고 $5 - x \\ge 0$이어야 해요.", "$-3 \\le x \\le 5$인 정수를 세요."],
            explain: "$x \\ge -3$이고 $x \\le 5$이니 $-3 \\le x \\le 5$예요. 정수는 $-3$부터 $5$까지 $5 - (-3) + 1 = 9$개예요.",
          },
        },
      ],
    },
    {
      id: "rationalize",
      title: "분모의 유리화",
      blocks: [
        {
          type: "text",
          md: "중학교에서 $\\frac{1}{\\sqrt{3} + \\sqrt{2}}$의 분모를 유리화할 때 $\\sqrt{3} - \\sqrt{2}$를 분모와 분자에 곱했어요. 무리식도 똑같이 해요. 합과 차의 곱 $(a + b)(a - b) = a^2 - b^2$을 쓰면 근호가 사라져요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\frac{1}{\\sqrt{x + 1} + \\sqrt{x}} &= \\frac{\\sqrt{x + 1} - \\sqrt{x}}{(x + 1) - x} \\\\ &= \\sqrt{x + 1} - \\sqrt{x} \\end{aligned}",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\sqrt{x + 1}$을 $\\sqrt{x} + 1$로 나누어 쓰면 안 돼요. $x = 9$이면 $\\sqrt{10}$은 약 3.16인데 $\\sqrt{9} + 1 = 4$예요. 근호는 덧셈으로 쪼갤 수 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{2}{\\sqrt{x + 2} - \\sqrt{x}}$의 분모를 유리화하면 무엇일까요? ($x \\ge 0$)",
            choices: ["$\\sqrt{x + 2} - \\sqrt{x}$", "$\\sqrt{x + 2} + \\sqrt{x}$", "$2\\sqrt{x + 2} + 2\\sqrt{x}$", "$\\sqrt{2}$"],
            answer: 1,
            hints: ["분모와 분자에 $\\sqrt{x + 2} + \\sqrt{x}$를 곱해요.", "분모는 $(x + 2) - x$가 돼요."],
            explain: "분모는 $(x + 2) - x = 2$가 되고 분자는 $2(\\sqrt{x + 2} + \\sqrt{x})$예요. 2로 약분하면 $\\sqrt{x + 2} + \\sqrt{x}$예요.",
          },
        },
      ],
    },
    {
      id: "sqrt-as-inverse",
      title: "y = √x는 y = x²(x ≥ 0)의 역함수",
      blocks: [
        {
          type: "text",
          md: "함수 $y = f(x)$에서 $f(x)$가 $x$에 대한 무리식이면 이 함수를 **무리함수**라고 해요. 정의역을 따로 말하지 않으면 근호 안의 식의 값이 0 이상이 되는 실수 전체로 생각해요. 가장 간단한 무리함수 $y = \\sqrt{x}$의 그래프를 직접 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "InverseGraphMirror",
          params: { kind: "square", px: 1.5 },
          caption: "P가 (2, 4)일 때 P′는 어디인가요? 대칭인 그래프를 켜면 어떤 식이 나오나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = x^2$ $(x \\ge 0)$은 일대일대응이라 역함수가 있어요. $x$에 대하여 풀면 $x = \\sqrt{y}$이고, $x$와 $y$를 바꾸면 $y = \\sqrt{x}$예요. 그래서 $y = \\sqrt{x}$의 그래프는 포물선의 오른쪽 반을 **직선 $y = x$에 대하여 대칭이동**한 것이에요. 정의역은 $\\{x \\mid x \\ge 0\\}$, 치역은 $\\{y \\mid y \\ge 0\\}$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $y = \\sqrt{x}$의 그래프가 점 $(a, 2.5)$를 지나요. $a$의 값은 얼마일까요?",
            answer: 6.25,
            hints: ["$y = x^2$ $(x \\ge 0)$의 그래프 위의 어떤 점과 짝일까요?"],
            explain: "$\\sqrt{a} = 2.5$이니 $a = 2.5^2 = 6.25$예요. $y = x^2$의 그래프 위의 점 $(2.5, 6.25)$의 좌표를 맞바꾼 점이에요.",
          },
        },
      ],
    },
    {
      id: "four-directions",
      title: "y = ±√(ax)의 네 방향",
      blocks: [
        {
          type: "text",
          md: "$a$의 부호와 근호 앞의 부호를 바꿔 보세요. 곡선은 늘 원점에서 시작하지만 뻗는 방향이 네 가지로 달라져요.",
        },
        {
          type: "widget",
          widget: "RadicalGraphShifter",
          params: { a: 1, p: 0, q: 0, lock: ["p", "q"], ghost: false },
          caption: "a를 음수로 바꾸면 정의역이 어떻게 되나요? 근호 앞의 부호는 무엇을 바꾸나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = √(ax) (a ≠ 0)의 그래프",
          md: `- $a > 0$이면 정의역은 $\\{x \\mid x \\ge 0\\}$, $a < 0$이면 정의역은 $\\{x \\mid x \\le 0\\}$이에요. 근호 안 $ax$가 0 이상이어야 하니까요.
- 치역은 $\\{y \\mid y \\ge 0\\}$이에요.
- $|a|$가 커질수록 그래프는 $x$축에서 멀어져요.
- $y = -\\sqrt{ax}$의 그래프는 $y = \\sqrt{ax}$의 그래프와 $x$축에 대하여 대칭이고, 치역은 $\\{y \\mid y \\le 0\\}$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $y = -\\sqrt{-2x}$의 그래프가 지나는 사분면은 어디일까요?",
            choices: ["제1사분면", "제2사분면", "제3사분면", "제4사분면"],
            answer: 2,
            hints: ["근호 안 $-2x$가 0 이상이려면 $x$는 어떤 수여야 하나요?", "근호 앞에 $-$가 있으니 $y$는 0 이하예요."],
            explain: "$-2x \\ge 0$에서 $x \\le 0$이고, $y = -\\sqrt{-2x} \\le 0$이에요. $x < 0$, $y < 0$인 곳은 제3사분면이에요.",
          },
        },
      ],
    },
    {
      id: "drag-start",
      title: "시작하는 점을 끌어 옮기기",
      blocks: [
        {
          type: "text",
          md: "유리함수에서 점근선을 옮겼듯이, 이번에는 그래프가 시작하는 점을 끌어 옮겨요. $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동하면 $x$ 대신 $x - p$, $y$ 대신 $y - q$가 들어가요.",
        },
        {
          type: "widget",
          widget: "RadicalGraphShifter",
          params: { a: 2, p: 0, q: 0 },
          caption: "시작하는 점을 (3, 1)로 옮기면 식과 정의역, 치역이 어떻게 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = √(a(x − p)) + q (a ≠ 0)의 그래프",
          md: `- $y = \\sqrt{ax}$의 그래프를 $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동한 것이에요.
- $a > 0$이면 정의역은 $\\{x \\mid x \\ge p\\}$, $a < 0$이면 $\\{x \\mid x \\le p\\}$예요. 치역은 $\\{y \\mid y \\ge q\\}$예요.

$y = \\sqrt{ax + b} + c$ 꼴은 근호 안을 $a$로 묶어 $y = \\sqrt{a\\left(x + \\frac{b}{a}\\right)} + c$로 고쳐서 그려요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $y = \\sqrt{2x - 6} + 1$의 정의역이 $\\{x \\mid x \\ge a\\}$, 치역이 $\\{y \\mid y \\ge b\\}$예요. $a + b$의 값은 얼마일까요?",
            answer: 4,
            hints: ["근호 안을 2로 묶어요.", "$2x - 6 = 2(x - 3)$이에요."],
            explain: "$y = \\sqrt{2(x - 3)} + 1$이니 $y = \\sqrt{2x}$의 그래프를 $x$축의 방향으로 3만큼, $y$축의 방향으로 1만큼 평행이동한 것이에요. 정의역은 $\\{x \\mid x \\ge 3\\}$, 치역은 $\\{y \\mid y \\ge 1\\}$이니 $a + b = 4$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-nonnegative",
      question: "왜 근호 안은 0 이상이어야 해요?",
      answer: [
        {
          type: "text",
          md: "$\\sqrt{k}$는 제곱해서 $k$가 되는 수 가운데 음이 아닌 것이에요. 그런데 어떤 실수도 제곱하면 0 이상이에요. 그래서 $k$가 음수이면 $\\sqrt{k}$가 되어 줄 실수가 없어요. 함수의 그래프는 실수의 순서쌍으로 그리니, 근호 안이 음수인 곳에는 그래프가 없어요.",
        },
      ],
      children: [
        {
          id: "why-not-complex",
          question: "허수를 배웠는데 그걸 쓰면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$\\sqrt{-4} = 2i$로 쓸 수는 있어요. 하지만 좌표평면의 두 축은 모두 실수예요. 함숫값이 허수이면 그 점을 좌표평면에 찍을 수 없어요. 여기서 다루는 함수는 정의역과 공역이 모두 실수의 부분집합인 함수예요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-half-parabola",
      question: "왜 y = √x의 그래프는 누운 포물선의 반쪽이에요?",
      answer: [
        {
          type: "text",
          md: "$y = \\sqrt{x}$의 양변을 제곱하면 $y^2 = x$예요. $y = x^2$에서 $x$와 $y$의 자리만 바뀐 식이라 포물선을 직선 $y = x$에 대하여 대칭이동한 모양이에요. 여기에 $y \\ge 0$이라는 조건이 붙어 위쪽 반만 남아요.",
        },
      ],
      children: [
        {
          id: "why-not-whole",
          question: "아래쪽 반은 어디로 갔어요?",
          answer: [
            {
              type: "text",
              md: "아래쪽 반은 $y = -\\sqrt{x}$의 그래프예요. 둘을 합치면 $x$ 하나에 $y$가 둘이 되어 함수가 아니에요. $y = x^2$이 실수 전체에서는 일대일대응이 아니라 역함수가 없던 것과 같은 이야기예요. 반쪽씩 나누어야 각각 함수가 돼요.",
            },
          ],
          leadsTo: "h1-inverse-function",
        },
      ],
    },
    {
      id: "why-factor-a",
      question: "√(2x − 6)은 왜 6이 아니라 3만큼 옮긴 거예요?",
      answer: [
        {
          type: "text",
          md: "평행이동은 **$x$ 자리에 $x - p$**를 넣는 거예요. $y = \\sqrt{2x}$에서 $x$ 자리에 $x - 3$을 넣으면 $\\sqrt{2(x - 3)} = \\sqrt{2x - 6}$이 돼요. $x - 6$을 넣으면 $\\sqrt{2x - 12}$가 돼요. 그래서 근호 안을 $x$의 계수로 묶어야 옮긴 양이 보여요.",
        },
      ],
      children: [
        {
          id: "why-check-start",
          question: "묶지 않고 바로 아는 방법은 없어요?",
          answer: [
            {
              type: "text",
              md: "근호 안이 0이 되는 $x$를 찾으면 돼요. $2x - 6 = 0$에서 $x = 3$이에요. 그곳이 그래프가 시작하는 점의 $x$좌표예요. 유리함수에서 분모가 0이 되는 $x$가 세로 점근선이었던 것과 닮았어요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-slow",
      question: "왜 무리함수의 그래프는 갈수록 천천히 올라가요?",
      answer: [
        {
          type: "text",
          md: "$y = \\sqrt{x}$에서 $y$가 1, 2, 3, 4가 되려면 $x$는 1, 4, 9, 16이어야 해요. $y$를 1 올리는 데 필요한 $x$가 3, 5, 7로 점점 늘어요. 제곱이 '갈수록 빨리 커지는' 것을 거꾸로 돌렸으니 '갈수록 천천히 커지는' 거예요. 두 배 높은 곳에서 떨어져도 시간은 두 배가 아니라 $\\sqrt{2}$배, 약 1.4배만 걸려요.",
        },
      ],
      leadsTo: "m3-quadratic-function",
    },
  ],

  challenges: [
    {
      id: "start-point",
      title: "시작하는 점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "함수 $y = \\sqrt{3x + 9} - 1$의 그래프가 시작하는 점의 좌표가 $(a, b)$예요. $a + b$의 값은 얼마일까요?",
        answer: -4,
        hints: ["근호 안이 0이 되는 $x$를 찾아요."],
        explain: "$3x + 9 = 3(x + 3)$이니 $x = -3$에서 시작하고 그때 $y = -1$이에요. $a + b = -3 + (-1) = -4$예요.",
      },
    },
    {
      id: "rationalize-denominator",
      title: "분모의 유리화",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\frac{1}{\\sqrt{x + 1} - \\sqrt{x}}$의 분모를 유리화하면 무엇일까요? ($x \\ge 0$)",
        choices: ["$\\sqrt{x + 1} - \\sqrt{x}$", "$\\sqrt{x + 1} + \\sqrt{x}$", "$\\sqrt{2x + 1}$", "$1$"],
        answer: 1,
        hints: ["분모와 분자에 $\\sqrt{x + 1} + \\sqrt{x}$를 곱해요."],
        explain: "분모는 $(x + 1) - x = 1$이 되고 분자는 $\\sqrt{x + 1} + \\sqrt{x}$예요.",
      },
    },
    {
      id: "start-and-points",
      title: "시작하는 점과 두 점",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 $(-2, 1)$에서 시작해서 초록 점 $(0, 3)$과 $(6, 5)$를 지나는 무리함수의 그래프를 만들어 보세요.",
        widget: "RadicalGraphShifter",
        params: { a: -1, p: 0, q: 0, marks: [[0, 3], [6, 5]], showEquation: false },
        goal: (s) => {
          const m = rad(s);
          return !!m && m.p === -2 && m.q === 1 && m.throughMarks;
        },
        hints: ["먼저 시작하는 점을 $(-2, 1)$로 끌어요.", "$y = \\sqrt{a(x + 2)} + 1$에 $x = 0$, $y = 3$을 넣어 $a$를 구해요."],
        explain: "$y = \\sqrt{a(x + 2)} + 1$이 $(0, 3)$을 지나니 $\\sqrt{2a} = 2$, $a = 2$예요. $y = \\sqrt{2(x + 2)} + 1$에 $x = 6$을 넣으면 $\\sqrt{16} + 1 = 5$로 두 번째 점도 지나요.",
      },
    },
    {
      id: "domain-range-coefficients",
      title: "정의역과 치역에서 계수로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $y = \\sqrt{-2x + a} + b$의 정의역이 $\\{x \\mid x \\le 3\\}$, 치역이 $\\{y \\mid y \\ge -1\\}$이에요. 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: 5,
        hints: ["근호 안이 0이 되는 $x$가 3이에요.", "$-2 \\times 3 + a = 0$이에요."],
        explain: "$-2x + a \\ge 0$에서 $x \\le \\frac{a}{2}$이니 $\\frac{a}{2} = 3$, $a = 6$이에요. 치역이 $\\{y \\mid y \\ge b\\}$이니 $b = -1$이에요. $a + b = 5$예요.",
      },
    },
    {
      id: "inverse-of-radical",
      title: "무리함수의 역함수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = \\sqrt{x + 2}$에 대하여 $f^{-1}(3)$의 값은 얼마일까요?",
        answer: 7,
        hints: ["$f^{-1}(3) = k$이면 $f(k) = 3$이에요.", "$\\sqrt{k + 2} = 3$의 양변을 제곱해요."],
        explain: "$\\sqrt{k + 2} = 3$에서 $k + 2 = 9$, $k = 7$이에요. 역함수의 식은 $y = x^2 - 2$ $(x \\ge 0)$이고, 여기에 $x = 3$을 넣어도 7이에요.",
      },
    },
    {
      id: "three-points-hidden",
      title: "세 점을 지나는 곡선",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "식이 가려져 있어요. 초록 점 $(2, 1)$, $(-1, 0)$, $(-6, -1)$을 모두 지나도록 $a$, 근호 앞의 부호, 시작하는 점을 맞춰 보세요.",
        widget: "RadicalGraphShifter",
        params: { a: 1, p: 0, q: 0, marks: [[2, 1], [-1, 0], [-6, -1]], showEquation: false },
        goal: (s) => {
          const m = rad(s);
          return !!m && m.throughMarks;
        },
        hints: [
          "$x$가 작아질수록 $y$도 작아져요. 곡선은 왼쪽 아래로 뻗어야 해요.",
          "세 점의 $x$좌표는 3, 5씩 벌어지고 $y$좌표는 1씩 줄어요. 시작하는 점에서 $x$가 1, 4, 9만큼 떨어진 점들이에요.",
        ],
        explain: "왼쪽 아래로 뻗으니 $a < 0$이고 근호 앞의 부호는 $-$예요. $y$가 1씩 줄 때 $x$가 3, 5씩 줄었으니 그 앞은 1만큼이에요. 시작하는 점은 $(3, 2)$이고 $y = -\\sqrt{-(x - 3)} + 2$예요. $x = 2, -1, -6$을 넣으면 $y = 1, 0, -1$이에요.",
      },
    },
  ],
};

export default lesson;
