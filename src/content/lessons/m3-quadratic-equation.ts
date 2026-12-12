/**
 * 이차방정식과 인수분해를 이용한 풀이(중3).
 * QuadraticZeroProduct로 x를 끌며 대입해 해를 찾아 보고, 인수분해한 꼴에서는 두 일차식을 가로·세로로 하는
 * 직사각형이 납작해질 때(곱이 0일 때)만 해가 된다는 것을 본다(AB = 0 ⇔ A = 0 또는 B = 0).
 * 인수분해 공식 자체는 앞 단원(인수분해)에서 배운 것으로 두고 짧게 되짚기만 한다.
 */
import type { Lesson } from "@/content/types";
import type { QuadraticZeroProductState } from "@/widgets/QuadraticZeroProduct";

const zp = (s: unknown): QuadraticZeroProductState | null =>
  s && typeof s === "object" && "allFound" in s && "found" in s ? (s as QuadraticZeroProductState) : null;

const lesson: Lesson = {
  conceptId: "m3-quadratic-equation",

  hook: {
    title: "넓이가 24인 꽃밭",
    comic: [
      {
        scene: "outdoors",
        narration: "할머니 댁 마당",
        actors: [{ who: "grandparent", name: "할머니", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
        lines: [
          { who: "grandparent", text: "가로가 세로보다 2 m 긴 꽃밭을 만들 거야. 넓이는 $24\\text{ m}^2$로." },
          { who: "doyun", text: "세로를 $x$ m라 하면 $x(x + 2) = 24$예요!" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "곱이 24니까 $x = 24$ 아니면 $x + 2 = 24$야!" },
          { who: "minseo", text: "$x = 24$면 넓이가 $24 \\times 26$이잖아." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "곱해서 24가 되는 두 수는 너무 많아." },
          { who: "pago", text: "곱이 얼마일 때 두\u00a0수 중 하나를 바로 알\u00a0수 있을까요?" },
        ],
      },
    ],
    md: "$x^2 + 2x - 24 = 0$은 $x(x + 2) = 24$를 정리한 식이에요. 아래에서 $x$를 움직여 식의 값이 0이 되는 $x$를 모두 찾아보세요.",
    widget: { widget: "QuadraticZeroProduct", params: { f1: [1, 6], f2: [1, -4], min: -8, max: 8, x: 0, factored: false } },
  },

  steps: [
    {
      id: "what-is-quadratic",
      title: "이차방정식과 그 해",
      blocks: [
        {
          type: "text",
          md: "방정식의 모든 항을 좌변으로 이항해 정리했을 때 $(x\\text{에 대한 이차식}) = 0$ 꼴이 되는 방정식을 $x$에 대한 **이차방정식**이라고 해요. 일반적으로 $ax^2 + bx + c = 0$ ($a \\ne 0$)으로 나타내요.",
        },
        {
          type: "widget",
          widget: "QuadraticZeroProduct",
          params: { f1: [1, -3], f2: [1, 2], min: -4, max: 4, x: 0, factored: false, lock: ["form"] },
          caption: "x에 −4부터 4까지 차례로 넣어 보세요. 식의 값이 0이 되는 x는 몇 개인가요?",
        },
        {
          type: "text",
          md: "$x^2 - x - 6 = 0$은 $x = -2$일 때 $4 + 2 - 6 = 0$, $x = 3$일 때 $9 - 3 - 6 = 0$으로 참이 돼요. 이렇게 이차방정식을 참이 되게 하는 $x$의 값을 **해** 또는 **근**이라 하고, 해를 모두 구하는 것을 **이차방정식을 푼다**고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $x$에 대한 이차방정식인 것은 무엇일까요?",
            choices: ["$x^2 + 3x = x^2 - 1$", "$2x^2 = x$", "$x(x + 1) = x^2 + 4$", "$\\frac{1}{2}x - 5 = 0$"],
            answer: 1,
            hints: ["모든 항을 좌변으로 옮겨 정리한 뒤, $x^2$이 남는지 봐요."],
            explain: "$2x^2 = x$는 정리하면 $2x^2 - x = 0$이라 이차방정식이에요. $x^2 + 3x = x^2 - 1$은 $3x + 1 = 0$, $x(x + 1) = x^2 + 4$는 $x - 4 = 0$으로 $x^2$이 사라져 일차방정식이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x = 3$이 이차방정식 $x^2 + ax - 6 = 0$의 해일 때, 상수 $a$의 값을 구해 보세요.",
            answer: -1,
            hints: ["해라는 것은 $x$에 3을 넣으면 등식이 참이 된다는 뜻이에요."],
            explain: "$x = 3$을 넣으면 $9 + 3a - 6 = 0$, 곧 $3a = -3$이라서 $a = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$ax^2 + bx + c = 0$에서 **$a \\ne 0$**이 꼭 필요해요. $a = 0$이면 $x^2$항이 사라져 이차방정식이 아니에요. 그래서 $(k - 2)x^2 + 3x + 1 = 0$이 이차방정식이려면 $k \\ne 2$여야 해요.",
        },
      ],
    },
    {
      id: "zero-product",
      title: "곱해서 0이 되려면",
      blocks: [
        {
          type: "text",
          md: "하나하나 넣어 보는 건 오래 걸려요. 그런데 식이 **두 일차식의 곱**이면 이야기가 달라져요. 아래 그림은 $x - 2$를 가로, $x + 3$을 세로로 하는 직사각형이에요. 둘을 곱한 값이 0이 되려면 직사각형이 어떻게 되어야 할까요?",
        },
        {
          type: "widget",
          widget: "QuadraticZeroProduct",
          params: { f1: [1, -2], f2: [1, 3], min: -6, max: 6, x: 0, lock: ["form"] },
          caption: "x를 끌어 곱이 0이 되는 때를 모두 찾아보세요. 그때 직사각형의 가로나 세로는 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "M3ZeroProductRects",
          caption: "넓이가 24인 직사각형과 넓이가 0인 직사각형을 견주어 보세요. 가로나 세로를 바로 알 수 있는 쪽은 어느 쪽인가요?",
        },
        {
          type: "text",
          md: "곱이 0이 되는 순간은 직사각형이 납작한 선분이 될 때, 곧 가로 $x - 2$가 0이거나 세로 $x + 3$이 0일 때뿐이에요. 0이 아닌 두 수를 곱하면 결코 0이 되지 않거든요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} AB = 0 \\iff A = 0 \\;\\text{또는}\\; B = 0 \\\\ (x - 2)(x + 3) = 0 \\\\ x - 2 = 0 \\;\\text{또는}\\; x + 3 = 0 \\\\ x = 2 \\;\\text{또는}\\; x = -3 \\end{gathered}",
        },
        {
          type: "check",
          key: "zero-product.4",
          question: {
            kind: "choice",
            prompt: "이차방정식 $(x - 5)(x + 1) = 0$의 해는 무엇일까요?",
            choices: ["$x = 5$ 또는 $x = -1$", "$x = -5$ 또는 $x = 1$", "$x = 5$ 또는 $x = 1$", "$x = -5$ 또는 $x = -1$"],
            answer: 0,
            hints: ["$x - 5 = 0$ 또는 $x + 1 = 0$이에요."],
            explain: "$x - 5 = 0$에서 $x = 5$, $x + 1 = 0$에서 $x = -1$이에요. 넣어 보면 $0 \\times 6 = 0$, $(-6) \\times 0 = 0$으로 맞아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "우변은 꼭 0",
          md: "$(x - 2)(x + 3) = 6$을 $x - 2 = 6$ 또는 $x + 3 = 6$으로 풀면 틀려요. $x = 8$을 넣으면 $6 \\times 11 = 66$이에요. 곱이 6이 되는 두 수는 $1 \\times 6$, $2 \\times 3$, $(-1) \\times (-6)$처럼 끝없이 많아서 하나로 정해지지 않아요. **0일 때만** 두 수 중 하나가 0이라고 말할 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 수 또는 두 식 $A$, $B$에 대하여 $AB = 0$이면 $A = 0$ 또는 $B = 0$이에요. 그래서 이차방정식을 **(일차식)×(일차식) = 0** 꼴로 바꾸면, 일차방정식 두 개로 나누어 풀 수 있어요.",
        },
      ],
    },
    {
      id: "solve-by-factoring",
      title: "인수분해를 이용한 풀이",
      blocks: [
        {
          type: "text",
          md: "이차식을 두 일차식의 곱으로 바꾸는 것이 바로 앞에서 배운 **인수분해**예요. $x^2 + x - 6$은 곱해서 $-6$, 더해서 $1$인 두 수 $3$과 $-2$를 찾으면 $(x + 3)(x - 2)$로 인수분해돼요.",
        },
        {
          type: "widget",
          widget: "QuadraticZeroProduct",
          params: { f1: [1, 3], f2: [1, -2], min: -6, max: 6, x: 0, factored: false },
          caption: "먼저 전개된 식에서 해를 찾아보고, '인수분해한 꼴로 보기'를 켜 보세요. 해가 인수분해한 식 어디에 보이나요?",
        },
        {
          type: "text",
          md: "$x^2$의 계수가 1이 아니어도 같아요. $2x^2 - x - 3 = 0$은 $(x + 1)(2x - 3) = 0$으로 인수분해돼요. 해가 분수일 수도 있어요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 2x^2 - x - 3 &= 0 \\\\ (x + 1)(2x - 3) &= 0 \\\\ x = -1 \\;\\text{또는}\\; x &= \\frac{3}{2} \\end{aligned}",
        },
        {
          type: "widget",
          widget: "QuadraticZeroProduct",
          params: { f1: [1, 1], f2: [2, -3], min: -3, max: 3, step: 0.5, x: 0, lock: ["form"] },
          caption: "x를 반 칸씩 움직여 두 해를 확인해 보세요. 세로 2x − 3이 0이 되는 곳은 어디인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $x^2 - 7x + 12 = 0$의 두 근 중 **큰 근**을 구해 보세요.",
            answer: 4,
            hints: ["곱해서 12, 더해서 $-7$인 두 수를 찾아요.", "$(x - 3)(x - 4) = 0$이에요."],
            explain: "$x^2 - 7x + 12 = (x - 3)(x - 4) = 0$이라서 $x = 3$ 또는 $x = 4$예요. 큰 근은 4예요. 확인: $16 - 28 + 12 = 0$.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "x로 나누지 않기",
          md: "$x^2 = 3x$의 양변을 $x$로 나누면 $x = 3$만 남아요. 하지만 $x = 0$도 $0 = 0$으로 참이에요! $x$가 0일 수도 있는데 0으로 나눌 수는 없으니, 나누지 말고 $x^2 - 3x = 0$, $x(x - 3) = 0$으로 풀어야 $x = 0$ 또는 $x = 3$을 모두 얻어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "인수분해로 푸는 순서",
          md: `① 모든 항을 좌변으로 이항해 $ax^2 + bx + c = 0$ 꼴로
② 좌변을 인수분해
③ $AB = 0$이면 $A = 0$ 또는 $B = 0$
④ 두 일차방정식을 풀기`,
        },
      ],
    },
    {
      id: "double-root",
      title: "해가 하나뿐인 이차방정식",
      blocks: [
        {
          type: "text",
          md: "$x^2 - 6x + 9 = 0$은 완전제곱식을 써서 $(x - 3)^2 = 0$, 곧 $(x - 3)(x - 3) = 0$으로 인수분해돼요. 두 일차식이 똑같아요. 그러면 해는 몇 개일까요?",
        },
        {
          type: "widget",
          widget: "QuadraticZeroProduct",
          params: { f1: [1, -3], f2: [1, -3], min: -2, max: 7, x: 0, lock: ["form"] },
          caption: "가로와 세로가 늘 같은 직사각형(정사각형)이에요. 곱이 0이 되는 x를 모두 찾아보세요.",
        },
        {
          type: "text",
          md: "가로와 세로가 같은 순간에 함께 0이 되니 해는 $x = 3$ 하나뿐이에요. 두 근 $3$과 $3$이 겹쳐 있다고 볼 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $x^2 + 8x + 16 = 0$의 해를 구해 보세요.",
            answer: -4,
            hints: ["$16 = 4^2$, $8 = 2 \\times 4$예요. 완전제곱식이에요."],
            explain: "$x^2 + 8x + 16 = (x + 4)^2 = 0$이라서 $x + 4 = 0$, $x = -4$예요(중근).",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "중근",
          md: "이차방정식의 두 해가 중복되어 서로 같을 때, 이 해를 **중근**이라고 해요. 이차방정식이 $(\\text{완전제곱식}) = 0$ 꼴로 나타내어지면 중근을 가져요. $x^2 + bx + c$가 완전제곱식이 되는 것은 $c = \\left(\\frac{b}{2}\\right)^2$일 때예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-ab-zero",
      question: "왜 AB = 0이면 A = 0 또는 B = 0이에요?",
      answer: [
        {
          type: "text",
          md: "거꾸로 생각해 봐요. $A$도 0이 아니고 $B$도 0이 아니라면, 0이 아닌 두 수의 곱은 절대 0이 되지 않아요. 그러니 곱이 0이라면 둘 중 적어도 하나는 0이어야 해요. 위젯에서 직사각형이 납작해지는 것은 가로나 세로가 0일 때뿐이었죠.",
        },
      ],
      children: [
        {
          id: "why-both-zero",
          question: "A와 B가 둘 다 0일 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. '또는'은 둘 중 하나만이 아니라 둘 다인 경우도 포함해요. $(x - 3)^2 = 0$에서는 $x = 3$일 때 두 인수가 동시에 0이 돼요. 그래서 해가 하나뿐인 중근이 생겨요.",
            },
          ],
        },
        {
          id: "why-nonzero-product",
          question: "0이 아닌 두 수를 곱하면 왜 0이 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$A \\ne 0$이고 $AB = 0$이라고 해 봐요. 양변을 $A$로 나누면 $B = 0 \\div A = 0$이 돼요. 그러니 $B$도 0이 아니라면 $AB$는 0일 수 없어요. 0이 아닌 수로는 언제든 나눌 수 있다는 것이 열쇠예요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-right-zero",
      question: "왜 꼭 우변을 0으로 만들고 인수분해해요?",
      answer: [
        {
          type: "text",
          md: "곱의 값만 보고 각 수를 알 수 있는 것은 **곱이 0일 때뿐**이기 때문이에요. 곱이 6이면 $2 \\times 3$인지 $1 \\times 6$인지 알 수 없지만, 곱이 0이면 '둘 중 하나는 0'이라는 확실한 단서가 생겨요.",
        },
      ],
      children: [
        {
          id: "why-how-factor",
          question: "x² + x − 6은 어떻게 인수분해했었죠?",
          answer: [
            {
              type: "text",
              md: "$x^2 + (a + b)x + ab = (x + a)(x + b)$를 써요. **곱해서 상수항 $-6$, 더해서 $x$의 계수 $1$**인 두 수를 찾으면 $3$과 $-2$라서 $(x + 3)(x - 2)$예요. 전개해서 처음 식이 나오는지 확인하면 실수를 줄일 수 있어요.",
            },
          ],
          leadsTo: "m3-factorization-formulas",
        },
      ],
    },
    {
      id: "why-two-roots",
      question: "일차방정식은 해가 하나였는데, 왜 이차방정식은 두 개예요?",
      answer: [
        {
          type: "text",
          md: "인수분해하면 일차식이 **두 개** 곱해져 있기 때문이에요. 각 일차식이 0이 되는 곳이 하나씩 있으니 해도 둘이 생겨요. 두 일차식이 같으면 두 해가 겹쳐 하나(중근)가 되고요.",
        },
      ],
      children: [
        {
          id: "why-three-roots",
          question: "그럼 해가 세 개인 이차방정식도 있어요?",
          answer: [
            {
              type: "text",
              md: "없어요. 인수분해한 $(x - p)(x - q) = 0$을 0으로 만드는 것은 $x = p$와 $x = q$뿐이에요. 다른 수를 넣으면 두 인수가 모두 0이 아니라서 곱도 0이 아니에요.",
            },
          ],
          children: [
            {
              id: "why-equation-solution",
              question: "해라는 게 정확히 뭐였죠?",
              answer: [
                {
                  type: "text",
                  md: "방정식의 $x$에 어떤 값을 넣었을 때 등식이 참이 되면, 그 값을 방정식의 해(근)라고 해요. 그래서 구한 해는 언제든 처음 식에 넣어 참인지 확인할 수 있어요.",
                },
              ],
              leadsTo: "m1-equation-and-solution",
            },
          ],
        },
      ],
    },
    {
      id: "why-not-divide",
      question: "x² = 3x에서 양변을 x로 나누면 왜 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$x$가 0일 수도 있기 때문이에요. 실제로 $x = 0$은 $0 = 0$이라 해예요. 0으로 나누는 것은 할 수 없으니, $x$로 나누는 순간 '$x$는 0이 아니다'라고 몰래 가정한 셈이 되고 해 하나를 잃어버려요.",
        },
      ],
      children: [
        {
          id: "why-divide-zero",
          question: "0으로 나누는 건 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$6 \\div 0 = \\square$이라면 $\\square \\times 0 = 6$이어야 하는데, 어떤 수에 0을 곱해도 6이 되지 않아요. 그래서 0으로 나누는 것은 정하지 않아요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-root-name",
      question: "해를 왜 '근'이라고도 불러요?",
      answer: [
        {
          type: "text",
          md: "근(根)은 '뿌리'라는 뜻이에요. 영어로도 방정식의 해를 root(뿌리)라고 불러요. 식이라는 나무가 자라난 밑바닥의 값이라는 느낌이에요. 중3에서는 해와 근을 같은 뜻으로 써요.",
        },
      ],
      children: [
        {
          id: "why-root-sqrt",
          question: "제곱근의 '근'도 같은 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "네, 같은 글자예요. 제곱근은 '제곱하면 그 수가 되는 뿌리 수'라는 뜻이에요. 다음 레슨에서는 제곱근을 이용해 이차방정식을 풀어요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "factored-roots",
      title: "곱이 0이 되는 수",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차방정식 $(x + 4)(x - 7) = 0$의 해는 무엇일까요?",
        choices: ["$x = -4$ 또는 $x = 7$", "$x = 4$ 또는 $x = -7$", "$x = 4$ 또는 $x = 7$", "$x = -28$"],
        answer: 0,
        hints: ["$x + 4 = 0$ 또는 $x - 7 = 0$이에요."],
        explain: "$x + 4 = 0$에서 $x = -4$, $x - 7 = 0$에서 $x = 7$이에요.",
      },
    },
    {
      id: "bigger-root",
      title: "큰 근 찾기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 - 9x + 20 = 0$의 두 근 중 **큰 근**을 구해 보세요.",
        answer: 5,
        hints: ["곱해서 20, 더해서 $-9$인 두 수를 찾아요."],
        explain: "$x^2 - 9x + 20 = (x - 4)(x - 5) = 0$이라서 $x = 4$ 또는 $x = 5$예요. 큰 근은 5예요.",
      },
    },
    {
      id: "other-root",
      title: "다른 한 근",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 + ax - 10 = 0$의 한 근이 $x = 2$일 때, **다른 한 근**을 구해 보세요. ($a$는 상수)",
        answer: -5,
        hints: ["먼저 $x = 2$를 넣어 $a$를 구해요.", "$a = 3$이면 $x^2 + 3x - 10 = 0$이에요. 인수분해해 봐요."],
        explain: "$x = 2$를 넣으면 $4 + 2a - 10 = 0$이라 $a = 3$이에요. $x^2 + 3x - 10 = (x + 5)(x - 2) = 0$이라서 다른 한 근은 $x = -5$예요.",
      },
    },
    {
      id: "find-both-puzzle",
      title: "두 근을 모두 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이차방정식 $2x^2 + x - 6 = 0$의 해를 **모두** 찾아 수직선에 표시해 보세요. 해 하나는 정수가 아니에요.",
        widget: "QuadraticZeroProduct",
        params: { f1: [2, -3], f2: [1, 2], min: -4, max: 4, step: 0.5, x: 0, factored: false },
        goal: (s) => {
          const z = zp(s);
          return !!z && z.allFound;
        },
        hints: ["곱해서 $2 \\times (-6) = -12$, 더해서 1인 두 수는 4와 $-3$이에요. 인수분해한 꼴로 보기를 켜도 좋아요.", "$(2x - 3)(x + 2) = 0$이에요. $2x - 3 = 0$이 되는 $x$는 정수가 아니에요."],
        explain: "$2x^2 + x - 6 = (2x - 3)(x + 2) = 0$이라서 $x = \\frac{3}{2}$ 또는 $x = -2$예요. 확인: $2 \\times \\frac{9}{4} + \\frac{3}{2} - 6 = \\frac{9}{2} + \\frac{3}{2} - 6 = 0$.",
      },
    },
    {
      id: "double-root-k",
      title: "중근이 되려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^2 - 10x + k = 0$이 중근을 가질 때, 상수 $k$의 값을 구해 보세요.",
        answer: 25,
        hints: ["중근을 가지려면 좌변이 완전제곱식이어야 해요.", "$(x - \\square)^2 = x^2 - 2\\square x + \\square^2$에서 $2\\square = 10$이에요."],
        explain: "$x^2 - 10x + k$가 완전제곱식이려면 $k = \\left(\\frac{-10}{2}\\right)^2 = 25$예요. 그러면 $(x - 5)^2 = 0$이라 중근 $x = 5$를 가져요.",
      },
    },
    {
      id: "no-dividing",
      title: "나누고 싶은 유혹",
      level: 3,
      question: {
        kind: "choice",
        prompt: "이차방정식 $x(x - 3) = 2(x - 3)$의 해를 모두 고른 것은 무엇일까요?",
        choices: ["$x = 2$ 또는 $x = 3$", "$x = 2$", "$x = 3$", "$x = -2$ 또는 $x = 3$"],
        answer: 0,
        hints: ["양변을 $x - 3$으로 나누고 싶어지지만, $x - 3$이 0일 수도 있어요.", "우변을 좌변으로 이항한 뒤 $(x - 3)$으로 묶어 보세요."],
        explain: "$x(x - 3) - 2(x - 3) = 0$에서 $(x - 3)(x - 2) = 0$이라서 $x = 2$ 또는 $x = 3$이에요. 양변을 $x - 3$으로 나누면 $x = 3$을 잃어버려요. 확인: $x = 3$이면 양변이 모두 0이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      prop: { item: "paper", label: "$(x + 6)(x - 4) = 0$" },
      lines: [
        { who: "junho", text: "곱이 0이면 둘 중 하나는\u00a00이야. $x = -6$ 또는 $x = 4$!" },
        { who: "minseo", text: "세로는 길이니까 4 m, 가로는 6 m구나." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "곱이 24일 땐 막혔는데, 0으로 바꾸니 바로 풀리네." },
        { who: "pago", text: "우변을 0으로 만들고 인수분해하면 돼요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3ZeroProductRects" },
    tex: "\\begin{gathered} AB = 0\\text{이면} \\\\ A = 0 \\;\\text{또는}\\; B = 0 \\end{gathered}",
    line: "곱이 0이면 둘 중 하나는 0이에요. 우변을 0으로 두고 인수분해하면 일차방정식 두 개로 풀려요.",
  },
};

export default lesson;
