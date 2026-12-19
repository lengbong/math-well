/**
 * 제곱근과 근의 공식(중3).
 * QuadraticSquareCompleter로 x² 정사각형과 x 막대를 맞붙여 귀퉁이를 채우는 '정사각형 완성'을 손으로 해 보고,
 * 그 과정을 문자로 일반화해 근의 공식을 만든다. QuadraticFormulaLab으로 근호 안의 수에 따라 근의 개수가
 * 달라지는 것을 본다(판별식이라는 이름은 고1에서 배우므로 쓰지 않는다).
 */
import type { Lesson } from "@/content/types";
import type { QuadraticSquareCompleterState } from "@/widgets/QuadraticSquareCompleter";
import type { QuadraticFormulaLabState } from "@/widgets/QuadraticFormulaLab";

const sq = (s: unknown): QuadraticSquareCompleterState | null =>
  s && typeof s === "object" && "square" in s && "rhs" in s ? (s as QuadraticSquareCompleterState) : null;
const lab = (s: unknown): QuadraticFormulaLabState | null =>
  s && typeof s === "object" && "inside" in s && "count" in s ? (s as QuadraticFormulaLabState) : null;

const lesson: Lesson = {
  conceptId: "m3-quadratic-formula",

  hook: {
    title: "정사각형 하나와 막대 열 개",
    comic: [
      {
        scene: "plain",
        narration: "1200년쯤 전, 바그다드",
        actors: [{ who: "scholar", name: "알콰리즈미", mood: "thinking", pose: "point" }],
        lines: [{ who: "scholar", text: "정사각형 하나와 그 한\u00a0변의 10배를 더하면 39가 된다네. 한\u00a0변은 얼마일까?" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "proud", pose: "point" }],
        lines: [
          { who: "harin", text: "오늘날 식으로 쓰면 $x^2 + 10x = 39$래." },
          { who: "junho", text: "3을 넣으면 $9 + 30 = 39$! 답은 3 하나네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "넣어 봐서 맞힌 거잖아. 다른 수는 정말 안 될까?" },
          { who: "pago", text: "정사각형을 완성해 보면, 답이 정말 3 하나뿐일까요?" },
        ],
      },
    ],
    md: "아래 그림은 $x^2 + 10x = 39$를 넓이로 나타낸 거예요. 막대를 눌러 옮기고 빈 귀퉁이를 채워 큰 정사각형을 만들어 보세요.",
    widget: { widget: "QuadraticSquareCompleter", params: { b: 10, c: 39 } },
  },

  steps: [
    {
      id: "square-root-solve",
      title: "제곱근을 이용한 풀이",
      blocks: [
        {
          type: "text",
          md: "$x^2 = 9$를 만족하는 $x$는 제곱해서 9가 되는 수, 곧 9의 제곱근이에요. $3^2 = 9$이고 $(-3)^2 = 9$이니 $x = \\pm 3$이에요. 마찬가지로 $x^2 = 5$이면 $x = \\pm\\sqrt{5}$예요.",
        },
        {
          type: "widget",
          widget: "QuadraticSquareCompleter",
          params: { b: 4, c: 5, k: 2, n: 4 },
          caption: "이미 완성된 정사각형이에요. 한 변이 x + 2인 정사각형의 넓이가 9라면, x + 2는 얼마일 수 있나요?",
        },
        {
          type: "text",
          md: "$(x + 2)^2 = 9$도 같은 생각으로 풀려요. 괄호 안의 $x + 2$를 한 덩어리로 보면 $x + 2 = \\pm 3$이라서 $x = 1$ 또는 $x = -5$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차방정식 $(x - 1)^2 = 7$의 해는 무엇일까요?",
            choices: ["$x = 1 \\pm \\sqrt{7}$", "$x = -1 \\pm \\sqrt{7}$", "$x = 8$ 또는 $x = -6$", "$x = 1 + \\sqrt{7}$"],
            answer: 0,
            hints: ["$x - 1$을 한 덩어리로 보면, 제곱해서 7이 되는 수예요.", "$x - 1 = \\pm\\sqrt{7}$이에요."],
            explain: "$x - 1 = \\pm\\sqrt{7}$이라서 $x = 1 \\pm \\sqrt{7}$, 곧 $x = 1 + \\sqrt{7}$ 또는 $x = 1 - \\sqrt{7}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^2 = 9$의 해를 $x = 3$ 하나만 쓰면 틀려요. $-3$도 제곱하면 9예요. 제곱근은 양수와 음수 두 개이니 꼭 $\\pm$를 붙여요.",
        },
        {
          type: "anim",
          anim: "M3RootSquaresOnLine",
          caption: "정사각형의 넓이가 9, 4, 0일 때 해는 각각 몇 개인가요? 넓이가 −4인 정사각형도 있을까요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$q > 0$일 때 $x^2 = q$이면 $x = \\pm\\sqrt{q}$, $(x + p)^2 = q$이면 $x = -p \\pm \\sqrt{q}$예요. $q = 0$이면 해는 하나(중근)이고, $q < 0$이면 제곱해서 음수가 되는 수는 없으니 **해가 없어요.**",
        },
      ],
    },
    {
      id: "complete-square",
      title: "모자란 귀퉁이 채우기",
      blocks: [
        {
          type: "text",
          md: "$x^2 + 6x = 7$은 좌변이 $(\\ )^2$ 꼴이 아니에요. 그렇다면 **완전제곱식으로 만들면** 돼요. $x^2$ 정사각형에 $x$ 막대 6개를 붙여 큰 정사각형을 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "QuadraticSquareCompleter",
          params: { b: 6, c: 7 },
          caption: "막대를 오른쪽과 아래로 어떻게 나누어야 귀퉁이가 정사각형이 되나요? 귀퉁이에는 1 조각이 몇 개 필요한가요?",
        },
        {
          type: "text",
          md: "막대를 3개씩 나누면 귀퉁이에 $3 \\times 3$ 빈칸이 생기고, 1 조각 9개로 채우면 한 변이 $x + 3$인 정사각형이 돼요. 좌변에 9를 더했으니 우변에도 9를 더해요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x^2 + 6x + 9 &= 7 + 9 \\\\ (x + 3)^2 &= 16 \\\\ x + 3 &= \\pm 4 \\\\ x = 1 \\;\\text{또는}\\; x &= -7 \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^2 + 8x$에 어떤 수를 더하면 완전제곱식이 될까요?",
            answer: 16,
            hints: ["막대 8개를 반씩 나누면 귀퉁이는 몇 × 몇인가요?"],
            explain: "$x$의 계수 8의 절반은 4이고, $4^2 = 16$을 더하면 $x^2 + 8x + 16 = (x + 4)^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "귀퉁이를 채운 수를 **좌변에만** 더하면 등식이 깨져요. $x^2 + 6x + 9 = 7$이라고 쓰면 처음 방정식과 다른 방정식이 돼요. 양변에 똑같이 더해야 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "완전제곱식 만들기",
          md: "$x^2 + bx$에 **$x$의 계수의 절반의 제곱** $\\left(\\frac{b}{2}\\right)^2$을 더하면 $\\left(x + \\frac{b}{2}\\right)^2$이 돼요. 그림으로는 막대를 반씩 나누고 귀퉁이 $\\frac{b}{2} \\times \\frac{b}{2}$를 채우는 일이에요.",
        },
      ],
    },
    {
      id: "not-factorable",
      title: "인수분해가 안 될 때",
      blocks: [
        {
          type: "text",
          md: "$x^2 + 4x - 1 = 0$은 곱해서 $-1$, 더해서 4인 정수가 없어서 인수분해로는 풀기 어려워요. 하지만 상수항을 우변으로 옮기면 $x^2 + 4x = 1$이 되고, 정사각형 완성은 여전히 할 수 있어요.",
        },
        {
          type: "widget",
          widget: "QuadraticSquareCompleter",
          params: { b: 4, c: 1 },
          caption: "정사각형을 완성하면 우변은 얼마가 되나요? 그 수는 어떤 수의 제곱인가요?",
        },
        {
          type: "text",
          md: "$(x + 2)^2 = 5$이니 $x + 2 = \\pm\\sqrt{5}$, 곧 $x = -2 \\pm \\sqrt{5}$예요. $x$의 계수가 음수이거나 $x^2$의 계수가 1이 아니어도 같은 길로 가요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 2x^2 - 12x + 4 &= 0 \\\\ x^2 - 6x + 2 &= 0 && (\\div 2) \\\\ x^2 - 6x &= -2 \\\\ x^2 - 6x + 9 &= -2 + 9 \\\\ (x - 3)^2 &= 7 \\\\ x &= 3 \\pm \\sqrt{7} \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차방정식 $x^2 - 2x - 4 = 0$의 해는 무엇일까요?",
            choices: ["$x = 1 \\pm \\sqrt{5}$", "$x = -1 \\pm \\sqrt{5}$", "$x = 1 \\pm \\sqrt{3}$", "$x = 2 \\pm \\sqrt{5}$"],
            answer: 0,
            hints: ["$x^2 - 2x = 4$로 옮긴 뒤, $x$의 계수 $-2$의 절반의 제곱을 양변에 더해요."],
            explain: "$x^2 - 2x + 1 = 4 + 1$에서 $(x - 1)^2 = 5$, $x - 1 = \\pm\\sqrt{5}$라서 $x = 1 \\pm \\sqrt{5}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "완전제곱식을 이용한 풀이",
          md: `① $x^2$의 계수로 양변을 나누어 $x^2$의 계수를 1로
② 상수항을 우변으로 이항
③ 양변에 $\\left(\\frac{x\\text{의 계수}}{2}\\right)^2$을 더하기
④ $(x + p)^2 = q$ 꼴에서 제곱근을 구하기`,
        },
      ],
    },
    {
      id: "derive-formula",
      title: "근의 공식 만들기",
      blocks: [
        {
          type: "text",
          md: "$x$의 계수가 홀수여도 돼요. 막대를 반으로 잘라 나누면 귀퉁이는 $\\frac{5}{2} \\times \\frac{5}{2}$가 되고, 분수가 나올 뿐 방법은 같아요.",
        },
        {
          type: "widget",
          widget: "QuadraticSquareCompleter",
          params: { b: 5, c: 1 },
          caption: "x² + 5x = 1의 정사각형을 완성해 보세요. 귀퉁이를 채우는 넓이는 얼마인가요?",
        },
        {
          type: "text",
          md: "이 과정을 수 대신 문자 $a$, $b$, $c$로 그대로 해 봐요. $ax^2 + bx + c = 0$ ($a \\ne 0$)의 양변을 $a$로 나누고, $x$의 계수 $\\frac{b}{a}$의 절반의 제곱 $\\left(\\frac{b}{2a}\\right)^2$을 양변에 더해요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} ax^2 + bx + c &= 0 \\\\ x^2 + \\frac{b}{a}x &= -\\frac{c}{a} \\\\ x^2 + \\frac{b}{a}x + \\frac{b^2}{4a^2} &= \\frac{b^2}{4a^2} - \\frac{c}{a} \\end{aligned}",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\left(x + \\frac{b}{2a}\\right)^2 &= \\frac{b^2 - 4ac}{4a^2} \\\\ x + \\frac{b}{2a} &= \\pm\\frac{\\sqrt{b^2 - 4ac}}{2a} \\\\ x &= \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "근의 공식으로 푼 이차방정식 $x^2 + 3x + 1 = 0$의 해는 무엇일까요?",
            choices: ["$x = \\frac{-3 \\pm \\sqrt{5}}{2}$", "$x = \\frac{3 \\pm \\sqrt{5}}{2}$", "$x = \\frac{-3 \\pm \\sqrt{13}}{2}$", "$x = -3 \\pm \\frac{\\sqrt{5}}{2}$"],
            answer: 0,
            hints: ["$a = 1$, $b = 3$, $c = 1$을 공식에 넣어요.", "근호 안은 $3^2 - 4 \\times 1 \\times 1$이에요."],
            explain: "$x = \\frac{-3 \\pm \\sqrt{9 - 4}}{2} = \\frac{-3 \\pm \\sqrt{5}}{2}$예요. 분모 2는 $-3$과 $\\sqrt{5}$ 모두의 아래에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "근의 공식",
          md: "이차방정식 $ax^2 + bx + c = 0$의 해는 $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ (단, $b^2 - 4ac \\ge 0$)예요. 정사각형 완성을 한 번에 끝내 놓은 식이라, **어떤 이차방정식에도** 쓸 수 있어요.",
        },
        {
          type: "callout",
          tone: "history",
          title: "알자브르",
          md: "알콰리즈미가 이차방정식 푸는 법을 정리한 책의 제목에는 '알자브르'라는 말이 들어 있어요. 오늘날 대수학을 뜻하는 영어 algebra가 이 말에서 나왔어요. 그는 문자 기호 없이 말과 그림으로 풀었고, 지금 같은 문자 공식은 훨씬 나중에 기호가 생긴 뒤에 쓰이게 되었어요.",
        },
      ],
    },
    {
      id: "inside-the-root",
      title: "근호 안의 수가 말해 주는 것",
      blocks: [
        {
          type: "text",
          md: "근의 공식에 직접 넣어 봐요. 계수를 바꾸면 근호 안의 수 $b^2 - 4ac$도 바뀌어요. 이 수가 양수, 0, 음수일 때 근은 각각 몇 개인가요?",
        },
        {
          type: "widget",
          widget: "QuadraticFormulaLab",
          params: { a: 2, b: 3, c: -2 },
          caption: "c를 크게 해 보세요. 근호 안의 수가 0이 되거나 음수가 되면 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차방정식 $x^2 + 2x + 5 = 0$의 해는 어떻게 될까요?",
            choices: ["$x = 1$ 또는 $x = -3$", "$x = -1 \\pm \\sqrt{6}$", "해가 없다", "$x = -1$ (중근)"],
            answer: 2,
            hints: ["근호 안의 수 $b^2 - 4ac$를 먼저 계산해 봐요."],
            explain: "근호 안의 수는 $2^2 - 4 \\times 1 \\times 5 = -16$으로 음수예요. 제곱해서 $-16$이 되는 수는 없으니 해가 없어요. 완전제곱식으로 바꾸어도 $(x + 1)^2 = -4$가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$b$가 음수일 때 $-b$는 양수예요. $x^2 - 5x + 3 = 0$이면 $-b = 5$라서 $x = \\frac{5 \\pm \\sqrt{13}}{2}$예요. 또 분모 $2a$는 분자 **전체**를 나눠요. $-b \\pm \\frac{\\sqrt{\\ }}{2a}$처럼 근호 부분만 나누면 틀려요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "근호 안의 수 $b^2 - 4ac$가 **양수**면 서로 다른 근이 2개, **0**이면 근이 1개(중근), **음수**면 해가 없어요. 근호 안이 제곱수면 근호가 사라지고, 그런 방정식은 인수분해로도 풀려요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-plus-minus",
      question: "x² = 9의 해는 왜 3 하나가 아니에요?",
      answer: [
        {
          type: "text",
          md: "$-3$을 제곱해도 $(-3) \\times (-3) = 9$이기 때문이에요. 방정식의 해는 등식을 참으로 만드는 수를 **모두** 찾아야 하니, $3$과 $-3$ 둘 다 해예요.",
        },
      ],
      children: [
        {
          id: "why-sqrt9",
          question: "그럼 √9 = ±3이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $\\sqrt{9}$는 9의 제곱근 중 **양수**인 것만 가리켜서 $\\sqrt{9} = 3$이에요. 음수인 제곱근은 $-\\sqrt{9} = -3$으로 써요. 그래서 두 개를 함께 쓸 때 $\\pm\\sqrt{9}$처럼 기호를 붙여요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-half-squared",
      question: "왜 x의 계수의 절반을 제곱해서 더해요?",
      answer: [
        {
          type: "text",
          md: "그림으로 보면 바로 보여요. 막대 $b$개를 오른쪽과 아래에 **반씩** 붙이면, 귀퉁이에 한 변이 $\\frac{b}{2}$인 정사각형 빈칸이 남아요. 그 빈칸의 넓이가 $\\left(\\frac{b}{2}\\right)^2$이라 그만큼 채워야 큰 정사각형이 돼요.",
        },
        {
          type: "widget",
          widget: "QuadraticSquareCompleter",
          params: { b: 8, c: 9, k: 6 },
          caption: "막대를 6개와 2개로 나누면 귀퉁이를 다 채워도 무엇이 되나요?",
        },
      ],
      children: [
        {
          id: "why-split-even",
          question: "막대를 꼭 반씩 나눠야 해요?",
          answer: [
            {
              type: "text",
              md: "고르지 않게 나누면 귀퉁이를 채워도 가로와 세로가 다른 **직사각형**이 돼요. 직사각형의 넓이로는 한 변을 바로 알 수 없지만, 정사각형이면 넓이의 제곱근이 곧 한 변이에요. 그래서 반씩 나눠 정사각형을 만들어요.",
            },
          ],
          children: [
            {
              id: "why-perfect-square-recall",
              question: "완전제곱식이 정확히 뭐였죠?",
              answer: [
                {
                  type: "text",
                  md: "$(x + p)^2$처럼 다항식의 제곱으로 된 식, 또는 그렇게 인수분해되는 식이에요. $x^2 + 2px + p^2 = (x + p)^2$이라서 $x$의 계수 $2p$의 절반의 제곱이 상수항이에요.",
                },
              ],
              leadsTo: "m3-perfect-square",
            },
          ],
        },
      ],
    },
    {
      id: "why-negative-inside",
      question: "근호 안이 음수면 왜 해가 없어요?",
      answer: [
        {
          type: "text",
          md: "근의 공식은 $\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}$에서 나왔어요. 좌변은 어떤 수의 제곱이라 0 이상이에요. 그런데 우변이 음수라면 그 등식을 만족하는 $x$가 있을 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-square-nonneg",
          question: "음수를 제곱해도 왜 음수가 아니에요?",
          answer: [
            {
              type: "text",
              md: "음수에 음수를 곱하면 양수가 되기 때문이에요. $(-2)^2 = (-2) \\times (-2) = 4$예요. 양수의 제곱도 양수, 0의 제곱은 0이니, 어떤 수든 제곱하면 0 이상이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
        {
          id: "why-really-none",
          question: "정말 어떤 수도 해가 될 수 없어요?",
          answer: [
            {
              type: "text",
              md: "지금까지 배운 수, 곧 수직선 위의 모든 실수 중에는 없어요. 고등학교에서 수의 범위를 더 넓히면 이 이야기가 다시 나와요. 중학교에서는 '해가 없다'고 해요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
      ],
    },
    {
      id: "why-formula-on-factorable",
      question: "인수분해가 되는 식에 근의 공식을 써도 돼요?",
      answer: [
        {
          type: "text",
          md: "돼요. 답은 똑같이 나와요. $x^2 - 5x + 6 = 0$에 공식을 쓰면 $x = \\frac{5 \\pm \\sqrt{25 - 24}}{2} = \\frac{5 \\pm 1}{2}$이라 $x = 3$ 또는 $x = 2$예요. $(x - 2)(x - 3) = 0$으로 푼 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-still-factor",
          question: "그럼 인수분해는 왜 배워요?",
          answer: [
            {
              type: "text",
              md: "인수분해가 바로 보이면 훨씬 빠르고 계산 실수도 적어요. 근호 안의 수가 제곱수일 때 근호가 사라지는데, 계수가 정수라면 그런 방정식은 인수분해로도 풀려요. 먼저 인수분해를 시도하고, 안 되면 근의 공식을 꺼내요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-2a",
      question: "√(4a²)를 왜 그냥 2a라고 해요? a가 음수면요?",
      answer: [
        {
          type: "text",
          md: "날카로운 질문이에요. $a$가 음수면 $\\sqrt{4a^2} = -2a$예요. 하지만 앞에 $\\pm$가 붙어 있어서 $\\pm\\frac{\\sqrt{\\ }}{2a}$나 $\\pm\\frac{\\sqrt{\\ }}{-2a}$나 같은 두 수를 나타내요. 그래서 $a$의 부호와 상관없이 공식이 맞아요.",
        },
      ],
      children: [
        {
          id: "why-sqrt-a2",
          question: "√(a²)는 항상 a가 아니에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $\\sqrt{(-3)^2} = \\sqrt{9} = 3$이라서 $-3$이 아니에요. $\\sqrt{a^2}$은 $a \\ge 0$이면 $a$, $a < 0$이면 $-a$예요. 근호가 나타내는 값은 늘 0 이상이에요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "square-root-warmup",
      title: "제곱근으로 풀기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차방정식 $(x - 2)^2 = 5$의 해는 무엇일까요?",
        choices: ["$x = 2 \\pm \\sqrt{5}$", "$x = -2 \\pm \\sqrt{5}$", "$x = 7$ 또는 $x = -3$", "$x = 2 + \\sqrt{5}$"],
        answer: 0,
        hints: ["$x - 2$를 한 덩어리로 보고 제곱근을 구해요."],
        explain: "$x - 2 = \\pm\\sqrt{5}$라서 $x = 2 \\pm \\sqrt{5}$예요. $\\pm$가 빠지면 해 하나를 잃어요.",
      },
    },
    {
      id: "fill-corner",
      title: "채울 귀퉁이",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 식($x^2 + 10x$ → 25)과 다른 식
        prompt: "$x^2 + 12x$에 어떤 수를 더하면 완전제곱식이 될까요?",
        answer: 36,
        hints: ["$x$의 계수의 절반을 제곱해요."],
        explain: "12의 절반은 6이고 $6^2 = 36$이에요. $x^2 + 12x + 36 = (x + 6)^2$이에요.",
      },
    },
    {
      id: "formula-simplify",
      title: "공식으로 풀고 약분하기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "이차방정식 $x^2 - 4x - 3 = 0$의 해는 무엇일까요?",
        choices: ["$x = 2 \\pm \\sqrt{7}$", "$x = -2 \\pm \\sqrt{7}$", "$x = 4 \\pm 2\\sqrt{7}$", "$x = 2 \\pm \\sqrt{3}$"],
        answer: 0,
        hints: ["근호 안의 수는 $(-4)^2 - 4 \\times 1 \\times (-3)$이에요.", "$\\sqrt{28} = 2\\sqrt{7}$이에요. 분자와 분모를 함께 약분해요."],
        explain: "$x = \\frac{4 \\pm \\sqrt{16 + 12}}{2} = \\frac{4 \\pm 2\\sqrt{7}}{2} = 2 \\pm \\sqrt{7}$이에요. 완전제곱식으로 풀어도 $(x - 2)^2 = 7$이 돼요.",
      },
    },
    {
      id: "complete-puzzle",
      title: "정사각형을 완성하라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^2 + 8x = 20$의 조각을 맞추어 **정사각형을 완성**해 보세요. 완성되면 해도 함께 보여요.",
        widget: "QuadraticSquareCompleter",
        params: { b: 8, c: 20 },
        goal: (s) => {
          const q = sq(s);
          return !!q && q.square && q.rhs === 36;
        },
        hints: ["막대 8개를 오른쪽과 아래에 똑같이 나눠요.", "귀퉁이는 $4 \\times 4$예요."],
        explain: "막대를 4개씩 나누고 귀퉁이를 16으로 채우면 $(x + 4)^2 = 36$, $x + 4 = \\pm 6$이라서 $x = 2$ 또는 $x = -10$이에요. 확인: $4 + 16 = 20$.",
      },
    },
    {
      id: "one-root-puzzle",
      title: "근이 하나뿐이도록",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$2x^2 - 4x + c = 0$에서 $c$만 바꾸어, 이 이차방정식의 근이 **하나뿐(중근)**이 되게 해 보세요.",
        widget: "QuadraticFormulaLab",
        params: { a: 2, b: -4, c: -3, lock: ["a", "b"] },
        goal: (s) => {
          const l = lab(s);
          return !!l && l.a === 2 && l.b === -4 && l.count === 1;
        },
        hints: ["근이 하나뿐이려면 근호 안의 수가 0이어야 해요.", "$(-4)^2 - 4 \\times 2 \\times c = 16 - 8c$예요."],
        explain: "$16 - 8c = 0$에서 $c = 2$예요. 그러면 $2x^2 - 4x + 2 = 2(x - 1)^2 = 0$이라서 중근 $x = 1$을 가져요.",
      },
    },
    {
      id: "formula-p-q",
      title: "공식 끝까지",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $2x^2 + 3x - 1 = 0$의 해를 $x = \\frac{p \\pm \\sqrt{q}}{4}$ 꼴로 나타낼 때, $p + q$의 값을 구해 보세요. ($p$는 정수, $q$는 자연수)",
        answer: 14,
        hints: ["$a = 2$, $b = 3$, $c = -1$이에요. 분모 $2a$는 4예요.", "근호 안은 $9 - 4 \\times 2 \\times (-1)$이에요."],
        explain: "$x = \\frac{-3 \\pm \\sqrt{9 + 8}}{4} = \\frac{-3 \\pm \\sqrt{17}}{4}$라서 $p = -3$, $q = 17$, $p + q = 14$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      prop: { item: "paper", label: "$(x + 5)^2 = 64$" },
      lines: [
        { who: "harin", text: "귀퉁이 25를 양변에 더하니 $(x + 5)^2 = 64$야." },
        { who: "junho", text: "$x + 5$가 $-8$이어도 되잖아! $x = -13$도 해가 돼." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "한\u00a0변의 길이는 3이지만, 방정식의 해는 두\u00a0개구나." },
        { who: "pago", text: "맞아요. 이 과정을 문자로 하면 근의 공식이 돼요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3RootSquaresOnLine" },
    tex: "\\begin{gathered} ax^2 + bx + c = 0\\text{의 해} \\\\ x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \\end{gathered}",
    line: "정사각형을 완성해 제곱근으로 푸는 과정을 문자로 하면 근의 공식이에요. 근호 안이 음수면 해가 없어요.",
  },
};

export default lesson;
