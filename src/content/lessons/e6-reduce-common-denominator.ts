/**
 * 기초 다지기: 약분과 통분(초5 내용을 다시 확인하는 초6).
 * 한 가지 그림을 끝까지 쓴다: 분수 = 긴 초콜릿 막대에서 칠한 만큼(위 막대 주황, 아래 막대 파랑).
 * 약분·통분 = 칠한 양은 그대로 두고 막대를 다시 자르기. 칠한 경계가 조각 가운데를 지나면 빨간 점선 조각.
 * 위젯: FractionRefiner(칠한 양은 그대로, 조각 수만 바꾸기)
 * 움직이는 그림: E6CommonCuts(도입의 두 초콜릿을 조각마다 똑같이 잘라 12조각으로 맞추기 — 통분)
 * 만화 소품: E6TwoChocolates(글자 없는 정지 그림 — 만화 칸 안에서는 작게 보여서 E6CommonCuts의 이름표가 읽히지 않는다)
 * 도입의 두 아이(하린 2/3, 도윤 3/4)는 만화·위젯·그림이 같은 수를 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { FractionRefinerState } from "@/widgets/FractionRefiner";

const bars = (s: unknown): FractionRefinerState | null =>
  s && typeof s === "object" && "bars" in s && Array.isArray((s as FractionRefinerState).bars) ? (s as FractionRefinerState) : null;

const lesson: Lesson = {
  conceptId: "e6-reduce-common-denominator",

  hook: {
    title: "누가 초콜릿을 더 많이 먹었을까요?",
    comic: [
      {
        scene: "home",
        narration: "똑같은 막대 초콜릿 두 개",
        actors: [{ who: "harin", mood: "happy" }, { who: "doyun", mood: "happy" }],
        prop: { anim: "E6TwoChocolates" },
        lines: [
          { who: "harin", text: "나는 3조각으로 잘라서 2조각 먹었어." },
          { who: "doyun", text: "난 4조각으로 잘라서 3조각 먹었지!" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "surprised", pose: "point" }],
        lines: [
          { who: "doyun", text: "둘 다 딱 한 조각씩 남았네. 똑같이 먹은 거야!" },
          { who: "junho", text: "어? 남은 조각 크기가 서로 다른데?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [
          { who: "harin", text: "크기가 다르면 개수로는 못 견주잖아." },
          { who: "pago", text: "그럼 누가 더 많이 먹었을까요?" },
        ],
      },
    ],
    md: "**주황 막대**가 하린이, **파란 막대**가 도윤이가 먹은 만큼이에요. 칠한 양은 그대로 두고 조각 수만 바꿔서 두 막대를 같은 크기 조각으로 만들어 보세요.",
    widget: { widget: "FractionRefiner", params: { fractions: [[2, 3], [3, 4]] } },
  },

  steps: [
    {
      id: "equivalent",
      title: "크기가 같은 분수",
      blocks: [
        {
          type: "text",
          md: "주황 막대의 $\\frac{2}{3}$가 칠해져 있어요. 조각 수를 바꿔 보세요. 어떤 조각 수에서는 칠한 끝이 조각 경계에 딱 맞고, 어떤 조각 수에서는 칠한 끝이 조각 가운데를 지나가 **빨간 점선 조각**이 생겨요.",
        },
        {
          type: "widget",
          widget: "FractionRefiner",
          params: { fractions: [[2, 3]] },
          caption: "칠한 부분이 딱 맞는 조각 수를 모두 찾아보세요. 그 수들에는 어떤 공통점이 있나요?",
        },
        {
          type: "text",
          md: "한 조각을 2개로 자르면 $\\frac{4}{6}$, 3개로 자르면 $\\frac{6}{9}$이 돼요. 조각 수도, 칠한 조각 수도 똑같이 늘어나요.",
        },
        { type: "math", tex: "\\frac{2}{3} = \\frac{2 \\times 2}{3 \\times 2} = \\frac{4}{6} = \\frac{2 \\times 3}{3 \\times 3} = \\frac{6}{9}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{2}{3}$와 크기가 같은 분수가 **아닌** 것은 무엇일까요?",
            choices: ["$\\frac{4}{6}$", "$\\frac{6}{9}$", "$\\frac{5}{8}$", "$\\frac{10}{15}$"],
            answer: 2,
            hints: ["분모 3과 분자 2에 같은 수를 곱해서 만들 수 있는지 보세요.", "8은 3에 어떤 자연수를 곱해도 나오지 않아요."],
            explain: "$\\frac{4}{6}$, $\\frac{6}{9}$, $\\frac{10}{15}$은 분모와 분자에 각각 2, 3, 5를 곱한 분수예요. $\\frac{5}{8}$는 그렇게 만들 수 없어서 크기가 달라요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분모와 분자에 **0이 아닌 같은 수를 곱하거나**, 분모와 분자를 **같은 수로 나누어도** 분수의 크기는 같아요. 막대를 더 잘게, 또는 더 크게 다시 자를 뿐 칠한 양은 그대로이기 때문이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "분모와 분자에 같은 수를 **더하면** 크기가 달라져요. $\\frac{2}{3}$의 분모와 분자에 1씩 더한 $\\frac{3}{4}$은 $\\frac{2}{3}$보다 커요. 도입의 두 초콜릿이 바로 그 예예요.",
        },
      ],
    },
    {
      id: "reduce",
      title: "약분: 더 간단하게",
      blocks: [
        {
          type: "text",
          md: "이번에는 거꾸로 $\\frac{12}{18}$에서 시작해요. 조각 수를 **줄여서** 더 큰 조각으로 나타내 보세요.",
        },
        {
          type: "widget",
          widget: "FractionRefiner",
          params: { fractions: [[12, 18]], maxDen: 18 },
          caption: "18보다 작은 조각 수 가운데 딱 맞는 것은 무엇인가요? 가장 작은 조각 수는?",
        },
        {
          type: "text",
          md: "분모와 분자를 **공약수**로 나누어 간단히 하는 것을 **약분**한다고 해요. 12와 18의 공약수 2, 3, 6으로 나누면 $\\frac{6}{9}$, $\\frac{4}{6}$, $\\frac{2}{3}$가 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{24}{36}$를 약분한 분수 가운데 **기약분수**는 무엇일까요?",
            choices: ["$\\frac{12}{18}$", "$\\frac{6}{9}$", "$\\frac{4}{6}$", "$\\frac{2}{3}$"],
            answer: 3,
            hints: ["기약분수는 더 이상 약분할 수 없는 분수예요.", "24와 36의 최대공약수로 한 번에 나누어 보세요."],
            explain: "24와 36의 최대공약수는 12예요. 분모와 분자를 12로 나누면 $\\frac{2}{3}$이고, 2와 3의 공약수는 1뿐이라 더 약분할 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "기약분수",
          md: "분모와 분자의 공약수가 **1뿐인** 분수를 **기약분수**라고 해요. 분모와 분자를 **최대공약수**로 나누면 한 번에 기약분수가 돼요.",
        },
      ],
    },
    {
      id: "common-denominator",
      title: "통분: 분모를 같게",
      blocks: [
        {
          type: "text",
          md: "$\\frac{3}{4}$과 $\\frac{5}{6}$는 조각 크기가 달라요. 두 막대의 조각 수를 **같게** 만들어 보세요. 둘 다 딱 맞아야 해요.",
        },
        {
          type: "widget",
          widget: "FractionRefiner",
          params: { fractions: [[3, 4], [5, 6]] },
          caption: "두 막대가 같은 조각 수로 딱 맞는 경우를 찾아보세요. 하나만 있을까요?",
        },
        { type: "anim", anim: "E6CommonCuts", caption: "도입의 두 초콜릿이에요. 두 막대의 자른 선이 언제 딱 맞는지 보세요." },
        {
          type: "check",
          key: "common-denominator.see",
          question: {
            kind: "numeric",
            prompt: "그림의 두 막대를 이번에는 **24조각**씩으로 맞추면, 도윤이가 먹은 $\\frac{3}{4}$은 몇 조각일까요?",
            answer: 18,
            unit: "조각",
            hints: ["24조각이 되려면 4조각 하나하나를 몇 개로 잘라야 할까요?", "$4 \\times 6 = 24$예요. 칠한 3조각도 똑같이 6개씩으로 잘려요."],
            explain: "조각마다 6개로 자르면 칠한 조각은 $3 \\times 6 = 18$(조각)이에요. 하린이의 $\\frac{2}{3}$는 16조각이라, 24조각으로 맞춰도 도윤이가 더 많이 먹었어요.",
          },
        },
        {
          type: "text",
          md: "분수의 분모를 같게 하는 것을 **통분**한다고 하고, 같게 한 분모를 **공통분모**라고 해요. $\\frac{3}{4} = \\frac{9}{12}$, $\\frac{5}{6} = \\frac{10}{12}$처럼 12로 통분할 수 있고, 24로도 할 수 있어요.",
        },
        {
          type: "check",
          key: "common-denominator.3",
          question: {
            kind: "choice",
            prompt: "$\\frac{3}{4}$과 $\\frac{5}{6}$를 통분할 때 공통분모가 **될 수 없는** 수는 무엇일까요?",
            choices: ["12", "18", "24", "36"],
            answer: 1,
            hints: ["공통분모는 4로도, 6으로도 나누어떨어져야 해요.", "18을 4로 나누면 나누어떨어지나요?"],
            explain: "공통분모는 4와 6의 **공배수**여야 해요. 12, 24, 36은 공배수지만 18은 4의 배수가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공통분모는 두 분모의 **공배수**예요. 두 분모를 곱한 수는 언제나 공통분모가 되고, **최소공배수**를 쓰면 수가 가장 작아서 계산이 쉬워요.",
        },
      ],
    },
    {
      id: "compare",
      title: "통분해서 크기 비교하기",
      blocks: [
        {
          type: "widget",
          widget: "FractionRefiner",
          params: { fractions: [[5, 6], [7, 9]], maxDen: 24 },
          caption: "주황 $\\frac{5}{6}$와 파랑 $\\frac{7}{9}$은 길이가 비슷해서 눈으로만은 확신하기 어려워요. 24조각 이하로 두 막대를 같은 조각 수로 만들어 보세요.",
        },
        {
          type: "text",
          md: "두 막대의 조각 크기가 같아지면 **칠한 조각 수만 세어 견주면** 돼요. 분모가 같으면 분자만 비교하면 된다는 뜻이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{5}{6}$와 $\\frac{7}{9}$ 가운데 더 큰 것은 무엇일까요?",
            choices: ["$\\frac{5}{6}$", "$\\frac{7}{9}$", "크기가 같아요"],
            answer: 0,
            hints: ["6과 9의 최소공배수로 통분해 보세요.", "$\\frac{5}{6} = \\frac{15}{18}$예요. $\\frac{7}{9}$은?"],
            explain: "6과 9의 최소공배수 18로 통분하면 $\\frac{5}{6} = \\frac{15}{18}$, $\\frac{7}{9} = \\frac{14}{18}$예요. 15조각이 14조각보다 많으니 $\\frac{5}{6}$가 더 커요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "분모가 크다고 큰 분수가 아니에요. 분모가 크면 조각이 **작아요**. $\\frac{7}{9}$은 분모도 분자도 $\\frac{5}{6}$보다 크지만 더 작은 분수예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "분수의 크기를 비교할 때는 **통분해서 분자를 비교**해요. 통분은 조각 크기를 같게 맞추는 일이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-same-size",
      question: "왜 분모와 분자에 같은 수를 곱해도 크기가 같아요?",
      answer: [
        {
          type: "text",
          md: "분모에 2를 곱하는 것은 **한 조각을 둘로 자르는 것**이에요. 그러면 전체 조각 수도 2배, 칠한 조각 수도 2배가 돼요. 자르기만 했지 초콜릿을 더 먹거나 덜 먹은 게 아니니 양은 그대로예요.",
        },
        { type: "widget", widget: "FractionRefiner", params: { fractions: [[3, 4]], dens: [8] }, caption: "4조각일 때와 8조각일 때 칠한 길이를 견주어 보세요." },
      ],
      children: [
        {
          id: "why-not-add",
          question: "더하면 왜 크기가 달라져요?",
          answer: [
            {
              type: "text",
              md: "$\\frac{2}{3}$에 1씩 더한 $\\frac{3}{4}$을 보세요. 남은 조각이 $\\frac{1}{3}$에서 $\\frac{1}{4}$로 줄었어요. 더하기는 조각을 다시 자르는 게 아니라, **조각 수와 칠한 수를 따로따로** 바꾸는 거라 양이 달라져요.",
            },
          ],
        },
        {
          id: "why-divide-common",
          question: "나눌 때는 아무 수로나 나눠도 돼요?",
          answer: [
            {
              type: "text",
              md: "분모와 분자를 **둘 다 나누어떨어지게 하는 수**, 곧 공약수로만 나눌 수 있어요. $\\frac{12}{18}$를 4로 나누면 분모가 $18 \\div 4 = 4.5$가 되어 조각 수가 자연수가 아니게 돼요. 막대에서 칠한 부분이 어긋나던 것이 바로 이 경우예요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-gcd-reduce",
      question: "왜 약분은 최대공약수로 해요?",
      answer: [
        {
          type: "text",
          md: "최대공약수로 나누면 **한 번에** 기약분수가 되기 때문이에요. 다른 공약수로 여러 번 나누어도 결과는 같아요. $\\frac{12}{18}$를 2로 나누면 $\\frac{6}{9}$, 다시 3으로 나누면 $\\frac{2}{3}$. 2와 3을 곱한 6이 최대공약수예요.",
        },
      ],
      children: [
        {
          id: "why-is-lowest",
          question: "기약분수인지 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "분모와 분자의 **공약수가 1뿐인지** 보면 돼요. $\\frac{8}{15}$에서 8의 약수는 1, 2, 4, 8이고 15의 약수는 1, 3, 5, 15라 겹치는 것은 1뿐이에요. 그래서 기약분수예요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-common-to-compare",
      question: "왜 통분을 해야 크기를 비교할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "분자는 **조각 수**예요. 조각 크기가 다르면 개수로 견줄 수 없어요. 큰 조각 2개와 작은 조각 3개 중 어느 쪽이 많은지 모르는 것과 같아요. 통분해서 조각 크기를 같게 하면 그때부터 개수로 견줄 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-same-numerator",
          question: "분자가 같을 때는 통분하지 않아도 돼요?",
          answer: [
            {
              type: "text",
              md: "네. 분자가 같으면 **조각 수가 같으니** 조각이 큰 쪽이 커요. 조각은 분모가 작을수록 크니까 $\\frac{3}{5} > \\frac{3}{7}$이에요. 분모와 분자를 거꾸로 견주는 셈이라 헷갈리지 않게 조심해요.",
            },
          ],
        },
        {
          id: "why-any-common",
          question: "공통분모는 아무 수나 돼요?",
          answer: [
            {
              type: "text",
              md: "두 분모로 **모두 나누어떨어지는 수**, 곧 공배수만 돼요. 그래야 두 막대 모두 칠한 부분이 조각에 딱 맞아요. 공배수 가운데 가장 작은 최소공배수를 쓰면 수가 작아 편해요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-multiply-dens",
      question: "그냥 두 분모를 곱해서 통분하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "돼요! 두 분모의 곱은 언제나 공배수라서 늘 공통분모가 돼요. 다만 수가 커질 수 있어요. $\\frac{5}{6}$와 $\\frac{7}{9}$을 곱으로 통분하면 분모가 54, 최소공배수로 통분하면 18이에요. 둘 다 맞지만 18이 훨씬 다루기 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-product-is-lcm",
          question: "곱이 바로 최소공배수일 때도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 두 분모의 공약수가 1뿐일 때예요. 3과 4는 공약수가 1뿐이라 최소공배수가 $3 \\times 4 = 12$예요. 그럴 때는 곱으로 통분하는 것이 가장 간단한 통분이에요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-use-reduce-common",
      question: "약분과 통분은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "통분은 크기를 견줄 때, 그리고 곧 **분수끼리 더하고 뺄 때** 써요. $\\frac{1}{2} + \\frac{1}{3}$은 조각 크기가 달라 바로 더할 수 없지만, 6조각으로 다시 자르면 $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$예요. 약분은 답을 가장 간단하게 나타낼 때 써요. '$\\frac{12}{24}$ 남았어요'보다 '절반($\\frac{1}{2}$) 남았어요'가 한눈에 들어오죠.",
        },
      ],
      children: [
        {
          id: "why-must-lowest",
          question: "약분하지 않고 답을 쓰면 틀린 거예요?",
          answer: [
            {
              type: "text",
              md: "크기는 같으니 값이 틀린 것은 아니에요. 막대에서 칠한 양이 똑같잖아요. 다만 수학에서는 보통 **기약분수**로 나타내기로 약속해요. 그래야 누가 풀어도 답이 한 가지 모양으로 같아져서 견주기 쉬워요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "lowest-18-24",
      title: "기약분수로 나타내기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\frac{18}{24}$을 기약분수로 나타낸 것은 무엇일까요?",
        choices: ["$\\frac{9}{12}$", "$\\frac{6}{8}$", "$\\frac{3}{4}$", "$\\frac{2}{3}$"],
        answer: 2,
        hints: ["18과 24의 최대공약수를 구해 보세요."],
        explain: "18과 24의 최대공약수는 6이에요. 분모와 분자를 6으로 나누면 $\\frac{3}{4}$이에요. $\\frac{9}{12}$, $\\frac{6}{8}$은 아직 더 약분할 수 있어요.",
      },
    },
    {
      id: "den-35",
      title: "분모가 35인 분수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\frac{2}{5}$와 크기가 같은 분수 가운데 분모가 35인 분수의 분자는 얼마일까요?",
        answer: 14,
        hints: ["5에 몇을 곱하면 35가 되나요?", "분자에도 같은 수를 곱해요."],
        explain: "$5 \\times 7 = 35$이니 분자에도 7을 곱해요. $\\frac{2}{5} = \\frac{2 \\times 7}{5 \\times 7} = \\frac{14}{35}$예요.",
      },
    },
    {
      id: "simplest-12-18",
      title: "가장 큰 조각으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "막대에 $\\frac{12}{18}$가 칠해져 있어요. 조각 수를 바꿔 **기약분수**로 나타내 보세요.",
        widget: "FractionRefiner",
        params: { fractions: [[12, 18]], maxDen: 18 },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.bars.length === 1 && b.bars[0].lowest;
        },
        hints: ["조각 수를 줄여 보세요. 딱 맞는 조각 수는 18의 약수 중에 있어요.", "12와 18의 최대공약수로 나누면 분모는 얼마가 될까요?"],
        explain: "12와 18의 최대공약수 6으로 나누면 $\\frac{12}{18} = \\frac{2}{3}$예요. 3조각보다 적게 자르면 칠한 부분이 딱 맞지 않아요.",
      },
    },
    {
      id: "lcd-4-6",
      title: "가장 작은 공통분모",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\frac{3}{4}$과 $\\frac{5}{6}$를 **가장 작은 공통분모**로 통분해 보세요.",
        widget: "FractionRefiner",
        params: { fractions: [[3, 4], [5, 6]] },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.common && b.bars[0].den === 12;
        },
        hints: ["두 막대의 조각 수를 같게 하고, 둘 다 딱 맞아야 해요.", "4와 6의 최소공배수는 얼마인가요?"],
        explain: "4와 6의 최소공배수는 12예요. $\\frac{3}{4} = \\frac{9}{12}$, $\\frac{5}{6} = \\frac{10}{12}$이고, 비교하면 $\\frac{5}{6}$가 더 커요.",
      },
    },
    {
      id: "lcd-6-9",
      title: "24조각 안에서 통분하기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$\\frac{5}{6}$와 $\\frac{7}{9}$을 통분해 보세요. 조각은 24개까지만 자를 수 있어요. 분모를 곱한 54조각은 쓸 수 없어요!",
        widget: "FractionRefiner",
        params: { fractions: [[5, 6], [7, 9]], maxDen: 24 },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.common;
        },
        hints: ["6의 배수이면서 9의 배수인 수를 24 이하에서 찾아보세요.", "6, 12, 18, 24 가운데 9로 나누어떨어지는 수는?"],
        explain: "6과 9의 공배수 가운데 24 이하는 18뿐이에요. $\\frac{5}{6} = \\frac{15}{18}$, $\\frac{7}{9} = \\frac{14}{18}$예요. 최소공배수를 쓰면 작은 수로도 통분할 수 있어요.",
      },
    },
    {
      id: "largest-of-three",
      title: "셋 중 가장 큰 분수",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$\\frac{3}{8}$, $\\frac{5}{12}$, $\\frac{1}{3}$ 가운데 가장 큰 분수는 무엇일까요?",
        choices: ["$\\frac{3}{8}$", "$\\frac{5}{12}$", "$\\frac{1}{3}$", "모두 같아요"],
        answer: 1,
        hints: ["세 분모 8, 12, 3의 최소공배수로 한꺼번에 통분해 보세요.", "세 분모의 최소공배수는 24예요."],
        explain: "24로 통분하면 $\\frac{3}{8} = \\frac{9}{24}$, $\\frac{5}{12} = \\frac{10}{24}$, $\\frac{1}{3} = \\frac{8}{24}$이에요. 가장 큰 것은 $\\frac{5}{12}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "proud" }],
      lines: [
        { who: "doyun", text: "12조각으로 맞추니 나는 9조각, 하린이는 8조각! 똑같지 않았네." },
        { who: "junho", text: "남은 조각도 네\u00a0게 더 작았잖아." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "3과 4의 공배수 12로 조각 수를 맞췄어." },
        { who: "pago", text: "조각 크기를 같게 맞추는\u00a0것, 그게 통분이에요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6CommonCuts" },
    tex: "\\frac{2}{3} = \\frac{8}{12} < \\frac{9}{12} = \\frac{3}{4}",
    line: "분모와 분자에 0이 아닌 같은 수를 곱해도 크기는 같아요. 통분하면 바로 견줄 수 있어요.",
  },
};

export default lesson;
