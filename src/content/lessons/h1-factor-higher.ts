/**
 * 인수정리와 고차식의 인수분해(고1, 공통수학1).
 * PolyRemainderProbe로 "f(a) = 0 ⇔ x − a가 인수"를 그래프에서 찾고,
 * PolyFactorPeeler로 수를 넣어 0을 찾은 뒤 조립제법으로 일차식 인수를 한 겹씩 묶어 낸다.
 * 세제곱 공식, 후보는 상수항의 약수, 남은 이차식은 중3의 QuadTileRectangle로 마무리, 치환(공통부분·복이차식)까지.
 * 삼차·사차방정식의 풀이는 h1-higher-degree-equation, 실수 밖의 수는 h1-complex-number에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { PolyFactorPeelerState } from "@/widgets/PolyFactorPeeler";
import type { PolyRemainderProbeState } from "@/widgets/PolyRemainderProbe";

const peeler = (s: unknown): PolyFactorPeelerState | null =>
  s && typeof s === "object" && "roots" in s && "rest" in s ? (s as PolyFactorPeelerState) : null;
const peeled = (s: unknown) => !!peeler(s)?.done;
const probe = (s: unknown): PolyRemainderProbeState | null =>
  s && typeof s === "object" && "remainder" in s && "quotient" in s ? (s as PolyRemainderProbeState) : null;

const lesson: Lesson = {
  conceptId: "h1-factor-higher",

  hook: {
    title: "세 겹으로 잠긴 식",
    md: `이차식은 곱과 합을 찾아 인수분해했어요. 그런데 $x^{3} - 2x^{2} - 5x + 6$ 같은 삼차식은 어디서부터 손대야 할까요?

열쇠는 **0이 되는 수**예요. 아래에서 $x$에 수를 넣어 보세요. 값이 0이 되는 수를 찾으면 자물쇠가 한 겹 풀려요. 0이 되는 수들에는 어떤 공통점이 있을까요?`,
    widget: { widget: "PolyFactorPeeler", params: { coefs: [1, -2, -5, 6], divisorHint: false } },
  },

  steps: [
    {
      id: "factor-theorem",
      title: "0이 되면 인수",
      blocks: [
        {
          type: "text",
          md: "나머지정리에서 $f(x)$를 $x - a$로 나눈 나머지는 $f(a)$였어요. 그럼 $f(a) = 0$이면 어떻게 될까요? 점을 움직여 **x축에 닿는 곳**을 모두 찾아보세요.",
        },
        {
          type: "widget",
          widget: "PolyRemainderProbe",
          params: { coefs: [1, -2, -5, 6], a: 0 },
          caption: "점이 x축에 닿을 때 조립제법의 마지막 수는 얼마인가요? 그런 a는 몇 개인가요?",
        },
        {
          type: "math",
          tex: "f(a) = 0 \\iff f(x) = (x - a)Q(x)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $f(x) = x^{3} - 2x^{2} - 5x + 6$의 인수는 어느 것일까요?",
            choices: ["$x + 2$", "$x + 1$", "$x - 2$", "$x + 3$"],
            answer: 0,
            hints: ["각 식을 0으로 만드는 수를 $f(x)$에 넣어 봐요."],
            explain: "$f(-2) = -8 - 8 + 10 + 6 = 0$이라서 $x + 2$가 인수예요. $f(-1) = 8$, $f(2) = -4$, $f(-3) = -24$는 0이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "인수정리",
          md: "다항식 $f(x)$에서 $f(a) = 0$이면 $f(x)$는 $x - a$로 나누어떨어져요. 거꾸로 $x - a$로 나누어떨어지면 $f(a) = 0$이에요.",
        },
      ],
    },
    {
      id: "cube-formulas",
      title: "세제곱의 합과 차",
      blocks: [
        {
          type: "text",
          md: "$x^{3} + 8$은 항이 둘뿐이에요. 그래도 0이 되는 수가 있어요. 찾아서 묶어 내 보세요. 남는 이차식을 잘 봐 두세요.",
        },
        {
          type: "widget",
          widget: "PolyFactorPeeler",
          params: { coefs: [1, 0, 0, 8], range: 4, divisorHint: false },
          caption: "묶어 내고 남은 이차식의 계수는 2와 어떤 관계가 있나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} a^{3} + b^{3} = (a + b)(a^{2} - ab + b^{2}) \\\\ a^{3} - b^{3} = (a - b)(a^{2} + ab + b^{2}) \\end{gathered}",
        },
        {
          type: "text",
          md: "곱셈 공식을 거꾸로 읽은 인수분해 공식이에요. $x^{3} + 8 = x^{3} + 2^{3} = (x + 2)(x^{2} - 2x + 4)$로 방금 찾은 것과 같아요.",
        },
        {
          type: "reveal",
          label: "인수분해 공식 더 보기",
          blocks: [
            {
              type: "math",
              tex: "\\begin{gathered} a^{3} + 3a^{2}b + 3ab^{2} + b^{3} = (a + b)^{3} \\\\ a^{3} - 3a^{2}b + 3ab^{2} - b^{3} = (a - b)^{3} \\end{gathered}",
            },
            {
              type: "math",
              tex: "\\begin{gathered} a^{2} + b^{2} + c^{2} + 2ab + 2bc + 2ca \\\\ = (a + b + c)^{2} \\end{gathered}",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$8x^{3} - 27$을 인수분해하면 어느 것일까요?",
            choices: ["$(2x - 3)(4x^{2} + 6x + 9)$", "$(2x - 3)(4x^{2} - 6x + 9)$", "$(2x - 3)^{3}$", "$(2x + 3)(4x^{2} - 6x + 9)$"],
            answer: 0,
            hints: ["$8x^{3} = (2x)^{3}$, $27 = 3^{3}$이에요.", "차의 공식에서 이차식의 가운데 부호는 $+$예요."],
            explain: "$a = 2x$, $b = 3$으로 보면 $(a - b)(a^{2} + ab + b^{2}) = (2x - 3)(4x^{2} + 6x + 9)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$a^{3} + b^{3}$을 $(a + b)^{3}$으로 쓰면 틀려요. 그리고 이차식의 가운데 항은 $2ab$가 아니라 $ab$예요. 부호는 앞 괄호와 **반대**예요.",
        },
      ],
    },
    {
      id: "candidates",
      title: "넣어 볼 수 줄이기",
      blocks: [
        {
          type: "text",
          md: "수를 아무거나 넣어 보면 끝이 없어요. $x^{3} - 4x^{2} + x + 6$에서 0이 되는 수를 찾아보고, 이번에는 **'상수항의 약수만 남기기'**를 켜 보세요.",
        },
        {
          type: "widget",
          widget: "PolyFactorPeeler",
          params: { coefs: [1, -4, 1, 6] },
          caption: "0이 되는 수가 약수가 아닌 단추에서 나온 적이 있나요?",
        },
        {
          type: "text",
          md: "$f(x) = (x - a)(x^{2} + \\cdots + c)$를 전개하면 상수항은 $-a \\times c$예요. 계수가 모두 정수이면 $a$는 **상수항의 약수**(음수 포함)일 수밖에 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{3} - 4x^{2} + x + 6$에서 값이 0이 되는지 넣어 볼 정수 후보는 모두 몇 개일까요?",
            answer: 8,
            unit: "개",
            hints: ["6의 약수를 모두 써요.", "음수도 후보예요."],
            explain: "$\\pm 1, \\pm 2, \\pm 3, \\pm 6$으로 8개예요. 이 가운데 $-1, 2, 3$에서 값이 0이 돼요.",
          },
        },
        {
          type: "reveal",
          label: "최고차항의 계수가 1이 아니면",
          blocks: [
            {
              type: "text",
              md: "$2x^{3} + \\cdots$처럼 최고차항의 계수가 1이 아니면 $\\pm \\dfrac{(\\text{상수항의 약수})}{(\\text{최고차항의 계수의 약수})}$ 꼴의 분수도 후보예요. $2x^{3} - x^{2} - 2x + 1$은 $x = \\dfrac{1}{2}$에서 0이 되고, $(2x - 1)(x + 1)(x - 1)$로 인수분해돼요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          md: "계수가 정수인 다항식에서 $f(a) = 0$이 되는 정수 $a$는 **상수항의 약수** 가운데에서 찾아요. 작은 수 $\\pm 1$부터 넣어 봐요.",
        },
      ],
    },
    {
      id: "finish-quadratic",
      title: "남은 이차식은 아는 방법으로",
      blocks: [
        {
          type: "text",
          md: "$x^{3} - 4x^{2} + x + 6$에서 $(x + 1)$을 묶어 내면 $x^{2} - 5x + 6$이 남아요. 이차식은 넣어 보지 않아도 돼요. 중학교 때처럼 곱과 합으로 찾아요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: -1, q: -1, minConst: -6, maxConst: 0, target: [1, -5, 6] },
          caption: "곱이 6, 합이 −5인 두 수는 무엇인가요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x^{3} - 4x^{2} + x + 6 &= (x + 1)(x^{2} - 5x + 6) \\\\ &= (x + 1)(x - 2)(x - 3) \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x^{3} + x^{2} - 10x + 8$을 인수분해하면 어느 것일까요?",
            choices: ["$(x - 1)(x - 2)(x + 4)$", "$(x + 1)(x - 2)(x - 4)$", "$(x - 1)(x + 2)(x - 4)$", "$(x - 1)(x - 2)(x - 4)$"],
            answer: 0,
            hints: ["$x = 1$을 넣어 봐요.", "조립제법으로 $x - 1$을 묶어 내면 $x^{2} + 2x - 8$이 남아요."],
            explain: "$f(1) = 1 + 1 - 10 + 8 = 0$이에요. 조립제법의 아래 줄은 $1, 2, -8, 0$이라 $f(x) = (x - 1)(x^{2} + 2x - 8) = (x - 1)(x - 2)(x + 4)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**① $f(a) = 0$인 $a$ 찾기 → ② 조립제법으로 $(x - a)$ 묶어 내기 → ③ 남은 몫을 다시 인수분해하기.** 묶어 낼 때마다 차수가 하나씩 내려가요.",
        },
      ],
    },
    {
      id: "substitution",
      title: "덩어리를 한 문자로",
      blocks: [
        {
          type: "text",
          md: "$x^{4} - 5x^{2} + 4$는 사차식이지만 $x^{2}$만 나와요. $x^{2} = X$로 놓으면 $X^{2} - 5X + 4$, 익숙한 이차식이에요. 아래 타일의 $x$를 $X$라고 생각하고 직사각형을 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: -2, q: -2, minConst: -6, maxConst: 0, target: [1, -5, 4] },
          caption: "두 변을 찾았으면, X 자리에 x²을 되돌려 넣어 보세요. 더 쪼개지나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x^{4} - 5x^{2} + 4 &= (x^{2} - 1)(x^{2} - 4) \\\\ &= (x + 1)(x - 1)(x + 2)(x - 2) \\end{aligned}",
        },
        {
          type: "text",
          md: "같은 덩어리가 되풀이될 때도 한 문자로 바꿔요. $(x^{2} + x)^{2} - 8(x^{2} + x) + 12$는 $x^{2} + x = X$로 놓으면 $(X - 2)(X - 6)$이에요. 되돌리면 $(x^{2} + x - 2)(x^{2} + x - 6) = (x + 2)(x - 1)(x + 3)(x - 2)$예요.",
        },
        {
          type: "reveal",
          label: "치환해도 안 풀리는 x⁴ + x² + 1",
          blocks: [
            {
              type: "text",
              md: "$X^{2} + X + 1$은 곱이 1, 합이 1인 정수가 없어서 막혀요. 이럴 때는 $x^{2}$을 더하고 빼서 **제곱의 차**로 만들어요.",
            },
            {
              type: "math",
              tex: "\\begin{aligned} x^{4} + x^{2} + 1 &= (x^{2} + 1)^{2} - x^{2} \\\\ &= (x^{2} + x + 1)(x^{2} - x + 1) \\end{aligned}",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x^{4} - 13x^{2} + 36$을 인수분해하면 어느 것일까요?",
            choices: [
              "$(x + 2)(x - 2)(x + 3)(x - 3)$",
              "$(x^{2} - 4)(x^{2} - 9)$",
              "$(x^{2} + 4)(x^{2} + 9)$",
              "$(x + 1)(x - 1)(x + 6)(x - 6)$",
            ],
            answer: 0,
            hints: ["$x^{2} = X$로 놓으면 $X^{2} - 13X + 36$이에요.", "되돌린 뒤 더 인수분해되는지 꼭 확인해요."],
            explain: "$(X - 4)(X - 9) = (x^{2} - 4)(x^{2} - 9)$까지는 맞지만 아직 덜 됐어요. 두 인수 모두 제곱의 차라서 $(x + 2)(x - 2)(x + 3)(x - 3)$까지 가야 해요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "치환해서 인수분해한 뒤 **원래 문자로 되돌리는 것**과, 되돌린 인수가 **더 인수분해되는지** 확인하는 것을 자주 잊어요.",
        },
      ],
    },
    {
      id: "quartic",
      title: "사차식도 한 겹씩",
      blocks: [
        {
          type: "text",
          md: "$x^{4} + x^{3} - 7x^{2} - x + 6$은 치환할 덩어리가 없어요. 인수정리를 **두 번** 쓰면 돼요. 한 겹 벗기면 삼차식, 또 벗기면 이차식이에요.",
        },
        {
          type: "widget",
          widget: "PolyFactorPeeler",
          params: { coefs: [1, 1, -7, -1, 6] },
          caption: "묶어 낼 때마다 상수항이 바뀌어요. 후보는 어떻게 달라지나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^{4} + x^{3} - 7x^{2} - x + 6 \\\\ = (x - 1)(x + 1)(x - 2)(x + 3) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{4} + x^{3} - 7x^{2} - x + 6$에서 $(x - 1)$과 $(x + 1)$을 묶어 내면 이차식이 남아요. 그 이차식의 상수항은 얼마일까요?",
            answer: -6,
            hints: ["조립제법을 두 번 이어서 해요.", "처음 식의 상수항 6은 네 인수의 상수항의 곱이에요."],
            explain: "1로 조립제법을 하면 $1, 2, -5, -6, 0$, 이어서 $-1$로 하면 $1, 1, -6, 0$이에요. 남은 이차식은 $x^{2} + x - 6$이고 상수항은 $-6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "인수분해 순서: **① 공통인수 → ② 공식 → ③ 치환 → ④ 인수정리와 조립제법.** 끝나면 전개해서, 적어도 상수항과 최고차항이 맞는지 확인해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-zero-factor",
      question: "왜 f(a) = 0이면 x − a가 인수예요?",
      answer: [
        {
          type: "text",
          md: "$f(x)$를 $x - a$로 나누면 $f(x) = (x - a)Q(x) + R$이고, 나머지정리로 $R = f(a)$예요. $f(a) = 0$이면 $R = 0$이라 $f(x) = (x - a)Q(x)$, 곧 $x - a$가 인수예요.",
        },
      ],
      children: [
        {
          id: "why-converse",
          question: "거꾸로 x − a가 인수이면 꼭 f(a) = 0이에요?",
          answer: [
            {
              type: "text",
              md: "네. $f(x) = (x - a)Q(x)$에 $x = a$를 넣으면 $0 \\times Q(a) = 0$이에요. 그래서 '인수이다'와 '넣으면 0이다'는 같은 말이에요.",
            },
          ],
          leadsTo: "h1-remainder-theorem",
        },
        {
          id: "why-graph-axis",
          question: "그래프가 x축과 만나는 것과 무슨 상관이에요?",
          answer: [
            {
              type: "text",
              md: "그래프 위의 점의 높이가 $f(a)$예요. 높이가 0이면 점이 $x$축 위에 있어요. 그래서 그래프가 $x$축과 만나는 곳의 $x$좌표마다 인수가 하나씩 있어요. 이차함수에서 $y = (x - 1)(x - 3)$이 $x = 1, 3$에서 $x$축과 만나던 것과 같아요.",
            },
          ],
          leadsTo: "m3-quadratic-general-form",
        },
      ],
    },
    {
      id: "why-divisors",
      question: "왜 상수항의 약수만 넣어 봐요?",
      answer: [
        {
          type: "text",
          md: "$x^{3} - 4x^{2} + x + 6 = (x - a)(x^{2} + bx + c)$라고 해 봐요. 우변을 전개했을 때 상수항은 $-ac$예요. 그래서 $-ac = 6$이고, $a$와 $c$가 정수이면 $a$는 6을 나누어떨어지게 하는 수예요.",
        },
      ],
      children: [
        {
          id: "why-none",
          question: "약수를 다 넣어도 0이 안 되면요?",
          answer: [
            {
              type: "text",
              md: "그러면 $x - (\\text{정수})$ 꼴의 인수는 없어요. 그래도 끝은 아니에요. $x^{4} + x^{2} + 1 = (x^{2} + x + 1)(x^{2} - x + 1)$처럼 이차식끼리의 곱으로 쪼개지는 식도 있어요. 공식이나 치환을 먼저 살펴보는 까닭이에요.",
            },
          ],
        },
        {
          id: "why-divisor-meaning",
          question: "음수도 약수로 쳐요?",
          answer: [
            {
              type: "text",
              md: "초등학교에서는 자연수만 약수로 불렀어요. 여기서는 '곱해서 6이 되는 정수'를 모두 찾아야 해서 $-1, -2, -3, -6$도 넣어 봐요. $(-2) \\times (-3) = 6$이니까요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-cube-middle",
      question: "a³ + b³을 인수분해하면 왜 가운데가 −ab예요?",
      answer: [
        {
          type: "text",
          md: "$(a + b)(a^{2} - ab + b^{2})$을 전개하면 $a^{3} - a^{2}b + ab^{2} + a^{2}b - ab^{2} + b^{3}$이에요. $-ab$가 있어야 가운데 네 항이 짝지어 지워져요. $+ab$였다면 $2a^{2}b + 2ab^{2}$이 남아요.",
        },
      ],
      children: [
        {
          id: "why-not-further",
          question: "a² − ab + b²은 더 인수분해 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$x^{2} - 2x + 4$로 보면, 곱이 4이고 합이 $-2$인 정수가 없어요. 완전제곱식으로 고치면 $(x - 1)^{2} + 3$이라 어떤 실수를 넣어도 3 이상이에요. 0이 되는 실수가 없으니 실수 범위에서는 일차식 인수가 없어요.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
      ],
    },
    {
      id: "why-how-far",
      question: "인수분해는 어디까지 해야 끝이에요?",
      answer: [
        {
          type: "text",
          md: "특별한 말이 없으면 **계수가 유리수인 범위**에서 더 쪼갤 수 없을 때까지예요. $x^{4} - 4$는 $(x^{2} - 2)(x^{2} + 2)$에서 멈춰요. $x^{2} - 2$를 더 쪼개려면 $\\sqrt{2}$가 필요하기 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-check-expand",
          question: "맞게 했는지는 어떻게 확인해요?",
          answer: [
            {
              type: "text",
              md: "다시 전개해서 처음 식이 나오는지 봐요. 다 전개하기 벅차면 최고차항의 계수와 상수항부터 확인하고, $x = 1$ 같은 쉬운 수를 양쪽에 넣어 값이 같은지 봐요. 수 하나로는 틀린 것만 걸러 낼 수 있다는 점은 기억해요.",
            },
          ],
          leadsTo: "m3-factorization-formulas",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "factor-warmup",
      title: "인수 가려내기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 $x^{3} - 3x + 2$의 인수는 어느 것일까요?",
        choices: ["$x - 1$", "$x + 1$", "$x - 2$", "$x + 3$"],
        answer: 0,
        hints: ["각 식을 0으로 만드는 수를 넣어 봐요."],
        explain: "$x = 1$을 넣으면 $1 - 3 + 2 = 0$이에요. $-1$, $2$를 넣으면 4, $-3$을 넣으면 $-16$이에요. 실제로 $x^{3} - 3x + 2 = (x - 1)^{2}(x + 2)$예요.",
      },
    },
    {
      id: "cube-warmup",
      title: "세제곱의 차",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$x^{3} - 27$을 인수분해하면 어느 것일까요?",
        choices: ["$(x - 3)(x^{2} + 3x + 9)$", "$(x - 3)(x^{2} - 3x + 9)$", "$(x - 3)^{3}$", "$(x - 3)(x^{2} + 6x + 9)$"],
        answer: 0,
        hints: ["$27 = 3^{3}$이에요. $a^{3} - b^{3}$ 공식을 써요."],
        explain: "$x^{3} - 3^{3} = (x - 3)(x^{2} + 3x + 9)$예요. 가운데 항은 $ab = 3x$이고 부호는 앞 괄호와 반대예요.",
      },
    },
    {
      id: "peel-cubic",
      title: "삼차식 풀어 헤치기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^{3} + 2x^{2} - 5x - 6$을 일차식만 남을 때까지 인수분해해 보세요.",
        widget: "PolyFactorPeeler",
        params: { coefs: [1, 2, -5, -6] },
        goal: peeled,
        hints: ["상수항 $-6$의 약수 가운데 작은 수부터 넣어 봐요.", "$x = -1$에서 0이 돼요. 묶어 낸 뒤 남은 이차식에서도 0이 되는 수를 찾아요."],
        explain: "$f(-1) = -1 + 2 + 5 - 6 = 0$이에요. $(x + 1)$을 묶어 내면 $x^{2} + x - 6 = (x - 2)(x + 3)$이 남아요. 그래서 $(x + 1)(x - 2)(x + 3)$이에요.",
      },
    },
    {
      id: "k-for-factor",
      title: "인수가 되게 하는 k",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = x^{3} + kx^{2} - 4x + 4$가 $x - 2$를 인수로 갖도록 $k$의 값을 정해 보세요.",
        widget: "PolyRemainderProbe",
        params: { coefs: [1, 0, -4, 4], free: 1, a: 2, lock: ["a"], kRange: [-5, 5], graph: false },
        goal: (s) => {
          const m = probe(s);
          return !!m && m.a === 2 && m.remainder === 0;
        },
        hints: ["$x - 2$가 인수이면 $f(2) = 0$이에요.", "$f(2) = 8 + 4k - 8 + 4$예요."],
        explain: "$f(2) = 4k + 4 = 0$이라 $k = -1$이에요. 이때 $x^{3} - x^{2} - 4x + 4 = (x - 2)(x^{2} + x - 2) = (x - 2)(x - 1)(x + 2)$예요.",
      },
    },
    {
      id: "number-cube",
      title: "수의 계산에 쓰기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "인수분해 공식을 이용해 $\\dfrac{99^{3} + 1}{100}$의 값을 구해 보세요.",
        answer: 9703,
        hints: ["$99^{3} + 1^{3}$으로 보고 $a^{3} + b^{3}$ 공식을 써요.", "$(99 + 1)(99^{2} - 99 + 1)$이에요."],
        explain: "$99^{3} + 1 = (99 + 1)(99^{2} - 99 + 1) = 100 \\times 9703$이에요. $99^{2} = 9801$이니까 $9801 - 99 + 1 = 9703$이에요.",
      },
    },
    {
      id: "peel-quartic",
      title: "네 겹 자물쇠",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$x^{4} - 2x^{3} - 7x^{2} + 8x + 12$를 일차식만 남을 때까지 인수분해해 보세요.",
        widget: "PolyFactorPeeler",
        params: { coefs: [1, -2, -7, 8, 12] },
        goal: peeled,
        hints: ["$\\pm 1$부터 넣어 봐요. 하나는 0이 돼요.", "한 겹 벗긴 삼차식의 상수항을 보고 후보를 다시 정해요."],
        explain: "$f(-1) = 1 + 2 - 7 - 8 + 12 = 0$이에요. $(x + 1)$을 묶어 내면 $x^{3} - 3x^{2} - 4x + 12$, 여기서 $x = 2$가 0을 만들어 $x^{2} - x - 6 = (x + 2)(x - 3)$이 남아요. 답은 $(x + 1)(x - 2)(x + 2)(x - 3)$이에요.",
      },
    },
  ],
};

export default lesson;
