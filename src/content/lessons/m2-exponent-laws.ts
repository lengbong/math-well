/**
 * 지수법칙(중2).
 * ExponentTokenBoard로 거듭제곱을 낱개로 풀어 세면서 곱(지수의 합), 거듭제곱의 거듭제곱(지수의 곱),
 * 나눗셈(약분하고 남는 개수), 곱·분수의 거듭제곱을 차례로 알아챈다. 지수는 자연수만 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { ExponentTokenBoardState } from "@/widgets/ExponentTokenBoard";

const board = (s: unknown): ExponentTokenBoardState | null =>
  s && typeof s === "object" && "mode" in s && "exp" in s ? (s as ExponentTokenBoardState) : null;

const lesson: Lesson = {
  conceptId: "m2-exponent-laws",

  hook: {
    title: "접고 또 접으면",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "paper", label: "$2^{3} = 8$겹" },
        lines: [
          { who: "doyun", text: "반으로 접을 때마다 2배! 세\u00a0번 접었으니 $2^{3}$겹." },
          { who: "minseo", text: "두 번 더 접으면 $2^{2}$배가 되겠네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "proud", pose: "think" }, { who: "doyun", mood: "thinking" }],
        prop: { item: "paper", label: "$2^{3} \\times 2^{2} = 2^{6}$ ?" },
        lines: [
          { who: "minseo", text: "곱셈이니까 지수도 $3 \\times 2$. 그럼 $2^{6}$겹이야." },
          { who: "doyun", text: "접는 건 3번 하고 2번 더인데, 6번이라고?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [{ who: "harin", text: "$2^{3} \\times 2^{2}$에는 2가 모두 몇 번 곱해져 있을까?" }],
      },
    ],
    md: "아래 판에서 $2^{3} \\times 2^{2}$의 2를 낱개로 풀어 놓고 세어 보세요.",
    widget: { widget: "ExponentTokenBoard", params: { mode: "mul", base: "2", m: 3, n: 2 } },
  },

  steps: [
    {
      id: "mul",
      title: "곱하면 지수는 더해져요",
      blocks: [
        {
          type: "text",
          md: "$a^{3}$은 $a$를 3번 곱한 것이에요. $a^{3} \\times a^{2}$에는 $a$가 모두 몇 번 곱해져 있나요? 지수를 이리저리 바꾸며 세어 보세요.",
        },
        {
          type: "widget",
          widget: "ExponentTokenBoard",
          params: { mode: "mul", m: 3, n: 2 },
          caption: "두 묶음의 낱개 수와 결과의 지수 사이에 어떤 관계가 있나요?",
        },
        {
          type: "anim",
          anim: "M2FoldDoubling",
          caption: "종이를 접을 때마다 곱하는 2가 어떻게 쌓이는지 지켜보세요.",
        },
        {
          type: "check",
          key: "mul.3",
          question: {
            kind: "numeric",
            prompt: "$x^{4} \\times x^{5} = x^{\\square}$에서 $\\square$에 알맞은 수는 무엇일까요?",
            answer: 9,
            hints: ["$x$를 4번 곱한 것에 5번을 더 곱했어요."],
            explain: "$x$가 모두 $4 + 5 = 9$번 곱해져 있으니 $x^{9}$이에요.",
          },
        },
        {
          type: "text",
          md: "이 규칙을 문자로 쓰면 이래요.",
        },
        { type: "math", tex: "a^{m} \\times a^{n} = a^{m+n} \\qquad (m,\\ n\\text{은 자연수})" },
        {
          type: "callout",
          tone: "warn",
          md: "지수끼리 곱해서 $a^{3} \\times a^{2} = a^{6}$이라고 하면 틀려요. 또 이 규칙은 **밑이 같을 때**만 써요. $a^{2} \\times b^{3}$은 더 간단히 할 수 없어요. 그리고 $a$는 $a^{1}$이라서 $a \\times a^{3} = a^{4}$예요.",
        },
      ],
    },
    {
      id: "pow",
      title: "거듭제곱을 또 거듭제곱하면",
      blocks: [
        {
          type: "text",
          md: "$(a^{3})^{2}$은 $a^{3}$을 2번 곱한 것이에요. $a^{3}$ 한 줄에 $a$가 3개씩 있으니, 줄 수를 늘리면 낱개는 어떻게 늘어날까요?",
        },
        {
          type: "widget",
          widget: "ExponentTokenBoard",
          params: { mode: "pow", m: 3, n: 2 },
          caption: "안쪽 지수는 한 줄의 개수, 바깥 지수는 줄 수예요. 낱개는 모두 몇 개인가요?",
        },
        { type: "math", tex: "(a^{m})^{n} = a^{mn} \\qquad (m,\\ n\\text{은 자연수})" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(x^{2})^{4}$을 간단히 하면 어느 것일까요?",
            choices: ["$x^{6}$", "$x^{8}$", "$x^{16}$", "$4x^{2}$"],
            answer: 1,
            hints: ["$x^{2}$을 4번 곱한 것이에요.", "$x^{2} \\times x^{2} \\times x^{2} \\times x^{2}$에는 $x$가 몇 개 있나요?"],
            explain: "$x$가 2개씩 4줄이라 $2 \\times 4 = 8$개예요. $(x^{2})^{4} = x^{8}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a^{3} \\times a^{2}$은 3개와 2개를 **이어 붙여** $a^{5}$, $(a^{3})^{2}$은 3개짜리를 **2줄 쌓아** $a^{6}$이에요. 헷갈리면 낱개로 풀어 써 보면 돼요.",
        },
      ],
    },
    {
      id: "div",
      title: "나누면 약분하고 남는 만큼",
      blocks: [
        {
          type: "text",
          md: "$a^{5} \\div a^{2}$을 분수로 쓰고, 위아래에서 $a$를 한 쌍씩 약분해 보세요. 그다음 나누는 쪽 지수를 5로, 또 7로 바꿔서 해 보세요. 세 경우의 결과는 어떻게 다른가요?",
        },
        {
          type: "widget",
          widget: "ExponentTokenBoard",
          params: { mode: "div", m: 5, n: 2, maxM: 7, maxN: 7 },
          caption: "남는 것이 분자에 있을 때, 하나도 없을 때, 분모에 있을 때를 모두 만들어 보세요.",
        },
        {
          type: "math",
          tex: "a^{m} \\div a^{n} = \\begin{cases} a^{m-n} & (m > n) \\\\ 1 & (m = n) \\\\ \\dfrac{1}{a^{n-m}} & (m < n) \\end{cases} \\qquad (a \\neq 0)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$a^{3} \\div a^{7}$을 간단히 하면 어느 것일까요? (단, $a \\neq 0$)",
            choices: ["$a^{4}$", "$\\dfrac{1}{a^{4}}$", "$a^{10}$", "$0$"],
            answer: 1,
            hints: ["분자에 $a$가 3개, 분모에 7개 있어요.", "3쌍을 약분하면 어디에 몇 개가 남나요?"],
            explain: "3쌍을 약분하면 분모에 $a$가 $7 - 3 = 4$개 남고 분자에는 1이 남아요. 그래서 $\\dfrac{1}{a^{4}}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$a^{6} \\div a^{2}$을 지수끼리 나눠 $a^{3}$이라고 하면 틀려요. 6개에서 2쌍을 약분하면 4개가 남으니 $a^{4}$이에요. 또 $a^{3} \\div a^{3}$은 0이 아니라 **1**이에요.",
        },
      ],
    },
    {
      id: "prod",
      title: "괄호 안이 곱이나 분수일 때",
      blocks: [
        {
          type: "text",
          md: "$(ab)^{3}$은 $ab$를 3번 곱한 것이에요. 곱셈은 순서를 바꿔도 되니 같은 문자끼리 모아 보세요.",
        },
        {
          type: "widget",
          widget: "ExponentTokenBoard",
          params: { mode: "prod", n: 3 },
          caption: "모으고 나면 a는 몇 개, b는 몇 개인가요? 지수를 바꿔도 그런가요?",
        },
        {
          type: "widget",
          widget: "ExponentTokenBoard",
          params: { mode: "quot", n: 3 },
          caption: "분수를 여러 번 곱하면 분자와 분모는 각각 어떻게 되나요?",
        },
        {
          type: "math",
          tex: "(ab)^{n} = a^{n}b^{n} \\qquad \\left(\\frac{a}{b}\\right)^{n} = \\frac{a^{n}}{b^{n}} \\quad (b \\neq 0)",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(2x)^{3} = \\square\\, x^{3}$에서 $\\square$에 알맞은 수는 무엇일까요?",
            answer: 8,
            hints: ["$2x$를 3번 곱한 것이에요. 2도 3번 곱해져요."],
            explain: "$(2x)^{3} = 2x \\times 2x \\times 2x = 2^{3} \\times x^{3} = 8x^{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "괄호 밖의 지수는 괄호 안의 **모든 것**에 걸려요. $(2x)^{3}$을 $2x^{3}$이라고 하면 2를 한 번만 곱한 거예요. 음수도 마찬가지예요. $(-a)^{2} = a^{2}$, $(-a)^{3} = -a^{3}$이에요.",
        },
      ],
    },
    {
      id: "big-numbers",
      title: "큰 수를 한눈에",
      blocks: [
        {
          type: "text",
          md: "지수법칙을 쓰면 큰 수의 크기를 금방 알 수 있어요. 열쇠는 $2 \\times 5 = 10$이에요. 아래에서 $(2 \\times 5)^{3}$을 풀었다 모았다 해 보세요.",
        },
        {
          type: "widget",
          widget: "ExponentTokenBoard",
          params: { mode: "prod", base: "2", base2: "5", n: 3 },
          caption: "2 세 개와 5 세 개를 곱한 수는 10을 몇 번 곱한 수와 같은가요?",
        },
        {
          type: "math",
          tex: "2^{6} \\times 5^{4} = 2^{2} \\times (2^{4} \\times 5^{4}) = 4 \\times 10^{4} = 40000",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2^{7} \\times 5^{5}$은 몇 자리의 자연수일까요?",
            answer: 6,
            unit: "자리",
            hints: ["2와 5를 5개씩 짝지으면 $10^{5}$이 돼요.", "짝이 없는 2는 몇 개인가요?"],
            explain: "$2^{7} \\times 5^{5} = 2^{2} \\times (2^{5} \\times 5^{5}) = 4 \\times 10^{5} = 400000$이라 6자리 수예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "컴퓨터의 용량",
          md: "컴퓨터는 2의 거듭제곱으로 세는 것이 편해서, 용량 단위를 $2^{10} = 1024$배씩 키워 쓰는 일이 많아요. 그렇게 세면 1KB는 $2^{10}$바이트, 1MB는 $2^{10} \\times 2^{10} = 2^{20}$바이트, 1GB는 $2^{30}$바이트예요. 지수만 더하면 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-add",
      question: "곱하는데 왜 지수는 더해요?",
      answer: [
        {
          type: "text",
          md: "지수는 값이 아니라 **곱한 횟수**를 세는 수이기 때문이에요. $a^{3} \\times a^{2}$은 $a$를 3번 곱하고 이어서 2번 더 곱한 것이니, 횟수는 $3 + 2 = 5$번이에요.",
        },
        { type: "math", tex: "a^{3} \\times a^{2} = (a \\times a \\times a) \\times (a \\times a) = a^{5}" },
      ],
      children: [
        {
          id: "why-not-sum",
          question: "그럼 a³ + a²은 어떻게 간단히 해요?",
          answer: [
            {
              type: "text",
              md: "더 간단히 할 수 없어요. 지수법칙은 **곱셈과 나눗셈**에 대한 규칙이에요. $a = 2$를 넣어 보면 $a^{3} + a^{2} = 8 + 4 = 12$인데 $a^{5} = 32$라서 서로 달라요. $a^{3}$과 $a^{2}$은 차수가 달라 동류항도 아니에요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
        {
          id: "why-same-base",
          question: "밑이 다르면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$2^{3} \\times 3^{2}$은 2가 3개, 3이 2개 곱해진 것이에요. 서로 다른 수라서 한 가지를 몇 번 곱했다고 말할 수가 없어요. 그대로 두거나 $8 \\times 9 = 72$로 계산해요. 소인수분해에서 $72 = 2^{3} \\times 3^{2}$으로 쓰고 멈춘 것도 그래서예요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
    {
      id: "why-pow-vs-mul",
      question: "(a³)²과 a³ × a²은 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "$(a^{3})^{2}$은 $a^{3}$을 **2번** 곱한 것($a^{3} \\times a^{3}$)이라 $a$가 6개예요. $a^{3} \\times a^{2}$은 $a$ 3개에 2개를 이어 붙인 것이라 5개예요. 괄호 밖의 지수는 '괄호 안 전체를 몇 번 곱하는지'를 말해요.",
        },
        { type: "widget", widget: "ExponentTokenBoard", params: { mode: "pow", m: 3, n: 2, pickMode: true }, caption: "‘곱’과 ‘거듭제곱의 거듭제곱’을 번갈아 눌러 견줘 보세요." },
      ],
      children: [
        {
          id: "why-swap",
          question: "(a²)³과 (a³)²은 같아요?",
          answer: [
            {
              type: "text",
              md: "같아요. 2개씩 3줄이나 3개씩 2줄이나 모두 6개예요. 곱셈에서 $2 \\times 3 = 3 \\times 2$인 것과 같은 이유예요. 둘 다 $a^{6}$이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-one",
      question: "a³ ÷ a³은 왜 0이 아니라 1이에요?",
      answer: [
        {
          type: "text",
          md: "어떤 수를 **자기 자신으로 나누면 1**이에요. $8 \\div 8 = 1$처럼요. 지수를 빼서 $3 - 3 = 0$이 되니 답도 0일 것 같지만, 0이 된 것은 '남은 $a$의 개수'예요. $a$가 하나도 남지 않고 모두 약분되면 1이 남아요.",
        },
      ],
      children: [
        {
          id: "why-fraction",
          question: "나누는 쪽 지수가 더 크면 왜 분수가 돼요?",
          answer: [
            {
              type: "text",
              md: "약분하고 나면 $a$가 **분모에만** 남기 때문이에요. $\\dfrac{a \\times a}{a \\times a \\times a \\times a \\times a}$에서 2쌍을 지우면 분자는 1, 분모는 $a^{3}$이에요. $\\dfrac{2}{8} = \\dfrac{1}{4}$로 약분하는 것과 같은 일이에요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
        {
          id: "why-zero-exponent",
          question: "그럼 지수가 0이나 음수인 거듭제곱도 있어요?",
          answer: [
            {
              type: "text",
              md: "중학교에서는 지수를 자연수로만 써요. 그래서 세 경우로 나누어 적었어요. 고등학교에 가면 $a^{0} = 1$처럼 지수의 범위를 넓혀서, 세 경우를 식 하나로 쓸 수 있게 돼요. 지금은 '약분하고 남는 것을 센다'는 생각이면 충분해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-powers",
      question: "거듭제곱은 얼마나 빨리 커져요?",
      answer: [
        {
          type: "callout",
          tone: "story",
          title: "종이를 42번 접으면",
          md: "두께 0.1mm인 종이를 반으로 접을 때마다 두께는 2배가 돼요. 42번 접을 수 있다면 두께는 $0.1 \\times 2^{42}$mm, 약 44만 km예요. 지구에서 달까지의 거리(약 38만 km)보다 길어요. 물론 실제 종이는 몇 번 접으면 더 접히지 않아요.",
        },
        {
          type: "text",
          md: "한 번에 2배씩만 늘어나도 횟수가 쌓이면 상상하기 어려운 수가 돼요. 이런 수를 다룰 때 값을 다 쓰는 대신 지수만 계산하는 것이 지수법칙의 쓸모예요.",
        },
      ],
      children: [
        {
          id: "why-1024",
          question: "2¹⁰이 1024라는 건 어디에 써요?",
          answer: [
            {
              type: "text",
              md: "$2^{10} = 1024$는 1000에 가까워서 어림할 때 편해요. 예를 들어 $2^{20} = (2^{10})^{2}$은 약 $1000^{2}$, 곧 100만쯤이에요. $2^{30}$은 약 10억이에요. 거듭제곱의 거듭제곱 규칙을 쓴 거예요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "three-product",
      title: "세 개의 곱",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$a^{2} \\times a^{3} \\times a^{4} = a^{\\square}$에서 $\\square$에 알맞은 수는 무엇일까요?",
        answer: 9,
        hints: ["앞의 둘을 먼저 계산한 다음 이어서 계산해요."],
        explain: "$a$가 모두 $2 + 3 + 4 = 9$번 곱해져 있어요. $a^{9}$이에요.",
      },
    },
    {
      id: "true-one",
      title: "옳은 것 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 옳은 것은 어느 것일까요? (단, $x \\neq 0$)",
        choices: ["$x^{2} \\times x^{5} = x^{10}$", "$(x^{2})^{5} = x^{7}$", "$x^{8} \\div x^{2} = x^{6}$", "$(xy)^{3} = xy^{3}$"],
        answer: 2,
        hints: ["하나씩 낱개로 풀어 세어 보세요."],
        explain: "$x^{2} \\times x^{5} = x^{7}$, $(x^{2})^{5} = x^{10}$, $(xy)^{3} = x^{3}y^{3}$이에요. $x^{8} \\div x^{2}$은 8개에서 2쌍을 약분해 $x^{6}$이에요.",
      },
    },
    {
      id: "rows-twelve",
      title: "열두 개 쌓기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$(a^{\\square})^{\\square} = a^{12}$이 되게 하되, 두 지수의 **합이 7**이 되도록 만들어 보세요.",
        widget: "ExponentTokenBoard",
        params: { mode: "pow", m: 2, n: 2, maxM: 6, maxN: 6 },
        goal: (s) => {
          const b = board(s);
          return !!b && b.mode === "pow" && b.m * b.n === 12 && b.m + b.n === 7;
        },
        hints: ["곱해서 12가 되는 두 자연수를 모두 찾아요.", "$1 \\times 12$, $2 \\times 6$, $3 \\times 4$ 가운데 합이 7인 것은 무엇인가요?"],
        explain: "곱이 12이고 합이 7인 두 수는 3과 4예요. $(a^{3})^{4} = a^{12}$, $(a^{4})^{3} = a^{12}$ 둘 다 돼요.",
      },
    },
    {
      id: "mixed-ops",
      title: "섞인 계산",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$(x^{3})^{4} \\div x^{5} \\times x^{2} = x^{\\square}$에서 $\\square$에 알맞은 수는 무엇일까요? (단, $x \\neq 0$)",
        answer: 9,
        hints: ["괄호의 거듭제곱부터 계산해요.", "$x^{12} \\div x^{5}$를 먼저, 그다음 $x^{2}$을 곱해요."],
        explain: "$(x^{3})^{4} = x^{12}$, $x^{12} \\div x^{5} = x^{7}$, $x^{7} \\times x^{2} = x^{9}$이에요.",
      },
    },
    {
      id: "leftover-below",
      title: "분모에 네 개 남기기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$a^{3} \\div a^{\\square} = \\dfrac{1}{a^{4}}$이 되도록 나누는 쪽 지수를 정하고, **끝까지 약분**해 보세요.",
        widget: "ExponentTokenBoard",
        params: { mode: "div", m: 3, n: 2, maxN: 8, lock: ["m"] },
        goal: (s) => {
          const b = board(s);
          return !!b && b.mode === "div" && b.m === 3 && b.exp === -4 && b.done;
        },
        hints: ["분자의 3개가 모두 약분되고도 분모에 4개가 남아야 해요.", "분모에는 처음에 몇 개가 있어야 할까요?"],
        explain: "분모에 $3 + 4 = 7$개가 있어야 해요. $a^{3} \\div a^{7} = \\dfrac{1}{a^{7-3}} = \\dfrac{1}{a^{4}}$이에요.",
      },
    },
    {
      id: "digit-count",
      title: "몇 자리 수일까",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$2^{10} \\times 5^{7}$은 몇 자리의 자연수일까요?",
        answer: 8,
        unit: "자리",
        hints: ["2와 5를 7개씩 짝지어 10을 만들어요.", "남은 $2^{3}$을 $10^{7}$ 앞에 곱하면 어떤 수가 되나요?"],
        explain: "$2^{10} \\times 5^{7} = 2^{3} \\times (2^{7} \\times 5^{7}) = 8 \\times 10^{7} = 80000000$이에요. 8자리 수예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      prop: { item: "paper", label: "$2 \\times 2 \\times 2 \\times 2 \\times 2$" },
      lines: [
        { who: "minseo", text: "낱개로 풀어 세니 2가 5개야. 지수를 곱할 게 아니었어." },
        { who: "doyun", text: "3번에 2번 더, 5번 접었으니 $2^5$, 32겹이네." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [{ who: "harin", text: "밑이 같은 거듭제곱을 곱할\u00a0땐, 지수를 더하는 거구나!" }],
    },
  ],
  summary: {
    picture: { anim: "M2FoldDoubling" },
    tex: "\\begin{aligned} a^{m} \\times a^{n} &= a^{m+n} \\\\ (a^{m})^{n} &= a^{mn} \\\\ a^{m} \\div a^{n} &= a^{m-n} \\ {\\footnotesize (a \\neq 0,\\ m > n)} \\\\ (ab)^{n} &= a^{n}b^{n} \\end{aligned}",
    line: "밑이 같으면 곱셈은 지수를 더하고, 거듭제곱의 거듭제곱은 지수를 곱해요.",
  },
};

export default lesson;
