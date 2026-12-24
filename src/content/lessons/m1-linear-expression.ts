/**
 * 일차식의 계산(중1).
 * 동류항 타일(LikeTermTiles)로 같은 종류끼리 모으기, 0 쌍 지우기, 괄호 풀기(분배법칙)를 손으로 해 본다.
 */
import type { Lesson } from "@/content/types";
import type { LikeTermTilesState } from "@/widgets/LikeTermTiles";

const tiles = (s: unknown): LikeTermTilesState | null =>
  s && typeof s === "object" && "simplest" in s && "xCoef" in s ? (s as LikeTermTilesState) : null;

const lesson: Lesson = {
  conceptId: "m1-linear-expression",

  hook: {
    title: "끼리끼리 모으면 짧아져요",
    comic: [
      {
        scene: "home",
        narration: "빨래를 개는 날",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        lines: [{ who: "doyun", text: "양말 5켤레, 수건 3장! 끼리끼리 모으니까 세기 쉽다." }],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "proud", pose: "point" }, { who: "doyun", mood: "worried" }],
        prop: { item: "paper", label: "$2x + 3 + x + 1$" },
        lines: [
          { who: "minseo", text: "수를 빠짐없이 더하면 $2+3+1+1$, 그래서 $7x$야." },
          { who: "doyun", text: "양말이랑 수건을 합쳐 '8개'라 하면 뭐가 몇\u00a0개인지 모르잖아." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "minseo", mood: "thinking" }],
        lines: [{ who: "junho", text: "왠지 헷갈리는데, $x$랑 1을 하나로 합쳐도 되는 거야?" }],
      },
    ],
    md: "아래 판의 보라 막대는 $x$ 하나, 주황 네모는 1 하나예요. 타일을 끌어 같은 것끼리 모으면 위에 적힌 식이 어떻게 바뀌나요?",
    widget: { widget: "LikeTermTiles", params: { expr: "2x+3+x+1" } },
  },

  steps: [
    {
      id: "parts-of-expression",
      title: "식을 이루는 이름들",
      blocks: [
        {
          type: "widget",
          widget: "LikeTermTiles",
          params: { expr: "3x-2", lock: true },
          caption: "판에 놓인 타일을 세어 보세요. 보라 긴 막대는 몇 개, 빨간 점선 네모는 몇 개인가요?",
        },
        {
          type: "text",
          md: `판에는 보라 막대($x$) 3개와 빨간 점선 네모($-1$) 2개가 있어요. 그래서 이 판의 식은 $3x - 2$예요. 이제 판에서 본 것에 이름을 붙여 볼게요.

- 식에서 $+$, $-$로 나뉜 한 덩어리가 **항**이에요. 판에서는 나란히 붙은 타일 한 무리예요. 보라 막대 무리 $3x$, 빨간 점선 무리 $-2$, 항이 2개예요. 항은 $3x = 3 \\times x$처럼 **수와 문자의 곱으로만** 된 식이에요.
- 보라 막대가 몇 개인지 알려 주는 수 3을 $x$의 **계수**라고 해요.
- $x$ 없이 수로만 된 항 $-2$를 **상수항**이라고 해요.`,
        },
        {
          type: "text",
          md: "항이 하나 또는 여러 개 더해진 식을 **다항식**, 그 가운데 항이 하나뿐인 식을 **단항식**이라고 해요. 한 항에 문자가 곱해진 개수를 그 항의 **차수**라고 해요. 보라 막대 $x$는 문자가 한 번 곱해졌으니 차수가 1이에요. 이렇게 **보라 막대(적어도 한 개)와 1 타일만으로** 만들 수 있는 식, 곧 가장 높은 차수가 1인 다항식을 **일차식**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 일차식이 **아닌** 것은 무엇일까요?",
            choices: ["$2x + 1$", "$-x$", "$x^2 + 1$", "$\\frac{x}{3} - 4$"],
            answer: 2,
            hints: ["각 식에서 차수가 가장 높은 항을 찾아요.", "$x^2 = x \\times x$는 문자가 두 번 곱해졌어요."],
            explain: "$x^2 + 1$은 $x^2$의 차수가 2라서 일차식이 아니에요. $\\frac{x}{3} = \\frac{1}{3}x$는 차수가 1인 항이라 $\\frac{x}{3} - 4$는 일차식이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**일차식**은 $ax + b$ ($a \\ne 0$) 꼴로 정리되는 식이에요. $x$ 타일과 1 타일만으로 만들 수 있는 식이라고 생각하면 돼요.",
        },
      ],
    },
    {
      id: "like-terms",
      title: "동류항끼리 모으기",
      blocks: [
        {
          type: "widget",
          widget: "LikeTermTiles",
          params: { expr: "3x+2-x+4" },
          caption: "타일을 끌어 보세요. 빨간 점선 −x 막대를 보라 x 막대 위에 겹치면? 보라 막대를 주황 1 네모 위에 놓으면?",
        },
        {
          type: "anim",
          anim: "M1LikeTermsStretch",
          caption: "x가 바뀔 때 막대와 네모 중 무엇이 늘어나는지 보세요.",
        },
        {
          type: "check",
          key: "like-terms.see",
          question: {
            kind: "choice",
            prompt: "이번에는 $x + 2 + 3x$예요. $x$에 어떤 수를 넣어도 길이가 같은 식은 어느 것일까요?",
            choices: ["$6x$", "$4x + 2$", "$3x + 2$"],
            answer: 1,
            hints: ["보라 막대와 주황 네모를 따로 세어 보세요.", "$x$ 하나도 막대 1개예요. 막대는 $x + 3x$만큼이에요."],
            explain: "막대는 $1 + 3 = 4$개, 네모는 2개라서 $4x + 2$예요. $x = 2$를 넣으면 원래 식과 $4x + 2$는 모두 10이지만 $6x$는 12예요.",
          },
        },
        {
          type: "text",
          md: "아까 판에서 모양이 같은 타일은 합쳐지고, 실선과 점선이 만나면 0이 되어 사라졌어요. 하지만 막대와 네모는 끝내 합쳐지지 않았죠. 이렇게 **모양이 같은 타일**, 곧 문자와 차수가 같은 항을 **동류항**이라고 해요. $3x$와 $-x$는 동류항이고, 2와 4 같은 상수항끼리도 동류항이에요.",
        },
        {
          type: "check",
          key: "like-terms.2",
          question: {
            kind: "puzzle",
            prompt: "$2x - 3 + x + 5 - x$의 타일을 정리해서 **더 줄일 수 없는 식**을 만들어 보세요.",
            widget: "LikeTermTiles",
            params: { expr: "2x-3+x+5-x" },
            goal: (s) => {
              const t = tiles(s);
              return !!t && t.simplest;
            },
            hints: ["모양이 같은데 색이 반대인 타일을 겹치면 0이 돼요.", "−x 타일 하나와 −1 타일 세 개를 각각 반대 타일과 짝지어 보세요."],
            explain: "x 타일 3개와 −x 타일 1개가 만나 $2x$가 남고, 1 타일 5개와 −1 타일 3개가 만나 2가 남아요. 그래서 $2x - 3 + x + 5 - x = 2x + 2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: `동류항은 **계수끼리 더하거나 빼서** 하나로 모아요. $3x - x = (3 - 1)x = 2x$예요.
$x$와 $-x$처럼 계수의 합이 0이 되는 짝은 사라져요.`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2x + 3$을 $5x$로 쓰면 안 돼요. $x$ 타일과 1 타일은 모양이 달라 합칠 수 없어요. $x = 2$를 넣어 보면 $2x + 3 = 7$이지만 $5x = 10$이라 다른 식이에요.",
        },
      ],
    },
    {
      id: "distribute",
      title: "수와 일차식의 곱셈: 괄호 풀기",
      blocks: [
        {
          type: "widget",
          widget: "LikeTermTiles",
          params: { expr: "2(x+3)" },
          caption: "(x + 3) 묶음 앞에 2가 붙은 판이에요. '괄호 풀기'를 눌러 보세요. x 타일도 1 타일도 똑같이 2배가 되나요?",
        },
        {
          type: "text",
          md: "괄호를 풀자 묶음 안 타일이 두 번씩 놓였어요. $2(x + 3)$은 $(x + 3)$ 묶음이 **2벌** 있다는 뜻이라 $2x + 6$이에요. 그럼 괄호 앞에 음수가 곱해져 있으면 어떻게 될까요?",
        },
        {
          type: "widget",
          widget: "LikeTermTiles",
          params: { expr: "-2(x-1)" },
          caption: "괄호를 푼 뒤 타일의 색을 보세요. 묶음이 2벌 놓이면서 모두 뒤집혔나요? −1 타일은 무엇으로 바뀌었나요?",
        },
        {
          type: "text",
          md: "$-2$를 곱하면 묶음이 **2벌 놓이고 모두 뒤집혀요.** 보라 $x$는 빨간 $-x$ 2개로, 빨간 $-1$은 주황 $1$ 2개로 바뀌어 $-2(x - 1) = -2x + 2$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$-3(2x - 1)$을 계산한 것은 무엇일까요?",
            choices: ["$-6x - 1$", "$-6x - 3$", "$-6x + 3$", "$6x + 3$"],
            answer: 2,
            hints: ["$-3$을 괄호 안의 **모든 항**에 곱해요.", "$(-3) \\times (-1)$의 부호를 생각해 봐요."],
            explain: "$(-3) \\times 2x = -6x$, $(-3) \\times (-1) = 3$이라서 $-3(2x - 1) = -6x + 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "분배법칙",
          md: `$a(b + c) = ab + ac$. 괄호 앞의 수를 괄호 안의 **모든 항에** 곱해요.
나눗셈은 역수의 곱셈으로 바꿔요: $(6x + 4) \\div 2 = (6x + 4) \\times \\frac{1}{2} = 3x + 2$.`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "$-(x - 2)$를 $-x - 2$로 쓰는 실수가 많아요. $-(x - 2) = (-1) \\times (x - 2) = -x + 2$예요. 뒤의 항까지 부호가 바뀌어요.",
        },
      ],
    },
    {
      id: "add-subtract",
      title: "일차식의 덧셈과 뺄셈",
      blocks: [
        {
          type: "widget",
          widget: "LikeTermTiles",
          params: { expr: "2x+3-(x-4)" },
          caption: "2x + 3에서 묶음 (x − 4)를 빼는 판이에요. 괄호를 풀면 묶음 안 타일이 어떻게 바뀌나요? 그다음 반대 타일을 겹쳐 가장 간단한 식을 만들어 보세요.",
        },
        {
          type: "text",
          md: "빼는 묶음을 풀자 안의 타일이 **모두 뒤집혔어요**($-1$을 곱한 것과 같아요). 그다음은 앞에서 한 그대로예요. 일차식의 덧셈과 뺄셈은 **① 괄호를 풀고 ② 동류항끼리 모으는** 두 단계예요.",
        },
        { type: "math", tex: "\\begin{aligned} (2x + 3) - (x - 4) &= 2x + 3 - x + 4 \\\\ &= x + 7 \\end{aligned}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(3x - 5) - 2(x - 4)$를 간단히 하면 $x + b$ 꼴이 돼요. $b$의 값은 얼마일까요?",
            answer: 3,
            hints: ["$-2(x - 4)$부터 괄호를 풀어요. 뒤의 항 부호에 주의해요.", "$3x - 5 - 2x + 8$에서 상수항끼리 모아요."],
            explain: "$(3x - 5) - 2(x - 4) = 3x - 5 - 2x + 8 = x + 3$이라서 $b = 3$이에요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 분수 꼴의 일차식",
          blocks: [
            {
              type: "text",
              md: "분모가 다른 일차식은 분수의 덧셈처럼 **통분**해요. 분자 전체에 곱해야 하니 분자에 괄호를 씌우는 게 안전해요.",
            },
            { type: "math", tex: "\\frac{x + 1}{2} + \\frac{x - 1}{3} = \\frac{3(x + 1) + 2(x - 1)}{6} = \\frac{5x + 1}{6}" },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차식의 덧셈과 뺄셈 = **괄호 풀기 → 동류항 모으기**. 타일로 하면 '묶음 펼치기 → 같은 모양끼리 모으기 → 반대 타일 지우기'예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-simplify-use",
      question: "식을 간단히 하면 어디에 좋아요?",
      answer: [
        {
          type: "text",
          md: "빵 $x$개 값 $700x$원과 우유 1000원, 거기에 빵 2개 값 $700 \\times 2$원을 따로 쓰면 $700x + 1000 + 1400$이에요. 정리하면 $700x + 2400$, 계산할 곳이 하나로 줄어요. 식이 짧으면 값을 넣어 계산하기도, 두 식을 견주기도, 다음에 배울 **방정식**을 풀기도 쉬워져요.",
        },
      ],
      children: [
        {
          id: "why-simplify-same-value",
          question: "정리하면 값이 달라지지는 않아요?",
          answer: [
            {
              type: "text",
              md: "달라지지 않아요. $x = 3$을 넣으면 $700 \\times 3 + 1000 + 1400 = 4500$, $700 \\times 3 + 2400 = 4500$으로 같아요. 정리는 모양만 바꾸는 일이에요. 문자에 수를 넣어 식의 값을 구하는 법은 뿌리 개념에 있어요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
    {
      id: "why-not-5x",
      question: "왜 2x + 3은 5x가 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$2x$는 '$x$가 2개', 3은 '1이 3개'예요. 사과 2개와 귤 3개를 합쳐도 '사과귤 5개'가 되지 않는 것처럼, 종류가 다르면 하나로 셀 수 없어요. 타일에서도 긴 막대와 작은 네모는 크기가 달라 겹쳐지지 않았어요.",
        },
      ],
      children: [
        {
          id: "why-x1-same",
          question: "x에 1을 넣으면 둘 다 5인데요?",
          answer: [
            {
              type: "text",
              md: "맞아요, $x = 1$일 때만은 우연히 같아요. 하지만 $x = 2$면 $2x + 3 = 7$, $5x = 10$으로 달라요. 두 식이 같다고 하려면 **어떤 수를 넣어도** 값이 같아야 해요.",
            },
          ],
          children: [
            {
              id: "why-same-expression",
              question: "두 식이 같다는 건 정확히 무슨 뜻이에요?",
              answer: [
                {
                  type: "text",
                  md: "문자에 어떤 수를 대입해도 두 식의 값이 늘 같다는 뜻이에요. 그래서 식을 간단히 하는 것은 값을 하나도 바꾸지 않고 **모양만** 짧게 바꾸는 일이에요. 식의 값을 구하는 법이 흐릿하다면 뿌리 개념을 다시 만져 보세요.",
                },
              ],
              leadsTo: "m1-variables",
            },
          ],
        },
      ],
    },
    {
      id: "why-minus-flip",
      question: "괄호 앞에 −가 있으면 왜 부호가 다 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "$-(x - 2)$는 $(-1) \\times (x - 2)$를 줄여 쓴 거예요. 분배법칙으로 $-1$을 모든 항에 곱하면 $(-1) \\times x = -x$, $(-1) \\times (-2) = +2$라서 $-x + 2$가 돼요. 타일로 보면 묶음 안의 타일이 **모두 뒤집혀요.**",
        },
      ],
      children: [
        {
          id: "why-neg-times-neg",
          question: "(−1) × (−2)는 왜 +2예요?",
          answer: [
            {
              type: "text",
              md: "$-1$을 곱하는 것은 수직선에서 **방향을 반대로 뒤집는** 일이에요. $-2$를 뒤집으면 $+2$가 돼요. 음수의 곱셈 규칙이 헷갈리면 뿌리 개념에서 다시 확인해요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-3x-minus-x",
      question: "3x − x는 왜 3이 아니라 2x예요?",
      answer: [
        {
          type: "text",
          md: "$3x$는 $x + x + x$예요. 여기서 $x$를 하나 빼면 $x + x$, 곧 $2x$가 남아요. $x$라는 글자를 지우는 게 아니라 $x$ **하나를 덜어 내는** 거예요.",
        },
      ],
      children: [
        {
          id: "why-coefficient-add",
          question: "그럼 동류항은 왜 계수만 계산해요?",
          answer: [
            {
              type: "text",
              md: "분배법칙을 거꾸로 쓰면 $3x - x = 3 \\times x - 1 \\times x = (3 - 1) \\times x = 2x$예요. 공통인 $x$를 묶어 내면 남는 계산이 계수끼리의 계산이에요.",
            },
          ],
          children: [
            {
              id: "why-distributive",
              question: "분배법칙은 왜 성립해요?",
              answer: [
                {
                  type: "text",
                  md: "가로 $a$, 세로 $(b + c)$인 직사각형을 세로가 $b$와 $c$가 되도록 둘로 잘라 보세요. 큰 직사각형 넓이 $a(b + c)$는 작은 두 직사각형 넓이 $ab$와 $ac$의 합과 같아요. 음수까지 넓힌 규칙은 정수의 곱셈에서 다뤄요.",
                },
              ],
              leadsTo: "m1-integer-mul-div",
            },
          ],
        },
      ],
    },
    {
      id: "why-x2-not-like",
      question: "x²과 x는 왜 동류항이 아니에요?",
      answer: [
        {
          type: "text",
          md: "문자는 같아도 **차수가 달라요.** $x^2$은 $x \\times x$로, 타일로 치면 한 변이 $x$인 큰 정사각형이에요. 긴 막대 $x$와는 크기가 달라서 하나로 모을 수 없어요. 그래서 $x^2 + x$는 더 간단히 할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-power",
          question: "x²은 왜 x를 두 번 곱한 거예요?",
          answer: [
            {
              type: "text",
              md: "같은 수를 여러 번 곱한 것을 **거듭제곱**으로 나타내기로 했어요. $2 \\times 2 \\times 2 = 2^3$처럼, $x \\times x = x^2$이에요. 오른쪽 위 작은 수가 곱한 횟수예요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "coef-const",
      title: "계수와 상수항",
      level: 1,
      question: {
        kind: "choice",
        prompt: "일차식 $-4x + 7$에서 $x$의 계수와 상수항을 차례로 쓴 것은 무엇일까요?",
        choices: ["$-4$, $7$", "$4$, $7$", "$-4$, $-7$", "$x$, $7$"],
        answer: 0,
        hints: ["계수는 부호까지 포함해요."],
        explain: "$x$에 곱해진 수는 $-4$이고, 수로만 된 항은 $7$이에요. 계수에는 부호도 함께 붙어요.",
      },
    },
    {
      id: "simplify-sum",
      title: "동류항 정리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$5x - 3 - 2x + 8$을 간단히 하면 $ax + b$가 돼요. $a + b$의 값은 얼마일까요?",
        answer: 8,
        hints: ["$x$ 항끼리, 상수항끼리 모아요."],
        explain: "$5x - 2x = 3x$, $-3 + 8 = 5$라서 $3x + 5$예요. $a + b = 3 + 5 = 8$이에요.",
      },
    },
    {
      id: "tiles-boss",
      title: "타일로 정리하기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$-2(x - 3) + 3x - 4$를 타일로 정리해 **더 줄일 수 없는 식**을 만들어 보세요.",
        widget: "LikeTermTiles",
        params: { expr: "-2(x-3)+3x-4" },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.simplest;
        },
        hints: ["먼저 괄호를 풀어요. 음수를 곱하면 타일이 뒤집혀요.", "−x 타일 2개와 x 타일 3개, 1 타일 6개와 −1 타일 4개를 짝지어 보세요."],
        explain: "$-2(x - 3) = -2x + 6$이라서 $-2x + 6 + 3x - 4 = x + 2$예요.",
      },
    },
    {
      id: "fraction-coef",
      title: "분수가 곱해진 식",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\frac{1}{2}(4x - 6) - \\frac{1}{3}(9x + 3)$을 간단히 한 것은 무엇일까요?",
        choices: ["$-x - 4$", "$-x - 2$", "$5x - 4$", "$-x + 2$"],
        answer: 0,
        hints: ["두 괄호를 각각 먼저 풀어요.", "$\\frac{1}{2}(4x - 6) = 2x - 3$, $-\\frac{1}{3}(9x + 3) = -3x - 1$이에요."],
        explain: "$2x - 3 - 3x - 1 = -x - 4$예요.",
      },
    },
    {
      id: "wrong-add",
      title: "잘못 더한 계산",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 일차식에서 $3x - 2$를 **빼야** 할 것을 잘못하여 **더했더니** $5x + 1$이 되었어요. 바르게 계산한 식을 $ax + b$라 할 때 $a + b$의 값은 얼마일까요?",
        answer: 4,
        hints: ["먼저 '어떤 일차식'을 구해요: (어떤 식) + $(3x - 2)$ = $5x + 1$", "어떤 식은 $5x + 1 - (3x - 2)$예요. 그다음 여기서 $3x - 2$를 바르게 빼요."],
        explain: "어떤 식은 $5x + 1 - (3x - 2) = 2x + 3$이에요. 바르게 계산하면 $2x + 3 - (3x - 2) = -x + 5$라서 $a + b = -1 + 5 = 4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$3x + 4$" },
      lines: [
        { who: "minseo", text: "$x = 2$를 넣으면 원래 식은 10인데 $7x$는 14네." },
        { who: "junho", text: "$x$는 $x$끼리, 수는 수끼리! 그럼 $3x + 4$다." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "빨래처럼 같은 것끼리만 모으는 거였네." },
        { who: "pago", text: "맞아요. 그런 항을 **동류항**이라고 해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1LikeTermsStretch" },
    tex: "ax + bx = (a + b)x",
    line: "문자와 차수가 같은 항(동류항)끼리만 계수를 더해 하나로 모아요.",
  },
};

export default lesson;
