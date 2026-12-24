/**
 * 항등식과 나머지정리(고1 공통수학1).
 * 그림 두 개를 끝까지 쓴다.
 * - 항등식 = 등식의 두 쪽 그래프가 완전히 겹친다(IdentityCurveMatcher). 방정식은 몇 점에서만 만난다.
 * - 나머지정리 = 그래프에서 x = a의 높이(주황 막대)가 x − a로 나눈 나머지(RemainderHeightGraph).
 *   (x − a)Q(x)의 점선 그래프는 x = a에서 늘 0이고, f(x)와의 간격은 어디서나 나머지 R이다.
 */
import type { Lesson } from "@/content/types";
import type { IdentityCurveMatcherState } from "@/widgets/IdentityCurveMatcher";
import type { RemainderHeightGraphState } from "@/widgets/RemainderHeightGraph";

const ident = (s: unknown): IdentityCurveMatcherState | null => (s && typeof s === "object" && "identical" in s ? (s as IdentityCurveMatcherState) : null);
const height = (s: unknown): RemainderHeightGraphState | null => (s && typeof s === "object" && "value" in s && "a" in s ? (s as RemainderHeightGraphState) : null);

const lesson: Lesson = {
  conceptId: "h1-remainder-theorem",

  hook: {
    title: "나누지 않고 나머지 맞히기",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "worried", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "paper", label: "$x^{100} \\div (x - 1)$" },
        lines: [
          { who: "doyun", text: "숙제가 $x^{100}$을 $x - 1$로 나눈 나머지래. 세로셈이 100줄이야." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "$x^{100}$은 $x$를 100번 곱한 거잖아? 그럼 나머지는 0이지!" },
          { who: "junho", text: "어? 나누는 건 $x$가 아니라 $x - 1$인데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "doyun", text: "세로셈 100줄을 쓰지 않고 나머지만 알아낼 수는 없을까?" }],
      },
    ],
    md: "아래 주황 막대는 $f(x) = x^3 - 3x + 1$에 $x = a$를 넣은 값 $f(a)$, 곧 $x = a$에서의 높이예요. 점 $a$를 끌며 막대 높이와 '나눗셈' 줄의 주황 나머지를 비교해 보세요.",
    widget: { widget: "RemainderHeightGraph", params: { f: [1, -3, 0, 1], a: 0, overlay: false } },
  },

  steps: [
    {
      id: "identity-vs-equation",
      title: "항등식: 어떤 x를 넣어도 참",
      blocks: [
        {
          type: "text",
          md: "등식의 왼쪽과 오른쪽을 각각 그래프로 그려 봐요. 왼쪽은 **파랑**, 오른쪽은 **분홍**이에요. 두 그래프가 같은 높이에 있는 $x$에서 등식이 참이에요.",
        },
        {
          type: "widget",
          widget: "IdentityCurveMatcher",
          params: { left: [-1, 0, 1], deg: 1, right: [2, 2], lock: true, rightTex: "2x + 2", probe: 0 },
          caption: "x 값 막대를 움직여 보세요. 두 식의 값이 같아지는 x는 몇 개인가요?",
        },
        {
          type: "widget",
          widget: "IdentityCurveMatcher",
          params: { left: [1, 2, 1], leftTex: "(x + 1)^2", right: [1, 2, 1], lock: true, rightTex: "x^2 + 2x + 1", probe: 0 },
          caption: "이번에는 어떤 x에서 같아지나요?",
        },
        {
          type: "text",
          md: `첫째 등식 $x^2 - 1 = 2x + 2$는 $x = -1$과 $x = 3$에서만 참이에요. 이렇게 **특정한 $x$에서만** 참인 등식이 **방정식**이에요.

둘째 등식 $(x + 1)^2 = x^2 + 2x + 1$은 두 그래프가 **완전히 겹쳐서** 어떤 $x$를 넣어도 참이에요. 이런 등식을 $x$에 대한 **항등식**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $x$에 대한 항등식은 무엇일까요?",
            choices: ["$2(x + 3) = 2x + 6$", "$2x + 3 = 7$", "$x^2 = 4$", "$(x + 1)^2 = x^2 + 1$"],
            answer: 0,
            hints: ["$x$에 0, 1, 2를 넣어 양쪽이 늘 같은지 보세요.", "$(x + 1)^2$에는 $2x$가 숨어 있어요."],
            explain: "$2(x + 3)$을 전개하면 $2x + 6$이라 어떤 $x$에서도 같아요. $2x + 3 = 7$은 $x = 2$일 때만, $x^2 = 4$는 $x = \\pm 2$일 때만 참이고, $(x + 1)^2 = x^2 + 1$은 $x = 0$일 때만 참이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**방정식**: 특정한 $x$에서만 참 → 그래프가 몇 점에서 만나요. **항등식**: 모든 $x$에서 참 → 그래프가 완전히 겹쳐요.",
        },
      ],
    },
    {
      id: "match-coefficients",
      title: "겹치게 맞추기: 미정계수",
      blocks: [
        {
          type: "text",
          md: "파란 그래프는 $x^2 + 3x + 2$예요. 분홍 그래프의 식 $a(x - 1)^2 + b(x - 1) + c$에는 아직 정하지 않은 수 $a$, $b$, $c$가 있어요. 이 세 수를 바꿔 분홍 그래프를 파란 그래프에 **완전히 겹쳐** 보세요.",
        },
        {
          type: "widget",
          widget: "IdentityCurveMatcher",
          params: { left: [2, 3, 1], form: "shift", h: 1, right: [0, 0, 0], view: [-4, 4, -3, 12], probe: 1 },
          caption: "x 값 막대가 1에 있어요. 이 자리에서 오른쪽 식의 값은 a, b와 상관없이 무엇과 같나요? a, b, c를 바꿔 두 그래프를 겹쳐 보세요.",
        },
        {
          type: "text",
          md: `$a$, $b$, $c$처럼 항등식이 되도록 정해야 하는, 아직 모르는 계수를 **미정계수**라고 해요. 찾는 방법은 두 가지예요.

- **수치대입법**: 편한 $x$를 넣어요. $x = 1$이면 $(x - 1)$이 0이 되어 오른쪽이 $c$만 남으니 $c = 1 + 3 + 2 = 6$이에요. $x = 0$, $x = 2$도 넣으면 $a$, $b$가 나와요.
- **계수비교법**: 오른쪽을 전개해 같은 차수의 계수끼리 같게 놓아요. 그래프가 완전히 겹치려면 식이 똑같아야 하니까요.

답은 $a = 1$, $b = 5$, $c = 6$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$x^2 - x + 3 = a(x + 1)^2 + b(x + 1) + c$가 항등식이 되도록 $a$, $b$, $c$를 맞춰 두 그래프를 완전히 겹쳐 보세요.",
            widget: "IdentityCurveMatcher",
            params: { left: [3, -1, 1], form: "shift", h: -1, right: [0, 0, 0], view: [-4, 4, -2, 12], probe: 0 },
            goal: (s) => {
              const m = ident(s);
              return !!m && m.identical;
            },
            hints: ["$x = -1$을 넣으면 $(x + 1)$이 0이 돼요. 그때 왼쪽 값이 곧 $c$예요.", "$x^2$의 계수를 비교하면 $a$가 바로 나와요. $b$는 $x = 0$을 넣어 찾아요."],
            explain: "$x = -1$: $1 + 1 + 3 = c$라서 $c = 5$. $x^2$의 계수에서 $a = 1$. $x = 0$: $3 = a + b + c = 1 + b + 5$라서 $b = -3$이에요. 확인: $(x + 1)^2 - 3(x + 1) + 5 = x^2 - x + 3$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$ax^2 + bx + c = a'x^2 + b'x + c'$가 $x$에 대한 항등식이면 $a = a'$, $b = b'$, $c = c'$예요. 미정계수는 **계수비교법**이나 **수치대입법**으로 정해요. 괄호 안이 0이 되는 $x$를 넣으면 계산이 짧아져요.",
        },
      ],
    },
    {
      id: "division-is-identity",
      title: "나눗셈도 항등식이에요",
      blocks: [
        {
          type: "text",
          md: "$f(x) = x^3 - 3x + 1$을 $x - 2$로 나누면 몫은 $x^2 + 2x + 1$, 나머지는 3이에요. 아래 '나눗셈' 줄처럼 $f(x) = (x - 2)(x^2 + 2x + 1) + 3$으로 쓸 수 있어요. 오른쪽을 전개하면 왼쪽과 똑같은 식이 되니, 이 등식은 **어떤 $x$를 넣어도 참**인 항등식이에요.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [1, -3, 0, 1], a: 2, overlayOn: true },
          caption: "점선은 (x − a)Q(x)의 그래프예요. 파란 그래프와의 주황 간격은 어디서나 같나요? x = a에서 점선은 어디를 지나나요?",
        },
        {
          type: "anim",
          anim: "H1RemainderFlatten",
          caption: "같은 나눗셈 등식을 넓이로 그렸어요. $x$에 4, 3, 2를 차례로 넣을 때 무엇이 달라지는지 보세요.",
        },
        {
          type: "check",
          key: "division-is-identity.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 $g(x) = (x - 4)(x^2 + 5) + 7$이에요. 그림처럼 직사각형이 납작해지는 $x$를 넣으면 $g(x)$의 값은 얼마일까요?",
            answer: 7,
            hints: ["직사각형의 세로는 $x - 4$예요. 이것이 0이 되는 $x$는 무엇일까요?", "납작해진 직사각형의 넓이는 0이에요. 무엇이 남나요?"],
            explain: "$x = 4$를 넣으면 세로 $x - 4$가 0이라 직사각형의 넓이가 0이에요. 그래서 $g(4) = 0 + 7 = 7$이에요. 가로 $4^2 + 5 = 21$이 얼마든 상관없어요.",
          },
        },
        {
          type: "text",
          md: `앞의 그래프로 돌아가면, 점선은 파란 그래프에서 나머지 3을 뺀 $(x - 2)(x^2 + 2x + 1)$이에요. $x = 2$를 넣으면 $(2 - 2) \\times (\\cdots) = 0$이라 점선은 $x = 2$에서 $x$축을 지나요. 파란 그래프는 점선을 어디서나 똑같이 3만큼 올린 것이니, $x = 2$에서 파란 그래프의 높이가 바로 나머지 3이에요.

이름을 붙이면: $f(x)$를 $x - a$로 나눈 몫을 $Q(x)$, 나머지를 $R$라 할 때 $f(x) = (x - a)Q(x) + R$이고, $x = a$에서의 높이 $f(a)$가 $R$이에요. 점 a를 옮겨도 늘 그런지 위에서 확인해 보세요.`,
        },
        {
          type: "check",
          key: "division-is-identity.3",
          question: {
            kind: "choice",
            prompt: "$f(x)$를 $x - 3$으로 나눈 몫을 $Q(x)$, 나머지를 $R$라 할 때 $f(3)$은 무엇과 같을까요?",
            choices: ["$R$", "$Q(3)$", "$3Q(3) + R$", "$0$"],
            answer: 0,
            hints: ["$f(x) = (x - 3)Q(x) + R$에 $x = 3$을 넣어요.", "$(3 - 3) \\times Q(3)$은 얼마일까요?"],
            explain: "$f(3) = (3 - 3)Q(3) + R = 0 \\times Q(3) + R = R$이에요. $Q(3)$이 얼마든 0을 곱하면 0이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$f(x) = (x - a)Q(x) + R$은 항등식이라서 $x = a$를 넣을 수 있어요. 그러면 $(x - a)$ 부분이 0이 되어 $f(a) = R$만 남아요.",
        },
      ],
    },
    {
      id: "remainder-theorem",
      title: "나머지정리: 높이가 곧 나머지",
      blocks: [
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [1, -3, 0, 1], a: -1, overlay: false },
          caption: "a를 바꿔 가며 막대 높이와 ‘나눗셈’ 줄의 주황 나머지를 비교해 보세요. 늘 같나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "나머지정리",
          md: "다항식 $f(x)$를 $x - a$로 나눈 나머지는 $f(a)$예요. 그래프로 보면 **$x = a$에서의 높이**예요. 나눗셈을 하지 않고 값 하나만 넣으면 돼요.",
        },
        {
          type: "text",
          md: "처음 문제로 돌아가요. $f(x) = x^{100}$을 $x - 1$로 나눈 나머지는 $f(1) = 1^{100} = 1$이에요. 1초면 충분하죠.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^3 + 2x^2 - 5$를 $x + 1$로 나눈 나머지는 얼마일까요?",
            answer: -4,
            hints: ["$x + 1 = x - (-1)$이에요. 어떤 수를 넣어야 할까요?"],
            explain: "$x + 1 = x - (-1)$이라서 $f(-1) = -1 + 2 - 5 = -4$가 나머지예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x + 1$로 나눌 때 $f(1)$을 넣는 실수가 많아요. 넣을 수는 **나누는 식을 0으로 만드는 $x$**예요. $x + 1 = 0$이 되는 $x = -1$을 넣어요.",
        },
      ],
    },
    {
      id: "linear-divisor",
      title: "x 앞에 수가 붙은 식으로 나누기",
      blocks: [
        {
          type: "text",
          md: "$2x - 1$로 나누면 어떨까요? 생각은 같아요. $f(x) = (2x - 1)Q(x) + R$에서 $2x - 1$을 0으로 만드는 $x = \\frac{1}{2}$을 넣으면 $R$만 남아요.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [-1, 2, 4], k: 2, a: 0, aRange: [-2, 2, 0.5], view: [-2.5, 2.5, -3, 9], overlay: false },
          caption: "점 a를 1/2에 놓아 보세요. 나누는 식이 2x − 1일 때 막대 높이는 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2x^3 - x + 3$을 $2x + 1$로 나눈 나머지는 얼마일까요?",
            answer: 13 / 4,
            hints: ["$2x + 1 = 0$이 되는 $x$는 $-\\frac{1}{2}$이에요.", "$2 \\times \\left(-\\frac{1}{8}\\right) + \\frac{1}{2} + 3$을 계산해요."],
            explain: "$f\\left(-\\frac{1}{2}\\right) = 2 \\times \\left(-\\frac{1}{8}\\right) + \\frac{1}{2} + 3 = -\\frac{1}{4} + \\frac{1}{2} + 3 = \\frac{13}{4}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$f(x)$를 일차식 $ax + b$로 나눈 나머지는 $f\\left(-\\frac{b}{a}\\right)$예요. 나누는 식을 0으로 만드는 $x$를 넣는다는 것만 기억하면 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-plug-a",
      question: "왜 x = a를 넣으면 나머지가 나와요?",
      answer: [
        {
          type: "text",
          md: "$f(x) = (x - a)Q(x) + R$에 $x = a$를 넣으면 $(a - a)Q(a) = 0$이 되어 $R$만 남아요. 그래프로는 점선 $(x - a)Q(x)$가 $x = a$에서 $x$축을 지나서, 그 자리의 파란 높이가 곧 간격 $R$이에요.",
        },
      ],
      children: [
        {
          id: "why-identity-always",
          question: "f(x) = (x − a)Q(x) + R은 왜 어떤 x에서나 맞아요?",
          answer: [
            {
              type: "text",
              md: "나눗셈의 뜻이 '(나눌 식) = (나누는 식) × (몫) + (나머지)'이기 때문이에요. 양쪽은 그냥 같은 식을 다르게 쓴 것이라, 전개하면 똑같은 다항식이 돼요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
        {
          id: "why-q-unknown",
          question: "Q(a)를 모르는데 0이라고 해도 돼요?",
          answer: [
            {
              type: "text",
              md: "$Q(a)$가 얼마인지 몰라도 돼요. 어떤 수든 0을 곱하면 0이니까요. 그래서 나머지를 구할 때는 몫을 아예 구하지 않아도 돼요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-identity-equation",
      question: "항등식과 방정식은 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "둘 다 등호가 있는 식이에요. 방정식은 '어떤 $x$일 때 참이 되나?'를 묻는 식이고, 항등식은 '$x$가 무엇이든 늘 참'인 식이에요. 그래프로는 몇 점에서 만나느냐, 완전히 겹치느냐의 차이예요.",
        },
      ],
      children: [
        {
          id: "why-solution-meaning",
          question: "방정식의 해가 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "방정식을 참이 되게 하는 $x$의 값이에요. 항등식은 모든 수가 해인 특별한 등식이라고 볼 수도 있어요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
    {
      id: "why-minus-sign",
      question: "x + 2로 나누는데 왜 −2를 넣어요?",
      answer: [
        {
          type: "text",
          md: "$x + 2 = x - (-2)$예요. 나머지정리의 $a$는 **나누는 식을 0으로 만드는 수**예요. $x = -2$일 때 $x + 2 = 0$이 되어 몫에 $0$이 곱해지니까요.",
        },
      ],
      children: [
        {
          id: "why-linear-zero",
          question: "x + 2 = 0이 되는 x는 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "양쪽에서 2를 빼면 $x = -2$예요. $2x - 1 = 0$처럼 복잡해도 일차방정식을 풀면 돼요: $x = \\frac{1}{2}$.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-constant-remainder",
      question: "x − a로 나눈 나머지는 왜 항상 상수예요?",
      answer: [
        {
          type: "text",
          md: "나머지의 차수는 나누는 식의 차수보다 낮아야 해요. $x - a$는 일차라서 나머지는 0차, 곧 상수예요. 타일로 말하면 파란 막대가 남아 있으면 아직 한 줄 더 쌓을 수 있다는 뜻이었어요.",
        },
      ],
      leadsTo: "h1-polynomial-operations",
      children: [
        {
          id: "why-quadratic-divisor",
          question: "그럼 이차식으로 나누면 나머지는 어떻게 생겨요?",
          answer: [
            {
              type: "text",
              md: "이차식보다 차수가 낮은 일차 이하의 식, 곧 $px + q$ 꼴이에요. 그래서 $(x - 1)(x - 2)$로 나눈 나머지는 미정계수 $p$, $q$를 두고 $x = 1$, $x = 2$를 넣어 구해요(보스 문제).",
            },
          ],
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "다음 레슨에서 큰 식을 인수분해할 때 바로 써요. 나머지가 0이 되는 $a$를 찾으면 $x - a$가 인수예요. 또 계산기와 컴퓨터는 다항식의 값을 구할 때 나머지정리의 나눗셈과 같은 순서(호너의 방법)로 계산해서 곱셈 횟수를 줄여요.",
        },
      ],
      children: [
        {
          id: "why-fewer-mult",
          question: "곱셈을 줄이는 게 왜 중요해요?",
          answer: [
            {
              type: "text",
              md: "컴퓨터는 같은 계산을 수백만 번 되풀이해요. 한 번에 곱셈 몇 개만 줄여도 전체로는 엄청나게 빨라지고, 반올림 오차도 덜 쌓여요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "simple-remainder",
      title: "값 하나 넣기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$x^2 + 3x - 1$을 $x - 1$로 나눈 나머지는 얼마일까요?",
        answer: 3,
        hints: ["$x - 1 = 0$이 되는 $x$를 넣어요."],
        explain: "나머지는 $f(1) = 1 + 3 - 1 = 3$이에요.",
      },
    },
    {
      id: "height-two",
      title: "높이로 a 찾기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = x^2 - 2x - 1$을 $x - a$로 나눈 나머지가 **2**가 되는 $a$를 하나 찾아보세요. 점 $a$를 끌어 막대 높이를 2로 만드세요.",
        widget: "RemainderHeightGraph",
        params: { f: [-1, -2, 1], a: 0, overlay: false, view: [-4.5, 4.5, -4, 10] },
        goal: (s) => {
          const h = height(s);
          return !!h && h.value === 2;
        },
        hints: ["나머지 = 막대 높이 = $f(a)$예요.", "오른쪽으로 옮겨 보세요. $f(3)$은 얼마일까요?"],
        explain: "$a^2 - 2a - 1 = 2$, 곧 $a^2 - 2a - 3 = (a - 3)(a + 1) = 0$이라서 $a = 3$ 또는 $a = -1$이에요. 그래프에서 높이 2인 곳이 두 군데 있었어요.",
      },
    },
    {
      id: "identity-sum",
      title: "항등식의 계수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$ax^2 + (b - 1)x + c = 2x^2 + 3$이 $x$에 대한 항등식일 때 $a + b + c$의 값은 얼마일까요?",
        answer: 6,
        hints: ["오른쪽에는 $x$항이 없어요. 곧 $x$의 계수가 0이에요."],
        explain: "계수를 비교하면 $a = 2$, $b - 1 = 0$, $c = 3$이라서 $b = 1$이고 $a + b + c = 6$이에요.",
      },
    },
    {
      id: "identity-shift",
      title: "그래프 겹치기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^2 + 3x + 2 = a(x + 1)^2 + b(x + 1) + c$가 항등식이 되도록 $a$, $b$, $c$를 맞춰 두 그래프를 완전히 겹쳐 보세요.",
        widget: "IdentityCurveMatcher",
        params: { left: [2, 3, 1], form: "shift", h: -1, right: [0, 0, 0], probe: 0 },
        goal: (s) => {
          const m = ident(s);
          return !!m && m.identical;
        },
        hints: ["$x = -1$을 넣으면 왼쪽은 $1 - 3 + 2$예요.", "$x^2 + 3x + 2 = (x + 1)(x + 2)$이고 $x + 2 = (x + 1) + 1$이에요."],
        explain: "$x = -1$에서 $c = 0$, $x^2$의 계수에서 $a = 1$, $x = 0$에서 $2 = 1 + b + 0$이라 $b = 1$이에요. $(x + 1)^2 + (x + 1) = x^2 + 3x + 2$가 맞아요.",
      },
    },
    {
      id: "find-k",
      title: "나머지로 계수 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x^3 + kx^2 - 4$를 $x + 2$로 나눈 나머지가 4일 때 $k$의 값은 얼마일까요?",
        answer: 4,
        hints: ["나머지는 $f(-2)$예요.", "$-8 + 4k - 4 = 4$"],
        explain: "$f(-2) = -8 + 4k - 4 = 4k - 12 = 4$라서 $k = 4$예요.",
      },
    },
    {
      id: "quadratic-remainder",
      title: "이차식으로 나눈 나머지",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "다항식 $f(x)$를 $x - 1$로 나눈 나머지는 3, $x - 2$로 나눈 나머지는 5예요. $f(x)$를 $(x - 1)(x - 2)$로 나눈 나머지를 $R(x)$라 할 때 $R(3)$의 값은 얼마일까요?",
        answer: 7,
        hints: ["이차식으로 나눈 나머지는 일차 이하: $R(x) = px + q$로 두어요.", "$f(x) = (x - 1)(x - 2)Q(x) + px + q$에 $x = 1$, $x = 2$를 넣어요."],
        explain: "$f(1) = p + q = 3$, $f(2) = 2p + q = 5$라서 $p = 2$, $q = 1$이에요. $R(x) = 2x + 1$이니 $R(3) = 7$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      prop: { item: "paper", label: "$1^{100} = 1$" },
      lines: [
        { who: "harin", text: "$x - 1$로 나누니까 $x = 1$을 넣었어야 해. 나머지는 1이야!" },
        { who: "doyun", text: "100줄짜리 세로셈이 한 줄로 끝났네." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "몫이 뭐든 0이 곱해지니까 나머지만 남는 거네." },
        { who: "pago", text: "맞아요. 나누는 식을 0으로 만드는 수를 넣으면 돼요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1RemainderFlatten" },
    tex: "f(x) = (x - a)Q(x) + f(a)",
    line: "나누는 식을 0으로 만드는 수를 넣으면 나머지가 나와요. 몫에 0이 곱해지니까요.",
  },
};

export default lesson;
