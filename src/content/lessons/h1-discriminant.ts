/**
 * 이차방정식의 판별식(고1, 공통수학1).
 * DiscriminantRootExplorer로 계수를 바꾸며 판별식 D가 수직선에서 0을 넘는 순간
 * 근이 서로 다른 두 실근 → 중근 → 서로 다른 두 허근으로 바뀌는 것을 본다.
 * 포물선과 x축의 관계는 다음 레슨(h1-quadratic-eq-function)에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { DiscriminantRootExplorerState } from "@/widgets/DiscriminantRootExplorer";

const dre = (s: unknown): DiscriminantRootExplorerState | null =>
  s && typeof s === "object" && "D" in s && "kind" in s ? (s as DiscriminantRootExplorerState) : null;

const lesson: Lesson = {
  conceptId: "h1-discriminant",

  hook: {
    title: "'해가 없다'던 방정식",
    md: `중학교에서 $x^2 + 2x + 5 = 0$은 **해가 없다**고 배웠어요. 근의 공식에 넣으면 근호 안이 $-16$이 되는데, 제곱해서 음수가 되는 실수는 없었으니까요.

그런데 이제 우리는 $\\sqrt{-16} = 4i$라는 것을 알아요. 그렇다면 이 방정식에도 근이 생겨요. 아래에서 $c$를 줄였다 늘렸다 해 보세요. 근의 모습이 언제 바뀌나요?`,
    widget: { widget: "DiscriminantRootExplorer", params: { a: 1, b: 2, c: 5, lock: ["a", "b"] } },
  },

  steps: [
    {
      id: "imaginary-roots",
      title: "실근과 허근",
      blocks: [
        {
          type: "text",
          md: "계수가 실수인 이차방정식 $ax^2 + bx + c = 0$의 근은 근의 공식으로 구해요. 근호 안이 음수여도 이제는 멈추지 않고 $i$를 써서 끝까지 계산해요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x^2 + 2x + 5 &= 0 \\\\ x &= \\frac{-2 \\pm \\sqrt{-16}}{2} \\\\ &= \\frac{-2 \\pm 4i}{2} = -1 \\pm 2i \\end{aligned}",
        },
        {
          type: "text",
          md: "이차방정식의 근 가운데 실수인 것을 **실근**, 허수인 것을 **허근**이라고 해요. $-1 + 2i$를 넣어 보면 $(-1 + 2i)^2 + 2(-1 + 2i) + 5 = (-3 - 4i) + (-2 + 4i) + 5 = 0$으로 정말 근이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차방정식 $x^2 - 2x + 3 = 0$의 근은 무엇일까요?",
            choices: ["$x = 1 \\pm \\sqrt{2}\\,i$", "$x = 1 \\pm 2i$", "$x = -1 \\pm \\sqrt{2}\\,i$", "$x = 1 \\pm \\sqrt{2}$"],
            answer: 0,
            hints: ["근호 안은 $(-2)^2 - 4 \\times 1 \\times 3$이에요.", "$\\sqrt{-8} = 2\\sqrt{2}\\,i$예요. 분모 2로 약분해요."],
            explain: "$x = \\frac{2 \\pm \\sqrt{-8}}{2} = \\frac{2 \\pm 2\\sqrt{2}\\,i}{2} = 1 \\pm \\sqrt{2}\\,i$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "수의 범위를 복소수까지 넓히면 계수가 실수인 이차방정식은 **언제나 근을 가져요.** 그 근은 실근이거나 허근이에요.",
        },
      ],
    },
    {
      id: "sign-of-d",
      title: "판별식의 부호",
      blocks: [
        {
          type: "text",
          md: "근의 공식에서 $-b$와 $2a$는 실수예요. 그러니 근이 실수인지 허수인지는 근호 안의 $b^2 - 4ac$가 정해요. $c$를 하나씩 키우며 $D$가 수직선의 어디에 있는지 보세요.",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: -4, c: 3, lock: ["a", "b"] },
          caption: "D가 양수일 때, 정확히 0일 때, 음수일 때 근은 각각 어떤 모습인가요?",
        },
        {
          type: "text",
          md: "$b^2 - 4ac$를 이차방정식의 **판별식**이라 하고 기호 $D$로 나타내요. 방정식을 풀지 않고 $D$의 부호만 봐도 근의 종류를 판별할 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차방정식 $2x^2 - 3x + 2 = 0$의 근을 판별하면 무엇일까요?",
            choices: ["서로 다른 두 실근", "중근", "서로 다른 두 허근", "실근 하나와 허근 하나"],
            answer: 2,
            hints: ["$D = b^2 - 4ac$를 계산해요.", "$D = 9 - 16$"],
            explain: "$D = (-3)^2 - 4 \\times 2 \\times 2 = -7 < 0$이라서 서로 다른 두 허근을 가져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "판별식",
          md: `계수가 실수인 이차방정식 $ax^2 + bx + c = 0$에서 $D = b^2 - 4ac$일 때

- $D > 0$이면 서로 다른 두 실근
- $D = 0$이면 중근(서로 같은 두 실근)
- $D < 0$이면 서로 다른 두 허근`,
        },
      ],
    },
    {
      id: "find-condition",
      title: "조건에 맞는 계수 찾기",
      blocks: [
        {
          type: "text",
          md: "판별식은 거꾸로도 써요. $x^2 - 6x + k = 0$이 중근을 가지려면 $k$는 얼마여야 할까요? 아래에서 $c$를 바꾸며 찾아보고, 식으로도 확인해요.",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: -6, c: 5, range: 12, lock: ["a", "b"] },
          caption: "c가 얼마일 때 D = 0이 되나요? 그보다 크면, 작으면 어떻게 되나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} D = (-6)^2 - 4k = 36 - 4k = 0 \\\\ k = 9 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $x^2 + 4x + k = 0$이 **서로 다른 두 실근**을 갖도록 하는 가장 큰 정수 $k$를 구해 보세요.",
            answer: 3,
            hints: ["$D > 0$이어야 해요.", "$16 - 4k > 0$을 풀어요."],
            explain: "$D = 16 - 4k > 0$에서 $k < 4$예요. 가장 큰 정수는 3이에요. $k = 4$이면 $D = 0$이라 중근이 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'**실근을 가진다**'는 말은 서로 다른 두 실근과 중근을 모두 포함해요. 그래서 조건은 $D > 0$이 아니라 $D \\ge 0$이에요. '서로 다른 두 실근'일 때만 $D > 0$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "근의 조건이 주어지면 $D$의 부호에 대한 식($D > 0$, $D = 0$, $D < 0$, $D \\ge 0$)을 세워서 계수의 값이나 범위를 구해요.",
        },
      ],
    },
    {
      id: "even-coefficient",
      title: "x의 계수가 짝수일 때",
      blocks: [
        {
          type: "text",
          md: "$x$의 계수가 짝수이면 계산을 줄일 수 있어요. $ax^2 + 2b'x + c = 0$에서 판별식을 구하면 4가 묶여 나와요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} D = (2b')^2 - 4ac = 4(b'^2 - ac) \\\\ \\frac{D}{4} = b'^2 - ac \\end{gathered}",
        },
        {
          type: "text",
          md: "4는 양수라서 $D$와 $\\frac{D}{4}$의 부호는 같아요. 그러니 $b'^2 - ac$의 부호만 봐도 돼요. 예를 들어 $x^2 - 6x + 7 = 0$은 $b' = -3$이라 $\\frac{D}{4} = 9 - 7 = 2 > 0$, 서로 다른 두 실근이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $x^2 - 8x + k = 0$이 중근을 가질 때, $k$의 값을 구해 보세요.",
            answer: 16,
            hints: ["$b' = -4$예요.", "$\\frac{D}{4} = (-4)^2 - k = 0$"],
            explain: "$\\frac{D}{4} = 16 - k = 0$에서 $k = 16$이에요. 실제로 $x^2 - 8x + 16 = (x - 4)^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$ax^2 + 2b'x + c = 0$이면 $\\frac{D}{4} = b'^2 - ac$의 부호로 판별해도 돼요. 수가 작아져 계산 실수가 줄어요.",
        },
      ],
    },
    {
      id: "perfect-square",
      title: "완전제곱식이 될 조건",
      blocks: [
        {
          type: "text",
          md: "이차식 $x^2 + bx + 9$가 완전제곱식이 되게 하려면 $b$는 얼마여야 할까요? 아래에서 $b$를 바꿔 중근이 되는 곳을 **모두** 찾아보세요.",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: 2, c: 9, lock: ["a", "c"], formula: false },
          caption: "D = 0이 되는 b는 몇 개인가요? 그때 방정식은 어떤 꼴로 인수분해되나요?",
        },
        {
          type: "text",
          md: "이차방정식이 중근을 가지면 좌변은 $a(x - \\alpha)^2$ 꼴, 곧 완전제곱식이에요. 그래서 이차식 $ax^2 + bx + c$가 완전제곱식이 될 조건은 $b^2 - 4ac = 0$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차식 $x^2 + kx + 25$가 완전제곱식이 되도록 하는 $k$의 값을 모두 고르면 무엇일까요?",
            choices: ["$k = 10$", "$k = \\pm 5$", "$k = \\pm 10$", "$k = 25$"],
            answer: 2,
            hints: ["$k^2 - 4 \\times 25 = 0$을 풀어요.", "$k^2 = 100$인 $k$는 두 개예요."],
            explain: "$k^2 - 100 = 0$에서 $k = \\pm 10$이에요. $x^2 + 10x + 25 = (x + 5)^2$, $x^2 - 10x + 25 = (x - 5)^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이차식 $ax^2 + bx + c$가 완전제곱식이다 ⇔ 이차방정식 $ax^2 + bx + c = 0$이 중근을 가진다 ⇔ $b^2 - 4ac = 0$",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-only-d",
      question: "왜 b² − 4ac만 보면 근의 종류를 알 수 있어요?",
      answer: [
        {
          type: "text",
          md: "근의 공식 $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$에서 $-b$와 $2a$는 실수예요. 근이 실수가 될지 허수가 될지를 바꿀 수 있는 것은 $\\sqrt{b^2 - 4ac}$뿐이에요.",
        },
        {
          type: "text",
          md: "근호 안이 양수면 $\\pm$ 때문에 실수 두 개, 0이면 $\\pm 0$이라 하나, 음수면 $\\sqrt{\\ }$가 순허수가 되어 허수 두 개가 나와요.",
        },
      ],
      children: [
        {
          id: "why-formula-origin",
          question: "근의 공식은 어디서 나왔죠?",
          answer: [
            {
              type: "text",
              md: "$ax^2 + bx + c = 0$을 완전제곱식 꼴 $\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}$으로 바꾼 뒤 제곱근을 구한 거예요. 우변의 분모 $4a^2$은 늘 양수라서, 우변의 부호는 분자 $b^2 - 4ac$가 정해요.",
            },
          ],
          leadsTo: "m3-quadratic-formula",
        },
      ],
    },
    {
      id: "why-double-root-two",
      question: "중근은 근이 하나인데 왜 '서로 같은 두 실근'이라고 해요?",
      answer: [
        {
          type: "text",
          md: "$x^2 - 4x + 4 = 0$은 $(x - 2)(x - 2) = 0$이에요. 두 인수가 각각 근 2를 하나씩 주는데, 그 둘이 같은 수일 뿐이에요. 아래에서 $c$를 3에서 4로 올려 보세요. 떨어져 있던 두 실근이 가까워지다 하나로 겹쳐요.",
        },
        {
          type: "widget",
          widget: "DiscriminantRootExplorer",
          params: { a: 1, b: -4, c: 0, lock: ["a", "b"], formula: false },
          caption: "c를 0, 3, 4로 바꾸면 두 근 사이의 거리가 어떻게 되나요?",
        },
      ],
      children: [
        {
          id: "why-double-root-recall",
          question: "중근이 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "이차방정식의 두 근이 중복되어 서로 같을 때 그 근을 중근이라고 해요. $(x - p)^2 = 0$ 꼴로 인수분해되는 이차방정식이 중근 $x = p$를 가져요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-conjugate-pair",
      question: "허근은 왜 항상 둘이 켤레복소수예요?",
      answer: [
        {
          type: "text",
          md: "$D < 0$이면 $\\sqrt{D}$는 순허수예요. 이를 $\\sqrt{D} = ki$ ($k$는 실수)라 하면 두 근은 $\\frac{-b + ki}{2a}$와 $\\frac{-b - ki}{2a}$예요. 실수부분은 같고 허수부분의 부호만 반대이니 서로 켤레복소수예요.",
        },
      ],
      children: [
        {
          id: "why-real-coefficients",
          question: "계수가 실수가 아니어도 그래요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $-b$와 $2a$가 실수라는 것이 이유였으니, 계수에 허수가 있으면 성립하지 않아요. 예를 들어 $x^2 - ix = 0$의 근은 $0$과 $i$로 켤레복소수가 아니에요. 판별식으로 실근·허근을 판별하는 것도 **계수가 실수일 때만** 써요.",
            },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
    {
      id: "why-no-solution-before",
      question: "중학교에서는 해가 없다고 했는데, 어느 쪽이 맞아요?",
      answer: [
        {
          type: "text",
          md: "둘 다 맞아요. 답은 **수의 범위**에 따라 달라져요. 실수 범위에서 $x^2 + 2x + 5 = 0$을 만족하는 수는 지금도 없어요. 복소수 범위에서는 $-1 \\pm 2i$가 근이에요. 그래서 고등학교에서는 '실근을 갖지 않는다' 또는 '허근을 가진다'고 구별해서 말해요.",
        },
      ],
      children: [
        {
          id: "why-range-matters",
          question: "수의 범위에 따라 답이 달라져도 괜찮아요?",
          answer: [
            {
              type: "text",
              md: "괜찮아요. $2x = 1$은 정수 범위에서는 해가 없지만 유리수 범위에서는 $x = \\frac{1}{2}$이에요. 방정식을 풀 때는 늘 '어떤 수 중에서 찾는가'가 함께 정해져 있어요. 특별한 말이 없으면 고등학교의 이차방정식은 복소수 범위에서 풀어요.",
            },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "classify",
      title: "근 판별하기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차방정식 $x^2 + x + 1 = 0$의 근을 판별하면 무엇일까요?",
        choices: ["서로 다른 두 실근", "중근", "서로 다른 두 허근"],
        answer: 2,
        hints: ["$D = 1^2 - 4 \\times 1 \\times 1$"],
        explain: "$D = 1 - 4 = -3 < 0$이라서 서로 다른 두 허근을 가져요. 실제 근은 $x = \\frac{-1 \\pm \\sqrt{3}\\,i}{2}$예요.",
      },
    },
    {
      id: "compute-d",
      title: "판별식의 값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $3x^2 - 5x + 1 = 0$의 판별식 $D$의 값을 구해 보세요.",
        answer: 13,
        hints: ["$a = 3$, $b = -5$, $c = 1$이에요."],
        explain: "$D = (-5)^2 - 4 \\times 3 \\times 1 = 25 - 12 = 13$이에요. 양수이니 서로 다른 두 실근을 가져요.",
      },
    },
    {
      id: "imaginary-puzzle",
      title: "허근이 되는 첫 정수",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$2x^2 - 4x + c = 0$에서 $c$만 바꾸어, 서로 다른 두 **허근**을 갖게 하는 **가장 작은 정수** $c$로 맞춰 보세요.",
        widget: "DiscriminantRootExplorer",
        params: { a: 2, b: -4, c: -3, lock: ["a", "b"] },
        goal: (s) => {
          const d = dre(s);
          return !!d && d.a === 2 && d.b === -4 && d.c === 3;
        },
        hints: ["$D = 16 - 8c$예요. 이것이 음수가 되어야 해요.", "$D = 0$이 되는 $c$ 바로 다음 정수예요."],
        explain: "$D = 16 - 8c < 0$에서 $c > 2$예요. 가장 작은 정수는 $c = 3$이고, 이때 $D = -8$이에요. $c = 2$이면 $D = 0$이라 중근이에요.",
      },
    },
    {
      id: "double-root-k",
      title: "중근이 될 조건",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 + 2kx + k^2 - k + 3 = 0$이 중근을 가질 때, 실수 $k$의 값을 구해 보세요.",
        answer: 3,
        hints: ["$x$의 계수가 짝수이니 $\\frac{D}{4} = b'^2 - ac$를 써요.", "$\\frac{D}{4} = k^2 - (k^2 - k + 3)$"],
        explain: "$\\frac{D}{4} = k^2 - (k^2 - k + 3) = k - 3 = 0$에서 $k = 3$이에요. 이때 방정식은 $x^2 + 6x + 9 = (x + 3)^2 = 0$이에요.",
      },
    },
    {
      id: "negative-b-puzzle",
      title: "음수 b로 완전제곱식",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$x^2 + bx + 9 = 0$에서 $b$만 바꾸어 **중근**을 갖게 해 보세요. 단, $b$는 **음수**여야 해요.",
        widget: "DiscriminantRootExplorer",
        params: { a: 1, b: 2, c: 9, lock: ["a", "c"] },
        goal: (s) => {
          const d = dre(s);
          return !!d && d.a === 1 && d.c === 9 && d.kind === "double" && d.b < 0;
        },
        hints: ["$D = b^2 - 36$이 0이 되어야 해요.", "$b^2 = 36$인 수는 두 개예요."],
        explain: "$b^2 - 36 = 0$에서 $b = \\pm 6$이고, 음수는 $b = -6$이에요. $x^2 - 6x + 9 = (x - 3)^2 = 0$이라 중근 $x = 3$을 가져요.",
      },
    },
    {
      id: "real-root-range",
      title: "실근을 가질 조건",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 - 2(k + 1)x + k^2 + 5 = 0$이 **실근을 갖도록** 하는 가장 작은 정수 $k$를 구해 보세요.",
        answer: 2,
        hints: ["'실근을 가진다'는 $D \\ge 0$이에요.", "$\\frac{D}{4} = (k + 1)^2 - (k^2 + 5)$"],
        explain: "$\\frac{D}{4} = (k + 1)^2 - (k^2 + 5) = 2k - 4 \\ge 0$에서 $k \\ge 2$예요. 가장 작은 정수는 2이고, 이때 $x^2 - 6x + 9 = 0$으로 중근을 가져요.",
      },
    },
  ],
};

export default lesson;
