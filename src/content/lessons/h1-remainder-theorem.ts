/**
 * 항등식과 나머지정리(고1, 공통수학1).
 * IdentityValueMatcher로 방정식과 항등식을 가르고 미정계수(계수비교·수치대입)를 정한다.
 * PolyRemainderProbe로 "x − a로 나눈 나머지 = f(a)"를 그래프·조립제법 표·대입값으로 나란히 보고,
 * 조립제법을 한 칸씩 채우며 익힌다. ax + b로 나눌 때, 이차식으로 나눈 나머지까지.
 * f(a) = 0인 경우(인수정리)와 고차식의 인수분해는 h1-factor-higher에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { IdentityValueMatcherState } from "@/widgets/IdentityValueMatcher";
import type { PolyRemainderProbeState } from "@/widgets/PolyRemainderProbe";

const matcher = (s: unknown): IdentityValueMatcherState | null =>
  s && typeof s === "object" && "identity" in s && "values" in s ? (s as IdentityValueMatcherState) : null;
const probe = (s: unknown): PolyRemainderProbeState | null =>
  s && typeof s === "object" && "remainder" in s && "quotient" in s ? (s as PolyRemainderProbeState) : null;

const lesson: Lesson = {
  conceptId: "h1-remainder-theorem",

  hook: {
    title: "나누지 않고 나머지 맞히기",
    md: `$f(x) = 2x^{3} + 3x^{2} - 4x + 5$를 $x - 2$로 나누면 나머지가 25였어요. 세로셈으로 세 번을 내려 써야 했어요.

그런데 $f(2) = 16 + 12 - 8 + 5 = 25$예요. 우연일까요? 아래에서 $a$를 바꿔 가며 **$x - a$로 나눈 나머지**와 **$f(a)$**를 견줘 보세요.`,
    widget: { widget: "PolyRemainderProbe", params: { coefs: [2, 3, -4, 5], a: 2 } },
  },

  steps: [
    {
      id: "identity",
      title: "언제나 성립하는 등식",
      blocks: [
        {
          type: "text",
          md: "등식 $ax + b = 2x + 6$은 $a$, $b$에 따라 성격이 달라져요. 표에서 초록 칸은 그 $x$에서 양변의 값이 같다는 뜻이에요. $a$와 $b$를 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "IdentityValueMatcher",
          params: { leftTex: "ax + b", terms: [[1, 0], [1]], right: [2, 6], start: [3, 4], xs: [-2, -1, 0, 1, 2, 3] },
          caption: "초록 칸이 한 개일 때, 하나도 없을 때, 전부일 때는 각각 언제인가요?",
        },
        {
          type: "text",
          md: "$3x + 4 = 2x + 6$은 $x = 2$일 때만 참이에요. 이런 등식이 **방정식**이었어요. $2x + 6 = 2x + 6$처럼 $x$에 **어떤 값을 넣어도** 참인 등식은 **항등식**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $x$에 대한 항등식은 어느 것일까요?",
            choices: ["$(x + 1)^{2} = x^{2} + 2x + 1$", "$x^{2} = 2x$", "$2x + 1 = 5$", "$x(x - 1) = x^{2} + 1$"],
            answer: 0,
            hints: ["좌변을 전개하거나 정리해서 우변과 완전히 같아지는지 봐요."],
            explain: "$(x + 1)^{2}$을 전개하면 우변과 똑같아요. 곱셈 공식은 모두 항등식이에요. 나머지는 특정한 $x$에서만 성립하거나($x^{2} = 2x$는 $x = 0, 2$) 한 값에서만 성립해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$ax + b = a'x + b'$이 $x$에 대한 항등식이면 $a = a'$, $b = b'$이에요. 이차식 이상에서도 **같은 차수의 계수끼리 모두 같아요.**",
        },
      ],
    },
    {
      id: "undetermined",
      title: "모르는 계수 정하기",
      blocks: [
        {
          type: "text",
          md: "$a(x - 1) + b(x + 1) = 4x + 2$가 항등식이 되도록 $a$, $b$를 정해 보세요.",
        },
        {
          type: "widget",
          widget: "IdentityValueMatcher",
          params: { leftTex: "a(x-1) + b(x+1)", terms: [[1, -1], [1, 1]], right: [4, 2], start: [1, 1] },
          caption: "x = 1인 칸은 a를 바꿔도 변하지 않아요. 왜 그럴까요?",
        },
        {
          type: "text",
          md: `방법은 두 가지예요.

- **계수비교법**: 좌변을 정리하면 $(a + b)x + (-a + b)$예요. $a + b = 4$, $-a + b = 2$를 풀어요.
- **수치대입법**: $x = 1$을 넣으면 $2b = 6$, $x = -1$을 넣으면 $-2a = -2$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{2} + 3x + 5 = (x + 1)^{2} + a(x + 1) + b$가 $x$에 대한 항등식일 때, $b$의 값은 얼마일까요?",
            answer: 3,
            hints: ["괄호가 0이 되는 수를 넣으면 $b$만 남아요.", "$x = -1$을 양변에 넣어요."],
            explain: "$x = -1$을 넣으면 좌변은 $1 - 3 + 5 = 3$, 우변은 $b$예요. 그래서 $b = 3$이에요. ($x = 0$을 넣으면 $5 = 1 + a + 3$이라 $a = 1$이에요.)",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "항등식의 성질로 모르는 계수를 정하는 방법을 **미정계수법**이라고 해요. 식이 쉽게 정리되면 계수비교법, 괄호를 0으로 만드는 수가 보이면 수치대입법이 빨라요.",
        },
      ],
    },
    {
      id: "remainder-theorem",
      title: "넣기만 하면 나머지",
      blocks: [
        {
          type: "text",
          md: "$f(x)$를 $x - a$로 나눈 몫을 $Q(x)$, 나머지를 $R$이라고 하면 $f(x) = (x - a)Q(x) + R$이에요. 이 등식은 **항등식**이에요. 그러니 $x$에 $a$를 넣어도 돼요.",
        },
        {
          type: "widget",
          widget: "PolyRemainderProbe",
          params: { coefs: [1, -2, -1, 5], a: 2 },
          caption: "점의 높이, 표의 맨 끝 수, f(a)의 값. 셋이 다른 적이 있나요?",
        },
        {
          type: "math",
          tex: "f(a) = (a - a)Q(a) + R = R",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^{3} - 2x^{2} - x + 5$를 $x + 1$로 나눈 나머지는 얼마일까요?",
            answer: 3,
            hints: ["$x + 1 = x - (-1)$이에요. 무엇을 넣어야 할까요?"],
            explain: "$f(-1) = -1 - 2 + 1 + 5 = 3$이에요. $x + 1$로 나눌 때는 $x + 1 = 0$이 되는 $-1$을 넣어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "나머지정리",
          md: "다항식 $f(x)$를 일차식 $x - a$로 나눈 나머지는 $f(a)$예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x + 2$로 나눈 나머지를 $f(2)$로 구하면 틀려요. 나누는 식을 **0으로 만드는 수** $-2$를 넣어야 해요.",
        },
      ],
    },
    {
      id: "synthetic",
      title: "조립제법",
      blocks: [
        {
          type: "text",
          md: "나머지뿐 아니라 **몫**도 필요할 때가 있어요. $x - a$로 나눌 때는 계수만 써서 빠르게 나누는 **조립제법**을 써요. '다음 칸'을 눌러 $x^{3} + 2x^{2} - 5x + 3$을 $x - 1$로 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "PolyRemainderProbe",
          params: { coefs: [1, 2, -5, 3], a: 1, aRange: [-3, 3], graph: false, fill: true },
          caption: "칸마다 하는 일은 두 가지뿐이에요. 무엇과 무엇인가요?",
        },
        {
          type: "text",
          md: `순서는 이래요.

- 맨 앞 계수를 그대로 내려요.
- 내린 수에 $a$를 **곱해** 대각선 위에 써요.
- 세로로 **더해** 아래에 써요. 끝까지 되풀이해요.

아래 줄의 마지막 수가 나머지, 그 앞의 수들이 몫의 계수예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "조립제법으로 $x^{3} + 2x^{2} - 5x + 3$을 $x - 1$로 나누었어요. 몫의 $x$의 계수는 얼마일까요?",
            answer: 3,
            hints: ["아래 줄은 차례로 몫의 $x^{2}$의 계수, $x$의 계수, 상수항, 그리고 나머지예요."],
            explain: "아래 줄은 $1, 3, -2, 1$이에요. 몫은 $x^{2} + 3x - 2$, 나머지는 1이에요. $x$의 계수는 3이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^{3} - 4x + 1$처럼 빠진 항이 있으면 그 자리에 **0**을 써요. $1, -4, 1$이 아니라 $1, 0, -4, 1$이에요.",
        },
      ],
    },
    {
      id: "ax-plus-b",
      title: "ax + b로 나눌 때",
      blocks: [
        {
          type: "text",
          md: "$2x - 1$로 나눌 때도 생각은 같아요. $2x - 1 = 0$이 되는 $x = \\dfrac{1}{2}$을 넣어요. $f(x) = 4x^{3} - 2x^{2} + 2x + 3$으로 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "PolyRemainderProbe",
          params: { coefs: [4, -2, 2, 3], a: 0.5, aRange: [-1, 1], aStep: 0.5 },
          caption: "a가 1/2일 때 나머지는 얼마인가요? 표의 몫은 무엇으로 나눈 몫일까요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} f(x) &= \\left(x - \\tfrac{1}{2}\\right)(4x^{2} + 2) + 4 \\\\ &= (2x - 1)(2x^{2} + 1) + 4 \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 2x^{3} + x^{2} + x + 1$을 $2x + 1$로 나눈 나머지는 얼마일까요?",
            answer: 1 / 2,
            hints: ["$2x + 1 = 0$이 되는 $x$를 넣어요.", "$f\\left(-\\dfrac{1}{2}\\right)$을 계산해요. 분수로 답해도 돼요."],
            explain: "$f\\left(-\\dfrac{1}{2}\\right) = -\\dfrac{1}{4} + \\dfrac{1}{4} - \\dfrac{1}{2} + 1 = \\dfrac{1}{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$f(x)$를 $ax + b$로 나눈 나머지는 $f\\left(-\\dfrac{b}{a}\\right)$예요. 조립제법으로 구한 몫은 $x + \\dfrac{b}{a}$로 나눈 몫이라서, $ax + b$로 나눈 몫은 그것을 **$a$로 나눈** 식이에요. 나머지는 그대로예요.",
        },
      ],
    },
    {
      id: "quadratic-divisor",
      title: "이차식으로 나눈 나머지",
      blocks: [
        {
          type: "text",
          md: "$f(x)$를 $(x - 1)(x - 2)$로 나누면 나머지는 일차 이하예요. $ax + b$로 놓아요. 그러면 $f(x) = (x - 1)(x - 2)Q(x) + ax + b$예요. 이 항등식에 $x = 1$, $x = 2$를 넣으면 몫이 사라져요.",
        },
        {
          type: "widget",
          widget: "PolyRemainderProbe",
          params: { coefs: [1, -2, 3, 1], a: 1, aRange: [-1, 3], table: false },
          caption: "f(1)과 f(2)를 읽어 보세요. 이 두 값으로 a, b를 정할 수 있어요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} f(1) = a + b = 3 \\\\ f(2) = 2a + b = 7 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$f(x) = x^{3} - 2x^{2} + 3x + 1$을 $(x - 1)(x - 2)$로 나눈 나머지는 어느 것일까요?",
            choices: ["$4x - 1$", "$3x + 7$", "$2x + 1$", "$4x + 1$"],
            answer: 0,
            hints: ["$a + b = 3$, $2a + b = 7$을 연립해서 풀어요."],
            explain: "두 식을 빼면 $a = 4$, 그래서 $b = -1$이에요. 나머지는 $4x - 1$이에요. 실제로 $f(x) - (4x - 1) = x^{3} - 2x^{2} - x + 2 = (x - 1)(x - 2)(x + 1)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이차식으로 나눈 나머지는 $ax + b$로 놓고, 나누는 식을 0으로 만드는 수 두 개를 넣어 $a$, $b$를 정해요. 나머지정리와 미정계수법을 함께 쓰는 거예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-substitute",
      question: "왜 a를 넣기만 하면 나머지가 나와요?",
      answer: [
        {
          type: "text",
          md: "$f(x) = (x - a)Q(x) + R$에서 $x = a$를 넣으면 앞부분이 $0 \\times Q(a)$가 돼요. $Q(a)$가 얼마든 0을 곱하면 0이에요. 그래서 $R$만 남아요.",
        },
        { type: "widget", widget: "PolyRemainderProbe", params: { coefs: [1, 0, -3, 1], a: 2, graph: false }, caption: "아래 식에서 (x − a)에 a를 넣으면 무엇이 되나요?" },
      ],
      children: [
        {
          id: "why-allowed",
          question: "x − a로 나누는데 x = a를 넣어도 돼요? 0으로 나누는 것 아니에요?",
          answer: [
            {
              type: "text",
              md: "분수 꼴 $\\dfrac{f(x)}{x - a}$에 넣는다면 문제가 돼요. 하지만 우리가 쓰는 식은 $f(x) = (x - a)Q(x) + R$, 곧 **곱셈과 덧셈만** 있는 항등식이에요. 항등식은 모든 $x$에서 성립하니까 $a$를 넣어도 돼요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
        {
          id: "why-identity-any",
          question: "항등식이면 왜 아무 수나 넣어도 돼요?",
          answer: [
            {
              type: "text",
              md: "항등식은 처음부터 '어떤 값을 넣어도 참'이라는 뜻이에요. 방정식은 참이 되는 값(해)이 따로 있지만, 항등식은 그런 구별이 없어요. 그래서 계산하기 편한 수를 골라 넣어요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
    {
      id: "why-coefficients",
      question: "왜 계수가 모두 같아야 항등식이에요?",
      answer: [
        {
          type: "text",
          md: "$ax + b = 0$이 모든 $x$에서 성립한다고 해 봐요. $x = 0$을 넣으면 $b = 0$이에요. 이어서 $x = 1$을 넣으면 $a = 0$이에요. 양변의 차를 이 식으로 보면, 두 식의 계수가 같아야 한다는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-few-values",
          question: "수를 두세 개만 넣고 정해도 정말 괜찮아요?",
          answer: [
            {
              type: "text",
              md: "문제에서 이미 '항등식이 된다'고 했다면, 필요한 만큼만 넣어서 계수를 정해도 돼요. 일차식 둘이 두 개의 $x$에서 값이 같으면 같은 식이에요. 두 점을 지나는 직선은 하나뿐이기 때문이에요.",
            },
          ],
          leadsTo: "m2-linear-function-graph",
        },
      ],
    },
    {
      id: "why-synthetic",
      question: "조립제법은 왜 세로셈과 답이 같아요?",
      answer: [
        {
          type: "text",
          md: "세로셈에서 문자를 지우고 계수만 남긴 뒤, 되풀이해서 쓰는 수를 한 줄로 모은 것이에요. 아래 판에서 '계수만 보기'를 켜고 $x - 1$로 나눠 보세요. 조립제법의 아래 줄과 같은 수가 나와요.",
        },
        { type: "widget", widget: "PolyLongDivisionBoard", params: { dividend: [1, 2, -5, 3], divisor: [1, -1], coefOnly: true }, caption: "몫의 계수와 마지막에 남는 수를 조립제법의 아래 줄과 견줘 보세요." },
      ],
      children: [
        {
          id: "why-add",
          question: "세로셈은 빼는데 조립제법은 왜 더해요?",
          answer: [
            {
              type: "text",
              md: "$x - a$로 나누는 세로셈에서는 $-a$를 곱한 것을 **빼요**. $-a$를 곱해 빼는 것은 $a$를 곱해 **더하는** 것과 같아요. 조립제법은 처음부터 $a$를 써서 뺄셈을 덧셈으로 바꿔 놓았어요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
    {
      id: "why-constant",
      question: "일차식으로 나눈 나머지는 왜 항상 수예요?",
      answer: [
        {
          type: "text",
          md: "나머지의 차수는 나누는 식의 차수보다 낮아야 해요. 일차식보다 낮은 것은 상수뿐이에요. 그래서 나머지를 문자 $R$ 하나로 둘 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-linear-remainder",
          question: "이차식으로 나누면 왜 ax + b로 놓아요?",
          answer: [
            {
              type: "text",
              md: "이차식보다 차수가 낮으면 일차식이거나 상수예요. $ax + b$는 $a = 0$이면 상수도 나타내니까 두 경우를 한꺼번에 담아요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "plug-warmup",
      title: "넣어서 나머지 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^{3} + 2x^{2} - 3x + 4$를 $x - 1$로 나눈 나머지는 얼마일까요?",
        answer: 4,
        hints: ["$f(1)$을 계산해요."],
        explain: "$f(1) = 1 + 2 - 3 + 4 = 4$예요.",
      },
    },
    {
      id: "synthetic-warmup",
      title: "조립제법 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "조립제법으로 $x^{3} - 3x^{2} + 4$를 $x - 2$로 나누려고 해요. 맨 윗줄에 쓰는 수로 알맞은 것은 어느 것일까요?",
        choices: ["$1,\\ -3,\\ 0,\\ 4$", "$1,\\ -3,\\ 4$", "$1,\\ 3,\\ 0,\\ 4$", "$-3,\\ 0,\\ 4$"],
        answer: 0,
        hints: ["$x$항이 없어요. 그 자리는 어떻게 하나요?"],
        explain: "$x^{3} - 3x^{2} + 0x + 4$라서 $1, -3, 0, 4$를 써요. 계산하면 아래 줄은 $1, -1, -2, 0$이고, 몫은 $x^{2} - x - 2$, 나머지는 0이에요.",
      },
    },
    {
      id: "make-identity",
      title: "항등식으로 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$a(x + 2) + b(x - 1) = 5x + 4$가 $x$에 대한 항등식이 되도록 $a$, $b$의 값을 정해 보세요.",
        widget: "IdentityValueMatcher",
        params: { leftTex: "a(x+2) + b(x-1)", terms: [[1, 2], [1, -1]], right: [5, 4], start: [1, 1], xs: [-2, -1, 0, 1, 2] },
        goal: (s) => !!matcher(s)?.identity,
        hints: ["$x = 1$을 넣으면 $b$가 사라져요. $x = -2$를 넣으면 $a$가 사라져요.", "$3a = 9$, $-3b = -6$이에요."],
        explain: "$x = 1$에서 $3a = 9$, $x = -2$에서 $-3b = -6$이라 $a = 3$, $b = 2$예요. 정리하면 $3x + 6 + 2x - 2 = 5x + 4$로 우변과 같아요.",
      },
    },
    {
      id: "find-k",
      title: "나머지를 11로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = x^{3} + kx^{2} - 3x + 1$을 $x - 2$로 나눈 나머지가 11이 되도록 $k$의 값을 정해 보세요.",
        widget: "PolyRemainderProbe",
        params: { coefs: [1, 0, -3, 1], free: 1, a: 2, lock: ["a"], kRange: [-5, 5], graph: false },
        goal: (s) => {
          const m = probe(s);
          return !!m && m.a === 2 && m.remainder === 11;
        },
        hints: ["나머지는 $f(2)$예요. $k$가 든 식으로 써 봐요.", "$f(2) = 8 + 4k - 6 + 1$이에요."],
        explain: "$f(2) = 4k + 3 = 11$이라 $k = 2$예요.",
      },
    },
    {
      id: "two-remainders",
      title: "나머지 두 개로 나머지 하나",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "다항식 $f(x)$를 $x - 1$로 나눈 나머지는 2, $x + 2$로 나눈 나머지는 $-7$이에요. $f(x)$를 $(x - 1)(x + 2)$로 나눈 나머지를 $R(x)$라고 할 때, $R(3)$의 값은 얼마일까요?",
        answer: 8,
        hints: ["$R(x) = ax + b$로 놓아요.", "$f(1) = a + b = 2$, $f(-2) = -2a + b = -7$이에요."],
        explain: "두 식을 빼면 $3a = 9$라 $a = 3$, $b = -1$이에요. $R(x) = 3x - 1$이니까 $R(3) = 8$이에요.",
      },
    },
    {
      id: "quotient-remainder",
      title: "몫을 또 나누면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "다항식 $f(x)$를 $x - 2$로 나눈 몫이 $Q(x)$, 나머지가 3이에요. $Q(x)$를 $x + 1$로 나눈 나머지는 2예요. $f(x)$를 $x + 1$로 나눈 나머지는 얼마일까요?",
        answer: -3,
        hints: ["$f(x) = (x - 2)Q(x) + 3$이에요. 구하는 것은 $f(-1)$이에요.", "$Q(x)$를 $x + 1$로 나눈 나머지가 2라는 것은 $Q(-1) = 2$라는 뜻이에요."],
        explain: "$f(-1) = (-1 - 2) \\times Q(-1) + 3 = (-3) \\times 2 + 3 = -3$이에요.",
      },
    },
  ],
};

export default lesson;
