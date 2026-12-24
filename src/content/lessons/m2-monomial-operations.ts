/**
 * 단항식의 곱셈과 나눗셈(중2).
 * MonomialAreaModel로 2a × 3b = 6ab를 칸 수로 세어 '계수끼리, 문자끼리'를 보고,
 * MonomialCancelBoard로 나눗셈을 분수로 놓고 약분한다. 역수를 곱하는 방법과 섞인 계산의 순서까지.
 */
import type { Lesson } from "@/content/types";
import type { MonomialAreaModelState } from "@/widgets/MonomialAreaModel";
import type { MonomialCancelBoardState } from "@/widgets/MonomialCancelBoard";

const area = (s: unknown): MonomialAreaModelState | null =>
  s && typeof s === "object" && "areas" in s && "coefs" in s ? (s as MonomialAreaModelState) : null;
const cancel = (s: unknown): MonomialCancelBoardState | null =>
  s && typeof s === "object" && "coefDone" in s && "done" in s ? (s as MonomialCancelBoardState) : null;

const lesson: Lesson = {
  conceptId: "m2-monomial-operations",

  hook: {
    title: "타일 몇 장이 필요할까",
    comic: [
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "neutral" }],
        prop: { item: "paper", label: "가로 $2a$, 세로 $3b$" },
        lines: [
          { who: "doyun", text: "가로\u00a0$a$, 세로\u00a0$b$인 타일을 가로로 2장, 세로로 3장 깔고 있어." },
          { who: "junho", text: "바닥 넓이는 타일 한\u00a0장 $ab$의 몇\u00a0배가 될까?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "$2a$랑 $3b$니까 $2 + 3$, 5배지!" },
          { who: "doyun", text: "어? 난 타일 5장 들고 왔는데 한 자리가 비어." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "junho", mood: "worried" }],
        lines: [
          { who: "minseo", text: "$2a \\times 3b$는 $ab$의 몇\u00a0배가 되는 걸까?" },
        ],
      },
    ],
    md: "아래에서 가로와 세로의 계수를 바꾸며 $ab$ 칸이 몇 개인지 세어 보세요.",
    widget: { widget: "MonomialAreaModel", params: { w: 2, wv: "a", terms: [[3, "b"]] } },
  },

  steps: [
    {
      id: "area",
      title: "계수는 계수끼리, 문자는 문자끼리",
      blocks: [
        {
          type: "text",
          md: "가로 $2a$, 세로 $3b$인 직사각형에는 $ab$ 칸이 몇 개 있나요? 계수를 바꿔 가며 칸의 수가 어떻게 정해지는지 찾아보세요.",
        },
        {
          type: "widget",
          widget: "MonomialAreaModel",
          params: { w: 2, wv: "a", terms: [[3, "b"]] },
          caption: "칸의 수는 두 계수로 어떻게 계산되나요?",
        },
        {
          type: "anim",
          anim: "M2TileFloor",
          caption: "타일을 세는 셈과 식의 곱셈이 어떻게 맞아떨어지는지 지켜보세요.",
        },
        {
          type: "check",
          key: "area.3",
          question: {
            kind: "numeric",
            prompt: "$4a \\times 5b = \\square\\, ab$에서 $\\square$에 알맞은 수는 무엇일까요?",
            answer: 20,
            hints: ["가로로 4칸, 세로로 5줄인 직사각형을 떠올려 보세요."],
            explain: "계수끼리 곱하면 $4 \\times 5 = 20$, 문자끼리 곱하면 $a \\times b = ab$예요. $20ab$예요.",
          },
        },
        {
          type: "text",
          md: "그림 속 셈을 식으로 쓰면 이래요.",
        },
        {
          type: "math",
          tex: "2a \\times 3b = 2 \\times a \\times 3 \\times b = (2 \\times 3) \\times (a \\times b) = 6ab",
        },
        {
          type: "callout",
          tone: "idea",
          md: "단항식의 곱셈은 **계수는 계수끼리, 문자는 문자끼리** 곱해요. 곱셈은 순서를 바꾸거나 묶는 자리를 바꿔도 결과가 같기 때문이에요.",
        },
      ],
    },
    {
      id: "same-letter",
      title: "같은 문자를 곱하면 지수법칙",
      blocks: [
        {
          type: "text",
          md: "이번에는 가로와 세로에 **같은 문자**가 있어요. $2x \\times 3x$의 칸 하나는 어떤 모양이고, 넓이는 무엇인가요?",
        },
        {
          type: "widget",
          widget: "MonomialAreaModel",
          params: { w: 2, wv: "x", terms: [[3, "x"]] },
          caption: "칸 하나의 넓이는 x가 아니라 무엇인가요?",
        },
        {
          type: "text",
          md: "같은 문자끼리의 곱은 지수법칙으로 계산해요. 거듭제곱이 있으면 그것부터 계산하고, 부호를 먼저 정하면 실수가 줄어요.",
        },
        {
          type: "math",
          tex: "3x^{2} \\times 2x^{3} = 6x^{5} \\qquad (-2a)^{3} \\times a^{2} = -8a^{3} \\times a^{2} = -8a^{5}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(-2x^{2}y) \\times 3xy^{3}$을 계산하면 어느 것일까요?",
            choices: ["$-6x^{2}y^{3}$", "$-6x^{3}y^{4}$", "$6x^{3}y^{4}$", "$-5x^{3}y^{4}$"],
            answer: 1,
            hints: ["부호, 계수, $x$, $y$의 순서로 따로따로 계산해요.", "$x^{2} \\times x = x^{3}$, $y \\times y^{3} = y^{4}$"],
            explain: "계수는 $(-2) \\times 3 = -6$, $x$는 $x^{2} \\times x = x^{3}$, $y$는 $y \\times y^{3} = y^{4}$이에요. $-6x^{3}y^{4}$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2x \\times 3x$를 $6x$라고 하면 틀려요. $x \\times x = x^{2}$이라서 $6x^{2}$이에요. 또 $(-3a)^{2} = 9a^{2}$이지만 $-3a^{2}$은 $a$만 제곱한 것이라 서로 달라요.",
        },
      ],
    },
    {
      id: "division",
      title: "나눗셈은 분수로 놓고 약분",
      blocks: [
        {
          type: "text",
          md: "$12x^{3}y^{2} \\div 4xy$를 분수로 쓰면 위아래에 같은 것이 보여요. 수 카드와 문자 카드를 눌러 약분해 보세요.",
        },
        {
          type: "widget",
          widget: "MonomialCancelBoard",
          params: { tc: 12, tx: 3, ty: 2, bc: 4, bx: 1, by: 1 },
          caption: "수는 무엇으로 나누어졌나요? x와 y는 각각 몇 개씩 남았나요?",
        },
        {
          type: "math",
          tex: "12x^{3}y^{2} \\div 4xy = \\frac{12x^{3}y^{2}}{4xy} = 3x^{2}y",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$8a^{3}b \\div 2ab = \\square\\, a^{2}$에서 $\\square$에 알맞은 수는 무엇일까요?",
            answer: 4,
            hints: ["분수 $\\dfrac{8a^{3}b}{2ab}$로 쓰고 계수부터 약분해요."],
            explain: "계수는 $8 \\div 2 = 4$, $a^{3} \\div a = a^{2}$, $b \\div b = 1$이에요. $4a^{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "단항식의 나눗셈은 **분수 꼴로 바꾸어** 계수는 계수끼리, 같은 문자는 같은 문자끼리 약분해요. 나누는 식의 문자는 0이 아니라고 약속해요.",
        },
      ],
    },
    {
      id: "reciprocal",
      title: "분수가 있으면 역수를 곱해요",
      blocks: [
        {
          type: "text",
          md: `나누는 식에 분수가 있으면 분수 꼴로 쓰기가 번거로워요. 이럴 때는 나눗셈을 **역수의 곱셈**으로 바꿔요.

$\\dfrac{3}{2}x$는 $\\dfrac{3x}{2}$와 같아요. 그래서 역수는 $\\dfrac{2}{3x}$예요.`,
        },
        {
          type: "math",
          tex: "6x^{2} \\div \\frac{3}{2}x = 6x^{2} \\times \\frac{2}{3x} = \\frac{12x^{2}}{3x} = 4x",
        },
        {
          type: "widget",
          widget: "MonomialCancelBoard",
          params: { tc: 12, tx: 2, ty: 0, bc: 3, bx: 1, by: 0 },
          caption: "역수를 곱한 뒤의 분수예요. 약분해서 4x가 되는지 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$4a^{2} \\div \\dfrac{2}{3}a$를 계산하면 어느 것일까요?",
            choices: ["$6a$", "$\\dfrac{8}{3}a$", "$6a^{3}$", "$\\dfrac{8}{3}a^{3}$"],
            answer: 0,
            hints: ["$\\dfrac{2}{3}a = \\dfrac{2a}{3}$의 역수는 무엇인가요?", "$4a^{2} \\times \\dfrac{3}{2a}$를 계산해요."],
            explain: "$4a^{2} \\times \\dfrac{3}{2a} = \\dfrac{12a^{2}}{2a} = 6a$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\dfrac{3}{2}x$의 역수를 $\\dfrac{2}{3}x$라고 하면 틀려요. 문자 $x$도 분모로 내려가야 해요. $\\dfrac{3x}{2} \\times \\dfrac{2}{3x} = 1$이 되는지 확인해 보세요.",
        },
      ],
    },
    {
      id: "mixed",
      title: "곱셈과 나눗셈이 섞이면",
      blocks: [
        {
          type: "text",
          md: `곱셈과 나눗셈이 섞인 식은 이렇게 계산해요.

- 거듭제곱이 있으면 먼저 계산해요.
- 나눗셈은 역수의 곱셈으로 바꿔요.
- 부호를 정하고, 계수끼리, 같은 문자끼리 계산해요.`,
        },
        {
          type: "math",
          tex: "6x^{2}y \\times 2y \\div 4xy = 6x^{2}y \\times 2y \\times \\frac{1}{4xy} = \\frac{12x^{2}y^{2}}{4xy} = 3xy",
        },
        {
          type: "widget",
          widget: "MonomialCancelBoard",
          params: { tc: 12, tx: 2, ty: 2, bc: 4, bx: 1, by: 1 },
          caption: "곱하는 것은 분자로, 나누는 것은 분모로 모은 모습이에요. 약분해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$12a^{2}b \\div 3a \\times 2b = \\square\\, ab^{2}$에서 $\\square$에 알맞은 수는 무엇일까요?",
            answer: 8,
            hints: ["앞에서부터 차례로 계산해요.", "$12a^{2}b \\div 3a = 4ab$예요. 여기에 $2b$를 곱해요."],
            explain: "$12a^{2}b \\div 3a = 4ab$, $4ab \\times 2b = 8ab^{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$12a^{2}b \\div 3a \\times 2b$에서 뒤의 $3a \\times 2b$를 먼저 계산하면 안 돼요. 나누는 것은 **바로 뒤의 $3a$뿐**이에요. $2b$는 곱하는 것이라 분자로 가요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-regroup",
      question: "왜 계수끼리, 문자끼리 따로 곱해도 돼요?",
      answer: [
        {
          type: "text",
          md: `$2a \\times 3b$는 사실 $2 \\times a \\times 3 \\times b$, 네 개를 곱한 것이에요. 곱셈은 **순서를 바꿔도**(교환법칙) **어디를 먼저 묶어도**(결합법칙) 결과가 같아요.

그래서 수는 수끼리 앞에 모으고, 문자는 문자끼리 뒤에 모을 수 있어요.`,
        },
      ],
      children: [
        {
          id: "why-not-division",
          question: "나눗셈도 순서를 바꿔도 돼요?",
          answer: [
            {
              type: "text",
              md: "안 돼요. $8 \\div 2 = 4$이지만 $2 \\div 8 = \\dfrac{1}{4}$이에요. 그래서 나눗셈을 **역수의 곱셈**으로 바꿔요. 곱셈으로 바꾸고 나면 순서를 마음대로 바꿀 수 있어요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-cancel",
      question: "왜 같은 문자를 위아래에서 지워도 돼요?",
      answer: [
        {
          type: "text",
          md: "분자와 분모를 **같은 수로 나누어도** 분수의 크기는 변하지 않아요. $\\dfrac{6}{4} = \\dfrac{3}{2}$에서 위아래를 2로 나눈 것처럼, $\\dfrac{x \\times x \\times x}{x}$에서는 위아래를 $x$로 나눈 거예요. 문자도 수를 대신하는 것이니 똑같이 할 수 있어요.",
        },
        { type: "widget", widget: "MonomialCancelBoard", params: { tc: 6, tx: 3, ty: 0, bc: 4, bx: 1, by: 0 }, caption: "수를 약분하는 것과 문자를 약분하는 것이 같은 일인지 견줘 보세요." },
      ],
      children: [
        {
          id: "why-nonzero",
          question: "문자가 0이면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "0으로는 나눌 수 없어요. 그래서 나눗셈을 할 때는 나누는 식의 문자가 0이 아니라고 약속하고 시작해요. 교과서에 따로 적혀 있지 않아도 늘 그렇게 생각해요.",
            },
          ],
          children: [
            {
              id: "why-reduce-root",
              question: "약분은 왜 크기를 바꾸지 않아요?",
              answer: [
                {
                  type: "text",
                  md: "분자와 분모에 같은 수를 곱하거나 같은 수로 나누는 것은 전체에 1을 곱하는 것과 같아요. $\\dfrac{3 \\times 2}{2 \\times 2}$에서 $\\dfrac{2}{2} = 1$이니까요.",
                },
              ],
              leadsTo: "e6-reduce-common-denominator",
            },
          ],
        },
      ],
    },
    {
      id: "why-reciprocal",
      question: "(3/2)x의 역수는 왜 (2/3)x가 아니에요?",
      answer: [
        {
          type: "text",
          md: `역수는 **곱해서 1이 되는 수**예요. 확인해 보면 알 수 있어요.

- $\\dfrac{3}{2}x \\times \\dfrac{2}{3}x = x^{2}$ → 1이 아니에요.
- $\\dfrac{3x}{2} \\times \\dfrac{2}{3x} = 1$ → 이것이 역수예요.

$\\dfrac{3}{2}x$를 $\\dfrac{3x}{2}$로 고쳐 쓴 다음 분자와 분모를 통째로 바꾸면 틀리지 않아요.`,
        },
      ],
      children: [
        {
          id: "why-flip",
          question: "나눗셈은 왜 역수를 곱하는 것과 같아요?",
          answer: [
            {
              type: "text",
              md: "$6 \\div 2$와 $6 \\times \\dfrac{1}{2}$은 둘 다 3이에요. 2로 나누는 것은 '반으로 만드는 것'이고, $\\dfrac{1}{2}$을 곱하는 것도 그래요. 분수의 나눗셈에서 뒤집어 곱했던 것과 같은 원리예요.",
            },
          ],
          leadsTo: "e6-reciprocal-division",
        },
      ],
    },
    {
      id: "why-paren-power",
      question: "−3a²과 (−3a)²은 어떻게 달라요?",
      answer: [
        {
          type: "text",
          md: `지수는 **바로 앞의 것 하나**에만 걸려요. 괄호가 있으면 괄호 전체에 걸려요.

- $-3a^{2} = -3 \\times a \\times a$
- $(-3a)^{2} = (-3a) \\times (-3a) = 9a^{2}$

$a = 2$를 넣으면 앞의 것은 $-12$, 뒤의 것은 $36$이에요.`,
        },
      ],
      children: [
        {
          id: "why-odd-negative",
          question: "(−a)³은 왜 음수예요?",
          answer: [
            {
              type: "text",
              md: "음수를 짝수 번 곱하면 양수, 홀수 번 곱하면 음수예요. $(-a)^{3} = (-a) \\times (-a) \\times (-a)$에서 앞의 둘을 곱하면 $a^{2}$(양의 부호), 여기에 $(-a)$를 한 번 더 곱하니 $-a^{3}$이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "simple-product",
      title: "곱셈 몸풀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$3x \\times 5y = \\square\\, xy$에서 $\\square$에 알맞은 수는 무엇일까요?",
        answer: 15,
        hints: ["계수끼리 곱해요."],
        explain: "$3 \\times 5 = 15$, $x \\times y = xy$라서 $15xy$예요.",
      },
    },
    {
      id: "simple-quotient",
      title: "나눗셈 몸풀기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$10a^{3}b^{2} \\div 5ab$를 계산하면 어느 것일까요?",
        choices: ["$2a^{2}b$", "$2a^{3}b^{2}$", "$5a^{2}b$", "$2a^{4}b^{3}$"],
        answer: 0,
        hints: ["분수로 쓰고 계수, $a$, $b$를 차례로 약분해요."],
        explain: "$\\dfrac{10a^{3}b^{2}}{5ab}$에서 $10 \\div 5 = 2$, $a^{3} \\div a = a^{2}$, $b^{2} \\div b = b$예요. $2a^{2}b$예요.",
      },
    },
    {
      id: "area-twelve",
      title: "넓이 12ab 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "넓이가 $12ab$인 직사각형을 만들어 보세요. 단, **가로의 계수가 세로의 계수보다 1 크게** 해요.",
        widget: "MonomialAreaModel",
        params: { w: 1, wv: "a", terms: [[1, "b"]], maxCoef: 6 },
        goal: (s) => {
          const m = area(s);
          return !!m && m.areas.length === 1 && m.areas[0] === 12 && m.w === m.coefs[0] + 1;
        },
        hints: ["두 계수의 곱이 12가 되어야 해요.", "곱이 12인 두 자연수 가운데 차가 1인 것을 찾아요."],
        explain: "곱이 12이고 차가 1인 두 수는 4와 3이에요. $4a \\times 3b = 12ab$예요.",
      },
    },
    {
      id: "cube-coefficient",
      title: "거듭제곱 먼저",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$(-2x^{2})^{3} \\times 3x = \\square\\, x^{7}$에서 $\\square$에 알맞은 수는 무엇일까요?",
        answer: -24,
        hints: ["$(-2x^{2})^{3}$부터 계산해요. $-2$도 세 번 곱해져요.", "$(-2)^{3} = -8$, $(x^{2})^{3} = x^{6}$"],
        explain: "$(-2x^{2})^{3} = -8x^{6}$이고, $-8x^{6} \\times 3x = -24x^{7}$이에요.",
      },
    },
    {
      id: "cancel-all",
      title: "끝까지 약분하기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$-18x^{4}y^{3} \\div 6x^{2}y^{3}$을 분수로 놓았어요. 더 약분할 것이 없을 때까지 약분해 보세요. 누르기 전에 답을 먼저 짐작해 보세요.",
        widget: "MonomialCancelBoard",
        params: { tc: -18, tx: 4, ty: 3, bc: 6, bx: 2, by: 3 },
        goal: (s) => {
          const c = cancel(s);
          return !!c && c.done && c.coefNum === -3 && c.coefDen === 1 && c.expX === 2 && c.expY === 0;
        },
        hints: ["수 카드부터 눌러 보세요.", "위아래에 함께 있는 문자는 모두 지울 수 있어요."],
        explain: "계수는 $-18 \\div 6 = -3$, $x^{4} \\div x^{2} = x^{2}$, $y^{3} \\div y^{3} = 1$이에요. 답은 $-3x^{2}$이에요.",
      },
    },
    {
      id: "missing-box",
      title: "빈칸의 식",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$(-3xy^{2})^{2} \\div \\square \\times 2x = 6x^{2}y$일 때, $\\square$에 알맞은 식은 어느 것일까요?",
        choices: ["$3xy^{3}$", "$3x^{2}y^{3}$", "$54x^{5}y^{5}$", "$3xy^{2}$"],
        answer: 0,
        hints: ["$(-3xy^{2})^{2}$부터 계산해요.", "$9x^{2}y^{4} \\times 2x = 18x^{3}y^{4}$를 $\\square$로 나눈 것이 $6x^{2}y$예요."],
        explain: "$(-3xy^{2})^{2} = 9x^{2}y^{4}$이에요. $9x^{2}y^{4} \\times 2x \\div \\square = 6x^{2}y$이므로 $\\square = 18x^{3}y^{4} \\div 6x^{2}y = 3xy^{3}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      prop: { item: "paper", label: "$2 \\times 3 = 6$장" },
      lines: [
        { who: "junho", text: "줄로 세니까 2장씩 3줄, 6장이야. 더하는\u00a0게\u00a0아니었네." },
        { who: "doyun", text: "그래서 한 자리가 비었던 거구나." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "minseo", text: "$2a \\times 3b = 6ab$. 수는 수끼리, 문자는 문자끼리 곱해." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2TileFloor" },
    tex: "\\begin{gathered} 2a \\times 3b = 6ab \\\\ 12x^{3}y^{2} \\div 4xy = 3x^{2}y \\end{gathered}",
    line: "곱셈은 계수끼리, 문자끼리 곱하고, 나눗셈은 분수로 놓고 약분해요.",
  },
};

export default lesson;
