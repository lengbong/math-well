/**
 * 함수와 함숫값(중2, 일차함수와 그래프).
 * 2022 개정: "x의 값이 변함에 따라 y의 값이 하나씩 정해지는 관계". 정의역·공역·치역은 다루지 않는다.
 * 위젯: FunctionMachineTester(기계에 x를 넣어 y가 몇 개 나오는지 모으기)
 */
import type { Lesson } from "@/content/types";
import type { FunctionMachineTesterState } from "@/widgets/FunctionMachineTester";

const machine = (s: unknown): FunctionMachineTesterState | null =>
  s && typeof s === "object" && "kind" in s && "outputs" in s ? (s as FunctionMachineTesterState) : null;

const lesson: Lesson = {
  conceptId: "m2-function-concept",

  hook: {
    title: "믿을 수 있는 자판기",
    comic: [
      {
        scene: "street",
        narration: "학교 앞 자판기",
        actors: [{ who: "doyun", mood: "worried", pose: "point" }, { who: "harin", mood: "surprised" }],
        prop: { item: "bottle" },
        lines: [
          { who: "doyun", text: "어제는 3번을 누르니 물이 나왔는데, 오늘은 주스가 나왔어." },
          { who: "harin", text: "같은 버튼인데 나오는 게 달라?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "3번이랑 4번이 둘 다 물인 것도 고장이야. 버튼마다 달라야지!" },
          { who: "minseo", text: "그 둘이 정말 같은 문제일까?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "어떤 게 진짜 고장인지 헷갈려." },
          { who: "pago", text: "어떤 자판기라야 믿을 수 있을까요?" },
        ],
      },
    ],
    md: "자판기 대신 수를 넣으면 수가 나오는 기계가 두 대 있어요. $x$를 바꿔 넣으며 두 기계가 무엇이 다른지 보세요.",
    widget: { widget: "FunctionMachineTester", params: { rules: [{ kind: "linear", a: 2, b: 0 }, { kind: "divisors" }], x: 1 } },
  },

  steps: [
    {
      id: "one-output",
      title: "하나를 넣으면 하나가 정해진다",
      blocks: [
        {
          type: "text",
          md: "기계 1은 넣은 수를 2배 하고, 기계 2는 넣은 수의 약수를 내놓아요. $x$를 1부터 8까지 넣으며 아래 표에 모이는 $y$를 살펴보세요.",
        },
        {
          type: "widget",
          widget: "FunctionMachineTester",
          params: { rules: [{ kind: "linear", a: 2, b: 0 }, { kind: "divisors" }], x: 1 },
          caption: "기계 2에서 y가 딱 하나만 나오는 x는 무엇인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "기계 2('$x$의 약수')에 $x = 6$을 넣으면 $y$의 값은 모두 몇 개 나올까요?",
            answer: 4,
            unit: "개",
            hints: ["6을 나누어떨어지게 하는 자연수를 모두 찾아봐요."],
            explain: "6의 약수는 1, 2, 3, 6으로 4개예요. $x$ 하나에 $y$가 4개나 나오니, $y$가 하나로 정해지지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "함수",
          md: "두 변수 $x$, $y$에 대하여 $x$의 값이 변함에 따라 $y$의 값이 **하나씩** 정해지는 관계가 있을 때, **$y$를 $x$의 함수**라고 해요. 기계 1의 $y = 2x$는 함수이고, 기계 2는 함수가 아니에요.",
        },
      ],
    },
    {
      id: "function-or-not",
      title: "함수인 것과 아닌 것 가려내기",
      blocks: [
        {
          type: "text",
          md: "이번에는 기계가 네 대예요. 기계마다 $x$를 여러 개 넣어 보고, $y$가 **언제나 하나씩** 나오는지 확인해 보세요. 한 번이라도 여러 개가 나오거나 아무것도 안 나오면 함수가 아니에요.",
        },
        {
          type: "widget",
          widget: "FunctionMachineTester",
          params: { rules: [{ kind: "remainder", m: 3 }, { kind: "absolute" }, { kind: "lessThan" }, { kind: "divisorCount" }], x: 1 },
          caption: "'3으로 나눈 나머지' 기계는 x = 1과 x = 4에서 같은 y가 나와요. 그래도 함수일까요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $y$가 $x$의 함수가 **아닌** 것은 무엇일까요? ($x$는 자연수)",
            choices: ["$x$를 3으로 나눈 나머지 $y$", "$x$보다 작은 자연수 $y$", "$x$의 약수의 개수 $y$", "한 변의 길이가 $x$ cm인 정사각형의 둘레의 길이 $y$ cm"],
            answer: 1,
            hints: ["$x = 4$를 넣었을 때 $y$가 몇 개인지 하나씩 따져 봐요."],
            explain: "4보다 작은 자연수는 1, 2, 3으로 3개예요. $y$가 하나로 정해지지 않으니 함수가 아니에요. 나머지 셋은 $x$를 정하면 $y$가 하나씩 정해져요.",
          },
        },
        {
          type: "anim",
          anim: "M2FunctionArrows",
          caption: "세 기계에 1, 2, 3, 4를 넣고 나오는 수로 화살표를 그려요. $x$에서 나가는 화살표를 세어 보세요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "\"$x$가 다르면 $y$도 달라야 함수\"라고 생각하기 쉬워요. 그렇지 않아요. 3으로 나눈 나머지는 $x = 1$과 $x = 4$에서 똑같이 1이지만, $x$를 정하면 $y$가 하나로 정해지니 함수예요. 따질 것은 **$x$ 하나에 $y$가 하나인가**뿐이에요.",
        },
      ],
    },
    {
      id: "proportions-are-functions",
      title: "정비례와 반비례도 함수",
      blocks: [
        {
          type: "text",
          md: "중학교 1학년 때 배운 정비례 $y = 3x$와 반비례 $y = \\frac{12}{x}$를 기계로 만들었어요. $x$를 바꿔 넣어 보세요.",
        },
        {
          type: "widget",
          widget: "FunctionMachineTester",
          params: { rules: [{ kind: "linear", a: 3, b: 0 }, { kind: "inverse", k: 12 }], x: 1, xRange: [1, 6] },
          caption: "두 기계에서 y가 여러 개 나오는 x가 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "넓이가 12 cm²인 직사각형의 가로의 길이를 $x$ cm, 세로의 길이를 $y$ cm라 해요. $x = 8$일 때 $y$의 값은 얼마일까요?",
            answer: 1.5,
            unit: "cm",
            hints: ["가로와 세로를 곱하면 12예요.", "$y = \\frac{12}{x}$에 $x = 8$을 넣어요."],
            explain: "$xy = 12$이니 $y = \\frac{12}{x}$예요. $x = 8$이면 $y = \\frac{12}{8} = \\frac{3}{2}$이에요. 가로를 정하면 세로가 하나로 정해지니 $y$는 $x$의 함수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "정비례 관계 $y = ax$와 반비례 관계 $y = \\frac{a}{x}$ $(a \\neq 0)$는 모두 $x$의 값을 정하면 $y$의 값이 하나씩 정해져요. 그래서 둘 다 **함수**예요. 함수는 이런 관계들을 한데 묶는 큰 이름이에요.",
        },
      ],
    },
    {
      id: "function-value",
      title: "f(x)와 함숫값",
      blocks: [
        {
          type: "text",
          md: "$y$가 $x$의 함수일 때, 이것을 기호로 $y = f(x)$와 같이 나타내요. 함수 $y = 2x + 1$은 $f(x) = 2x + 1$이라고 쓸 수 있어요. 아래에서 $x$를 바꾸며 $f(x)$가 어떻게 읽히는지 보세요.",
        },
        {
          type: "widget",
          widget: "FunctionMachineTester",
          params: { rules: [{ kind: "linear", a: 2, b: 1 }], x: 3, xRange: [-4, 6], notation: true },
          caption: "f(−2)는 얼마인가요? 식에 직접 넣어 계산한 값과 같은지 확인해 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "함숫값",
          md: "함수 $y = f(x)$에서 $x$의 값에 따라 하나씩 정해지는 $y$의 값 $f(x)$를 $x$에서의 **함숫값**이라고 해요. $f(x) = 2x + 1$이면 $f(3) = 2 \\times 3 + 1 = 7$이에요. $f(3)$은 \"$x = 3$일 때의 함숫값\"이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = -3x + 5$에 대하여 $f(2)$의 값은 얼마일까요?",
            answer: -1,
            hints: ["$x$ 자리에 2를 넣어요."],
            explain: "$f(2) = -3 \\times 2 + 5 = -6 + 5 = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "'함수(function)'라는 말은 17세기 수학자 라이프니츠가 쓰기 시작했고, $f(x)$라는 기호는 18세기 수학자 오일러가 처음 썼다고 알려져 있어요. $f$는 function의 첫 글자예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-exactly-one",
      question: "왜 y가 꼭 '하나씩'만 정해져야 해요?",
      answer: [
        {
          type: "text",
          md: "하나로 정해져야 **믿고 쓸 수 있기** 때문이에요. 버튼 하나에 음료가 하나로 정해진 자판기처럼, $x$를 알면 $y$를 틀림없이 말할 수 있어야 계산도 하고 예측도 할 수 있어요. $y$가 여러 개 나올 수 있으면 \"$x = 6$일 때 $y$는?\"에 한 가지로 답할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-same-y-ok",
          question: "그럼 서로 다른 x에서 같은 y가 나오는 건 괜찮아요?",
          answer: [
            {
              type: "text",
              md: "괜찮아요. 자판기에서 3번과 4번 버튼이 둘 다 물이어도 곤란할 게 없어요. 어느 버튼을 누르든 나올 것이 하나로 정해져 있으니까요. 곤란한 것은 **한 버튼에서 나오는 것이 그때그때 달라지는 것**뿐이에요.",
            },
          ],
          leadsTo: "e6-correspondence",
        },
      ],
    },
    {
      id: "why-f-notation",
      question: "y라고 쓰면 되는데 왜 f(x)라는 기호를 또 써요?",
      answer: [
        {
          type: "text",
          md: "$y$만 쓰면 \"$x$가 3일 때의 $y$의 값\"이라고 길게 말해야 해요. $f(3)$이라고 쓰면 **무엇을 넣었는지와 그 결과**를 한 번에 나타낼 수 있어요. $f(3) = 7$, $f(-2) = -3$처럼요. 함수가 여러 개일 때 $f(x)$, $g(x)$로 이름을 붙여 구별할 수도 있어요.",
        },
      ],
      children: [
        {
          id: "why-not-f-times-x",
          question: "f(x)는 f 곱하기 x인가요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $f(x)$는 통째로 하나의 기호예요. \"함수 $f$에 $x$를 넣어 나온 값\"이라는 뜻이에요. $2(x + 1)$처럼 문자와 괄호가 붙어 있으면 곱셈이지만, $f$가 함수의 이름일 때는 괄호 안이 '넣는 수'를 나타내요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
    {
      id: "why-inverse-is-function",
      question: "반비례는 x가 커지면 y가 작아지는데도 함수예요?",
      answer: [
        {
          type: "text",
          md: "네. 함수인지는 $y$가 커지는지 작아지는지와 상관없어요. $x$의 값 하나에 $y$의 값이 하나로 정해지기만 하면 돼요. $y = \\frac{12}{x}$에서 $x = 3$이면 $y = 4$로 딱 하나예요.",
        },
      ],
      children: [
        {
          id: "why-x-zero",
          question: "y = 12/x에서 x = 0이면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "어떤 수도 0으로 나눌 수 없어서 $x = 0$일 때는 $y$의 값이 없어요. 그래서 반비례 관계는 $x \\neq 0$인 범위에서만 생각해요. 그 범위 안에서는 $x$마다 $y$가 하나씩 정해지니 함수예요.",
            },
          ],
          leadsTo: "m1-inverse-proportion",
        },
      ],
    },
    {
      id: "why-no-formula",
      question: "식으로 쓸 수 없어도 함수예요?",
      answer: [
        {
          type: "text",
          md: "네. '자연수 $x$의 약수의 개수 $y$'는 한 줄짜리 식으로 쓰기 어렵지만, $x$를 정하면 $y$가 하나로 정해지니 함수예요. 함수는 식뿐 아니라 **표**나 **그래프**로도 나타낼 수 있어요. 시간에 따른 기온 그래프도 시각마다 기온이 하나씩 정해지니 함수예요.",
        },
      ],
      leadsTo: "m1-graph-reading",
    },
  ],

  challenges: [
    {
      id: "pick-function",
      title: "함수를 찾아라",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 $y$가 $x$의 함수인 것은 무엇일까요?",
        choices: ["자연수 $x$의 배수 $y$", "절댓값이 자연수 $x$인 수 $y$", "한 개에 500원인 사탕 $x$개의 값 $y$원", "자연수 $x$와 서로소인 자연수 $y$"],
        answer: 2,
        hints: ["$x = 2$를 넣었을 때 $y$가 하나로 정해지는지 각각 따져 봐요."],
        explain: "사탕 $x$개의 값은 $y = 500x$로 하나씩 정해져요. 2의 배수는 2, 4, 6, …으로 여러 개이고, 절댓값이 2인 수는 $2$와 $-2$ 두 개이고, 2와 서로소인 자연수도 1, 3, 5, …으로 여러 개라서 함수가 아니에요.",
      },
    },
    {
      id: "value-basic",
      title: "함숫값 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = 4x - 7$에 대하여 $f(3)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$x$ 자리에 3을 넣어 계산해요."],
        explain: "$f(3) = 4 \\times 3 - 7 = 12 - 7 = 5$예요.",
      },
    },
    {
      id: "find-input",
      title: "거꾸로 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "함수 $f(x) = 3x - 2$의 기계예요. $f(x) = 13$이 되도록 $x$를 맞춰 보세요.",
        widget: "FunctionMachineTester",
        params: { rules: [{ kind: "linear", a: 3, b: -2 }], x: 1, xRange: [-3, 8], notation: true },
        goal: (s) => {
          const m = machine(s);
          return !!m && m.kind === "linear" && m.value === 13;
        },
        hints: ["$x$를 1씩 늘리면 $f(x)$는 얼마씩 커지나요?", "$3x - 2 = 13$을 만족하는 $x$를 구해요."],
        explain: "$3x - 2 = 13$에서 $3x = 15$, $x = 5$예요. 실제로 $f(5) = 3 \\times 5 - 2 = 13$이에요.",
      },
    },
    {
      id: "mystery-machine",
      title: "수수께끼 기계",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "규칙이 가려진 함수 기계예요. 여러 수를 넣어 규칙을 짐작한 뒤, **0이 나오게 하는 $x$**를 찾아 맞춰 보세요.",
        widget: "FunctionMachineTester",
        params: { rules: [{ kind: "linear", a: -3, b: 12 }], x: 1, xRange: [-2, 8], hidden: true, notation: true },
        goal: (s) => {
          const m = machine(s);
          return !!m && m.value === 0;
        },
        hints: ["$x$가 1 커질 때 나오는 수가 얼마씩 변하는지 표에서 살펴봐요.", "나오는 수가 3씩 작아져요. 0이 되려면 몇 번 더 가야 할까요?"],
        explain: "$f(1) = 9$, $f(2) = 6$, $f(3) = 3$으로 3씩 작아지니 $f(4) = 0$이에요. 이 기계의 규칙은 $f(x) = -3x + 12$예요.",
      },
    },
    {
      id: "inverse-values",
      title: "두 함숫값의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = -\\frac{18}{x}$에 대하여 $f(-3) + f(6)$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$f(-3)$과 $f(6)$을 따로 구해요. 부호에 주의해요.", "$-\\frac{18}{-3}$은 양수예요."],
        explain: "$f(-3) = -\\frac{18}{-3} = 6$, $f(6) = -\\frac{18}{6} = -3$이에요. 따라서 $6 + (-3) = 3$이에요.",
      },
    },
    {
      id: "find-a-then-value",
      title: "숨은 수 a",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = ax + 3$에 대하여 $f(2) = -5$예요. $f(-1)$의 값은 얼마일까요?",
        answer: 7,
        hints: ["$f(2) = -5$를 식으로 쓰면 $2a + 3 = -5$예요.", "$a$를 구한 뒤 $x = -1$을 넣어요."],
        explain: "$2a + 3 = -5$에서 $2a = -8$, $a = -4$예요. $f(x) = -4x + 3$이니 $f(-1) = -4 \\times (-1) + 3 = 4 + 3 = 7$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      prop: { item: "bottle", count: 2 },
      lines: [
        { who: "junho", text: "3번, 4번이 둘 다 물이어도 괜찮구나. 누를 때마다 물 하나니까!" },
        { who: "doyun", text: "곤란한 건 한 버튼에서 나오는 게 그때그때 달라지는 거야." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "버튼 하나에 음료가 하나로 정해져야 믿을 수 있구나." },
        { who: "pago", text: "$x$ 하나에 $y$가 하나씩 정해지면 $y$는 $x$의 함수예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2FunctionArrows" },
    tex: "y = f(x)",
    line: "$x$마다 $y$가 딱 하나씩 정해지면 함수예요. 다른 $x$가 같은 $y$로 가도 괜찮아요.",
  },
};

export default lesson;
