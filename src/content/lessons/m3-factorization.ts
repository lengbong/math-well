/**
 * 인수분해의 뜻(중3).
 * QuadTileRectangle의 target 모드로 "타일 더미 → 직사각형"을 찾게 해서 인수분해가 전개의 거꾸로임을 만진다.
 * 인수의 뜻, MonomialAreaModel·MonomialDistributor로 공통인수 묶기(ma + mb = m(a + b)),
 * 다항식 덩어리가 공통인수인 경우까지 다룬다. 공식에 의한 인수분해는 m3-factorization-formulas.
 */
import type { Lesson } from "@/content/types";
import type { QuadTileRectangleState } from "@/widgets/QuadTileRectangle";
import type { MonomialAreaModelState } from "@/widgets/MonomialAreaModel";

const tiles = (s: unknown): QuadTileRectangleState | null =>
  s && typeof s === "object" && "coefs" in s && "match" in s ? (s as QuadTileRectangleState) : null;
const area = (s: unknown): MonomialAreaModelState | null =>
  s && typeof s === "object" && "areas" in s && "coefs" in s ? (s as MonomialAreaModelState) : null;

const lesson: Lesson = {
  conceptId: "m3-factorization",

  hook: {
    title: "타일 더미로 직사각형 만들기",
    comic: [
      {
        scene: "classroom",
        narration: "타일 퍼즐 시간",
        actors: [{ who: "teacher", name: "선생님", mood: "happy", pose: "point" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "teacher", text: "$x^2$ 타일 1장, $x$ 막대 5개, 1\u00a0타일 6개가 있어요." },
          { who: "doyun", text: "하나도 안 남기고 다 써서 직사각형 하나를 만들라고요?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "paper", label: "$x(x + 5) + 6$" },
        lines: [
          { who: "doyun", text: "긴 것부터 붙이고, 자투리 1\u00a0타일은 옆에 모아 두면 돼!" },
          { who: "junho", text: "어? 6개가 밖에 삐져나와 있는데, 이것도 직사각형이야?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "happy" }],
        lines: [
          { who: "junho", text: "막대를 이리저리 옮겨 보면 될 것 같은데…" },
          { who: "pago", text: "빈틈없는 직사각형이라면 가로와 세로는 무엇일까요?" },
        ],
      },
    ],
    md: "12를 $2 \\times 2 \\times 3$처럼 곱으로 쪼개듯, 식도 곱으로 쪼갤 수 있을까요? 아래에서 두 변을 바꿔 가며 직사각형을 찾아보세요.",
    widget: { widget: "QuadTileRectangle", params: { p: 1, q: 1, minConst: 0, maxConst: 6, target: [1, 5, 6] } },
  },

  steps: [
    {
      id: "reverse",
      title: "전개를 거꾸로",
      blocks: [
        {
          type: "text",
          md: "두 변의 상수항을 바꿔서 타일 수를 $x^{2} + 5x + 6$에 맞춰 보세요. 아래 칩이 모두 초록색이 되면 성공이에요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 1, q: 1, minConst: 0, maxConst: 6, target: [1, 5, 6] },
          caption: "1 타일 6개를 직사각형으로 놓는 방법은 몇 가지인가요? 그중 x 막대가 5개가 되는 것은?",
        },
        {
          type: "anim",
          anim: "M3TilePileRectangle",
          caption: "흩어진 타일이 어떻게 빈틈없는 직사각형 하나가 되는지, 그 가로와 세로를 보세요.",
        },
        {
          type: "check",
          key: "reverse.see",
          question: {
            kind: "choice",
            prompt: "이번에는 $x^{2}$ 타일 1장, $x$ 막대 6개, 1 타일 8개예요. 직사각형 하나를 만들려면 막대를 오른쪽과 아래에 어떻게 나눠 붙여야 할까요?",
            choices: ["3개와 3개", "5개와 1개", "4개와 2개", "6개를 모두 오른쪽에"],
            answer: 2,
            hints: ["모서리 빈칸의 수가 1 타일 수와 같아야 해요.", "나눈 두 수를 곱하면 모서리 칸 수예요."],
            explain: "4개와 2개로 나누면 모서리가 $4 \\times 2 = 8$칸이라 1 타일 8개가 꼭 맞아요. 3개와 3개는 9칸, 5개와 1개는 5칸, 6개를 한쪽에 붙이면 8개가 그대로 남아요.",
          },
        },
        {
          type: "text",
          md: "처음의 타일 더미(막대 5개, 1 타일 6개)를 식으로 쓰면 이래요.",
        },
        {
          type: "math",
          tex: "x^{2} + 5x + 6 \\;\\underset{\\text{전개}}{\\overset{\\text{인수분해}}{\\rightleftarrows}}\\; (x + 2)(x + 3)",
        },
        {
          type: "text",
          md: "하나의 다항식을 두 개 이상의 다항식의 곱으로 나타내는 것을 그 다항식을 **인수분해**한다고 해요. 인수분해는 전개를 거꾸로 하는 일이에요.",
        },
        {
          type: "check",
          key: "reverse.4",
          question: {
            kind: "choice",
            prompt: "다음 중 왼쪽 식을 인수분해한 것은 어느 것일까요?",
            choices: [
              "$x^{2} - 9 = (x + 3)(x - 3)$",
              "$(x + 1)^{2} = x^{2} + 2x + 1$",
              "$x^{2} + 3x + 1 = x(x + 3) + 1$",
              "$2x(x - 1) = 2x^{2} - 2x$",
            ],
            answer: 0,
            hints: ["인수분해한 결과는 식 전체가 **곱** 하나로 되어 있어야 해요.", "$x(x + 3) + 1$은 마지막에 무엇을 하는 식인가요?"],
            explain: "$(x + 3)(x - 3)$은 식 전체가 곱이라 인수분해예요. 둘째와 넷째는 곱을 풀어 쓴 전개이고, 셋째는 마지막에 1을 **더하는** 꼴이라 곱이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**인수분해** = 다항식을 곱의 꼴로 나타내기. 타일로 보면 흩어진 타일을 모아 **직사각형 하나**로 만들고, 그 가로와 세로를 읽는 일이에요.",
        },
      ],
    },
    {
      id: "factors",
      title: "인수",
      blocks: [
        {
          type: "text",
          md: "$x^{2} + 3x$는 가로가 $x$, 세로가 $x + 3$인 직사각형이 돼요. 가로의 상수항이 0이면 막대가 한쪽에만 붙어요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 0, q: 3, minConst: 0, maxConst: 6 },
          caption: "가로의 상수항이 0일 때 1 타일은 왜 하나도 없을까요?",
        },
        {
          type: "text",
          md: `$x^{2} + 3x = x(x + 3)$에서 곱을 이루는 각각의 식 $x$, $x + 3$을 처음 식의 **인수**라고 해요.

6의 약수가 1, 2, 3, 6인 것처럼, $x(x + 3)$의 인수는 $1$, $x$, $x + 3$, $x(x + 3)$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $a(a + b)$의 인수가 **아닌** 것은 어느 것일까요?",
            choices: ["$a$", "$a + b$", "$a^{2} + ab$", "$b$"],
            answer: 3,
            hints: ["$a^{2} + ab$를 인수분해하면 무엇인가요?", "곱 $a \\times (a + b)$를 이루는 식이 무엇인지 봐요."],
            explain: "$a^{2} + ab = a(a + b)$는 자기 자신이라 인수예요. $a$와 $a + b$도 인수예요. $b$는 곱 $a(a + b)$를 이루는 식이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곱을 이루는 각각의 식이 **인수**예요. 수의 약수처럼 1과 자기 자신도 인수예요.",
        },
      ],
    },
    {
      id: "common-factor",
      title: "공통인수로 묶기",
      blocks: [
        {
          type: "text",
          md: "$6x^{2} + 9x$의 두 항에는 $3x$가 공통으로 들어 있어요. 넓이가 $6x^{2} + 9x$인 직사각형의 가로를 정해 보세요. 세로는 $2x + 3$으로 정해 두었어요.",
        },
        {
          type: "widget",
          widget: "MonomialAreaModel",
          params: { w: 1, wv: "x", terms: [[2, "x"], [3, ""]], lock: ["t0", "t1"] },
          caption: "가로의 계수를 얼마로 하면 x² 칸이 6개, x 칸이 9개가 되나요?",
        },
        {
          type: "text",
          md: "공통인수 $3x$로 묶고 남는 것은 각 항을 $3x$로 나눈 몫이에요. 아래에서 항마다 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "MonomialDistributor",
          params: { mode: "div", mono: "3x", poly: "6x^2+9x" },
          caption: "두 항을 모두 나누면 괄호 안에 무엇이 남나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} ma + mb = m(a + b) \\\\ 6x^{2} + 9x = 3x(2x + 3) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$4x^{2}y - 6xy^{2}$을 공통인수를 **모두** 묶어 내어 인수분해하면 어느 것일까요?",
            choices: ["$2xy(2x - 3y)$", "$2x(2xy - 3y^{2})$", "$xy(4x - 6y)$", "$2xy(2x - 6y)$"],
            answer: 0,
            hints: ["계수 4와 6의 최대공약수는 무엇인가요?", "두 항에 모두 들어 있는 문자는 $x$와 $y$예요."],
            explain: "공통인수는 $2xy$예요. $4x^{2}y \\div 2xy = 2x$, $6xy^{2} \\div 2xy = 3y$라서 $2xy(2x - 3y)$예요. 둘째와 셋째도 같은 식이지만 괄호 안에 아직 공통인수($y$나 2)가 남아 있어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$3x^{2} + 3x$를 $3x \\cdot x$로 쓰면 틀려요. 둘째 항 $3x$를 $3x$로 나누면 **1**이 남아서 $3x(x + 1)$이에요. 또 $6x^{2} + 9x = 3(2x^{2} + 3x)$처럼 공통인수가 괄호 안에 남아 있으면 아직 덜 묶은 것이에요.",
        },
      ],
    },
    {
      id: "poly-common",
      title: "식 덩어리를 공통인수로",
      blocks: [
        {
          type: "text",
          md: `$a(x + y) + b(x + y)$에는 $x + y$라는 **덩어리**가 공통으로 들어 있어요. $x + y$를 한 글자 $A$로 바꿔 생각하면 $aA + bA = A(a + b)$예요.`,
        },
        {
          type: "math",
          tex: "\\begin{gathered} a(x + y) + b(x + y) \\\\ = (x + y)(a + b) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(a - 1)x - (a - 1)y$를 인수분해하면 어느 것일까요?",
            choices: ["$(a - 1)(x - y)$", "$(a - 1)(x + y)$", "$(a - 1)xy$", "$a(x - y) - 1$"],
            answer: 0,
            hints: ["공통으로 들어 있는 덩어리는 무엇인가요?", "덩어리를 $A$라 하면 $Ax - Ay$예요."],
            explain: "$a - 1 = A$로 놓으면 $Ax - Ay = A(x - y)$라서 $(a - 1)(x - y)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x(y - 2) + 3(2 - y)$는 덩어리가 달라 보이지만 $2 - y = -(y - 2)$예요. 그래서 $x(y - 2) - 3(y - 2) = (y - 2)(x - 3)$이에요. 부호를 바꿔 같은 덩어리를 만들 수 있는지 살펴보세요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-factor-use",
      question: "전개한 식이 더 보기 쉬운데, 인수분해는 왜 해요?",
      answer: [
        {
          type: "text",
          md: `곱의 꼴은 쓸모가 많아요. $13 \\times 87 + 13 \\times 13$은 공통인수 13으로 묶으면 $13 \\times (87 + 13) = 13 \\times 100 = 1300$이라 바로 계산돼요.

또 곱은 "어느 하나가 0이면 전체가 0"이라는 성질이 있어서, 뒤에 배울 이차방정식을 풀 때 인수분해가 가장 먼저 쓰여요.`,
        },
      ],
      children: [
        {
          id: "why-prime-factorization",
          question: "소인수분해와 인수분해는 무슨 관계예요?",
          answer: [
            {
              type: "text",
              md: "둘 다 **곱으로 쪼개기**예요. $12 = 2^{2} \\times 3$처럼 수를 더 쪼갤 수 없는 소수의 곱으로 나타내듯, $2x^{2} + 10x + 12 = 2(x + 2)(x + 3)$처럼 식도 더 쪼갤 수 없을 때까지 인수분해해요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
    {
      id: "why-greatest",
      question: "공통인수는 왜 가장 큰 것으로 묶어요?",
      answer: [
        {
          type: "text",
          md: "덜 묶으면 괄호 안에 또 묶을 것이 남아요. $6x^{2} + 9x = 3(2x^{2} + 3x)$에서 $2x^{2} + 3x$는 다시 $x(2x + 3)$이 돼요. 한 번에 끝내려면 처음부터 $3x$로 묶어 $3x(2x + 3)$으로 써요.",
        },
      ],
      children: [
        {
          id: "why-find-gcf",
          question: "가장 큰 공통인수는 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: "계수는 **최대공약수**를, 문자는 모든 항에 들어 있는 문자를 **차수가 가장 낮은 것**으로 골라요. $8a^{3}b + 12a^{2}b^{2}$이면 계수는 4, 문자는 $a^{2}b$라서 공통인수는 $4a^{2}b$예요.",
            },
          ],
          leadsTo: "m1-gcd-lcm",
        },
      ],
    },
    {
      id: "why-not-all",
      question: "모든 다항식을 인수분해할 수 있어요?",
      answer: [
        {
          type: "text",
          md: `아니에요. $x^{2} + 3x + 1$을 $(x + p)(x + q)$로 쓰려면 $pq = 1$, $p + q = 3$이어야 해요. 곱이 1인 정수 쌍은 $(1, 1)$, $(-1, -1)$뿐이고 합이 2, $-2$라서 맞지 않아요. 타일로 해 봐도 직사각형이 만들어지지 않아요.

중학교에서는 계수가 유리수인 범위에서 인수분해를 생각해요. 이 범위에서 $x^{2} + 3x + 1$은 인수분해되지 않아요.`,
        },
      ],
      children: [
        {
          id: "why-check-by-expand",
          question: "인수분해가 맞았는지는 어떻게 확인해요?",
          answer: [
            {
              type: "text",
              md: "결과를 다시 전개해서 처음 식이 나오는지 보면 돼요. $(x + 2)(x + 3)$을 전개하면 $x^{2} + 5x + 6$이 나오니까 맞아요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-order",
      question: "(x + 2)(x + 3)과 (x + 3)(x + 2)는 서로 다른 답이에요?",
      answer: [
        {
          type: "text",
          md: "같은 답이에요. 곱셈은 순서를 바꿔도 결과가 같아요(교환법칙). 직사각형을 90° 돌려도 같은 직사각형인 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-sign-swap",
          question: "(x − 2)(x − 3)을 (2 − x)(3 − x)로 써도 돼요?",
          answer: [
            {
              type: "text",
              md: "값은 같아요. $2 - x = -(x - 2)$, $3 - x = -(x - 3)$이고 $(-1) \\times (-1) = 1$이라서요. 다만 보통은 $x$의 계수가 양수가 되도록 $(x - 2)(x - 3)$으로 써요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "common-warmup",
      title: "공통인수 몸풀기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$5a^{2} - 10a$를 공통인수를 모두 묶어 내어 인수분해하면 어느 것일까요?",
        choices: ["$5a(a - 2)$", "$5(a^{2} - 2a)$", "$a(5a - 10)$", "$5a(a - 10)$"],
        answer: 0,
        hints: ["계수 5와 10의 최대공약수, 그리고 두 항에 모두 있는 문자를 찾아요."],
        explain: "공통인수는 $5a$예요. $5a^{2} \\div 5a = a$, $10a \\div 5a = 2$라서 $5a(a - 2)$예요.",
      },
    },
    {
      id: "number-common",
      title: "수의 계산",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "인수분해를 이용해 $37 \\times 64 + 37 \\times 36$을 계산해 보세요.",
        answer: 3700,
        hints: ["두 곱에 공통으로 있는 수는 무엇인가요?"],
        explain: "$37 \\times 64 + 37 \\times 36 = 37 \\times (64 + 36) = 37 \\times 100 = 3700$이에요.",
      },
    },
    {
      id: "area-common",
      title: "공통인수 직사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "넓이가 $8x^{2} + 12x$인 직사각형을 만들어 보세요. 가로는 공통인수, 세로는 묶고 남은 식이 되게 해요.",
        widget: "MonomialAreaModel",
        params: { w: 1, wv: "x", terms: [[1, "x"], [1, ""]], maxCoef: 4 },
        goal: (s) => {
          const m = area(s);
          return !!m && m.areas.length === 2 && m.areas[0] === 8 && m.areas[1] === 12;
        },
        hints: ["8과 12의 최대공약수는 무엇인가요?", "가로가 $4x$이면 세로의 $x$와 상수항은 각각 몇이어야 하나요?"],
        explain: "공통인수는 $4x$이고 $8x^{2} \\div 4x = 2x$, $12x \\div 4x = 3$이에요. 그래서 $8x^{2} + 12x = 4x(2x + 3)$이에요.",
      },
    },
    {
      id: "tile-common",
      title: "1 타일이 없는 직사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^{2}$ 타일 1장과 $x$ 막대 4개만으로 직사각형을 만들어 보세요. 그 직사각형으로 $x^{2} + 4x$를 인수분해할 수 있어요.",
        widget: "QuadTileRectangle",
        params: { p: 1, q: 1, minConst: 0, maxConst: 6, target: [1, 4, 0] },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.coefs[0] === 1 && t.coefs[1] === 4 && t.coefs[2] === 0;
        },
        hints: ["1 타일이 하나도 없으려면 두 상수항의 곱이 얼마여야 하나요?", "한 변의 상수항을 0으로 해 봐요."],
        explain: "가로 $x$, 세로 $x + 4$인 직사각형이에요. $x^{2} + 4x = x(x + 4)$로, 공통인수 $x$로 묶은 것과 같아요.",
      },
    },
    {
      id: "sign-chunk",
      title: "부호를 바꿔 덩어리 찾기",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$a(b - 3) - 2(3 - b)$를 인수분해하면 어느 것일까요?",
        choices: ["$(b - 3)(a + 2)$", "$(b - 3)(a - 2)$", "$(3 - b)(a + 2)$", "$(b - 3)(2 - a)$"],
        answer: 0,
        hints: ["$3 - b$를 $b - 3$을 써서 나타내 봐요.", "$-2(3 - b) = +2(b - 3)$이에요."],
        explain: "$3 - b = -(b - 3)$이라 $-2(3 - b) = 2(b - 3)$이에요. 그래서 $a(b - 3) + 2(b - 3) = (b - 3)(a + 2)$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised", pose: "point" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "doyun", text: "막대를 3개, 2개로 나누니까 1\u00a0타일 6개가 모서리에 꼭 맞네!" },
        { who: "junho", text: "이제 밖에 남는 게 하나도 없어. 진짜 직사각형이야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      prop: { item: "paper", label: "$(x + 2)(x + 3)$" },
      lines: [
        { who: "doyun", text: "흩어진 타일의 합을 두\u00a0변의 곱으로 바꿔 쓴 거네." },
        { who: "pago", text: "곱으로 나타내는 것이 인수분해예요. 전개를 거꾸로 한 셈이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TilePileRectangle" },
    tex: "ma + mb = m(a + b)",
    line: "인수분해는 다항식을 곱의 꼴로 나타내는 일이에요. 먼저 공통인수를 묶어 내요.",
  },
};

export default lesson;
