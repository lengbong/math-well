/**
 * 순환소수를 분수로 나타내기(중2).
 * RepeatingDecimalShifter로 x에 10의 거듭제곱을 곱한 두 식의 '꼬리'를 맞춰 빼면 끝없는 부분이 사라진다는 것을 겪고,
 * 순환마디의 길이·순환하지 않는 부분에 따라 어떤 배수를 골라야 하는지 스스로 찾는다. 마지막에 0.999… = 1.
 */
import type { Lesson } from "@/content/types";
import type { RepeatingDecimalShifterState } from "@/widgets/RepeatingDecimalShifter";

const shifter = (s: unknown): RepeatingDecimalShifterState | null =>
  s && typeof s === "object" && "aligned" in s && "denominator" in s ? (s as RepeatingDecimalShifterState) : null;

const lesson: Lesson = {
  conceptId: "m2-repeating-decimal-to-fraction",

  hook: {
    title: "끝없는 꼬리를 자르는 법",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "paper", label: "$1 \\div 3 = 0.333\\cdots$" },
        lines: [
          { who: "doyun", text: "1 나누기 3이 0.333…\u2060이니까, 0.333…\u2060은 $\\frac{1}{3}$이네." },
          { who: "harin", text: "그럼 거꾸로, $0.\\dot{2}\\dot{7}$은 어떤 분수지?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "doyun", mood: "thinking" }],
        prop: { item: "paper", label: "$0.\\dot{2}\\dot{7} = \\frac{27}{100}$ ?" },
        lines: [
          { who: "harin", text: "점은 순환한다는 표시니까, 수는 0.27처럼 $\\frac{27}{100}$ 아닐까?" },
          { who: "doyun", text: "점이 찍히면 뒤에 27이 끝없이 더 붙는데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "junho", text: "꼬리가 끝이 없잖아! 가위도 못 대는데 어떻게 분수로 만들어?" }],
      },
    ],
    md: "아래에서 $x = 0.\\dot{2}\\dot{7}$에 10, 100, 1000을 곱해 보며 위아래 두 수의 꼬리가 똑같아지는 때를 찾아보세요.",
    widget: { widget: "RepeatingDecimalShifter", params: { rep: "27", m: 1, n: 0 } },
  },

  steps: [
    {
      id: "tail",
      title: "10배 해서 빼기",
      blocks: [
        {
          type: "text",
          md: "$x = 0.\\dot{7} = 0.777\\cdots$이라고 해요. 10배 하면 소수점이 한 칸 옮겨 가요. 위아래 두 식의 **소수점 아래**를 견줘 보세요.",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalShifter",
          params: { rep: "7", m: 1, n: 0, maxPow: 3 },
          caption: "두 식의 꼬리가 같은가요? 빼면 무엇이 남나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 10x &= 7.777\\cdots \\\\ x &= 0.777\\cdots \\\\ \\hline 9x &= 7 \\end{aligned} \\qquad\\Rightarrow\\qquad x = \\frac{7}{9}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "같은 방법으로 $0.\\dot{4}$를 분수로 나타내 보세요. (예: 2/3)",
            answer: 4 / 9,
            hints: ["$x = 0.444\\cdots$로 놓고 $10x$를 써 보세요.", "$10x - x$의 값은 얼마인가요?"],
            explain: "$10x = 4.444\\cdots$, $x = 0.444\\cdots$이라 빼면 $9x = 4$예요. 그래서 $x = \\dfrac{4}{9}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "순환소수를 $x$로 놓고, **소수점 아래가 같은 두 식**을 만들어 빼면 끝없는 꼬리가 사라지고 $x$에 대한 일차방정식이 남아요.",
        },
      ],
    },
    {
      id: "two-digit",
      title: "순환마디가 두 자리일 때",
      blocks: [
        {
          type: "text",
          md: "$x = 0.\\dot{2}\\dot{7}$에서는 10배가 통하지 않아요. 직접 확인하고, 통하는 배수를 찾아보세요.",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalShifter",
          params: { rep: "27", m: 1, n: 0, maxPow: 4 },
          caption: "10배 한 식의 꼬리는 7272…, x의 꼬리는 2727…이에요. 몇 배를 해야 꼬리가 같아지나요?",
        },
        {
          type: "anim",
          anim: "M2TailShiftCancel",
          caption: "숫자가 한 자리씩 옮겨 갈 때 두 꼬리가 어떻게 되는지 지켜보세요.",
        },
        {
          type: "check",
          key: "two-digit.3",
          question: {
            kind: "choice",
            prompt: "$x = 0.\\dot{1}5\\dot{3}$을 분수로 나타낼 때 가장 편리한 식은 어느 것일까요?",
            choices: ["$10x - x$", "$100x - x$", "$1000x - x$", "$1000x - 10x$"],
            answer: 2,
            hints: ["순환마디는 몇 자리인가요?", "소수점을 순환마디 길이만큼 옮기면 꼬리가 다시 같아져요."],
            explain: "순환마디 153이 3자리라서 1000배 하면 $1000x = 153.153153\\cdots$으로 꼬리가 $x$와 같아져요. $999x = 153$이므로 $x = \\dfrac{153}{999} = \\dfrac{17}{111}$이에요.",
          },
        },
        {
          type: "text",
          md: "그림에서 본 $0.\\dot{2}\\dot{7}$의 계산을 식으로 적으면 이래요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 100x &= 27.2727\\cdots \\\\ x &= 0.2727\\cdots \\\\ \\hline 99x &= 27 \\end{aligned} \\qquad\\Rightarrow\\qquad x = \\frac{27}{99} = \\frac{3}{11}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "소수점을 **순환마디의 길이만큼** 옮겨야 꼬리가 같아져요. 순환마디가 1자리이면 10배, 2자리이면 100배, 3자리이면 1000배예요.",
        },
      ],
    },
    {
      id: "mixed",
      title: "바로 순환하지 않을 때",
      blocks: [
        {
          type: "text",
          md: "$x = 0.1\\dot{6} = 0.1666\\cdots$은 소수 첫째 자리 1이 순환하지 않아요. $10x$와 $x$로는 꼬리가 맞지 않아요. **아래 식의 배수도** 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalShifter",
          params: { pre: "1", rep: "6", m: 1, n: 0, maxPow: 3 },
          caption: "순환하지 않는 1을 소수점 앞으로 보내려면 아래 식을 몇 배 해야 하나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 100x &= 16.666\\cdots \\\\ 10x &= 1.666\\cdots \\\\ \\hline 90x &= 15 \\end{aligned} \\qquad\\Rightarrow\\qquad x = \\frac{15}{90} = \\frac{1}{6}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$0.2\\dot{3}$을 기약분수로 나타내 보세요.",
            answer: 7 / 30,
            hints: ["$x = 0.2333\\cdots$에서 $100x$와 $10x$를 써 보세요.", "$100x - 10x = 23 - 2$예요."],
            explain: "$100x = 23.333\\cdots$, $10x = 2.333\\cdots$이라 $90x = 21$이에요. $x = \\dfrac{21}{90} = \\dfrac{7}{30}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$0.1\\dot{6}$에서 $10x - x$를 하면 $1.666\\cdots - 0.1666\\cdots$이라 꼬리가 달라요. 두 식 **모두** 소수점 바로 뒤에서 순환마디가 시작되어야 해요. 그래서 순환하지 않는 부분을 먼저 소수점 앞으로 보내요.",
        },
      ],
    },
    {
      id: "point-nine",
      title: "0.999…는 얼마일까",
      blocks: [
        {
          type: "text",
          md: "이제 $x = 0.\\dot{9} = 0.999\\cdots$에 같은 방법을 써 봐요. 어떤 분수가 나올까요? 짐작한 다음 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalShifter",
          params: { rep: "9", m: 1, n: 0, maxPow: 3 },
          caption: "9x는 얼마인가요? 그러면 x는요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 10x &= 9.999\\cdots \\\\ x &= 0.999\\cdots \\\\ \\hline 9x &= 9 \\end{aligned} \\qquad\\Rightarrow\\qquad x = 1",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$0.4\\dot{9}$와 같은 수는 어느 것일까요?",
            choices: ["$0.49$", "$\\dfrac{49}{99}$", "$0.5$", "$\\dfrac{4}{9}$"],
            answer: 2,
            hints: ["$x = 0.4999\\cdots$에서 $100x - 10x$를 계산해 보세요."],
            explain: "$100x = 49.999\\cdots$, $10x = 4.999\\cdots$이라 $90x = 45$예요. $x = \\dfrac{45}{90} = \\dfrac{1}{2} = 0.5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$0.\\dot{9} = 1$이에요. 가까운 것이 아니라 **같은 수**예요. 끝없이 이어지는 9도 꼬리 맞춰 빼기로 정확한 값을 알 수 있어요.",
        },
      ],
    },
    {
      id: "always-fraction",
      title: "모든 순환소수는 분수가 돼요",
      blocks: [
        {
          type: "text",
          md: "지금까지 만난 순환소수는 모두 분수가 됐어요. 우연일까요? 아니면 **어떤 순환소수든** 꼭 그렇게 될까요? $x = 1.2\\dot{5}$로 한 번 더 해 보며 두 배수가 어떻게 정해지는지 살펴보세요.",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalShifter",
          params: { whole: 1, pre: "2", rep: "5", m: 1, n: 0, maxPow: 3 },
          caption: "아래 식의 배수는 무엇을 소수점 앞으로 보내나요? 위 식은 거기서 몇 자리를 더 옮기나요?",
        },
        {
          type: "text",
          md: `어떤 순환소수든 꼬리를 맞추는 두 배수를 **늘 찾을 수 있어요**.

- 아래 식: 순환하지 않는 부분이 모두 소수점 앞으로 가도록 10을 곱해요.
- 위 식: 거기서 순환마디의 길이만큼 소수점을 더 옮겨요.

그러면 두 식의 소수점 아래는 둘 다 순환마디가 처음부터 되풀이되는 **똑같은 꼬리**예요. 빼면 꼬리가 사라지고 (9, 99, 90 같은 자연수) × $x$ = (정수)가 남아요.`,
        },
        {
          type: "math",
          tex: "(\\text{자연수}) \\times x = (\\text{정수}) \\;\\Rightarrow\\; x = \\frac{(\\text{정수})}{(\\text{자연수})}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "순환소수를 **언제나** 분수로 나타낼 수 있는 까닭으로 알맞은 것은 어느 것일까요?",
            choices: [
              "순환소수는 소수점 아래 숫자가 언젠가 끝나기 때문이에요.",
              "꼬리가 똑같은 두 식을 늘 만들 수 있어서, 빼면 끝없는 부분이 사라지고 정수만 남기 때문이에요.",
              "순환마디가 언제나 한 자리이기 때문이에요.",
              "계산기로 나누면 언제나 나누어떨어지기 때문이에요.",
            ],
            answer: 1,
            hints: ["순환소수의 소수점 아래는 끝이 있나요?", "꼬리 맞추기에서 빼고 나면 무엇이 남았는지 떠올려 보세요."],
            explain: "순환소수는 끝없이 이어지지만 같은 토막이 되풀이돼요. 그래서 소수점을 알맞게 옮긴 두 식의 꼬리를 똑같이 맞출 수 있고, 빼면 정수만 남아 $x = \\dfrac{\\text{정수}}{\\text{자연수}}$가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "모든 순환소수는 $\\dfrac{(\\text{정수})}{(\\text{0이 아닌 정수})}$ 꼴로 나타낼 수 있어요. 그러니 **순환소수는 유리수**예요. 유한소수도 분모가 10, 100, …인 분수이니 유리수예요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 한눈에 쓰는 방법",
          blocks: [
            { type: "math", tex: "1.2\\dot{5} = \\frac{125 - 12}{90} = \\frac{113}{90}" },
            {
              type: "text",
              md: `- **분모**: 순환마디의 숫자 개수만큼 9를 쓰고, 그 뒤에 소수점 아래 순환하지 않는 숫자 개수만큼 0을 써요.
- **분자**: (소수점을 빼고 순환마디 끝까지 읽은 수) − (순환하지 않는 부분까지 읽은 수)

외울 공식이 아니라 꼬리 맞춰 빼기를 줄여 쓴 것이에요. 헷갈리면 언제든 $x$로 놓고 두 식을 써서 빼면 돼요.`,
            },
          ],
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-nine-is-one",
      question: "0.999…가 정말 1이에요? 아주 조금 모자란 거 아니에요?",
      answer: [
        {
          type: "text",
          md: `모자란다면 **얼마나** 모자란지 말할 수 있어야 해요. $1 - 0.999\\cdots$을 해 보면 $0.000\\cdots$이에요. 0이 끝없이 이어지고, 마지막에 1을 쓸 '끝'이 없어요. 차이가 0이면 두 수는 같아요.

다른 길로도 확인돼요. $\\dfrac{1}{3} = 0.333\\cdots$의 양변에 3을 곱하면 $1 = 0.999\\cdots$이에요.`,
        },
      ],
      children: [
        {
          id: "why-not-approaching",
          question: "그래도 0.999…는 1에 '다가가는' 거잖아요?",
          answer: [
            {
              type: "text",
              md: `다가가는 것은 $0.9$, $0.99$, $0.999$처럼 9를 **유한 개** 쓴 수들이에요. 이 수들은 모두 1보다 작아요.

$0.\\dot{9}$는 움직이는 수가 아니에요. 9가 이미 끝없이 다 놓여 있는 **하나의 수**예요. 그 수가 바로 1이에요.`,
            },
          ],
          children: [
            {
              id: "why-two-names",
              question: "한 수를 두 가지로 쓸 수 있다니 이상해요.",
              answer: [
                {
                  type: "text",
                  md: "$\\dfrac{1}{2}$과 $\\dfrac{2}{4}$도 모양은 다르지만 같은 수예요. 마찬가지로 $1$과 $0.\\dot{9}$는 같은 수의 두 가지 이름이에요. $0.5 = 0.4\\dot{9}$, $2.37 = 2.36\\dot{9}$처럼 유한소수는 모두 이런 이름을 하나씩 더 가지고 있어요.",
                },
              ],
              leadsTo: "e6-reduce-common-denominator",
            },
          ],
        },
      ],
    },
    {
      id: "why-allowed",
      question: "끝없이 긴 소수에 10을 곱하거나 서로 빼도 되는 거예요?",
      answer: [
        {
          type: "text",
          md: `좋은 의심이에요. 10을 곱하면 **모든 자리의 숫자가 한 자리씩 위로** 올라가요. 소수 첫째 자리의 숫자는 일의 자리로, 둘째 자리의 숫자는 첫째 자리로 가요. 자리가 끝없이 많아도 자리마다 똑같이 일어나니, $10x$는 소수점을 한 칸 옮긴 수예요.

그리고 $x$와 $10x$는 둘 다 정해진 **하나의 수**라서 등식의 성질(양변에 같은 수를 곱하거나, 같은 수를 빼도 등식이 성립해요)을 쓸 수 있어요. 끝없는 소수를 더 엄밀하게 다루는 방법은 고등학교에서 배워요.`,
        },
      ],
      children: [
        {
          id: "why-tails-cancel",
          question: "꼬리가 같으면 왜 빼서 0이 돼요?",
          answer: [
            {
              type: "text",
              md: "두 수의 소수점 아래가 **모든 자리에서** 같은 숫자라면, 두 수의 소수 부분은 같은 수예요. 같은 수에서 같은 수를 빼면 0이에요. 그래서 정수 부분의 차만 남아요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
    {
      id: "why-nines",
      question: "분모에는 왜 9, 99, 90 같은 수만 나와요?",
      answer: [
        {
          type: "text",
          md: `빼는 두 식이 늘 $x$의 10, 100, 1000…배이기 때문이에요.

- $10x - x = 9x$
- $100x - x = 99x$
- $100x - 10x = 90x$
- $1000x - 10x = 990x$

위 식의 배수에서 아래 식의 배수를 빼니 9가 줄줄이 생기고, 아래 식을 10배, 100배 한 만큼 뒤에 0이 붙어요.`,
        },
      ],
      children: [
        {
          id: "why-reduce-after",
          question: "그런데 답은 분모가 11이나 6이 되기도 하던데요?",
          answer: [
            {
              type: "text",
              md: "약분했기 때문이에요. $0.\\dot{2}\\dot{7} = \\dfrac{27}{99}$에서 분자와 분모를 9로 나누면 $\\dfrac{3}{11}$이에요. 처음 얻는 분모는 9, 99, 90 꼴이지만, 기약분수로 고치면 여러 가지 분모가 나와요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-calc",
      question: "순환소수끼리 더하거나 곱하려면 어떻게 해요?",
      answer: [
        {
          type: "text",
          md: "분수로 고쳐서 계산해요. 예를 들어 $0.\\dot{6} + 0.\\dot{7} = \\dfrac{6}{9} + \\dfrac{7}{9} = \\dfrac{13}{9} = 1.\\dot{4}$예요.",
        },
      ],
      children: [
        {
          id: "why-not-directly",
          question: "소수 그대로 자리끼리 더하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "덧셈은 맨 **끝자리부터** 받아올림을 하며 계산해요. 그런데 순환소수에는 끝자리가 없어요. $0.666\\cdots + 0.777\\cdots$은 모든 자리에서 받아올림이 생겨서 어디서부터 시작할지 알 수 없어요. 분수로 고치면 이런 걱정이 사라져요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "single-digit",
      title: "한 자리 순환마디",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$0.\\dot{5}$를 분수로 나타내 보세요. (예: 2/3)",
        answer: 5 / 9,
        hints: ["$x = 0.555\\cdots$로 놓고 $10x - x$를 계산해요."],
        explain: "$10x - x = 5.555\\cdots - 0.555\\cdots = 5$이므로 $9x = 5$, $x = \\dfrac{5}{9}$예요.",
      },
    },
    {
      id: "which-equation",
      title: "어떤 식을 뺄까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$x = 0.3\\dot{1}\\dot{2}$를 분수로 나타낼 때 가장 편리한 식은 어느 것일까요?",
        choices: ["$100x - x$", "$1000x - x$", "$1000x - 10x$", "$100x - 10x$"],
        answer: 2,
        hints: ["순환하지 않는 3을 소수점 앞으로 보내려면 몇 배 해야 하나요?", "거기서 순환마디 길이(2자리)만큼 소수점을 더 옮겨요."],
        explain: "$10x = 3.1212\\cdots$, $1000x = 312.1212\\cdots$으로 꼬리가 같아요. $990x = 309$이므로 $x = \\dfrac{309}{990} = \\dfrac{103}{330}$이에요.",
      },
    },
    {
      id: "align-416",
      title: "꼬리 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x = 0.41\\dot{6}$의 꼬리가 사라지도록 두 식의 배수를 골라 보세요. 단, **가장 작은 배수들**로 맞춰요.",
        widget: "RepeatingDecimalShifter",
        params: { pre: "41", rep: "6", m: 1, n: 0, maxPow: 4 },
        goal: (s) => {
          const t = shifter(s);
          return !!t && t.aligned && t.m === 3 && t.n === 2;
        },
        hints: ["순환하지 않는 숫자는 4와 1, 두 개예요.", "아래 식은 순환하지 않는 부분이 소수점 앞으로 가도록, 위 식은 거기서 한 자리 더 옮겨요."],
        explain: "$1000x = 416.666\\cdots$, $100x = 41.666\\cdots$이라 $900x = 375$예요. $x = \\dfrac{375}{900} = \\dfrac{5}{12}$예요.",
      },
    },
    {
      id: "not-rational",
      title: "분수가 될 수 없는 소수",
      level: 2,
      question: {
        kind: "choice",
        prompt: "다음 가운데 분수로 나타낼 수 **없는** 것은 어느 것일까요?",
        choices: ["$0.\\dot{9}$", "$2.1\\dot{3}\\dot{7}$", "$0.123412341234\\cdots$ (1234가 되풀이)", "$0.121121112\\cdots$ (2 앞의 1이 하나씩 늘어남)"],
        answer: 3,
        hints: ["순환소수와 유한소수는 모두 분수로 나타낼 수 있어요.", "마지막 소수에는 되풀이되는 토막이 있나요?"],
        explain: "$0.\\dot{9} = 1$, $2.1\\dot{3}\\dot{7}$, $0.\\dot{1}23\\dot{4}$는 순환소수라서 꼬리 맞춰 빼기로 분수가 돼요. $0.121121112\\cdots$은 1의 개수가 계속 늘어나서 같은 토막이 되풀이되지 않아요. 순환하지 않는 무한소수라서 꼬리를 맞출 수 없고, 분수로 나타낼 수 없어요.",
      },
    },
    {
      id: "mixed-fraction",
      title: "정수 부분이 있을 때",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$1.3\\dot{6}$을 기약분수로 나타내 보세요. (예: 7/3)",
        answer: 41 / 30,
        hints: ["$100x = 136.666\\cdots$, $10x = 13.666\\cdots$", "$90x = 136 - 13$"],
        explain: "$90x = 123$이므로 $x = \\dfrac{123}{90} = \\dfrac{41}{30}$이에요.",
      },
    },
    {
      id: "round-trip",
      title: "나눗셈을 되돌리기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$1 \\div 7$을 하면 $0.\\dot{1}4285\\dot{7}$이 나와요. 거꾸로 이 순환소수를 꼬리 맞춰 빼기로 분수로 고치면 $\\dfrac{142857}{\\square}$이 돼요. $\\square$에 알맞은 자연수를 구해 보세요.",
        answer: 999999,
        hints: ["순환마디는 몇 자리인가요? 위 식은 몇 배를 해야 꼬리가 같아지나요?", "$1000000x - x$를 계산해 보세요."],
        explain: "순환마디가 6자리라서 $1000000x = 142857.\\dot{1}4285\\dot{7}$이에요. 빼면 $999999x = 142857$, $x = \\dfrac{142857}{999999}$예요. 그런데 $142857 \\times 7 = 999999$라서 약분하면 $\\dfrac{1}{7}$, 처음 분수로 돌아와요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      prop: { item: "paper", label: "$100x - x = 99x = 27$" },
      lines: [
        { who: "harin", text: "100배 하니까 꼬리가 똑같아져서, 빼니까 싹\u00a0사라졌어!" },
        { who: "doyun", text: "남은 건 $99x = 27$, 끝이 있는 식이네." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "proud", pose: "cheer" }],
      lines: [
        { who: "harin", text: "$\\frac{27}{99} = \\frac{3}{11}$이구나. 100으로 나눌 게 아니었어." },
        { who: "junho", text: "가위 없이 빼기로 꼬리를 잘랐네!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2TailShiftCancel" },
    tex: "0.\\dot{2}\\dot{7} = \\frac{27}{99} = \\frac{3}{11}",
    line: "순환마디 길이만큼 소수점을 옮겨 꼬리를 맞추고 빼면, 순환소수가 분수가 돼요.",
  },
};

export default lesson;
