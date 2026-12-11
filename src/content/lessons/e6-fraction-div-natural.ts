/**
 * 초6 분수의 나눗셈 ①: (자연수)÷(자연수)의 몫을 분수로, (분수)÷(자연수).
 * 위젯: FractionSharer(똑같이 나누기, 모자라면 더 잘게 자르기), FractionAreaGrid(÷n = ×1/n)
 * 레슨 내내 한 그림: "피자 막대를 사람 수만큼 똑같이 나누기 — 모자라면 한 조각을 더 잘게 자른다".
 * 색: 1번 사람 몫 = 주황(strand-number), 2번 사람 = 파랑(strand-function). 수식에서도 같은 색으로 칠한다.
 */
import type { Lesson } from "@/content/types";
import type { FractionSharerState } from "@/widgets/FractionSharer";

const share = (s: unknown): FractionSharerState | null =>
  s && typeof s === "object" && "shareable" in s && "pieces" in s ? (s as FractionSharerState) : null;

// 위젯 색 토큰과 같은 색(globals.css의 --color-strand-number)
const O = (t: string) => `\\textcolor{#d97706}{${t}}`;

const lesson: Lesson = {
  conceptId: "e6-fraction-div-natural",

  hook: {
    title: "피자 3판을 4명이 나누면",
    comic: [
      {
        scene: "home",
        narration: "토요일 점심, 도윤이네",
        actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
        prop: { item: "pizza", count: 3, label: "3판" },
        lines: [{ who: "doyun", text: "피자 3판 왔어! 넷이서 똑같이 나눠 먹자." }],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "junho", text: "$3 \\div 4$는 몫 0, 나머지 3! 한 사람 몫은 0판이야." },
          { who: "minseo", text: "그럼 아무도 못 먹잖아." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "피자는 자를 수 있잖아." },
          { who: "pago", text: "그럼 한\u00a0사람은 몇\u00a0판을 먹게 될까요?" },
        ],
      },
    ],
    md: "넷이 남김없이 똑같이 나누려면 한 판을 몇 조각으로 잘라야 할까요? 아래에서 '한 조각을 몇 개로 자를까'를 바꿔 보세요.",
    widget: { widget: "FractionSharer", params: { a: 3, b: 1, n: 4, k: 1, lock: ["b"], aLabel: "피자 판 수" } },
  },

  steps: [
    {
      id: "natural-quotient",
      title: "(자연수) ÷ (자연수)의 몫을 분수로",
      blocks: [
        {
          type: "widget",
          widget: "FractionSharer",
          params: { a: 3, b: 1, n: 4, k: 1, lock: ["b"], aLabel: "피자 판 수" },
          caption: "'한 조각을 몇 개로 자를까'를 하나씩 올려 보세요. 몇에서 4명이 똑같이 나눌 수 있게 되나요? 1번 사람(주황)은 몇 조각을 받나요?",
        },
        {
          type: "text",
          md: "한 판을 **4조각**으로 자르면 한 조각은 $\\frac{1}{4}$판이에요(분모 4 = 한 판을 4조각으로 나눔). 3판이면 조각이 12개라서 4명이 **3조각씩** 가져가요. 1번 사람의 **주황 조각 3개**가 바로 $\\frac{3}{4}$판이에요.",
        },
        { type: "math", tex: `1 \\div 4 = \\frac{1}{4} \\qquad 3 \\div 4 = ${O("\\frac{3}{4}")}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$5 \\div 7$의 몫을 분수로 나타내 보세요.",
            answer: 5 / 7,
            hints: ["$1 \\div 7$은 얼마인가요?", "$5 \\div 7$은 $1 \\div 7$이 5개예요."],
            explain: "$1 \\div 7 = \\frac{1}{7}$이고, $5 \\div 7$은 그것이 5개이니 $\\frac{5}{7}$이에요.",
          },
        },
        {
          type: "anim",
          anim: "E6PizzaShare",
          caption: "판마다 한 조각씩 받은 세 조각을 한 접시에 모으면 몇 판인지 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "(자연수) ÷ (자연수)의 몫은 **나누어지는 수를 분자, 나누는 수를 분모**로 하는 분수로 나타낼 수 있어요. $\\blacktriangle \\div \\bullet = \\frac{\\blacktriangle}{\\bullet}$\n위젯에서 '사람 수'와 '분자'(피자 판 수)를 바꿔 다른 수로도 확인해 보세요.",
        },
      ],
    },
    {
      id: "numerator-divisible",
      title: "분자가 나누어떨어질 때",
      blocks: [
        {
          type: "widget",
          widget: "FractionSharer",
          params: { a: 4, b: 5, n: 2, k: 1 },
          caption: "피자 4/5판을 2명이 나누어요. 조각을 더 자르지 않아도 나뉘나요? 분자와 사람 수를 바꿔 보며, 언제 자르지 않아도 되는지 찾아보세요.",
        },
        {
          type: "text",
          md: "$\\frac{1}{5}$판짜리 조각이 4개 있으니 **주황**(1번)과 **파랑**(2번)이 2개씩 가져가요. 조각 크기는 그대로 $\\frac{1}{5}$판, 조각 수만 $4 \\div 2 = 2$개로 나눴어요.",
        },
        { type: "math", tex: `\\frac{4}{5} \\div 2 = \\frac{4 \\div 2}{5} = ${O("\\frac{2}{5}")}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{6}{7} \\div 3$을 계산해 보세요.",
            answer: 2 / 7,
            hints: ["분자 6을 3으로 나눌 수 있나요?"],
            explain: "$\\frac{1}{7}$짜리 조각 6개를 3명이 나누면 2개씩이에요. $\\frac{6}{7} \\div 3 = \\frac{6 \\div 3}{7} = \\frac{2}{7}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분자가 자연수로 나누어떨어지면 **분자를 그 자연수로 나누면** 돼요. 조각 크기(분모)는 그대로, 조각 수만 나눠 가져요.",
        },
      ],
    },
    {
      id: "cut-finer",
      title: "분자가 나누어떨어지지 않을 때",
      blocks: [
        {
          type: "widget",
          widget: "FractionSharer",
          params: { a: 3, b: 4, n: 2, k: 1, lock: ["a", "b", "n"] },
          caption: "피자 3/4판을 2명이 나누어요. 빨간 점선은 남는 조각이에요. 한 조각을 몇 개로 자르면 남는 조각이 없어지나요?",
        },
        {
          type: "text",
          md: "조각 3개는 둘이 똑같이 나눌 수 없어요. 이럴 때는 **한 조각을 더 잘게** 자르면 돼요. 피자의 양은 그대로이고 조각만 작아져요.",
        },
        {
          type: "text",
          md: "한 조각을 2개로 자르면 $\\frac{3}{4} = \\frac{6}{8}$이 되어 $\\frac{1}{8}$판 조각이 6개예요. 한 사람이 3개씩, 곧 $\\frac{3}{8}$판이에요.",
        },
        { type: "math", tex: "\\frac{3}{4} \\div 2 = \\frac{6}{8} \\div 2 = \\frac{6 \\div 2}{8} = \\frac{3}{8}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{3}{5} \\div 2$를 분자를 나누는 방법으로 계산하려면 $\\frac{3}{5}$을 어떤 분수로 바꾸면 좋을까요?",
            choices: ["$\\frac{3}{10}$", "$\\frac{6}{10}$", "$\\frac{5}{6}$", "$\\frac{6}{5}$"],
            answer: 1,
            hints: ["크기는 그대로이면서 분자가 2로 나누어떨어지게 바꿔야 해요.", "분모와 분자에 2를 곱해 보세요."],
            explain: "$\\frac{3}{5} = \\frac{6}{10}$이라 $\\frac{6}{10} \\div 2 = \\frac{3}{10}$이에요. $\\frac{3}{10}$은 몫이고, $\\frac{6}{5}$은 크기가 달라져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분자가 나누어떨어지지 않으면 **크기가 같은 분수**로 바꿔 분자를 나누어떨어지게 만들어요. 분모와 분자에 나누는 수를 곱하면 언제나 돼요.",
        },
      ],
    },
    {
      id: "as-multiplication",
      title: "÷(자연수)를 ×(단위분수)로",
      blocks: [
        {
          type: "widget",
          widget: "FractionAreaGrid",
          params: { a: 3, b: 4, c: 1, d: 2, lock: ["a", "b", "c"] },
          caption: "피자 한 판을 네모로 그렸어요. '세로 분모'는 몇 명이 나누는지예요. 2, 3, 4, 5로 바꾸며 진한 보라 칸 수와 전체 칸 수를 세어 보세요.",
        },
        {
          type: "text",
          md: "왼쪽 **세로 기둥 3개**(아래 주황 글씨 '가로 3/4')가 피자 $\\frac{3}{4}$판이에요. 2명이 나누려고 가로로 **2줄**로 자르면, 그 기둥들의 아래 줄 **진한 보라** 3칸이 한 사람 몫이에요. 한 판이 $4 \\times 2 = 8$칸이 되었고 보라는 3칸이니 $\\frac{3}{8}$판이에요.\n'2명이 똑같이 나눈 한 몫'은 '$\\frac{3}{4}$판의 **절반**($\\frac{1}{2}$)'과 같은 말이에요.",
        },
        { type: "math", tex: "\\frac{3}{4} \\div 2 = \\frac{3}{4} \\times \\frac{1}{2} = \\frac{3}{4 \\times 2} = \\frac{3}{8}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{5}{6} \\div 4$를 계산해 보세요.",
            answer: 5 / 24,
            hints: ["$\\div 4$를 $\\times \\frac{1}{4}$로 바꿔 보세요."],
            explain: "$\\frac{5}{6} \\div 4 = \\frac{5}{6} \\times \\frac{1}{4} = \\frac{5}{24}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "(분수) ÷ (자연수)",
          md: "$\\div \\bullet$는 $\\times \\frac{1}{\\bullet}$과 같아요($\\frac{1}{\\bullet}$처럼 분자가 1인 분수를 **단위분수**라고 해요). 그래서 (분수) ÷ (자연수)는 **분모에 자연수를 곱한** 분수가 돼요: 조각이 그만큼 잘게 잘리니까요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "자연수를 분자에 곱하면 안 돼요. $\\frac{3}{4} \\div 2$를 $\\frac{6}{4}$으로 하면 오히려 2배가 돼요. 나누면 한 사람 몫은 **작아져야** 해요.",
        },
      ],
    },
    {
      id: "mixed",
      title: "(대분수) ÷ (자연수)",
      blocks: [
        {
          type: "widget",
          widget: "FractionSharer",
          params: { a: 9, b: 4, n: 3, k: 1, lock: ["a", "b"] },
          caption: "피자 2와 4분의 1판을 3명이 나누어요. 모두 몇 조각이고, 한 사람에게 몇 조각씩 가나요?",
        },
        {
          type: "text",
          md: "막대를 보면 $\\frac{1}{4}$판짜리 조각이 $4 + 4 + 1 = 9$개예요. 그래서 $2\\frac{1}{4} = \\frac{9}{4}$, 이렇게 대분수를 **가분수로 바꾸면** 조각 수가 분자에 바로 보여요. 9조각을 3명이 나누면 3조각씩이에요.",
        },
        { type: "math", tex: "2\\frac{1}{4} \\div 3 = \\frac{9}{4} \\div 3 = \\frac{9 \\div 3}{4} = \\frac{3}{4}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3\\frac{1}{3} \\div 5$를 계산해 보세요.",
            answer: 2 / 3,
            hints: ["$3\\frac{1}{3}$을 가분수로 바꾸면 얼마인가요?"],
            explain: "$3\\frac{1}{3} = \\frac{10}{3}$이고, $\\frac{10}{3} \\div 5 = \\frac{10 \\div 5}{3} = \\frac{2}{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "자연수 부분만 나누면 안 돼요. $2\\frac{1}{4} \\div 3$에서 2만 3으로 나누면 분수 부분 $\\frac{1}{4}$은 나누지 않은 셈이에요. 대분수는 **가분수로 바꾼 뒤** 나눠요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-multiply-den",
      question: "나누는데 왜 분모에 곱해요?",
      answer: [
        {
          type: "text",
          md: "똑같이 2명이 나누려면 **한 조각을 둘로 자르면** 돼요. 그러면 조각 크기가 절반이 되고, 분모는 2배가 돼요. 조각 수는 그대로인데 조각이 작아졌으니, 한 사람 몫은 처음 조각 수만큼의 '작은 조각'이에요. $\\frac{3}{4} \\div 2 = \\frac{3}{8}$.",
        },
      ],
      children: [
        {
          id: "why-or-numerator",
          question: "분자를 나누는 방법과 답이 같아요?",
          answer: [
            {
              type: "text",
              md: "같아요. $\\frac{4}{5} \\div 2$를 분자로 나누면 $\\frac{2}{5}$, 분모에 곱하면 $\\frac{4}{10}$이에요. 두 분수는 약분하면 같은 크기예요. 분자가 나누어떨어질 때는 분자를 나누는 것이 더 간단할 뿐이에요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
        {
          id: "why-div-is-times",
          question: "÷ 2가 왜 × 1/2과 같아요?",
          answer: [
            {
              type: "text",
              md: "둘로 똑같이 나눈 것 중 하나가 바로 **절반**, 곧 $\\frac{1}{2}$만큼이에요. '6을 2로 나눈 것'과 '6의 $\\frac{1}{2}$'은 둘 다 3이죠. 그리고 '~의 $\\frac{1}{2}$'은 분수의 곱셈이에요.",
            },
          ],
          leadsTo: "e6-fraction-multiplication",
        },
      ],
    },
    {
      id: "why-not-divisible-answer",
      question: "1 ÷ 4는 나누어지지 않는데 어떻게 답이 있어요?",
      answer: [
        {
          type: "text",
          md: "자연수만 쓸 때는 몫 0, 나머지 1이라고 했어요. 하지만 피자처럼 **자를 수 있는 것**은 넷으로 잘라서 똑같이 나눌 수 있어요. 그 한 조각이 $\\frac{1}{4}$이에요. 분수를 쓰면 자연수끼리의 나눗셈도 언제나 정확한 몫을 가질 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-remainder-still",
          question: "그럼 나머지는 이제 안 써요?",
          answer: [
            {
              type: "text",
              md: "써요. 사람, 구슬, 의자처럼 **자를 수 없는 것**은 나머지로 말해야 해요. 학생 13명을 4모둠으로 나누면 '3명씩, 1명 남음'이지 '$3\\frac{1}{4}$명씩'은 아니죠. 무엇을 나누는지 보고 고르면 돼요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-order",
      question: "3 ÷ 4와 4 ÷ 3은 같아요?",
      answer: [
        {
          type: "text",
          md: "달라요. $3 \\div 4 = \\frac{3}{4}$은 1보다 작고, $4 \\div 3 = \\frac{4}{3} = 1\\frac{1}{3}$은 1보다 커요. 피자 3판을 4명이 나눌 때와 4판을 3명이 나눌 때를 떠올려 보면 뒤쪽이 더 많이 먹어요. 나눗셈은 순서를 바꾸면 답이 달라져요.",
        },
      ],
      children: [
        {
          id: "why-which-numerator",
          question: "어느 수가 분자로 가는지 헷갈려요.",
          answer: [
            {
              type: "text",
              md: "**나누어지는 수가 위(분자), 나누는 수가 아래(분모)**예요. '피자 3판을'이 나누어지는 양, '4명이'가 나누는 수예요. $\\div$ 기호의 점 두 개 사이 가로줄을 분수 막대라고 생각하면 위아래가 기억나요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-always-smaller",
      question: "나누면 항상 작아져요?",
      answer: [
        {
          type: "text",
          md: "2 이상인 자연수로 나누면 늘 작아져요. 여럿이 나누면 한 사람 몫은 전체보다 작으니까요. 1로 나누면 혼자 다 가지니 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-divide-by-fraction",
          question: "분수로 나누면요?",
          answer: [
            {
              type: "text",
              md: "그건 다음 개념의 이야기예요. 미리 살짝 보면, 1보다 작은 분수로 나누면 몫이 **더 커져요**. '2 L를 $\\frac{1}{2}$ L씩 나누면 몇 컵?'의 답은 4컵이거든요. 나눗셈이 '몇 번 들어가나'를 세는 뜻도 있기 때문이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-where-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "무언가를 **똑같이 나눌 때**마다 써요. 4인분 요리법에 설탕이 $\\frac{3}{4}$컵이면, 1인분에는 $\\frac{3}{4} \\div 4 = \\frac{3}{16}$컵이 들어요. 끈 $2\\frac{2}{3}$ m를 4명이 나누거나, 피자 3판을 4명이 나눌 때도 마찬가지예요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "곧 배울 **비와 비율**에서도 '3 ÷ 4 = $\\frac{3}{4}$'처럼 몫을 분수로 나타내는 일을 아주 많이 해요.",
        },
      ],
      children: [
        {
          id: "why-not-decimal",
          question: "소수로 나타내면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$3 \\div 4 = 0.75$처럼 소수로 딱 떨어질 때도 있어요. 하지만 $1 \\div 3$은 소수로 쓰면 $0.333\\cdots$처럼 끝나지 않아요. 분수로 쓰면 $\\frac{1}{3}$로 **정확하게** 쓸 수 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "eight-ninths",
      title: "분자를 나누기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\frac{8}{9} \\div 4$를 계산해 보세요.",
        answer: 2 / 9,
        hints: ["분자 8을 4로 나눌 수 있어요."],
        explain: "$\\frac{8}{9} \\div 4 = \\frac{8 \\div 4}{9} = \\frac{2}{9}$이에요.",
      },
    },
    {
      id: "seven-by-three",
      title: "몫을 분수로",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$7 \\div 3$의 몫을 분수로 나타내 보세요.",
        answer: 7 / 3,
        hints: ["나누어지는 수가 분자, 나누는 수가 분모예요."],
        explain: "$7 \\div 3 = \\frac{7}{3} = 2\\frac{1}{3}$이에요.",
      },
    },
    {
      id: "four-fifths-three",
      title: "5분의 4판을 세 명에게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "피자 $\\frac{4}{5}$판을 3명이 똑같이 나누어 먹으려고 해요. 조각을 알맞게 잘라 **남김없이** 똑같이 나누어 보세요.",
        widget: "FractionSharer",
        params: { a: 4, b: 5, n: 3, k: 1, lock: ["a", "b", "n"] },
        goal: (s) => {
          const f = share(s);
          return !!f && f.a === 4 && f.b === 5 && f.n === 3 && f.shareable;
        },
        hints: ["조각 4개는 3명이 똑같이 나눌 수 없어요. 한 조각을 더 잘게 잘라 보세요.", "조각 수가 3의 배수가 되려면 한 조각을 몇 개로 잘라야 할까요?"],
        explain: "한 조각을 3개로 자르면 $\\frac{4}{5} = \\frac{12}{15}$이 되어 한 사람이 4조각씩, 곧 $\\frac{4}{15}$판이에요. $\\frac{4}{5} \\div 3 = \\frac{4}{5 \\times 3} = \\frac{4}{15}$와 같아요. 6개로 잘라도 크기는 같아요.",
      },
    },
    {
      id: "rope",
      title: "끈을 네 도막으로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "길이가 $2\\frac{2}{3}$ m인 끈을 똑같이 4도막으로 잘랐어요. 한 도막은 몇 m일까요?",
        answer: 2 / 3,
        unit: "m",
        hints: ["$2\\frac{2}{3}$를 가분수로 바꿔 보세요.", "$\\frac{8}{3} \\div 4$에서 분자 8은 4로 나누어떨어져요."],
        explain: "$2\\frac{2}{3} \\div 4 = \\frac{8}{3} \\div 4 = \\frac{8 \\div 4}{3} = \\frac{2}{3}$이니 한 도막은 $\\frac{2}{3}$ m예요.",
      },
    },
    {
      id: "wrong-multiply",
      title: "잘못 계산한 수 바로잡기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 수를 5로 나누어야 할 것을 잘못하여 5를 곱했더니 $\\frac{25}{6}$이 되었어요. 바르게 계산한 값은 얼마일까요?",
        answer: 1 / 6,
        hints: ["먼저 어떤 수를 구해요. 5를 곱해서 $\\frac{25}{6}$이 되었으니 거꾸로 하면?", "어떤 수는 $\\frac{25}{6} \\div 5$예요. 그 수를 다시 5로 나눠요."],
        explain: "어떤 수는 $\\frac{25}{6} \\div 5 = \\frac{5}{6}$이에요. 바르게 계산하면 $\\frac{5}{6} \\div 5 = \\frac{1}{6}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "pizza", count: 3, label: "한 판에 4조각" },
      lines: [
        { who: "harin", text: "판마다 4조각으로 잘라 한\u00a0조각씩 받으면 3조각씩이야." },
        { who: "junho", text: "0판이 아니라 $\\frac{3}{4}$판이었구나!" },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "$3 \\div 4 = \\frac{3}{4}$. 나누어떨어지지 않아도 몫을 분수로 쓸 수 있어요." }],
    },
  ],
  summary: {
    picture: { anim: "E6PizzaShare" },
    tex: "\\frac{\\blacktriangle}{\\blacksquare} \\div \\bullet = \\frac{\\blacktriangle}{\\blacksquare \\times \\bullet}",
    line: "나누어떨어지지 않아도 몫은 분수로 써요. 분수를 자연수로 나누면 분모에 그 자연수를 곱해요.",
  },
};

export default lesson;
