/**
 * 곱셈 공식(중3).
 * QuadTileRectangle로 (x + a)(x + b)를 타일 직사각형으로 쪼개 네 조각을 세고, PolyTermMerger로 동류항을 합친다.
 * 정사각형 모드로 (a ± b)², SquareDiffCutter로 (a + b)(a − b) = a² − b²을 넓이로 확인하고,
 * x의 계수가 1이 아닌 (ax + b)(cx + d)까지 넓힌 뒤, 수의 계산(98 × 102)에 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { QuadTileRectangleState } from "@/widgets/QuadTileRectangle";

const tiles = (s: unknown): QuadTileRectangleState | null =>
  s && typeof s === "object" && "coefs" in s && "match" in s ? (s as QuadTileRectangleState) : null;

const lesson: Lesson = {
  conceptId: "m3-polynomial-multiplication",

  hook: {
    title: "넓어진 꽃밭",
    comic: [
      {
        scene: "park",
        narration: "도윤이네 꽃밭",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "ruler", label: "가로 +2 m, 세로 +3 m" },
        lines: [{ who: "doyun", text: "한 변이 $x$ m인 정사각형 꽃밭을 가로 2 m, 세로 3 m 늘렸어." }],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "2랑 3이 늘었지? 그럼 넓이는 $x^2$에 $2 \\times 3$, $x^2 + 6$!" },
          { who: "doyun", text: "어? 새로 흙 덮은 데가 모서리 한 칸뿐은 아니었는데." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "thinking", pose: "point" }],
        prop: { item: "paper", label: "$(x + 2)(x + 3)$" },
        lines: [{ who: "harin", text: "새 꽃밭은 어떤 조각들로 나뉠까? 넓이를 괄호 없이 쓰면?" }],
      },
    ],
    md: "새 꽃밭의 넓이 $(x + 2)(x + 3)$ m²를 괄호 없는 식으로 나타내 봐요. 아래에서 늘린 길이를 바꿔 보며 꽃밭이 어떤 조각들로 나뉘는지 살펴보세요.",
    widget: { widget: "QuadTileRectangle", params: { p: 2, q: 3, minConst: 0, maxConst: 6 } },
  },

  steps: [
    {
      id: "poly-times-poly",
      title: "다항식과 다항식의 곱셈",
      blocks: [
        {
          type: "text",
          md: "가로가 $x + 2$, 세로가 $x + 3$인 직사각형은 네 조각으로 나뉘어요. 큰 정사각형 $x^{2}$, 가로로 누운 막대, 세로로 선 막대, 작은 정사각형이에요. 조각마다 넓이를 세어 보세요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 2, q: 3, minConst: 0, maxConst: 6 },
          caption: "x 막대는 모두 몇 개인가요? 1 타일 수는 두 상수항과 어떤 관계인가요?",
        },
        {
          type: "anim",
          anim: "M3GardenExpand",
          caption: "정사각형 꽃밭의 가로와 세로를 늘리면 어떤 조각이 생기는지 보세요.",
        },
        {
          type: "check",
          key: "poly-times-poly.see",
          question: {
            kind: "choice",
            prompt: "그림처럼, 한 변이 $x$ m인 정사각형 꽃밭을 이번에는 가로 4 m, 세로 1 m 늘렸어요. 새 꽃밭의 넓이(m²)는 어느 것일까요?",
            choices: ["$x^{2} + 4$", "$x^{2} + 5x + 4$", "$x^{2} + 4x + 4$", "$x^{2} + 5x + 5$"],
            answer: 1,
            hints: ["오른쪽 띠, 아래 띠, 모서리를 하나씩 떠올려 보세요.", "오른쪽 띠는 가로 4, 세로 $x$이고 아래 띠는 가로 $x$, 세로 1이에요."],
            explain: "조각은 $x^{2}$, 오른쪽 띠 $4x$, 아래 띠 $x$, 모서리 $4 \\times 1 = 4$예요. 모두 더해 동류항을 모으면 $x^{2} + 5x + 4$예요.",
          },
        },
        {
          type: "text",
          md: "다시 $x + 2$, $x + 3$인 꽃밭으로 돌아가요. 네 조각의 넓이를 그대로 적으면 $x^{2} + 3x + 2x + 6$이에요. 아래에서 동류항을 합쳐 보세요.",
        },
        {
          type: "widget",
          widget: "PolyTermMerger",
          params: { expr: "x^2+3x+2x+6" },
          caption: "어느 두 카드가 합쳐지나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (x + 2)(x + 3) = x^{2} + 3x + 2x + 6 \\\\ = x^{2} + 5x + 6 \\end{gathered}",
        },
        {
          type: "math",
          tex: "(a + b)(c + d) = ac + ad + bc + bd",
        },
        {
          type: "check",
          key: "poly-times-poly.6",
          question: {
            kind: "numeric",
            prompt: "$(2x + 1)(x + 3)$을 전개했을 때 $x$의 계수는 무엇일까요?",
            answer: 7,
            hints: ["앞 괄호의 두 항을 뒤 괄호의 두 항에 하나씩 곱해요. 곱이 모두 네 개 나와요.", "$x$가 나오는 곱은 $2x \\times 3$과 $1 \\times x$예요."],
            explain: "$(2x + 1)(x + 3) = 2x^{2} + 6x + x + 3 = 2x^{2} + 7x + 3$이에요. $x$의 계수는 7이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(다항식) × (다항식)은 분배법칙으로 **한쪽의 각 항을 다른 쪽의 각 항에 모두 곱한 뒤**, 동류항을 정리해요. 넓이 그림에서는 직사각형을 조각으로 나눠 넓이를 더하는 것과 같아요.",
        },
      ],
    },
    {
      id: "square-formula",
      title: "합의 제곱과 차의 제곱",
      blocks: [
        {
          type: "text",
          md: "이번엔 가로와 세로가 똑같이 $x + 3$인 정사각형이에요. 상수항을 바꿔 보고, 음수로도 바꿔 보세요. 빨간 칸은 음수인 타일이에요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { square: true, p: 3, minConst: -5, maxConst: 5 },
          caption: "x 막대는 늘 몇 줄씩 생기나요? 상수항이 −3이면 1 타일은 왜 빨갛지 않을까요?",
        },
        {
          type: "text",
          md: "$x^{2}$ 옆과 아래에 똑같은 막대 묶음이 **두 개** 생겨요. 그래서 가운데 항은 $2 \\times 3x = 6x$예요. 상수항이 $-3$이면 막대는 음수가 되지만, 모서리는 $(-3) \\times (-3) = 9$라서 양수예요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (a + b)^{2} = a^{2} + 2ab + b^{2} \\\\ (a - b)^{2} = a^{2} - 2ab + b^{2} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(x - 4)^{2}$을 전개하면 어느 것일까요?",
            choices: ["$x^{2} - 8x + 16$", "$x^{2} - 16$", "$x^{2} + 16$", "$x^{2} - 8x - 16$"],
            answer: 0,
            hints: ["$(a - b)^{2} = a^{2} - 2ab + b^{2}$에 $a = x$, $b = 4$를 넣어요.", "가운데 항은 $2 \\times x \\times 4$에 부호 −를 붙인 것이에요."],
            explain: "$(x - 4)^{2} = x^{2} - 2 \\times x \\times 4 + 4^{2} = x^{2} - 8x + 16$이에요. 마지막 항은 $(-4)^{2} = 16$이라 양수예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(a + b)^{2}$을 $a^{2} + b^{2}$이라고 하면 틀려요. 넓이 그림에서 **막대 두 묶음 $2ab$**를 빼먹은 셈이에요. $a = 3$, $b = 2$를 넣으면 $(3 + 2)^{2} = 25$인데 $3^{2} + 2^{2} = 13$이에요.",
        },
      ],
    },
    {
      id: "sum-diff",
      title: "합과 차의 곱",
      blocks: [
        {
          type: "text",
          md: "한 변이 $a$인 정사각형에서 한 변이 $b$인 정사각형을 잘라 냈어요. 남은 넓이는 $a^{2} - b^{2}$이에요. 남은 조각 하나를 옮겨 붙이면 어떤 모양이 될까요?",
        },
        {
          type: "widget",
          widget: "SquareDiffCutter",
          params: { a: 6, b: 2 },
          caption: "조각을 끝까지 옮기면 가로와 세로는 각각 얼마가 되나요?",
        },
        {
          type: "math",
          tex: "(a + b)(a - b) = a^{2} - b^{2}",
        },
        {
          type: "text",
          md: "타일로도 확인해 봐요. $(x + 3)(x - 3)$에서는 양수 막대와 음수 막대가 똑같이 3개씩 생겨요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 3, q: -3, minConst: -5, maxConst: 5 },
          caption: "x 막대의 합은 얼마인가요? 두 상수항을 (4, −4)로 바꿔도 그런가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x + 6)(x - 6)$을 전개했을 때 상수항은 무엇일까요?",
            answer: -36,
            hints: ["$(a + b)(a - b) = a^{2} - b^{2}$에서 $b$는 무엇인가요?"],
            explain: "$(x + 6)(x - 6) = x^{2} - 6^{2} = x^{2} - 36$이에요. $6x$와 $-6x$가 서로 지워져 $x$항이 없어요. 상수항은 $-36$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**합과 차의 곱은 제곱의 차**예요. $+ab$와 $-ab$가 서로 지워져서 가운데 항이 사라져요.",
        },
      ],
    },
    {
      id: "x-plus-a",
      title: "x의 계수가 1인 두 일차식의 곱",
      blocks: [
        {
          type: "text",
          md: "$(x + a)(x + b)$를 여러 가지로 바꿔 보세요. 상수항 하나를 음수로 하면 막대 일부가 빨갛게 변해요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { p: 4, q: -2, minConst: -5, maxConst: 5 },
          caption: "x 막대의 합과 1 타일의 합은 두 상수항으로 어떻게 정해지나요?",
        },
        {
          type: "math",
          tex: "(x + a)(x + b) = x^{2} + (a + b)x + ab",
        },
        {
          type: "text",
          md: "$x$의 계수는 두 상수항의 **합**, 상수항은 두 상수항의 **곱**이에요. 예를 들어 $(x + 4)(x - 2) = x^{2} + 2x - 8$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(x + 5)(x - 2)$를 전개하면 어느 것일까요?",
            choices: ["$x^{2} + 3x - 10$", "$x^{2} - 3x - 10$", "$x^{2} + 7x - 10$", "$x^{2} + 3x + 10$"],
            answer: 0,
            hints: ["두 상수항 5와 $-2$의 합과 곱을 구해요."],
            explain: "합은 $5 + (-2) = 3$, 곱은 $5 \\times (-2) = -10$이라 $x^{2} + 3x - 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$(x + a)(x + b)$를 전개하면 **$x$의 계수 = $a + b$, 상수항 = $ab$**예요. 이 관계를 거꾸로 쓰는 것이 곧 배울 인수분해예요.",
        },
      ],
    },
    {
      id: "ax-plus-b",
      title: "x의 계수가 1이 아닌 두 일차식의 곱",
      blocks: [
        {
          type: "text",
          md: "이번엔 $x$의 계수도 바꿀 수 있어요. $(2x + 1)(x + 3)$에는 $x^{2}$ 타일이 몇 개 들어가나요?",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { a: 2, p: 1, c: 1, q: 3, maxX: 3, minConst: -4, maxConst: 4 },
          caption: "가로로 누운 막대와 세로로 선 막대는 각각 몇 개인가요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (ax + b)(cx + d) \\\\ = acx^{2} + (ad + bc)x + bd \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(3x + 2)(x - 4)$를 전개했을 때 $x$의 계수는 무엇일까요?",
            answer: -10,
            hints: ["$x$가 나오는 곱은 $3x \\times (-4)$와 $2 \\times x$예요."],
            explain: "$(3x + 2)(x - 4) = 3x^{2} - 12x + 2x - 8 = 3x^{2} - 10x - 8$이에요. $x$의 계수는 $-10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(2x + 1)(x + 3)$을 $2x^{2} + 3$으로 쓰면 틀려요. 앞끼리, 뒤끼리만 곱하면 막대 조각 두 개를 빼먹어요. 곱은 언제나 **네 개**예요.",
        },
      ],
    },
    {
      id: "mental-math",
      title: "곱셈 공식으로 암산하기",
      blocks: [
        {
          type: "text",
          md: "$98 \\times 102$를 바로 계산할 수 있을까요? 98은 $100 - 2$, 102는 $100 + 2$예요. 합과 차의 곱이에요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 98 \\times 102 = (100 - 2)(100 + 2) \\\\ = 100^{2} - 2^{2} = 9996 \\end{gathered}",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 51^{2} = (50 + 1)^{2} \\\\ = 2500 + 100 + 1 = 2601 \\end{gathered}",
        },
        {
          type: "widget",
          widget: "SquareDiffCutter",
          params: { a: 7, b: 3 },
          caption: "a = 7, b = 3이면 49 − 9와 10 × 4가 같나요? 다른 수로도 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곱셈 공식을 이용해 $103 \\times 97$을 계산해 보세요.",
            answer: 9991,
            hints: ["103과 97은 어떤 수에서 똑같이 떨어져 있나요?"],
            explain: "$103 \\times 97 = (100 + 3)(100 - 3) = 100^{2} - 3^{2} = 10000 - 9 = 9991$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곱셈 공식은 문자식에만 쓰는 것이 아니에요. 수를 **기준이 되는 수 ± 조금**으로 바꾸면 큰 수의 곱셈과 제곱을 쉽게 계산할 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-square-not-sum",
      question: "(a + b)²은 왜 a² + b²이 아니에요?",
      answer: [
        {
          type: "text",
          md: "한 변이 $a + b$인 정사각형을 그려 보면 네 조각으로 나뉘어요. $a^{2}$, $b^{2}$ 말고도 가로 $a$, 세로 $b$인 직사각형이 **두 개** 더 있어요. 그래서 $(a + b)^{2} = a^{2} + 2ab + b^{2}$이에요.",
        },
        { type: "widget", widget: "QuadTileRectangle", params: { square: true, p: 2, minConst: 0, maxConst: 5 }, caption: "x² 옆과 아래의 막대 묶음은 각각 넓이가 얼마인가요?" },
      ],
      children: [
        {
          id: "why-square-power",
          question: "제곱은 그냥 각각 제곱하는 것 아니에요?",
          answer: [
            {
              type: "text",
              md: `**곱**은 각각 제곱해도 돼요. $(ab)^{2} = ab \\times ab = a^{2}b^{2}$이에요.

하지만 **합**은 달라요. $(a + b)^{2} = (a + b)(a + b)$라서 분배법칙으로 네 번 곱해야 해요. $ab$와 $ba$가 한 번씩 나오는 것이 $2ab$예요.`,
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-middle-vanish",
      question: "(a + b)(a − b)에서는 왜 가운데 항이 없어져요?",
      answer: [
        {
          type: "text",
          md: "네 번 곱하면 $a^{2} - ab + ab - b^{2}$이에요. $-ab$와 $+ab$는 크기가 같고 부호가 반대라서 더하면 0이에요. 타일로 보면 양수 막대와 음수 막대가 똑같은 수만큼 생겨서 서로 지워져요.",
        },
      ],
      children: [
        {
          id: "why-cancel",
          question: "크기가 같고 부호가 반대인 수를 더하면 왜 0이에요?",
          answer: [
            {
              type: "text",
              md: "수직선에서 $+3$은 오른쪽으로 3칸, $-3$은 왼쪽으로 3칸이에요. 둘을 이어서 가면 제자리로 돌아와요. 그래서 $3 + (-3) = 0$이에요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
    {
      id: "why-memorize",
      question: "곱셈 공식을 꼭 외워야 해요?",
      answer: [
        {
          type: "text",
          md: "곱셈 공식은 모두 분배법칙으로 전개한 결과를 정리해 둔 것이에요. 잊어버려도 네 조각을 곱해 더하면 언제나 같은 답이 나와요. 다만 자주 나오는 꼴을 알아 두면 계산이 빨라지고, 거꾸로 인수분해할 때 꼴을 알아보기 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-three-terms",
          question: "(a + b + c)²도 같은 방법으로 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 한 변이 $a + b + c$인 정사각형은 $3 \\times 3 = 9$조각으로 나뉘어요. 대각선에 $a^{2}$, $b^{2}$, $c^{2}$이 있고, 나머지 여섯 조각은 $ab$, $bc$, $ca$가 두 개씩이에요.",
            },
            { type: "math", tex: "\\begin{gathered} (a + b + c)^{2} \\\\ = a^{2} + b^{2} + c^{2} \\\\ + 2ab + 2bc + 2ca \\end{gathered}" },
          ],
          leadsTo: "m2-polynomial-operations",
        },
      ],
    },
    {
      id: "why-negative-tile",
      question: "음수 막대끼리 만나면 왜 양수 타일이 돼요?",
      answer: [
        {
          type: "text",
          md: "칸의 넓이는 가로 조각과 세로 조각을 곱한 값이에요. $(x - 3)^{2}$의 모서리 칸은 $(-1) \\times (-1) = 1$이라서 양수 타일이에요. 실제로 $(x - 3)^{2} = x^{2} - 6x + 9$에서 상수항 9는 양수예요.",
        },
      ],
      children: [
        {
          id: "why-neg-neg",
          question: "음수 곱하기 음수는 왜 양수예요?",
          answer: [
            {
              type: "text",
              md: "$(-3) \\times 2 = -6$, $(-3) \\times 1 = -3$, $(-3) \\times 0 = 0$처럼 곱하는 수가 1 줄 때마다 결과가 3씩 커져요. 이 규칙을 이어 가면 $(-3) \\times (-1) = 3$이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "expand-warmup",
      title: "전개 몸풀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(x + 7)(x - 3)$을 전개했을 때 $x$의 계수는 무엇일까요?",
        answer: 4,
        hints: ["$(x + a)(x + b)$에서 $x$의 계수는 $a + b$예요."],
        explain: "$(x + 7)(x - 3) = x^{2} - 3x + 7x - 21 = x^{2} + 4x - 21$이에요. $x$의 계수는 $7 + (-3) = 4$예요.",
      },
    },
    {
      id: "square-warmup",
      title: "차의 제곱",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$(3x - 2)^{2}$을 전개하면 어느 것일까요?",
        choices: ["$9x^{2} - 12x + 4$", "$9x^{2} + 4$", "$9x^{2} - 6x + 4$", "$3x^{2} - 12x + 4$"],
        answer: 0,
        hints: ["$(a - b)^{2} = a^{2} - 2ab + b^{2}$에서 $a = 3x$, $b = 2$예요.", "$a^{2} = (3x)^{2}$은 $3x^{2}$이 아니에요."],
        explain: "$(3x)^{2} - 2 \\times 3x \\times 2 + 2^{2} = 9x^{2} - 12x + 4$예요.",
      },
    },
    {
      id: "vanishing-bars",
      title: "막대가 사라지는 직사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 변의 상수항을 정해서 전개식이 $x^{2} - 16$이 되는 직사각형을 만들어 보세요. $x$ 막대가 하나도 남지 않아야 해요.",
        widget: "QuadTileRectangle",
        params: { p: 1, q: 1, minConst: -5, maxConst: 5, target: [1, 0, -16] },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.coefs[0] === 1 && t.coefs[1] === 0 && t.coefs[2] === -16;
        },
        hints: ["$x$ 막대의 합이 0이 되려면 두 상수항은 어떤 관계여야 하나요?", "곱해서 $-16$이 되고 더해서 0이 되는 두 수를 찾아요."],
        explain: "$(x + 4)(x - 4) = x^{2} - 16$이에요. 양수 막대 4개와 음수 막대 4개가 서로 지워져요.",
      },
    },
    {
      id: "sum-of-squares",
      title: "합과 곱으로 제곱의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$a + b = 5$, $ab = 3$일 때 $a^{2} + b^{2}$의 값을 구해 보세요.",
        answer: 19,
        hints: ["$(a + b)^{2}$을 전개하면 $a^{2} + b^{2}$ 말고 무엇이 더 있나요?"],
        explain: "$(a + b)^{2} = a^{2} + 2ab + b^{2}$이라서 $a^{2} + b^{2} = (a + b)^{2} - 2ab = 25 - 6 = 19$예요.",
      },
    },
    {
      id: "big-product",
      title: "아주 큰 곱",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "곱셈 공식을 이용해 $99 \\times 101 \\times 10001$을 계산해 보세요.",
        answer: 99999999,
        hints: ["$99 \\times 101$을 먼저 합과 차의 곱으로 계산해요.", "$99 \\times 101 = 10000 - 1$이에요. 이것과 $10001$도 합과 차의 곱이에요."],
        explain: "$99 \\times 101 = (100 - 1)(100 + 1) = 10000 - 1$이에요. 다시 $(10000 - 1)(10000 + 1) = 10000^{2} - 1 = 100000000 - 1 = 99999999$예요.",
      },
    },
    {
      id: "four-factors",
      title: "네 제곱까지",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$(x + 1)(x - 1)(x^{2} + 1)$을 전개하면 어느 것일까요?",
        choices: ["$x^{4} - 1$", "$x^{4} + 1$", "$x^{4} - 2x^{2} + 1$", "$x^{3} - 1$"],
        answer: 0,
        hints: ["앞의 두 괄호를 먼저 곱하면 무엇이 되나요?", "$(x^{2} - 1)(x^{2} + 1)$도 합과 차의 곱이에요."],
        explain: "$(x + 1)(x - 1) = x^{2} - 1$이고, $(x^{2} - 1)(x^{2} + 1) = (x^{2})^{2} - 1^{2} = x^{4} - 1$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "doyun", text: "처음 $x^2$에 오른쪽 띠 $2x$, 아래 띠 $3x$, 모서리 6까지 네\u00a0조각이야." },
        { who: "junho", text: "난 모서리만 세고 띠 두 개를 빼먹었네!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "proud", pose: "point" }],
      prop: { item: "paper", label: "$x^2 + 3x + 2x + 6$" },
      lines: [
        { who: "harin", text: "다 더하면 $x^2 + 5x + 6$이네." },
        { who: "junho", text: "한쪽의 각 항을 다른 쪽의 각 항에 모두 곱해야 하는구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3GardenExpand" },
    tex: "\\begin{gathered} (a + b)(c + d) \\\\ = ac + ad + bc + bd \\end{gathered}",
    line: "한쪽의 각 항을 다른 쪽의 각 항에 모두 곱해요. 곱셈 공식은 모두 여기서 나와요.",
  },
};

export default lesson;
