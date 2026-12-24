/**
 * 근호를 포함한 식의 곱셈과 나눗셈(중3).
 * 위젯: RadicalFactorBoard(근호 안의 소인수 타일: 합치기·꺼내기·넣기·지우기), RootDenominatorClearer(분모의 유리화)
 * 곱셈 공식을 쓰는 유리화((a+√b)(a−√b))는 다항식의 곱셈 단원 몫이라 다루지 않는다.
 */
import type { Lesson } from "@/content/types";
import type { RadicalFactorBoardState } from "@/widgets/RadicalFactorBoard";
import type { RootDenominatorClearerState } from "@/widgets/RootDenominatorClearer";

const board = (s: unknown): RadicalFactorBoardState | null => (s && typeof s === "object" && "simplest" in s && "inside" in s ? (s as RadicalFactorBoardState) : null);
const clearer = (s: unknown): RootDenominatorClearerState | null => (s && typeof s === "object" && "minimalK" in s && "rational" in s ? (s as RootDenominatorClearerState) : null);

const lesson: Lesson = {
  conceptId: "m3-radical-mul-div",

  hook: {
    title: "정확히 4일까?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }],
        prop: { item: "calculator", label: "1.414 × 2.828 = 3.998…" },
        lines: [{ who: "doyun", text: "가로 $\\sqrt{2}$ cm, 세로 $\\sqrt{8}$ cm인 직사각형의 넓이를 어림했어." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "neutral" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "계산기가 3.998…이래. 4보다 작으니 4는 아니야." },
          { who: "minseo", text: "난 4 같아. 자른 값끼리 곱해서 모자란 거지." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }],
        lines: [{ who: "junho", text: "어림하지 않고 $\\sqrt{2} \\times \\sqrt{8}$을 계산할 수는 없어?" }],
      },
    ],
    md: "어림값 없이 확인해 봐요. 아래에서 두 근호를 하나로 합친 다음, 근호 안의 타일을 짝지어 밖으로 꺼내 보세요.",
    widget: { widget: "RadicalFactorBoard", params: { mode: "multiply", left: [1, 2], right: [1, 8] } },
  },

  steps: [
    {
      id: "multiply",
      title: "√a × √b = √ab",
      blocks: [
        {
          type: "text",
          md: "두 근호를 하나로 합쳐 보세요. 합치기 전과 뒤의 **어림값**을 견줘 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalFactorBoard",
          params: { mode: "multiply", left: [1, 3], right: [1, 5] },
          caption: "√3 × √5를 하나의 근호로 나타내면 무엇인가요? 어림값이 바뀌나요?",
        },
        {
          type: "text",
          md: "$\\sqrt{3} \\times \\sqrt{5}$를 제곱하면 $(\\sqrt{3})^2 \\times (\\sqrt{5})^2 = 3 \\times 5 = 15$예요. 게다가 양수이니 $15$의 양의 제곱근, 곧 $\\sqrt{15}$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{2} \\times \\sqrt{18}$의 값을 구해 보세요.",
            answer: 6,
            hints: ["하나의 근호로 합치면 $\\sqrt{2 \\times 18}$이에요.", "$36$은 어떤 수의 제곱인가요?"],
            explain: "$\\sqrt{2} \\times \\sqrt{18} = \\sqrt{36} = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $b > 0$이고 $m$, $n$이 유리수일 때\n\n$\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}$, $\\quad m\\sqrt{a} \\times n\\sqrt{b} = mn\\sqrt{ab}$",
        },
      ],
    },
    {
      id: "take-out",
      title: "근호 밖으로 꺼내기",
      blocks: [
        {
          type: "anim",
          anim: "M3RadicalTakeOut",
          caption: "넓이가 8인 정사각형을 넷으로 나누면 한 변이 어떻게 보이는지 보세요.",
        },
        {
          type: "check",
          key: "take-out.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 넓이가 $27$인 정사각형의 가로, 세로를 각각 셋으로 똑같이 나눠요. $\\sqrt{27} = \\square\\sqrt{3}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
            answer: 3,
            hints: ["작은 정사각형은 몇 개이고, 하나의 넓이는 얼마인가요?", "큰 정사각형의 한 변은 작은 정사각형의 한 변 몇 개와 같나요?"],
            explain: "작은 정사각형 $9$개가 생기고 하나의 넓이는 $27 \\div 9 = 3$, 한 변은 $\\sqrt{3}$이에요. 큰 정사각형의 한 변은 그 $3$개라서 $\\sqrt{27} = 3\\sqrt{3}$이에요.",
          },
        },
        {
          type: "text",
          md: "소인수분해로도 꺼낼 수 있어요. $\\sqrt{12} = \\sqrt{2^2 \\times 3} = \\sqrt{2^2} \\times \\sqrt{3} = 2\\sqrt{3}$이에요. 근호 안에 **같은 소인수 두 개**가 있으면 그중 하나를 근호 밖으로 꺼낼 수 있어요. $\\sqrt{72}$의 타일을 짝지어 꺼내 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalFactorBoard",
          params: { mode: "simplify", n: 72 },
          caption: "더 꺼낼 짝이 없을 때까지 꺼내면 어떤 꼴이 되나요?",
        },
        {
          type: "check",
          key: "take-out.2",
          question: {
            kind: "choice",
            prompt: "$\\sqrt{50}$을 $a\\sqrt{b}$ 꼴로 바르게 나타낸 것은 어느 것일까요? ($b$는 가장 작은 자연수)",
            choices: ["$2\\sqrt{5}$", "$5\\sqrt{2}$", "$25\\sqrt{2}$", "$10\\sqrt{5}$"],
            answer: 1,
            hints: ["$50$을 소인수분해해 보세요.", "$50 = 5^2 \\times 2$예요."],
            explain: "$\\sqrt{50} = \\sqrt{5^2 \\times 2} = 5\\sqrt{2}$예요. 어림값도 $5 \\times 1.414 = 7.07$로 $\\sqrt{50} = 7.07\\cdots$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $b > 0$일 때 $\\sqrt{a^2 b} = a\\sqrt{b}$예요. 근호 안을 소인수분해해서 **제곱인 인수를 모두 밖으로** 꺼내면 가장 간단한 꼴이 돼요.",
        },
      ],
    },
    {
      id: "put-in",
      title: "근호 안으로 넣기",
      blocks: [
        {
          type: "text",
          md: "거꾸로 근호 밖의 수를 근호 안으로 넣을 수도 있어요. 밖의 수는 근호 안으로 들어가면 **제곱**이 돼요. $3\\sqrt{2}$의 $3$을 눌러 넣어 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalFactorBoard",
          params: { mode: "simplify", n: 2, coef: 3 },
          caption: "3√2를 근호 하나로 나타내면 무엇인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$3\\sqrt{2}$와 $2\\sqrt{3}$ 가운데 더 큰 수는 어느 것일까요?",
            choices: ["$3\\sqrt{2}$", "$2\\sqrt{3}$", "두 수는 같아요"],
            answer: 0,
            hints: ["두 수의 밖의 수를 모두 근호 안으로 넣어 보세요."],
            explain: "$3\\sqrt{2} = \\sqrt{9 \\times 2} = \\sqrt{18}$, $2\\sqrt{3} = \\sqrt{4 \\times 3} = \\sqrt{12}$예요. $18 > 12$이므로 $3\\sqrt{2}$가 더 커요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$3\\sqrt{2}$를 $\\sqrt{6}$이나 $\\sqrt{32}$로 바꾸면 틀려요. 근호 안으로 들어가는 것은 $3$이 아니라 $3^2 = 9$예요. 그래서 $3\\sqrt{2} = \\sqrt{18}$이에요.",
        },
      ],
    },
    {
      id: "divide",
      title: "√a ÷ √b = √(a/b)",
      blocks: [
        {
          type: "text",
          md: "나눗셈도 하나의 근호로 합칠 수 있어요. 합친 다음, 분자와 분모에 같은 소인수가 있으면 약분하듯 지워 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalFactorBoard",
          params: { mode: "divide", top: 30, bottom: 6 },
          caption: "√30 ÷ √6은 무엇인가요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sqrt{30} \\div \\sqrt{6} = \\frac{\\sqrt{30}}{\\sqrt{6}} \\\\ = \\sqrt{\\frac{30}{6}} = \\sqrt{5} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{48} \\div \\sqrt{3}$의 값을 구해 보세요.",
            answer: 4,
            hints: ["하나의 근호로 합치면 $\\sqrt{\\dfrac{48}{3}}$이에요."],
            explain: "$\\sqrt{48} \\div \\sqrt{3} = \\sqrt{\\dfrac{48}{3}} = \\sqrt{16} = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $b > 0$일 때 $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$예요. 또 $\\sqrt{\\dfrac{5}{9}} = \\dfrac{\\sqrt{5}}{\\sqrt{9}} = \\dfrac{\\sqrt{5}}{3}$처럼 분모의 제곱인 수도 밖으로 꺼낼 수 있어요.",
        },
      ],
    },
    {
      id: "rationalize",
      title: "분모의 유리화",
      blocks: [
        {
          type: "text",
          md: "$\\dfrac{1}{\\sqrt{2}}$처럼 분모에 근호가 있으면 어림하기가 불편해요. $1 \\div 1.414\\cdots$를 해야 하니까요. 분자와 분모에 **같은 수**를 곱해도 분수의 값은 그대로예요. 어떤 수를 곱하면 분모의 근호가 사라질까요?",
        },
        {
          type: "widget",
          widget: "RootDenominatorClearer",
          params: { a: 1, b: 2 },
          caption: "분모의 근호가 사라지는 수를 찾아보세요. 어림값은 바뀌나요?",
        },
        {
          type: "text",
          md: "분모에 근호가 있을 때 분자와 분모에 0이 아닌 같은 수를 곱해 분모를 유리수로 고치는 것을 **분모의 유리화**라고 해요. 분모가 $\\sqrt{8}$이면 $\\sqrt{8}$을 곱해도 되지만, 더 작은 수로도 될까요?",
        },
        {
          type: "widget",
          widget: "RootDenominatorClearer",
          params: { a: 1, b: 8 },
          caption: "√8 대신 더 작은 근호를 곱해도 분모가 유리수가 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\dfrac{6}{\\sqrt{3}}$의 분모를 유리화한 것은 어느 것일까요?",
            choices: ["$2\\sqrt{3}$", "$6\\sqrt{3}$", "$\\dfrac{\\sqrt{3}}{2}$", "$\\sqrt{2}$"],
            answer: 0,
            hints: ["분자와 분모에 $\\sqrt{3}$을 곱해 보세요.", "$\\sqrt{3} \\times \\sqrt{3} = 3$이에요."],
            explain: "$\\dfrac{6}{\\sqrt{3}} = \\dfrac{6 \\times \\sqrt{3}}{\\sqrt{3} \\times \\sqrt{3}} = \\dfrac{6\\sqrt{3}}{3} = 2\\sqrt{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\dfrac{a}{\\sqrt{b}} = \\dfrac{a \\times \\sqrt{b}}{\\sqrt{b} \\times \\sqrt{b}} = \\dfrac{a\\sqrt{b}}{b}$ ($b > 0$). 분모를 먼저 $a\\sqrt{b}$ 꼴로 간단히 하면 곱할 수가 작아져요. $\\dfrac{1}{\\sqrt{8}} = \\dfrac{1}{2\\sqrt{2}} = \\dfrac{\\sqrt{2}}{4}$처럼요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "분자에만 $\\sqrt{2}$를 곱하면 값이 $\\sqrt{2}$배로 바뀌어요. 분수의 값을 그대로 두려면 **분자와 분모에 똑같이** 곱해야 해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-mul",
      question: "√a × √b가 왜 √ab예요?",
      answer: [
        {
          type: "text",
          md: "$\\sqrt{a} \\times \\sqrt{b}$를 제곱해 봐요. 곱셈은 순서를 바꿔도 되니 $(\\sqrt{a} \\times \\sqrt{b})^2 = (\\sqrt{a})^2 \\times (\\sqrt{b})^2 = ab$예요. 그러니 $\\sqrt{a} \\times \\sqrt{b}$는 $ab$의 제곱근이에요. 또 양수끼리 곱했으니 양수예요. $ab$의 양의 제곱근이 바로 $\\sqrt{ab}$예요.",
        },
      ],
      children: [
        {
          id: "why-positive-only",
          question: "왜 a > 0, b > 0이라는 조건이 붙어요?",
          answer: [
            {
              type: "text",
              md: "근호 안이 음수이면 그 제곱근이 실수 안에 없어서, $\\sqrt{-2}$ 같은 것은 아직 수로 다룰 수 없어요. 그래서 근호 안이 양수일 때만 이 성질을 써요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-not-add",
      question: "곱셈이 √ab라면, √a + √b도 √(a+b)예요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7$이지만 $\\sqrt{9 + 16} = \\sqrt{25} = 5$예요. 곱셈에서 되는 성질이 덧셈에서도 된다는 보장은 없어요.",
        },
      ],
      children: [
        {
          id: "why-not-add-picture",
          question: "그림으로 보면 왜 다른 거예요?",
          answer: [
            {
              type: "text",
              md: "직각을 낀 두 변이 $\\sqrt{a}$, $\\sqrt{b}$인 직각삼각형을 그리면 빗변은 피타고라스 정리로 $\\sqrt{a + b}$예요. 그런데 두 변을 이어 붙인 길이 $\\sqrt{a} + \\sqrt{b}$보다 빗변 하나가 늘 짧아요. 삼각형에서 한 변은 나머지 두 변의 합보다 짧으니까요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-simplify",
      question: "√12를 그냥 두면 안 돼요? 왜 2√3으로 바꿔요?",
      answer: [
        {
          type: "text",
          md: "값은 같으니 틀린 것은 아니에요. 하지만 간단히 하면 좋은 점이 있어요. $\\sqrt{3} \\approx 1.732$만 알면 $2\\sqrt{3} \\approx 3.464$를 바로 어림할 수 있고, 다음 레슨에서 $\\sqrt{12} + \\sqrt{3}$ 같은 덧셈도 $2\\sqrt{3} + \\sqrt{3} = 3\\sqrt{3}$으로 할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-find-square-factor",
          question: "근호 안에서 제곱인 인수는 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: "소인수분해를 하면 보여요. $72 = 2^3 \\times 3^2 = 2^2 \\times 3^2 \\times 2$이니 $2^2$과 $3^2$을 꺼내 $\\sqrt{72} = 2 \\times 3 \\times \\sqrt{2} = 6\\sqrt{2}$예요. 지수가 짝수인 부분이 밖으로 나와요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
    {
      id: "why-rationalize",
      question: "분모를 왜 굳이 유리화해요?",
      answer: [
        {
          type: "text",
          md: "어림하고 비교하기 쉬워서예요. $\\dfrac{1}{\\sqrt{2}}$를 어림하려면 $1 \\div 1.414\\cdots$를 해야 하지만, $\\dfrac{\\sqrt{2}}{2}$는 $1.414 \\div 2 = 0.707$로 바로 나와요. 또 답을 같은 꼴로 맞추면 서로 같은 수인지 한눈에 알 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-same-value",
          question: "분자와 분모에 같은 수를 곱하면 왜 값이 그대로예요?",
          answer: [
            {
              type: "text",
              md: "$\\dfrac{\\sqrt{2}}{\\sqrt{2}} = 1$이니, 분자와 분모에 $\\sqrt{2}$를 곱하는 것은 $1$을 곱하는 것과 같아요. 크기가 같은 분수를 만들 때 분자와 분모에 같은 자연수를 곱한 것과 같은 원리예요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "mul-to-integer",
      title: "곱하면 자연수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{3} \\times \\sqrt{12}$의 값을 구해 보세요.",
        answer: 6,
        hints: ["하나의 근호로 합쳐 보세요."],
        explain: "$\\sqrt{3} \\times \\sqrt{12} = \\sqrt{36} = 6$이에요.",
      },
    },
    {
      id: "root-75",
      title: "√75 간단히",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\sqrt{75}$를 $a\\sqrt{b}$ 꼴로 나타낸 것은 어느 것일까요? ($b$는 가장 작은 자연수)",
        choices: ["$3\\sqrt{5}$", "$5\\sqrt{3}$", "$25\\sqrt{3}$", "$15\\sqrt{5}$"],
        answer: 1,
        hints: ["$75 = 25 \\times 3$이에요."],
        explain: "$\\sqrt{75} = \\sqrt{5^2 \\times 3} = 5\\sqrt{3}$이에요.",
      },
    },
    {
      id: "simplify-180",
      title: "√180을 가장 간단히",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "타일을 짝지어 꺼내 $\\sqrt{180}$을 **가장 간단한** $a\\sqrt{b}$ 꼴로 만들어 보세요.",
        widget: "RadicalFactorBoard",
        params: { mode: "simplify", n: 180 },
        goal: (s) => {
          const t = board(s);
          return !!t && t.coef === 6 && t.inside === 5;
        },
        hints: ["$180 = 2^2 \\times 3^2 \\times 5$예요.", "짝이 있는 소인수는 모두 꺼내요."],
        explain: "$\\sqrt{180} = \\sqrt{2^2 \\times 3^2 \\times 5} = 2 \\times 3 \\times \\sqrt{5} = 6\\sqrt{5}$예요.",
      },
    },
    {
      id: "rationalize-10",
      title: "분모 유리화",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\dfrac{10}{\\sqrt{5}}$의 분모를 유리화한 것은 어느 것일까요?",
        choices: ["$2\\sqrt{5}$", "$\\sqrt{2}$", "$5\\sqrt{2}$", "$\\dfrac{\\sqrt{5}}{2}$"],
        answer: 0,
        hints: ["분자와 분모에 $\\sqrt{5}$를 곱해 보세요."],
        explain: "$\\dfrac{10}{\\sqrt{5}} = \\dfrac{10\\sqrt{5}}{5} = 2\\sqrt{5}$예요.",
      },
    },
    {
      id: "smallest-multiplier",
      title: "가장 작은 수 곱하기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\dfrac{3}{\\sqrt{12}}$의 분자와 분모에 **가장 작은** 근호를 곱해 분모를 유리수로 만들어 보세요.",
        widget: "RootDenominatorClearer",
        params: { a: 3, b: 12 },
        goal: (s) => {
          const t = clearer(s);
          return !!t && t.best;
        },
        hints: ["$\\sqrt{12}$를 먼저 $a\\sqrt{b}$ 꼴로 나타내 보세요.", "$\\sqrt{12} = 2\\sqrt{3}$이에요. 근호가 사라지려면 무엇이 더 필요한가요?"],
        explain: "$\\sqrt{12} = 2\\sqrt{3}$이라 $\\sqrt{3}$만 곱하면 돼요. $\\dfrac{3\\sqrt{3}}{\\sqrt{36}} = \\dfrac{3\\sqrt{3}}{6} = \\dfrac{\\sqrt{3}}{2}$예요.",
      },
    },
    {
      id: "approx-small",
      title: "어림값 옮기기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{2} = 1.414$로 계산할 때, $\\sqrt{0.0002}$의 값을 구해 보세요.",
        answer: 0.01414,
        hints: ["$0.0002 = \\dfrac{2}{10000}$이에요.", "$\\sqrt{10000} = 100$이에요."],
        explain: "$\\sqrt{0.0002} = \\sqrt{\\dfrac{2}{10000}} = \\dfrac{\\sqrt{2}}{100} = \\dfrac{1.414}{100} = 0.01414$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$\\sqrt{2} \\times \\sqrt{8} = \\sqrt{16}$" },
      lines: [
        { who: "doyun", text: "3.998…은 어림값을 곱한 거였어. 정확히 4야!" },
        { who: "junho", text: "근호 안끼리 곱하니까 $\\sqrt{16}$이네." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "$\\sqrt{8}$은 $\\sqrt{2}$의 두 배라서 $2\\sqrt{2}$였어." },
        { who: "pago", text: "맞아요. 근호 안의 제곱인 인수는 밖으로 꺼낼 수 있어요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3RadicalTakeOut" },
    tex: "\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}",
    line: "근호끼리 곱하면 근호 안끼리 곱해요. 근호 안의 제곱인 인수는 밖으로 꺼낼 수 있어요.",
  },
};

export default lesson;
