/**
 * 인수분해 공식(중3).
 * 곱셈 공식을 거꾸로 쓴다: SquareDiffCutter로 a² − b² = (a + b)(a − b),
 * QuadTileRectangle(target 모드)로 a² ± 2ab + b², x² + (a + b)x + ab(합과 곱 찾기, 부호),
 * acx² + (ad + bc)x + bd(x의 계수가 1이 아닐 때)를 타일 직사각형으로 찾는다. 공통인수를 먼저 묶는 순서와 수의 계산까지.
 * 완전제곱식 자체(상수항 조절)는 m3-perfect-square, 이차방정식 풀이는 다른 레슨에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { QuadTileRectangleState } from "@/widgets/QuadTileRectangle";

const tiles = (s: unknown): QuadTileRectangleState | null =>
  s && typeof s === "object" && "coefs" in s && "match" in s ? (s as QuadTileRectangleState) : null;
const makes = (A: number, B: number, C: number) => (s: unknown) => {
  const t = tiles(s);
  return !!t && t.coefs[0] === A && t.coefs[1] === B && t.coefs[2] === C;
};

const lesson: Lesson = {
  conceptId: "m3-factorization-formulas",

  hook: {
    title: "직사각형 빨리 찾기",
    comic: [
      {
        scene: "classroom",
        narration: "타일 퍼즐 2탄",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "doyun", text: "이번엔 $x^2$ 1장, $x$\u00a0막대\u00a07개, 1\u00a0타일\u00a012개로 직사각형 만들기야." },
          { who: "minseo", text: "두 변을 하나씩 다 바꿔 보면 한참 걸리겠는데…" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking" }],
        prop: { item: "paper", label: "$(x + 2)(x + 6)$" },
        lines: [
          { who: "junho", text: "12는 $2 \\times 6$이니까 $(x + 2)(x + 6)$, 끝!" },
          { who: "minseo", text: "그렇게 놓아 보니 막대 자리가 하나 비는데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "1\u00a0타일 12개를 놓는 방법은 또 있잖아." },
          { who: "pago", text: "막대가 딱 7개 붙으려면 1\u00a0타일 12개를 어떻게 놓아야 할까요?" },
        ],
      },
    ],
    md: "**찍어 보기 전에** 먼저 짐작해 보고, 아래에서 두 변을 바꿔 확인해 보세요.",
    widget: { widget: "QuadTileRectangle", params: { p: 1, q: 1, minConst: 0, maxConst: 6, target: [1, 7, 12] } },
  },

  steps: [
    {
      id: "diff-squares",
      title: "제곱의 차",
      blocks: [
        {
          type: "text",
          md: "곱셈 공식 $(a + b)(a - b) = a^{2} - b^{2}$을 거꾸로 읽으면 **제곱의 차는 합과 차의 곱**이에요. 정사각형에서 작은 정사각형을 잘라 내고 남은 조각을 옮겨 보세요.",
        },
        {
          type: "widget",
          widget: "SquareDiffCutter",
          params: { a: 5, b: 2 },
          caption: "남은 ㄱ자 모양이 직사각형이 되면, 그 가로와 세로가 곧 인수예요.",
        },
        {
          type: "math",
          tex: "a^{2} - b^{2} = (a + b)(a - b)",
        },
        {
          type: "text",
          md: "$x^{2} - 9 = x^{2} - 3^{2} = (x + 3)(x - 3)$이에요. $4x^{2} - 25$도 $(2x)^{2} - 5^{2}$으로 보면 $(2x + 5)(2x - 5)$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$9x^{2} - 16$을 인수분해하면 어느 것일까요?",
            choices: ["$(3x + 4)(3x - 4)$", "$(3x - 4)^{2}$", "$(9x + 4)(x - 4)$", "$(3x + 8)(3x - 8)$"],
            answer: 0,
            hints: ["$9x^{2}$과 16을 각각 무엇의 제곱으로 볼 수 있나요?"],
            explain: "$9x^{2} - 16 = (3x)^{2} - 4^{2} = (3x + 4)(3x - 4)$예요. 전개해서 확인하면 $9x^{2} - 12x + 12x - 16 = 9x^{2} - 16$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^{2} + 9$는 이 공식으로 인수분해할 수 없어요. 공식은 두 제곱의 **차**에만 써요.",
        },
      ],
    },
    {
      id: "square-pattern",
      title: "정사각형이 되는 식",
      blocks: [
        {
          type: "text",
          md: "$x^{2} - 6x + 9$의 타일로 정사각형을 만들어 보세요. 빨간 칸은 음수인 타일이에요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { square: true, p: 1, minConst: -5, maxConst: 5, target: [1, -6, 9] },
          caption: "x 막대의 합이 −6이 되려면 한 변의 상수항은 얼마여야 하나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} a^{2} + 2ab + b^{2} = (a + b)^{2} \\\\ a^{2} - 2ab + b^{2} = (a - b)^{2} \\end{gathered}",
        },
        {
          type: "text",
          md: "이렇게 (다항식)² 꼴로 인수분해되는 식을 **완전제곱식**이라고 해요. 상수항을 어떻게 맞추면 완전제곱식이 되는지는 다음 레슨에서 자세히 알아봐요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x^{2} + 10x + 25$를 인수분해하면 어느 것일까요?",
            choices: ["$(x + 5)^{2}$", "$(x + 25)^{2}$", "$(x + 5)(x - 5)$", "$(x - 5)^{2}$"],
            answer: 0,
            hints: ["25는 무엇의 제곱인가요? 가운데 항 $10x$는 $2 \\times x \\times 5$와 같은가요?"],
            explain: "$x^{2} + 2 \\times x \\times 5 + 5^{2} = (x + 5)^{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "처음 항과 끝 항이 제곱이고, 가운데 항이 **두 수의 곱의 2배**이면 $(a \\pm b)^{2}$으로 인수분해돼요. 가운데 항의 부호가 괄호 안의 부호가 돼요.",
        },
      ],
    },
    {
      id: "sum-product",
      title: "곱과 합으로 찾기",
      blocks: [
        {
          type: "text",
          md: "$(x + a)(x + b) = x^{2} + (a + b)x + ab$였어요. 거꾸로 $x^{2} + 7x + 12$를 인수분해하려면 **곱이 12, 합이 7**인 두 수를 찾으면 돼요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 1, q: 1, minConst: 0, maxConst: 6, target: [1, 7, 12] },
          caption: "1 타일이 12개가 되는 두 상수항을 먼저 정하고, x 막대 수를 확인해 보세요.",
        },
        {
          type: "anim",
          anim: "M3TileProductSum",
          caption: "1\u00a0타일 12개를 몇 줄로 놓느냐에 따라 막대 자리가 몇 개 생기는지 보세요.",
        },
        {
          type: "reveal",
          label: "곱이 12인 두 자연수 모두 찾기",
          blocks: [
            {
              type: "text",
              md: `곱이 12인 쌍을 작은 수부터 늘어놓고 합을 봐요.

- $1 \\times 12$ → 합 13
- $2 \\times 6$ → 합 8
- $3 \\times 4$ → 합 7 ✔`,
            },
          ],
        },
        {
          type: "math",
          tex: "x^{2} + 7x + 12 = (x + 3)(x + 4)",
        },
        {
          type: "check",
          key: "sum-product.4",
          question: {
            kind: "choice",
            prompt: "$x^{2} + 8x + 15$를 인수분해하면 어느 것일까요?",
            choices: ["$(x + 3)(x + 5)$", "$(x + 1)(x + 15)$", "$(x + 2)(x + 6)$", "$(x - 3)(x - 5)$"],
            answer: 0,
            hints: ["곱이 15인 두 수 중에서 합이 8인 것을 찾아요."],
            explain: "$3 \\times 5 = 15$, $3 + 5 = 8$이라 $(x + 3)(x + 5)$예요. $(x + 2)(x + 6)$은 상수항이 12가 되고, $(x - 3)(x - 5)$는 $x$의 계수가 $-8$이 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x^{2} + px + q$는 **곱이 $q$, 합이 $p$**인 두 수 $a$, $b$를 찾아 $(x + a)(x + b)$로 인수분해해요. 곱이 되는 쌍은 몇 개 안 되니까 **곱부터** 찾는 것이 빨라요.",
        },
      ],
    },
    {
      id: "signs",
      title: "부호가 섞일 때",
      blocks: [
        {
          type: "text",
          md: "$x^{2} - x - 12$를 타일로 만들어 보세요. 상수항이 음수이면 1 타일이 빨갛게, 곧 두 상수항의 부호가 달라야 해요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 1, q: 1, minConst: -6, maxConst: 6, target: [1, -1, -12] },
          caption: "곱이 −12인 쌍 중에서 합이 −1인 것은? 양수 막대와 음수 막대가 어떻게 지워지나요?",
        },
        {
          type: "math",
          tex: "x^{2} - x - 12 = (x + 3)(x - 4)",
        },
        {
          type: "text",
          md: `두 수의 부호는 상수항과 $x$의 계수로 정해져요.

- 상수항이 양수, $x$의 계수가 양수 → 두 수 모두 양수
- 상수항이 양수, $x$의 계수가 음수 → 두 수 모두 음수
- 상수항이 음수 → 두 수의 부호가 다르고, 절댓값이 큰 쪽의 부호가 $x$의 계수의 부호`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x^{2} - 7x + 10$을 인수분해하면 어느 것일까요?",
            choices: ["$(x - 2)(x - 5)$", "$(x + 2)(x + 5)$", "$(x + 2)(x - 5)$", "$(x - 1)(x - 10)$"],
            answer: 0,
            hints: ["상수항은 양수, $x$의 계수는 음수예요. 두 수의 부호는?"],
            explain: "곱이 10, 합이 $-7$인 두 수는 $-2$와 $-5$예요. 그래서 $(x - 2)(x - 5)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^{2} - x - 12$를 $(x - 3)(x + 4)$로 쓰면 $x$의 계수가 $+1$이 되어 틀려요. 부호까지 맞았는지 **전개해서 확인**하는 습관을 들여요.",
        },
      ],
    },
    {
      id: "ac-case",
      title: "x²의 계수가 1이 아닐 때",
      blocks: [
        {
          type: "text",
          md: "$2x^{2} + 7x + 3$에는 $x^{2}$ 타일이 2장 있어요. 이번엔 두 변의 $x$의 계수도 정해야 해요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { a: 1, p: 1, c: 1, q: 1, maxX: 3, minConst: -4, maxConst: 4, target: [2, 7, 3] },
          caption: "x² 타일 2장은 어떻게 놓아야 하나요? 1 타일 3개는 어느 쪽에 붙일 때 x 막대가 7개가 되나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} acx^{2} + (ad + bc)x + bd \\\\ = (ax + b)(cx + d) \\end{gathered}",
        },
        {
          type: "text",
          md: "$x^{2}$의 계수 2를 $2 \\times 1$로, 상수항 3을 $1 \\times 3$으로 쪼갠 뒤, **엇갈려 곱한 두 수의 합**이 $x$의 계수가 되는지 확인해요.",
        },
        {
          type: "math",
          tex: "\\begin{array}{ccccl} 2x & & 1 & \\rightarrow & 1 \\times x = x \\\\ x & & 3 & \\rightarrow & 2x \\times 3 = 6x \\\\ \\hline & & & & 7x \\end{array}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$3x^{2} + 5x - 2$를 인수분해하면 어느 것일까요?",
            choices: ["$(3x - 1)(x + 2)$", "$(3x + 1)(x - 2)$", "$(3x - 2)(x + 1)$", "$(3x + 2)(x - 1)$"],
            answer: 0,
            hints: ["보기마다 엇갈려 곱한 두 수의 합을 구해 봐요.", "$x$의 계수가 $+5$가 되는 것을 찾아요."],
            explain: "$(3x - 1)(x + 2) = 3x^{2} + 6x - x - 2 = 3x^{2} + 5x - 2$예요. 나머지는 $x$의 계수가 각각 $-5$, $1$, $-1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x^{2}$의 계수와 상수항을 각각 두 수의 곱으로 쪼개고, **엇갈려 곱해 더한 값**이 $x$의 계수와 같은 짝을 찾아요.",
        },
      ],
    },
    {
      id: "common-first",
      title: "공통인수 먼저",
      blocks: [
        {
          type: "text",
          md: "공식을 쓰기 전에 공통인수가 있는지 먼저 봐요. 묶고 나면 괄호 안이 공식의 꼴이 되는 경우가 많아요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 2x^{2} - 18 = 2(x^{2} - 9) \\\\ = 2(x + 3)(x - 3) \\end{gathered}",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 3x^{2} + 6x - 24 = 3(x^{2} + 2x - 8) \\\\ = 3(x + 4)(x - 2) \\end{gathered}",
        },
        {
          type: "text",
          md: "인수분해 공식은 수의 계산에도 써요. $53^{2} - 47^{2} = (53 + 47)(53 - 47) = 100 \\times 6 = 600$이에요.",
        },
        {
          type: "widget",
          widget: "SquareDiffCutter",
          params: { a: 7, b: 3 },
          caption: "a² − b²을 직접 빼는 것과 (a + b) × (a − b) 중 어느 쪽이 계산하기 쉬운가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "인수분해 공식을 이용해 $75^{2} - 25^{2}$을 계산해 보세요.",
            answer: 5000,
            hints: ["$a^{2} - b^{2} = (a + b)(a - b)$에 $a = 75$, $b = 25$를 넣어요."],
            explain: "$75^{2} - 25^{2} = (75 + 25)(75 - 25) = 100 \\times 50 = 5000$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "인수분해 순서: **① 공통인수 묶기 → ② 공식 쓰기 → ③ 더 인수분해되는 인수가 없는지 확인하기.**",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-sum-product",
      question: "왜 상수항은 두 수의 곱이고, x의 계수는 합이에요?",
      answer: [
        {
          type: "text",
          md: "$(x + a)(x + b)$를 전개하면 $x^{2} + bx + ax + ab$예요. $x$ 막대는 $a$개와 $b$개가 따로 붙어서 모두 $a + b$개, 1 타일은 가로 $a$칸, 세로 $b$칸의 직사각형이라 $ab$개예요.",
        },
        { type: "widget", widget: "QuadTileRectangle", params: { p: 2, q: 4, minConst: 0, maxConst: 6 }, caption: "두 상수항을 바꾸면서 x 막대 수와 1 타일 수를 세어 보세요." },
      ],
      children: [
        {
          id: "why-not-sum-ac",
          question: "x²의 계수가 2일 때는 왜 그냥 합이 아니에요?",
          answer: [
            {
              type: "text",
              md: "$(2x + 1)(x + 3)$에서 상수 3은 $x$ 조각 **두 개**와 만나서 막대가 $2 \\times 3 = 6$개 생겨요. 상수 1은 $x$ 조각 하나와 만나 막대 1개예요. 그래서 $x$의 계수는 $1 + 3$이 아니라 $6 + 1 = 7$이에요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-x2-plus-9",
      question: "x² + 9는 왜 인수분해가 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$(x + a)(x + b)$ 꼴이 되려면 합 $a + b = 0$, 곱 $ab = 9$여야 해요. 합이 0이면 $b = -a$라서 곱은 $-a^{2}$이에요. $-a^{2}$은 0이거나 음수라서 9가 될 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-square-nonneg",
          question: "제곱한 수는 왜 음수가 될 수 없어요?",
          answer: [
            {
              type: "text",
              md: "양수 × 양수도 양수, 음수 × 음수도 양수예요. 같은 수를 두 번 곱하면 부호가 같은 두 수의 곱이라 0 이상이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-find-fast",
      question: "곱이 같은 쌍이 많은데 어떻게 빨리 찾아요?",
      answer: [
        {
          type: "text",
          md: "먼저 부호 규칙으로 두 수의 부호를 정하고, 상수항의 약수를 작은 것부터 짝지어 합을 봐요. 곱이 $-12$이고 합이 $-1$이면, 부호가 다르고 음수 쪽이 커야 하니 $(3, -4)$만 보면 돼요.",
        },
      ],
      children: [
        {
          id: "why-divisor-pairs",
          question: "곱이 12인 쌍은 왜 세 가지뿐이에요?",
          answer: [
            {
              type: "text",
              md: "곱이 12인 자연수 쌍은 12의 약수를 짝지은 것이에요. 12의 약수는 1, 2, 3, 4, 6, 12라서 짝은 $(1, 12)$, $(2, 6)$, $(3, 4)$ 세 가지예요. 음수까지 생각하면 부호를 함께 바꾼 세 쌍이 더 있어요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-check",
      question: "인수분해가 맞았는지 수를 하나 넣어 보면 확인돼요?",
      answer: [
        {
          type: "text",
          md: `수를 넣으면 틀린 것을 빨리 찾을 수 있어요. $x = 1$이면 $x^{2} + 7x + 12 = 20$이고, $(1 + 3)(1 + 4) = 20$이에요.

하지만 수 하나가 맞는다고 늘 맞는 것은 아니에요. $x = 0$을 넣으면 $(x + 2)(x + 6)$도 12가 나오지만 이 식은 $x^{2} + 8x + 12$예요. 확실히 하려면 **전개해서** 확인해요.`,
        },
      ],
      children: [
        {
          id: "why-expand-sure",
          question: "전개하면 왜 확실해요?",
          answer: [
            {
              type: "text",
              md: "전개한 식이 처음 식과 항마다 계수가 모두 같으면, 어떤 수를 넣어도 두 식의 값이 같아요. 두 식이 완전히 같은 식이라는 뜻이에요.",
            },
          ],
          leadsTo: "m2-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "diff-warmup",
      title: "제곱의 차 몸풀기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$x^{2} - 64$를 인수분해하면 어느 것일까요?",
        choices: ["$(x + 8)(x - 8)$", "$(x - 8)^{2}$", "$(x + 32)(x - 32)$", "$(x + 4)(x - 16)$"],
        answer: 0,
        hints: ["64는 무엇의 제곱인가요?"],
        explain: "$x^{2} - 64 = x^{2} - 8^{2} = (x + 8)(x - 8)$이에요.",
      },
    },
    {
      id: "sum-product-warmup",
      title: "곱과 합 몸풀기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$x^{2} + 9x + 20$을 인수분해하면 어느 것일까요?",
        choices: ["$(x + 4)(x + 5)$", "$(x + 2)(x + 10)$", "$(x + 1)(x + 20)$", "$(x - 4)(x - 5)$"],
        answer: 0,
        hints: ["곱이 20, 합이 9인 두 수를 찾아요."],
        explain: "$4 \\times 5 = 20$, $4 + 5 = 9$라서 $(x + 4)(x + 5)$예요.",
      },
    },
    {
      id: "tile-signs",
      title: "빨간 타일 직사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 변의 상수항을 정해서 $x^{2} + 2x - 15$의 타일로 직사각형을 만들어 보세요.",
        widget: "QuadTileRectangle",
        params: { p: 1, q: 1, minConst: -6, maxConst: 6, target: [1, 2, -15] },
        goal: makes(1, 2, -15),
        hints: ["상수항이 음수이니 두 수의 부호는 서로 달라요.", "곱이 $-15$인 쌍 가운데 합이 2인 것은?"],
        explain: "곱이 $-15$, 합이 2인 두 수는 5와 $-3$이에요. $x^{2} + 2x - 15 = (x + 5)(x - 3)$이에요.",
      },
    },
    {
      id: "tile-ac",
      title: "x² 타일이 세 장",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 변의 $x$의 계수와 상수항을 정해서 $3x^{2} - 4x - 4$의 타일로 직사각형을 만들어 보세요.",
        widget: "QuadTileRectangle",
        params: { a: 1, p: 1, c: 1, q: 1, maxX: 3, minConst: -4, maxConst: 4, target: [3, -4, -4] },
        goal: makes(3, -4, -4),
        hints: ["$x^{2}$ 타일 3장이 되려면 한 변은 $3x + \\square$, 다른 변은 $x + \\square$예요.", "상수항 $-4$를 두 수의 곱으로 쪼개고, 엇갈려 곱한 합이 $-4$인지 봐요."],
        explain: "$(3x + 2)(x - 2) = 3x^{2} - 6x + 2x - 4 = 3x^{2} - 4x - 4$예요.",
      },
    },
    {
      id: "number-diff",
      title: "큰 수의 제곱의 차",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "인수분해 공식을 이용해 $1001^{2} - 999^{2}$을 계산해 보세요.",
        answer: 4000,
        hints: ["$a^{2} - b^{2} = (a + b)(a - b)$예요."],
        explain: "$1001^{2} - 999^{2} = (1001 + 999)(1001 - 999) = 2000 \\times 2 = 4000$이에요.",
      },
    },
    {
      id: "count-k",
      title: "가능한 k는 몇 개?",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x^{2} + kx + 12$가 $(x + a)(x + b)$ ($a$, $b$는 정수) 꼴로 인수분해되도록 하는 정수 $k$는 모두 몇 개일까요?",
        answer: 6,
        unit: "개",
        hints: ["$ab = 12$인 정수 쌍을 모두 찾아요. 음수끼리의 쌍도 잊지 마세요.", "$k = a + b$예요. 쌍마다 합을 구해요."],
        explain: "곱이 12인 정수 쌍은 $(1, 12)$, $(2, 6)$, $(3, 4)$와 $(-1, -12)$, $(-2, -6)$, $(-3, -4)$예요. 합은 $13, 8, 7, -13, -8, -7$로 모두 달라서 $k$는 6개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$(x + 3)(x + 4)$" },
      lines: [
        { who: "junho", text: "$2 \\times 6$은 막대 자리가 8개라서 하나가 비었구나." },
        { who: "minseo", text: "$3 \\times 4$로 놓으니 막대 7개가 꼭 맞아." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "타일 수는 두 수의 곱, 막대 수는 두 수의 합이네." },
        { who: "pago", text: "곱이 12, 합이 7인 두\u00a0수를 찾아요. 곱부터 찾으면 빨라요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TileProductSum" },
    tex: "\\begin{gathered} x^{2} + (a + b)x + ab \\\\ = (x + a)(x + b) \\end{gathered}",
    line: "인수분해 공식은 곱셈 공식을 거꾸로 쓴 것이에요. 곱과 합이 맞는 두 수를 찾아요.",
  },
};

export default lesson;
