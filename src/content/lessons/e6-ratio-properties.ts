/**
 * 비의 성질과 간단한 자연수의 비 — 초6 비례식과 비례배분.
 * 핵심: 전항과 후항에 0이 아닌 같은 수를 곱하거나 나누어도 비율은 그대로다.
 * 띠 그림으로 보면 두 띠의 길이 관계는 그대로이고 "1을 재는 눈금"만 바뀐다.
 */
import type { Lesson } from "@/content/types";
import type { RatioTermScalerState } from "@/widgets/RatioTermScaler";

const terms = (s: unknown): RatioTermScalerState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "simplest" in s ? (s as RatioTermScalerState) : null;
/** 두 항이 정확히 p : q(자연수)인지 */
const isRatio = (s: unknown, p: number, q: number) => {
  const t = terms(s);
  return !!t && t.a[0] === p && t.a[1] === 1 && t.b[0] === q && t.b[1] === 1;
};

const lesson: Lesson = {
  conceptId: "e6-ratio-properties",

  hook: {
    title: "0.4 : 1.2는 어떤 맛일까?",
    md: `요리책에 '간장과 물을 $0.4 : 1.2$로 섞으세요'라고 적혀 있어요. 집에 있는 계량컵은 1컵 단위뿐이에요.

$0.4 : 1.2$를 $4 : 12$로, 다시 $1 : 3$으로 바꿀 수 있다면 '간장 1컵에 물 3컵'처럼 쉽게 섞을 수 있겠죠. 그런데 그렇게 바꿔도 맛이 그대로일까요?
아래 두 띠는 간장(전항)과 물(후항)의 양이에요. 두 항에 똑같이 곱하거나 나누어 보며 띠가 어떻게 되는지 보세요.`,
    widget: { widget: "RatioTermScaler", params: { a: 0.4, b: 1.2, factors: [2, 4, 10], labels: { a: "간장", b: "물" } } },
  },

  steps: [
    {
      id: "multiply-both",
      title: "전항과 후항에 같은 수를 곱하면",
      blocks: [
        {
          type: "text",
          md: "비 $2 : 3$에서 기호 : 의 앞에 있는 2를 **전항**, 뒤에 있는 3을 **후항**이라고 해요. 두 항에 같은 수를 곱해 보세요. 한쪽에만 곱하거나 1을 더하면 어떻게 되는지도 견주어 보세요.",
        },
        {
          type: "widget",
          widget: "RatioTermScaler",
          params: { a: 2, b: 3, factors: [2, 3, 5], allowAdd: true, allowOneSide: true },
          caption: "띠 길이의 관계가 그대로인 조작은 어느 것인가요? 비율은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "두 항에 2를 곱한 $4 : 6$은 숫자가 커졌지만 **두 띠의 길이 관계는 그대로**예요. 1을 나타내는 눈금만 두 배로 촘촘해졌어요. 비율도 $\\frac{4}{6} = \\frac{2}{3}$으로 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$4 : 7$의 전항과 후항에 3을 곱한 비는 어느 것일까요?",
            choices: ["$12 : 7$", "$4 : 21$", "$12 : 21$", "$7 : 10$"],
            answer: 2,
            hints: ["전항과 후항 **모두**에 3을 곱해요."],
            explain: "$4 \\times 3 = 12$, $7 \\times 3 = 21$이니 $12 : 21$이에요. 비율은 $\\frac{12}{21} = \\frac{4}{7}$로 그대로예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "비의 성질 ①",
          md: "비의 전항과 후항에 **0이 아닌 같은 수를 곱해도** 비율은 같아요.",
        },
      ],
    },
    {
      id: "divide-both",
      title: "같은 수로 나누면",
      blocks: [
        {
          type: "text",
          md: "거꾸로 두 항을 같은 수로 나누어도 돼요. $12 : 18$의 두 항을 6으로 나누면 $2 : 3$이 돼요. 더는 나눌 수 없는 자연수의 비를 **가장 간단한 자연수의 비**라고 해요.",
        },
        {
          type: "widget",
          widget: "RatioMixer",
          params: { a: 12, b: 8, show: ["ratio", "rate", "pairs"], labels: { a: "포도 원액", b: "물" } },
          caption: "'가장 간단히' 칩에 나온 비와 지금 비의 비율이 같은지 견주어 보세요.",
        },
        {
          type: "text",
          md: "두 항을 **최대공약수**로 나누면 한 번에 가장 간단한 자연수의 비가 돼요. $12 : 8$은 최대공약수 4로 나누어 $3 : 2$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$24 : 36$을 가장 간단한 자연수의 비로 나타낸 것은 어느 것일까요?",
            choices: ["$12 : 18$", "$4 : 6$", "$2 : 3$", "$3 : 2$"],
            answer: 2,
            hints: ["24와 36의 최대공약수를 찾아요.", "최대공약수는 12예요."],
            explain: "24와 36의 최대공약수 12로 두 항을 나누면 $2 : 3$이에요. $12 : 18$, $4 : 6$도 비율은 같지만 더 나눌 수 있어서 가장 간단하지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "비의 성질 ②",
          md: "비의 전항과 후항을 **0이 아닌 같은 수로 나누어도** 비율은 같아요.",
        },
      ],
    },
    {
      id: "decimal-ratio",
      title: "소수의 비를 자연수의 비로",
      blocks: [
        {
          type: "text",
          md: "소수의 비는 두 항에 **10, 100**을 곱해 자연수의 비로 만든 다음, 공약수로 나누어 간단히 해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "도입의 $0.4 : 1.2$를 **가장 간단한 자연수의 비**로 만들어 보세요.",
            widget: "RatioTermScaler",
            params: { a: 0.4, b: 1.2, factors: [2, 3, 4, 10] },
            goal: (s) => isRatio(s, 1, 3),
            hints: ["먼저 두 항에 10을 곱해 자연수로 만들어요.", "$4 : 12$를 4로 나누면?"],
            explain: "두 항에 10을 곱하면 $4 : 12$, 다시 4로 나누면 $1 : 3$이에요. 간장 1컵에 물 3컵이면 요리책과 맛이 같아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$0.4 : 1.2$에서 전항에만 10을 곱해 $4 : 1.2$로 만들면 안 돼요. 띠 하나만 10배로 길어져 비율이 완전히 달라져요. **두 항 모두**에 같은 수를 곱해요.",
        },
      ],
    },
    {
      id: "fraction-ratio",
      title: "분수의 비를 자연수의 비로",
      blocks: [
        {
          type: "text",
          md: "분수의 비는 두 항에 **분모의 공배수**를 곱하면 분모가 모두 사라져요. $\\frac{1}{2} : \\frac{1}{3}$이라면 2와 3의 최소공배수 6을 곱해요.",
        },
        {
          type: "widget",
          widget: "RatioTermScaler",
          params: { a: "1/2", b: "1/3", factors: [2, 3, 6] },
          caption: "몇을 곱해야 두 항이 모두 자연수가 될까요? 2만 곱하면 어떻게 되나요?",
        },
        { type: "math", tex: "\\frac{1}{2} : \\frac{1}{3} \\;=\\; \\left(\\frac{1}{2} \\times 6\\right) : \\left(\\frac{1}{3} \\times 6\\right) \\;=\\; 3 : 2" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$0.5 : \\frac{3}{4}$을 가장 간단한 자연수의 비로 나타낸 것은 어느 것일까요?",
            choices: ["$1 : 3$", "$2 : 3$", "$5 : 3$", "$3 : 2$"],
            answer: 1,
            hints: ["0.5를 분수 $\\frac{1}{2}$로 바꾸거나, $\\frac{3}{4}$을 소수 0.75로 바꿔 한 가지로 맞춰요.", "$\\frac{1}{2} : \\frac{3}{4}$에 4를 곱해 보세요."],
            explain: "$0.5 = \\frac{1}{2}$이니 $\\frac{1}{2} : \\frac{3}{4}$이고, 두 항에 4를 곱하면 $2 : 3$이에요. 소수로 바꾼 $0.5 : 0.75$에 100을 곱한 $50 : 75$를 25로 나누어도 $2 : 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "소수의 비는 **10, 100**을, 분수의 비는 **분모의 공배수**를 곱해 자연수의 비로 바꿔요. 소수와 분수가 섞여 있으면 한 가지로 맞춘 다음 바꿔요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-rate-same",
      question: "왜 같은 수를 곱하거나 나누어도 비율이 같아요?",
      answer: [
        {
          type: "text",
          md: "비율을 분수로 쓰면 $2 : 3$의 비율은 $\\frac{2}{3}$이에요. 두 항에 4를 곱한 $8 : 12$의 비율은 $\\frac{8}{12}$이고요. 분모와 분자에 같은 수를 곱한 **크기가 같은 분수**라서 비율이 같아요.",
        },
      ],
      children: [
        {
          id: "why-equal-fraction-root",
          question: "분모와 분자에 같은 수를 곱하면 왜 크기가 같아요?",
          answer: [
            {
              type: "text",
              md: "피자를 3조각으로 나눠 2조각을 먹은 것과, 같은 피자를 12조각으로 나눠 8조각을 먹은 것은 먹은 양이 같아요. 조각을 4배로 잘게 자르면 조각 수도 4배가 될 뿐이에요. 띠 그림의 눈금이 촘촘해진 것과 같은 일이에요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
        {
          id: "why-not-zero",
          question: "왜 '0이 아닌' 수라고 해요?",
          answer: [
            {
              type: "text",
              md: "두 항에 0을 곱하면 $0 : 0$이 되어 어떤 비였는지 알 수 없게 돼요. 0으로 나누는 것은 아예 할 수 없고요. 그래서 0만은 빼고 약속했어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-simplest",
      question: "가장 간단한 자연수의 비로 왜 바꿔요?",
      answer: [
        {
          type: "text",
          md: "$36 : 54$보다 $2 : 3$이 관계를 훨씬 빨리 보여 줘요. '2마다 3'이라는 묶음이 바로 보이니까요. 서로 다른 비를 견줄 때도 간단히 해 두면 같은 비인지 금방 알 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-gcd",
          question: "한 번에 가장 간단하게 만드는 방법은요?",
          answer: [
            {
              type: "text",
              md: "두 항의 **최대공약수**로 나누면 한 번에 끝나요. $36 : 54$는 최대공약수 18로 나누어 $2 : 3$이에요. 작은 공약수로 여러 번 나누어도 결과는 같아요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-lcm",
      question: "분수의 비에서는 왜 분모의 최소공배수를 곱해요?",
      answer: [
        {
          type: "text",
          md: "분모가 2인 수에 2의 배수를 곱하면 분모가 사라지고, 분모가 3인 수에 3의 배수를 곱해도 사라져요. 두 분모를 **함께** 없애려면 둘의 공배수를 곱해야 해요. 그중 가장 작은 최소공배수를 곱하면 수가 작아서 편해요.",
        },
      ],
      children: [
        {
          id: "why-any-common-multiple",
          question: "최소공배수가 아니라 다른 공배수를 곱하면요?",
          answer: [
            {
              type: "text",
              md: "그래도 비율은 같아요. $\\frac{1}{2} : \\frac{1}{3}$에 12를 곱하면 $6 : 4$인데, 다시 2로 나누면 $3 : 2$로 같아져요. 한 번 더 간단히 하는 수고가 생길 뿐이에요. 통분할 때 공통분모를 아무 공배수로 해도 되는 것과 같아요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-add-breaks",
      question: "같은 수를 더하면 왜 비율이 달라져요?",
      answer: [
        {
          type: "text",
          md: "곱하기는 '한 묶음을 여러 번' 넣는 것이지만, 더하기는 두 항에 **똑같은 양을 따로** 넣는 거예요. $2 : 3$에 1씩 더하면 $3 : 4$인데, 전항은 1.5배, 후항은 $\\frac{4}{3}$배가 되어 늘어난 정도가 달라요. 띠 그림에서 두 띠의 길이 관계가 바뀌는 것이 보여요.",
        },
      ],
      children: [
        {
          id: "why-add-same-ok",
          question: "더해도 비율이 그대로인 때는 없어요?",
          answer: [
            {
              type: "text",
              md: "전항과 후항이 같은 $2 : 2$라면 1씩 더한 $3 : 3$도 비율이 1로 같아요. 두 띠의 길이가 처음부터 같으니 똑같이 늘려도 같거든요. 하지만 이건 특별한 경우일 뿐, 비의 성질은 **곱하기와 나누기**에만 늘 성립해요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "same-rate",
      title: "비율이 같은 비",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$3 : 5$와 비율이 같은 비는 어느 것일까요?",
        choices: ["$4 : 6$", "$9 : 15$", "$6 : 8$", "$5 : 3$"],
        answer: 1,
        hints: ["전항과 후항에 같은 수를 곱해서 만들 수 있는 비를 찾아요."],
        explain: "$3 : 5$의 두 항에 3을 곱하면 $9 : 15$예요. $4 : 6$, $6 : 8$은 같은 수를 **더한** 것이라 비율이 달라요.",
      },
    },
    {
      id: "simplest-18-27",
      title: "가장 간단하게",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$18 : 27$을 가장 간단한 자연수의 비로 나타내면 어느 것일까요?",
        choices: ["$6 : 9$", "$2 : 3$", "$3 : 2$", "$1 : 9$"],
        answer: 1,
        hints: ["18과 27의 최대공약수는 얼마일까요?"],
        explain: "18과 27의 최대공약수 9로 나누면 $2 : 3$이에요.",
      },
    },
    {
      id: "fraction-puzzle",
      title: "분수의 비 풀기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\frac{3}{4} : \\frac{5}{6}$을 가장 간단한 자연수의 비로 만들어 보세요.",
        widget: "RatioTermScaler",
        params: { a: "3/4", b: "5/6", factors: [2, 3, 4, 6, 12] },
        goal: (s) => isRatio(s, 9, 10),
        hints: ["4와 6의 최소공배수는 얼마일까요?", "두 항에 12를 곱해 보세요."],
        explain: "4와 6의 최소공배수 12를 곱하면 $\\frac{3}{4} \\times 12 = 9$, $\\frac{5}{6} \\times 12 = 10$이라 $9 : 10$이에요. 9와 10은 공약수가 1뿐이니 가장 간단해요.",
      },
    },
    {
      id: "mixed-ratio",
      title: "소수와 분수가 섞인 비",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$1.2 : \\frac{1}{5}$을 가장 간단한 자연수의 비로 나타내면 어느 것일까요?",
        choices: ["$6 : 1$", "$12 : 5$", "$3 : 5$", "$1 : 6$"],
        answer: 0,
        hints: ["$\\frac{1}{5}$을 소수로 바꿔 보세요.", "$1.2 : 0.2$에 10을 곱하면?"],
        explain: "$\\frac{1}{5} = 0.2$이니 $1.2 : 0.2$이고, 10을 곱하면 $12 : 2$, 2로 나누면 $6 : 1$이에요.",
      },
    },
    {
      id: "rectangle-side",
      title: "직사각형의 세로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "직사각형의 가로와 세로의 비가 $0.6 : 0.8$이에요. 가로가 15 cm라면 세로는 몇 cm일까요?",
        answer: 20,
        unit: "cm",
        hints: ["$0.6 : 0.8$을 가장 간단한 자연수의 비로 먼저 바꿔요.", "$3 : 4$에서 전항 3이 15가 되려면 두 항에 몇을 곱해야 할까요?"],
        explain: "$0.6 : 0.8 = 6 : 8 = 3 : 4$예요. 전항 3이 15가 되려면 5를 곱해야 하니 후항도 $4 \\times 5 = 20$이에요. 세로는 **20 cm**예요.",
      },
    },
  ],
};

export default lesson;
