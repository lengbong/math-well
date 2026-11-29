/**
 * 다항식의 연산(고1, 공통수학1).
 * 내림차순 정리와 덧셈·뺄셈(PolyTermMerger), 곱셈과 곱셈 공식(QuadTileRectangle로 되짚기),
 * 나눗셈은 PolyLongDivisionBoard(세로셈: 몫의 항을 골라 최고차항을 하나씩 없앤다)로 A = BQ + R까지.
 * 마지막에 '계수만 보기'로 조립제법의 밑그림을 보여 준다. 조립제법 자체와 나머지정리는 h1-remainder-theorem에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { PolyLongDivisionState } from "@/widgets/PolyLongDivisionBoard";

const board = (s: unknown): PolyLongDivisionState | null =>
  s && typeof s === "object" && "quotient" in s && "done" in s ? (s as PolyLongDivisionState) : null;
const finished = (s: unknown) => !!board(s)?.done;

const lesson: Lesson = {
  conceptId: "h1-polynomial-operations",

  hook: {
    title: "타일 한 장이 남아요",
    md: `$17 \\div 5$는 딱 떨어지지 않아요. 그래서 $17 = 5 \\times 3 + 2$처럼 **몫과 나머지**로 써요.

식도 그럴까요? 가로가 $x + 2$로 정해진 직사각형을 $x^{2} + 5x + 7$의 타일로 채워 보세요. 세로를 아무리 바꿔도 1 타일 하나가 맞지 않아요. 이 남는 타일을 식으로는 어떻게 쓰면 좋을까요?`,
    widget: { widget: "QuadTileRectangle", params: { p: 2, q: 1, minConst: 0, maxConst: 6, target: [1, 5, 7], lock: ["p"] } },
  },

  steps: [
    {
      id: "arrange",
      title: "차수 순서로 줄 세우기",
      blocks: [
        {
          type: "text",
          md: "$3x - 2x^{3} + 5 + x^{2}$처럼 뒤섞인 식은 계산하기 불편해요. 차수가 높은 항부터 쓰면 $-2x^{3} + x^{2} + 3x + 5$예요. 이것을 **내림차순**으로 정리한다고 해요. 낮은 항부터 쓰면 **오름차순**이에요.",
        },
        {
          type: "text",
          md: "덧셈과 뺄셈은 중학교 때와 같아요. 괄호를 풀고 **동류항끼리** 모아요. 아래에서 $(x^{3} - 2x^{2} + 4) - (2x^{2} + 3x - 1)$을 정리해 보세요.",
        },
        {
          type: "widget",
          widget: "PolyTermMerger",
          params: { expr: "(x^3-2x^2+4)-(2x^2+3x-1)" },
          caption: "빼는 식의 괄호를 풀면 안쪽 항의 부호가 어떻게 되나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (x^{3} - 2x^{2} + 4) - (2x^{2} + 3x - 1) \\\\ = x^{3} - 4x^{2} - 3x + 5 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = x^{3} - 2x^{2} + 4$, $B = 2x^{2} + 3x - 1$일 때, $A - 2B$를 정리하면 $x^{2}$의 계수는 얼마일까요?",
            answer: -6,
            hints: ["먼저 $2B = 4x^{2} + 6x - 2$를 구해요.", "$x^{2}$항만 모으면 $-2x^{2} - 4x^{2}$이에요."],
            explain: "$A - 2B = x^{3} - 2x^{2} + 4 - 4x^{2} - 6x + 2 = x^{3} - 6x^{2} - 6x + 6$이에요. $x^{2}$의 계수는 $-6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다항식은 **한 문자에 대하여 내림차순**으로 정리해 두고, 같은 차수끼리 계산해요. 수를 일의 자리, 십의 자리끼리 맞춰 계산하는 것과 같아요.",
        },
      ],
    },
    {
      id: "multiply",
      title: "모든 항이 한 번씩 만나요",
      blocks: [
        {
          type: "text",
          md: "$(2x + 1)(x + 3)$은 직사각형의 넓이였어요. 가로의 조각마다 세로의 조각을 **빠짐없이** 만나게 했어요.",
        },
        {
          type: "widget",
          widget: "QuadTileRectangle",
          params: { a: 2, p: 1, c: 1, q: 3, maxX: 3, minConst: 0, maxConst: 5 },
          caption: "가로 2조각 종류 × 세로 2조각 종류, 칸의 종류는 모두 몇 가지인가요?",
        },
        {
          type: "text",
          md: "항이 늘어나도 똑같아요. 분배법칙으로 한 항씩 곱한 뒤 동류항을 정리해요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (x + 2)&(x^{2} - 3x + 1) \\\\ &= x^{3} - 3x^{2} + x \\\\ &\\quad + 2x^{2} - 6x + 2 \\\\ &= x^{3} - x^{2} - 5x + 2 \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x^{2} + 2x - 1)(x - 3)$을 전개했을 때 $x$의 계수는 얼마일까요?",
            answer: -7,
            hints: ["전부 전개하지 않아도 돼요. 곱해서 $x$가 되는 짝만 찾아요.", "$2x \\times (-3)$과 $(-1) \\times x$예요."],
            explain: "$x$항은 $2x \\times (-3) = -6x$와 $(-1) \\times x = -x$에서만 나와요. 합하면 $-7x$라서 계수는 $-7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "항이 2개인 식과 3개인 식을 곱하면 곱이 $2 \\times 3 = 6$개 나와요. 하나라도 빠뜨리지 않았는지 개수로 확인해요.",
        },
      ],
    },
    {
      id: "formulas",
      title: "자주 쓰는 곱셈 공식",
      blocks: [
        {
          type: "text",
          md: "$(a + b)^{3}$은 $(a + b)(a + b)^{2}$이에요. 이미 아는 $(a + b)^{2} = a^{2} + 2ab + b^{2}$에 $(a + b)$를 한 번 더 곱하면 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (a + b)^{3} &= (a + b)(a^{2} + 2ab + b^{2}) \\\\ &= a^{3} + 3a^{2}b + 3ab^{2} + b^{3} \\end{aligned}",
        },
        {
          type: "reveal",
          label: "곱셈 공식 모아 보기",
          blocks: [
            {
              type: "math",
              tex: "\\begin{gathered} (a + b + c)^{2} = a^{2} + b^{2} + c^{2} \\\\ + 2ab + 2bc + 2ca \\end{gathered}",
            },
            {
              type: "math",
              tex: "\\begin{gathered} (a + b)^{3} = a^{3} + 3a^{2}b + 3ab^{2} + b^{3} \\\\ (a - b)^{3} = a^{3} - 3a^{2}b + 3ab^{2} - b^{3} \\end{gathered}",
            },
            {
              type: "math",
              tex: "\\begin{gathered} (a + b)(a^{2} - ab + b^{2}) = a^{3} + b^{3} \\\\ (a - b)(a^{2} + ab + b^{2}) = a^{3} - b^{3} \\end{gathered}",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(2x - 1)^{3}$을 전개했을 때 $x^{2}$의 계수는 얼마일까요?",
            answer: -12,
            hints: ["$(a - b)^{3}$에서 $a = 2x$, $b = 1$이에요.", "$x^{2}$이 나오는 항은 $-3a^{2}b$예요."],
            explain: "$-3a^{2}b = -3 \\times (2x)^{2} \\times 1 = -12x^{2}$이에요. 전체는 $8x^{3} - 12x^{2} + 6x - 1$이에요.",
          },
        },
        {
          type: "text",
          md: "공식을 조금 바꾸면 합과 곱만으로 값을 구할 수 있어요. $(a + b)^{3} = a^{3} + b^{3} + 3ab(a + b)$이니까 $a^{3} + b^{3} = (a + b)^{3} - 3ab(a + b)$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$a + b = 3$, $ab = 1$일 때 $a^{3} + b^{3}$의 값은 얼마일까요?",
            answer: 18,
            hints: ["$a^{3} + b^{3} = (a + b)^{3} - 3ab(a + b)$에 넣어요."],
            explain: "$3^{3} - 3 \\times 1 \\times 3 = 27 - 9 = 18$이에요. $a$, $b$를 따로 구하지 않아도 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(a + b)^{3}$을 $a^{3} + b^{3}$으로 쓰면 틀려요. $a = b = 1$을 넣어 보면 $2^{3} = 8$인데 $1 + 1 = 2$예요. 가운데 $3a^{2}b + 3ab^{2}$이 빠졌어요.",
        },
      ],
    },
    {
      id: "long-division",
      title: "식을 세로로 나누기",
      blocks: [
        {
          type: "text",
          md: "처음의 타일 문제를 식으로 풀어요. $x^{2} + 5x + 7$을 $x + 2$로 나눠요. 수의 세로 나눗셈처럼, **맨 앞 항부터 하나씩 없애는** 것이 전부예요.",
        },
        {
          type: "widget",
          widget: "PolyLongDivisionBoard",
          params: { dividend: [1, 5, 7], divisor: [1, 2], lock: ["coefOnly"] },
          caption: "x²을 없애려면 x + 2에 무엇을 곱해서 빼야 하나요? 그다음에는요?",
        },
        {
          type: "math",
          tex: "x^{2} + 5x + 7 = (x + 2)(x + 3) + 1",
        },
        {
          type: "text",
          md: "몫은 $x + 3$, 나머지는 $1$이에요. 남던 타일 한 장이 바로 이 나머지예요. 이제 삼차식 $2x^{3} + 3x^{2} - 4x + 5$를 $x - 2$로 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "PolyLongDivisionBoard",
          params: { dividend: [2, 3, -4, 5], divisor: [1, -2], lock: ["coefOnly"] },
          caption: "한 자리 내려갈 때마다 남은 식의 차수는 어떻게 변하나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2x^{3} + 3x^{2} - 4x + 5$를 $x - 2$로 나눈 나머지는 얼마일까요?",
            answer: 25,
            hints: ["위의 판에서 끝까지 내려 써 보세요.", "몫은 $2x^{2} + 7x + 10$이에요."],
            explain: "$(x - 2)(2x^{2} + 7x + 10) = 2x^{3} + 3x^{2} - 4x - 20$이에요. 여기에 25를 더해야 처음 식이 되니까 나머지는 25예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다항식 $A$를 다항식 $B$로 나눈 몫이 $Q$, 나머지가 $R$이면 $A = BQ + R$이에요. 이때 **$R$의 차수는 $B$의 차수보다 낮아요.** $R = 0$이면 $A$는 $B$로 **나누어떨어진다**고 해요.",
        },
      ],
    },
    {
      id: "gaps",
      title: "빈 자리와 이차식으로 나누기",
      blocks: [
        {
          type: "text",
          md: "$2x^{3} - 3x + 4$에는 $x^{2}$항이 없어요. 세로셈에서는 그 자리를 **비워 두고** 자리를 맞춰요. 이번에는 이차식 $x^{2} + x - 1$로 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "PolyLongDivisionBoard",
          params: { dividend: [2, 0, -3, 4], divisor: [1, 1, -1], lock: ["coefOnly"] },
          caption: "언제 멈추나요? 남은 식의 차수와 나누는 식의 차수를 견줘 보세요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 2x^{3} - 3x + 4 \\\\ = (x^{2} + x - 1)(2x - 2) + x + 2 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "어떤 다항식을 이차식으로 나누었어요. 나머지가 될 수 **없는** 것은 어느 것일까요?",
            choices: ["$x^{2} + 1$", "$3x - 2$", "$5$", "$0$"],
            answer: 0,
            hints: ["나머지의 차수는 나누는 식의 차수보다 낮아야 해요."],
            explain: "이차식으로 나누면 나머지는 일차식이거나 상수예요. $x^{2} + 1$은 이차식이라 한 번 더 나눌 수 있어요. 아직 덜 나눈 거예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "빈 자리를 건너뛰고 붙여 쓰면 차수가 다른 항끼리 빼게 돼요. 없는 항은 $0x^{2}$이 있다고 생각하고 자리를 남겨요.",
        },
      ],
    },
    {
      id: "coef-only",
      title: "계수만 써도 될까",
      blocks: [
        {
          type: "text",
          md: "세로셈을 잘 보면 $x^{3}$, $x^{2}$ 같은 문자는 **자리**만 알려 줘요. 실제로 계산되는 것은 계수예요. 아래 판은 문자를 지우고 계수만 남겼어요. $x^{3} - 2x^{2} - 5x + 6$을 $x - 3$으로 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "PolyLongDivisionBoard",
          params: { dividend: [1, -2, -5, 6], divisor: [1, -3], coefOnly: true },
          caption: "'계수만 보기'를 껐다 켜며 견줘 보세요. 달라지는 계산이 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x^{3} - 2x^{2} - 5x + 6$을 $x - 3$으로 나눈 결과로 알맞은 것은 어느 것일까요?",
            choices: [
              "몫 $x^{2} + x - 2$, 나머지 $0$",
              "몫 $x^{2} - 5x + 10$, 나머지 $-24$",
              "몫 $x^{2} + x - 2$, 나머지 $12$",
              "몫 $x^{2} - x - 2$, 나머지 $0$",
            ],
            answer: 0,
            hints: ["판에서 아래 줄에 남는 수를 차례로 읽어요."],
            explain: "몫의 계수는 1, 1, $-2$이고 마지막에 0이 남아요. $(x - 3)(x^{2} + x - 2) = x^{3} - 2x^{2} - 5x + 6$으로 나누어떨어져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "자리만 잘 맞추면 계수만으로 나눌 수 있어요. 일차식 $x - a$로 나눌 때 이것을 더 줄여 쓴 방법이 **조립제법**이에요. 다음 레슨에서 배워요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-remainder-degree",
      question: "왜 나머지의 차수는 나누는 식보다 낮아야 해요?",
      answer: [
        {
          type: "text",
          md: "남은 식의 차수가 나누는 식과 같거나 높으면, 맨 앞 항을 한 번 더 없앨 수 있어요. 아직 **덜 나눈** 상태예요. 더는 없앨 수 없을 때, 곧 차수가 더 낮아졌을 때가 끝이에요.",
        },
        {
          type: "widget",
          widget: "PolyLongDivisionBoard",
          params: { dividend: [1, 3, -2, 4], divisor: [1, 0, 1], lock: ["coefOnly"] },
          caption: "x² + 1로 나눠 보세요. 남은 식이 일차식이 되면 더 내려갈 수 있나요?",
        },
      ],
      children: [
        {
          id: "why-number-remainder",
          question: "수의 나눗셈과 어떻게 닮았어요?",
          answer: [
            {
              type: "text",
              md: "$17 \\div 5$에서 나머지를 7이라고 하면 5를 한 번 더 뺄 수 있어요. 그래서 나머지는 나누는 수보다 **작아야** 해요. 수에서는 크기를, 다항식에서는 **차수**를 견줘요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
        {
          id: "why-unique",
          question: "몫과 나머지는 하나로만 정해져요?",
          answer: [
            {
              type: "text",
              md: "네. $A = BQ + R = BQ' + R'$이라고 해 봐요. 그러면 $B(Q - Q') = R' - R$이에요. $Q \\neq Q'$이면 좌변의 차수는 $B$의 차수 이상인데, 우변은 $B$보다 차수가 낮아요. 그럴 수는 없으니 $Q = Q'$이고 $R = R'$이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-descending",
      question: "왜 꼭 내림차순으로 정리해요?",
      answer: [
        {
          type: "text",
          md: "수 $235$는 $2 \\times 10^{2} + 3 \\times 10 + 5$예요. 큰 자리부터 쓰기 때문에 자리끼리 맞춰 계산할 수 있어요. 다항식 $2x^{2} + 3x + 5$도 같은 모양이에요. 차수 순서로 써야 같은 차수끼리 줄이 맞아요.",
        },
      ],
      children: [
        {
          id: "why-like-number",
          question: "정말 다항식이 수처럼 계산돼요?",
          answer: [
            {
              type: "text",
              md: "$(x + 2)(x + 3) = x^{2} + 5x + 6$에 $x = 10$을 넣어 보세요. $12 \\times 13 = 156$이에요. 다항식의 계산은 수의 계산에서 10 자리에 $x$를 둔 거예요. 다만 다항식에는 받아올림이 없어요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-cube",
      question: "(a + b)³의 3a²b에서 3은 어디서 와요?",
      answer: [
        {
          type: "text",
          md: "$(a + b)(a + b)(a + b)$를 전개하면, 괄호 세 개에서 $a$나 $b$를 하나씩 골라 곱한 것들이 나와요. $a^{2}b$는 $b$를 **어느 괄호에서 고르는지**에 따라 세 번 나와요. 그래서 $3a^{2}b$예요.",
        },
      ],
      children: [
        {
          id: "why-not-termwise",
          question: "지수를 그냥 나눠 주면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$(ab)^{3} = a^{3}b^{3}$은 곱이라서 돼요. 하지만 덧셈은 달라요. $(a + b)^{2}$도 $a^{2} + b^{2}$이 아니라 가운데 $2ab$가 있었어요. 정사각형을 그려 보면 모서리의 정사각형 두 개 말고 직사각형 두 개가 더 있어요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-not-fraction",
      question: "나눗셈을 그냥 분수로 쓰면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "쓸 수는 있어요. 하지만 분수 꼴은 더 이상 다항식이 아니에요. $A = BQ + R$로 쓰면 **곱셈과 덧셈만으로** 된 등식이라, $x$에 어떤 수든 마음 놓고 넣을 수 있어요. 다음 레슨의 나머지정리가 이 등식에서 나와요.",
        },
      ],
      children: [
        {
          id: "why-monomial-division",
          question: "중학교 때는 나머지 없이 나눴잖아요?",
          answer: [
            {
              type: "text",
              md: "그때는 $(6x^{2} + 4x) \\div 2x$처럼 **단항식**으로 나누어떨어지는 경우만 다뤘어요. 다항식으로 나누면 딱 떨어지지 않을 때가 많아요. 그래서 몫과 나머지가 필요해요.",
            },
          ],
          leadsTo: "m2-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "add-warmup",
      title: "동류항 몸풀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(x^{2} + 3x - 2) + (2x^{2} - 5x + 4)$를 정리했을 때 $x$의 계수는 얼마일까요?",
        answer: -2,
        hints: ["$x$항끼리만 모아요."],
        explain: "$3x - 5x = -2x$예요. 전체는 $3x^{2} - 2x + 2$예요.",
      },
    },
    {
      id: "cube-sum-warmup",
      title: "깔끔하게 사라지는 곱",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$(x + 1)(x^{2} - x + 1)$을 전개하면 어느 것일까요?",
        choices: ["$x^{3} + 1$", "$x^{3} - 1$", "$x^{3} + 2x^{2} + 2x + 1$", "$x^{3} + x^{2} + x + 1$"],
        answer: 0,
        hints: ["여섯 개의 곱을 모두 쓰고 동류항을 지워 봐요."],
        explain: "$x^{3} - x^{2} + x + x^{2} - x + 1 = x^{3} + 1$이에요. $(a + b)(a^{2} - ab + b^{2}) = a^{3} + b^{3}$에서 $a = x$, $b = 1$인 경우예요.",
      },
    },
    {
      id: "divide-linear",
      title: "세로셈 끝까지",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^{3} + 2x^{2} - 5x + 3$을 $x + 3$으로 끝까지 나누어 몫과 나머지를 구해 보세요.",
        widget: "PolyLongDivisionBoard",
        params: { dividend: [1, 2, -5, 3], divisor: [1, 3], lock: ["coefOnly"] },
        goal: finished,
        hints: ["맨 앞 항 $x^{3}$을 없애려면 $x + 3$에 $x^{2}$을 곱해요.", "빼고 나면 $-x^{2}$이 맨 앞에 와요. 이번에는 음수를 곱해야 해요."],
        explain: "몫은 $x^{2} - x - 2$, 나머지는 9예요. $(x + 3)(x^{2} - x - 2) + 9 = x^{3} + 2x^{2} - 5x + 3$으로 확인돼요.",
      },
    },
    {
      id: "cube-from-sum",
      title: "합과 곱만 알 때",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$a + b = 4$, $ab = 2$일 때 $a^{3} + b^{3}$의 값은 얼마일까요?",
        answer: 40,
        hints: ["$(a + b)^{3}$을 전개한 식에서 $a^{3} + b^{3}$만 남겨 봐요.", "$a^{3} + b^{3} = (a + b)^{3} - 3ab(a + b)$예요."],
        explain: "$4^{3} - 3 \\times 2 \\times 4 = 64 - 24 = 40$이에요.",
      },
    },
    {
      id: "divide-quadratic",
      title: "빈 자리가 많은 나눗셈",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^{4} + x^{2} + 1$을 $x^{2} + x + 1$로 끝까지 나눠 보세요. 빈 자리에 주의해요.",
        widget: "PolyLongDivisionBoard",
        params: { dividend: [1, 0, 1, 0, 1], divisor: [1, 1, 1], lock: ["coefOnly"] },
        goal: finished,
        hints: ["$x^{4}$을 없애려면 $x^{2}$을 곱해요. 빼고 나면 $-x^{3}$이 생겨요.", "몫의 $x$의 계수는 음수예요."],
        explain: "몫은 $x^{2} - x + 1$, 나머지는 0이에요. 그래서 $x^{4} + x^{2} + 1 = (x^{2} + x + 1)(x^{2} - x + 1)$로 나누어떨어져요.",
      },
    },
    {
      id: "divisible-ab",
      title: "나누어떨어지게 하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x^{3} + ax + b$가 $x^{2} + x - 2$로 나누어떨어져요. 이때 $a - b$의 값은 얼마일까요?",
        answer: -5,
        hints: [
          "$x^{2}$항의 자리를 비워 두고 세로셈을 해요. 몫의 첫 항은 $x$예요.",
          "한 번 빼면 $-x^{2} + (a + 2)x + b$가 남아요. 몫의 다음 항은 $-1$이에요.",
          "나머지 $(a + 3)x + (b - 2)$가 0이 되어야 해요.",
        ],
        explain: "세로셈을 하면 몫은 $x - 1$, 나머지는 $(a + 3)x + (b - 2)$예요. 나누어떨어지려면 $a = -3$, $b = 2$라서 $a - b = -5$예요. 실제로 $(x^{2} + x - 2)(x - 1) = x^{3} - 3x + 2$예요.",
      },
    },
  ],
};

export default lesson;
