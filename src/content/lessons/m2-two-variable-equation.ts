/**
 * 미지수가 2개인 일차방정식(중2).
 * TwoUnknownPairFinder로 x, y를 따로 바꾸며 ax + by = c가 참이 되는 순서쌍을 모아,
 * 해가 한 쌍이 아니라 여러 쌍이라는 것과 x, y의 범위에 따라 해의 개수가 달라진다는 것을 본다.
 */
import type { Lesson } from "@/content/types";
import type { PairFinderState } from "@/widgets/TwoUnknownPairFinder";

const pairs = (s: unknown): PairFinderState | null =>
  s && typeof s === "object" && "found" in s && Array.isArray((s as PairFinderState).found) ? (s as PairFinderState) : null;
const has = (p: PairFinderState, x: number, y: number) => p.found.some(([fx, fy]) => fx === x && fy === y);

const lesson: Lesson = {
  conceptId: "m2-two-variable-equation",

  hook: {
    title: "9점을 넣는 방법",
    comic: [
      {
        scene: "sports",
        narration: "방과 후 농구 시합",
        actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "harin", mood: "happy" }],
        prop: { item: "ball" },
        lines: [
          { who: "doyun", text: "나 오늘 9점! 2점 슛도 자유투도 넣었는데, 몇 개씩인지 까먹었어." },
          { who: "harin", text: "각각 몇 개였을까?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$2 \\times 4 + 1 = 9$" },
        lines: [
          { who: "junho", text: "2점 슛 4개, 자유투 1개네!" },
          { who: "harin", text: "난 3개씩인 것 같아. 그것도 9점이잖아?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "pago", mood: "thinking", pose: "point" }],
        lines: [
          { who: "pago", text: "둘 다 9점이에요. 개수를 하나로 정할 수 있을까요?" },
        ],
      },
    ],
    md: "2점 슛을 $x$개, 자유투를 $y$개라 하면 $2x + y = 9$예요. 아래에서 $x$와 $y$를 바꿔 두 막대의 끝을 맞춰 보세요.",
    widget: { widget: "TwoUnknownPairFinder", params: { a: 2, b: 1, c: 9, min: 1, xName: "2점 슛", yName: "자유투" } },
  },

  steps: [
    {
      id: "definition",
      title: "미지수가 2개인 일차방정식",
      blocks: [
        {
          type: "text",
          md: "$2x + y = 9$처럼 **미지수가 2개**이고 그 **차수가 모두 1**인 방정식을 *미지수가 2개인 일차방정식*이라고 해요. 모든 항을 좌변으로 옮겨 정리하면 이런 꼴이 돼요.",
        },
        {
          type: "math",
          tex: "ax + by + c = 0 \\quad (a,\\ b,\\ c\\text{는 상수},\\ a \\ne 0,\\ b \\ne 0)",
        },
        {
          type: "widget",
          widget: "TwoUnknownPairFinder",
          params: { a: 1, b: 1, c: 6, min: 1 },
          caption: "x + y = 6이 참이 되는 자연수 x, y를 모두 찾아보세요. 몇 쌍인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 미지수가 2개인 일차방정식은 무엇일까요?",
            choices: ["$xy = 6$", "$x^2 + y = 1$", "$x + 2y = 5$", "$2x + 3 = 7$"],
            answer: 2,
            hints: ["미지수가 2개인지, 각 항의 차수가 1인지 두 가지를 확인해요."],
            explain: "$x + 2y = 5$는 미지수가 $x$, $y$ 2개이고 차수가 모두 1이에요. $xy = 6$은 $xy$의 차수가 2, $x^2 + y = 1$은 $x^2$의 차수가 2이고, $2x + 3 = 7$은 미지수가 1개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "꼭 **정리한 뒤에** 판단해요. $x + y = x + 3$은 미지수가 2개처럼 보이지만, 정리하면 $y - 3 = 0$이라 미지수가 1개인 일차방정식이에요.",
        },
      ],
    },
    {
      id: "solution-pair",
      title: "해는 한 쌍의 수",
      blocks: [
        {
          type: "text",
          md: "미지수가 2개인 일차방정식을 참이 되게 하는 $x$, $y$의 값 또는 그 **순서쌍** $(x, y)$를 그 방정식의 **해**라고 해요. $2x + y = 9$에서 $x = 3$, $y = 3$이면 $2 \\times 3 + 3 = 9$로 참이라서 $(3, 3)$은 해예요.",
        },
        {
          type: "widget",
          widget: "TwoUnknownPairFinder",
          params: { a: 2, b: 1, c: 9, min: 1, xMax: 7, x: 3, y: 1 },
          caption: "(3, 3) 말고 다른 해도 찾아보세요. (1, 7)과 (7, 1)은 둘 다 해인가요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$x$, $y$가 자연수일 때, 방정식 $x + 2y = 7$의 해를 **모두** 찾아 표에 모아 보세요.",
            widget: "TwoUnknownPairFinder",
            params: { a: 1, b: 2, c: 7, min: 1 },
            goal: (s) => {
              const p = pairs(s);
              return !!p && p.found.length === 3 && has(p, 1, 3) && has(p, 3, 2) && has(p, 5, 1);
            },
            hints: ["$y$를 1, 2, 3으로 정해 놓고 그때마다 $x$를 맞춰 보세요.", "$y$가 1 늘면 $x$는 얼마나 줄어야 할까요?"],
            explain: "$y = 1$이면 $x = 5$, $y = 2$이면 $x = 3$, $y = 3$이면 $x = 1$이에요. $y = 4$이면 $x = -1$로 자연수가 아니에요. 그래서 해는 $(5, 1)$, $(3, 2)$, $(1, 3)$의 3쌍이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "미지수가 2개인 일차방정식의 해는 수 하나가 아니라 **$x$와 $y$의 짝**이에요. 그리고 그런 짝이 여러 개 있을 수 있어요.",
        },
      ],
    },
    {
      id: "table",
      title: "표로 빠짐없이 찾기",
      blocks: [
        {
          type: "text",
          md: "해를 빠뜨리지 않으려면 $x$에 $1, 2, 3, \\cdots$을 차례로 넣고 그때의 $y$를 구해 표로 만들어요. $2x + y = 9$라면 이렇게 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{array}{c|ccccc} x & 1 & 2 & 3 & 4 & 5 \\\\ \\hline y & 7 & 5 & 3 & 1 & -1 \\end{array}",
        },
        {
          type: "anim",
          anim: "M2TwoVariableTrade",
          caption: "자유투 두 개를 2점 슛 하나로 바꾸면 표의 다음 칸이 돼요.",
        },
        {
          type: "check",
          key: "table.see",
          question: {
            kind: "numeric",
            prompt: "다른 경기에서는 2점 슛 $3$개와 자유투 $9$개로 $15$점을 넣었어요. 똑같이 $15$점인데 2점 슛이 $5$개였다면 자유투는 몇 개일까요?",
            answer: 5,
            unit: "개",
            hints: ["2점 슛이 $1$개 늘면 자유투는 몇 개 줄어야 점수가 그대로일까요?", "2점 슛이 $3$개에서 $5$개로 몇 개 늘었나요?"],
            explain: "2점 슛 $1$개는 자유투 $2$개와 점수가 같아요. 2점 슛이 $2$개 늘었으니 자유투는 $4$개 줄어 $5$개예요. 확인: $2 \\times 5 + 5 = 15$.",
          },
        },
        {
          type: "text",
          md: "$2x + y = 9$의 표로 돌아가면, $x$가 1씩 늘 때마다 $y$는 2씩 줄어요. $x = 5$부터는 $y$가 자연수가 아니니, 자연수인 해는 4쌍이에요. 다음 방정식은 어떨까요?",
        },
        {
          type: "widget",
          widget: "TwoUnknownPairFinder",
          params: { a: 3, b: 2, c: 18, min: 1 },
          caption: "x를 1부터 차례로 올리며 y를 맞춰 보세요. x가 홀수일 때는 왜 맞는 y가 없나요?",
        },
        {
          type: "check",
          key: "table.4",
          question: {
            kind: "numeric",
            prompt: "$x$, $y$가 자연수일 때, 방정식 $3x + y = 10$의 해는 모두 몇 쌍일까요?",
            answer: 3,
            unit: "쌍",
            hints: ["$x = 1, 2, 3, \\cdots$을 차례로 넣어 $y$를 구해 보세요.", "$x = 4$이면 $y$는 얼마인가요? 자연수인가요?"],
            explain: "$x = 1$이면 $y = 7$, $x = 2$이면 $y = 4$, $x = 3$이면 $y = 1$이에요. $x = 4$이면 $y = -2$라 자연수가 아니에요. 해는 $(1, 7)$, $(2, 4)$, $(3, 1)$의 3쌍이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 미지수의 값을 정하면 다른 미지수의 값이 **하나로** 따라 정해져요. 그래서 한쪽에 수를 차례로 넣어 표를 만들면 해를 빠짐없이 찾을 수 있어요.",
        },
      ],
    },
    {
      id: "range-matters",
      title: "범위가 달라지면 해도 달라져요",
      blocks: [
        {
          type: "text",
          md: "지금까지는 $x$, $y$가 자연수일 때만 봤어요. 0도 넣어도 된다면 어떨까요? 도윤이가 자유투나 2점 슛을 하나도 못 넣었을 수도 있다면요.",
        },
        {
          type: "widget",
          widget: "TwoUnknownPairFinder",
          params: { a: 2, b: 1, c: 9, min: 0 },
          caption: "0까지 넣을 수 있어요. 자연수일 때보다 해가 몇 쌍 늘었나요?",
        },
        {
          type: "text",
          md: "범위를 더 넓혀 음수와 분수까지 넣어도 된다면 $(-1, 11)$, $\\left(\\frac{1}{2}, 8\\right)$, $(4.5, 0)$도 모두 $2x + y = 9$의 해예요. $x$에 어떤 수를 넣든 $y = 9 - 2x$로 짝이 하나씩 생기니, 해는 **무수히 많아요.**",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x$, $y$가 모든 수일 때, 방정식 $x + y = 3$의 해는 몇 쌍일까요?",
            choices: ["2쌍", "3쌍", "4쌍", "무수히 많다"],
            answer: 3,
            hints: ["$x$에 $10$, $-2$, $0.5$를 넣어도 맞는 $y$가 있을까요?"],
            explain: "$x$에 어떤 수를 넣어도 $y = 3 - x$로 정하면 참이 돼요. $(10, -7)$, $(-2, 5)$, $(0.5, 2.5)$처럼 끝없이 만들 수 있어서 해는 무수히 많아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 방정식이라도 $x$, $y$의 **범위**에 따라 해의 개수가 달라져요. 자연수로 묶으면 몇 쌍뿐이지만, 범위가 수 전체면 무수히 많아요. 그래서 문제에서 범위를 먼저 확인해요.",
        },
      ],
    },
    {
      id: "given-solution",
      title: "해가 주어졌을 때",
      blocks: [
        {
          type: "text",
          md: "어떤 순서쌍이 방정식의 해라는 것은 그 값을 **대입하면 등식이 참**이라는 뜻이에요. 이것을 이용하면 모르는 값을 찾을 수 있어요. 예를 들어 $(2, a)$가 $3x - y = 4$의 해라면 $3 \\times 2 - a = 4$에서 $a = 2$예요.",
        },
        {
          type: "widget",
          widget: "TwoUnknownPairFinder",
          params: { a: 2, b: 5, c: 21, min: 1, x: 1, y: 3, lock: ["y"] },
          caption: "y는 3으로 고정돼 있어요. 2x + 5y = 21이 참이 되는 x는 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "순서쌍 $(a, 2)$가 방정식 $4x + 3y = 26$의 해일 때, $a$의 값을 구해 보세요.",
            answer: 5,
            hints: ["$x = a$, $y = 2$를 대입해요.", "$4a + 6 = 26$을 풀어요."],
            explain: "$x = a$, $y = 2$를 대입하면 $4a + 6 = 26$이라서 $4a = 20$, $a = 5$예요. 확인: $4 \\times 5 + 3 \\times 2 = 26$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "'해이다'라는 말을 보면 **대입**을 떠올려요. 미지수 하나의 값을 알면 방정식은 미지수가 1개인 일차방정식으로 바뀌어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-many",
      question: "방정식인데 왜 해가 하나가 아니에요?",
      answer: [
        {
          type: "text",
          md: "모르는 것은 **둘**인데 조건(식)은 **하나**뿐이라서 그래요. $2x + y = 9$는 '2점 슛 점수와 자유투 점수를 합하면 9점'이라는 것만 말해 줘요. 2점 슛이 몇 개인지는 정해 주지 않아요. $x$를 하나 정할 때마다 그에 맞는 $y$가 생기니 해가 여러 쌍이에요.",
        },
      ],
      children: [
        {
          id: "why-pin-down",
          question: "그럼 답을 하나로 정하려면 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "조건이 하나 더 있으면 돼요. 예를 들어 '넣은 슛은 모두 6개'라는 것을 알면 $x + y = 6$이 생겨요. $2x + y = 9$의 해 가운데 $x + y = 6$도 만족하는 것은 $(3, 3)$ 하나뿐이에요. 이렇게 두 방정식을 함께 푸는 것이 다음에 배울 **연립방정식**이에요.",
            },
          ],
          children: [
            {
              id: "why-one-unknown-one",
              question: "미지수가 1개일 때는 왜 해가 하나였죠?",
              answer: [
                {
                  type: "text",
                  md: "$2x + 3 = 9$는 이항하고 나누면 $x = 3$으로 딱 하나가 남아요. 모르는 것이 하나이고 조건도 하나라서 수가 정해져요.",
                },
              ],
              leadsTo: "m1-linear-equation",
            },
          ],
        },
      ],
    },
    {
      id: "why-ordered-pair",
      question: "해를 왜 (1, 7)처럼 괄호로 묶어 써요?",
      answer: [
        {
          type: "text",
          md: "$x$의 값과 $y$의 값이 **짝**을 이뤄야 해서 그래요. $x = 1$은 $y = 7$과 만날 때만 $2x + y = 9$를 참으로 만들어요. 순서도 중요해요. $(1, 7)$은 $2 \\times 1 + 7 = 9$로 해이지만, $(7, 1)$은 $2 \\times 7 + 1 = 15$라서 해가 아니에요.",
        },
      ],
      children: [
        {
          id: "why-pair-before",
          question: "순서쌍은 어디서 배웠죠?",
          answer: [
            {
              type: "text",
              md: "좌표평면에서 점의 위치를 ($x$좌표, $y$좌표)로 나타낼 때 썼어요. 그때도 $(1, 7)$과 $(7, 1)$은 서로 다른 점이었어요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-xy-not-linear",
      question: "xy = 6은 왜 일차방정식이 아니에요?",
      answer: [
        {
          type: "text",
          md: "항 $xy$에는 문자가 **두 번** 곱해져 있어요($x \\times y$). 그래서 차수가 2예요. 일차방정식은 모든 항의 차수가 1 이하여야 해요.",
        },
      ],
      children: [
        {
          id: "why-degree-again",
          question: "차수는 어떻게 세었죠?",
          answer: [
            {
              type: "text",
              md: "한 항에서 문자가 곱해진 개수가 그 항의 차수예요. $3x$는 1, $x^2$은 2, $xy$도 문자가 2개 곱해졌으니 2예요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
      ],
    },
    {
      id: "why-range",
      question: "어떤 때는 해가 4쌍이고 어떤 때는 무수히 많다는데, 뭐가 맞아요?",
      answer: [
        {
          type: "text",
          md: "둘 다 맞아요. $x$, $y$에 **어떤 수까지 넣어도 되는지**가 다를 뿐이에요. 슛의 개수처럼 자연수만 될 때는 몇 쌍뿐이고, 모든 수가 될 때는 무수히 많아요.",
        },
      ],
      children: [
        {
          id: "why-range-not-given",
          question: "문제에 범위가 안 적혀 있으면요?",
          answer: [
            {
              type: "text",
              md: "개수나 사람 수를 묻는 문제라면 문제의 뜻에서 자연수라는 것을 알 수 있어요. 그런 단서가 전혀 없으면 $x$, $y$는 모든 수라고 봐요. 그때 미지수가 2개인 일차방정식 하나의 해는 무수히 많아요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-solution",
      title: "해 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 순서쌍 중 방정식 $3x - y = 5$의 해는 무엇일까요?",
        choices: ["$(1, 2)$", "$(2, 1)$", "$(3, 2)$", "$(0, 5)$"],
        answer: 1,
        hints: ["$x$, $y$ 자리에 차례로 대입해 좌변이 5가 되는지 확인해요."],
        explain: "$(2, 1)$을 대입하면 $3 \\times 2 - 1 = 5$로 참이에요. $(1, 2)$는 1, $(3, 2)$는 7, $(0, 5)$는 $-5$가 돼요.",
      },
    },
    {
      id: "find-y",
      title: "짝 찾기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "방정식 $4x + 3y = 20$에서 $x = 2$일 때 $y$의 값을 구해 보세요.",
        answer: 4,
        hints: ["$x = 2$를 대입하면 $y$에 대한 일차방정식이 돼요."],
        explain: "$4 \\times 2 + 3y = 20$에서 $3y = 12$, $y = 4$예요.",
      },
    },
    {
      id: "all-pairs-puzzle",
      title: "모두 모으기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x$, $y$가 자연수일 때, 방정식 $3x + 2y = 24$의 해를 **모두** 찾아 표에 모아 보세요.",
        widget: "TwoUnknownPairFinder",
        params: { a: 3, b: 2, c: 24, min: 1 },
        goal: (s) => {
          const p = pairs(s);
          return !!p && p.found.length === 3 && has(p, 2, 9) && has(p, 4, 6) && has(p, 6, 3);
        },
        hints: ["$2y$는 짝수이고 24도 짝수예요. 그러면 $3x$는 어떤 수여야 할까요?", "$x$가 짝수일 때만 찾아보면 돼요."],
        explain: "$3x = 24 - 2y$가 짝수여야 하니 $x$는 짝수예요. $x = 2$이면 $y = 9$, $x = 4$이면 $y = 6$, $x = 6$이면 $y = 3$이에요. $x = 8$이면 $y = 0$이라 자연수가 아니에요. 해는 3쌍이에요.",
      },
    },
    {
      id: "coins",
      title: "동전으로 1300원",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "500원짜리 동전 $x$개와 100원짜리 동전 $y$개로 1300원을 만들려고 해요. 두 동전을 각각 1개 이상 쓸 때, 만드는 방법은 모두 몇 가지일까요?",
        answer: 2,
        unit: "가지",
        hints: ["$500x + 100y = 1300$이에요. 양변을 100으로 나누면 간단해져요.", "$5x + y = 13$에서 $x = 1, 2, 3$을 넣어 봐요."],
        explain: "$500x + 100y = 1300$의 양변을 100으로 나누면 $5x + y = 13$이에요. $x = 1$이면 $y = 8$, $x = 2$이면 $y = 3$, $x = 3$이면 $y = -2$라 안 돼요. 그래서 $(1, 8)$, $(2, 3)$의 2가지예요.",
      },
    },
    {
      id: "two-pairs-constants",
      title: "두 해와 두 상수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 순서쌍 $(2, -1)$, $(a, 3)$이 모두 방정식 $x + by = 5$의 해일 때, $a + b$의 값을 구해 보세요. ($b$는 상수)",
        answer: 11,
        hints: ["먼저 $(2, -1)$을 대입해 $b$를 구해요.", "$b = -3$이에요. 이제 $(a, 3)$을 $x - 3y = 5$에 대입해요."],
        explain: "$(2, -1)$을 대입하면 $2 - b = 5$라서 $b = -3$이에요. 방정식은 $x - 3y = 5$이고, $(a, 3)$을 대입하면 $a - 9 = 5$, $a = 14$예요. 그래서 $a + b = 14 + (-3) = 11$이에요.",
      },
    },
    {
      id: "count-natural",
      title: "빠짐없이 세기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x$, $y$가 자연수일 때, 방정식 $2x + 3y = 20$의 해는 모두 몇 쌍일까요?",
        answer: 3,
        unit: "쌍",
        hints: ["계수가 큰 $y$에 수를 차례로 넣는 쪽이 빨라요.", "$2x = 20 - 3y$가 짝수여야 해요. $y$는 어떤 수여야 할까요?"],
        explain: "$2x = 20 - 3y$가 짝수이려면 $3y$가 짝수, 곧 $y$가 짝수여야 해요. $y = 2$이면 $x = 7$, $y = 4$이면 $x = 4$, $y = 6$이면 $x = 1$이에요. $y = 8$이면 $x$가 음수가 돼요. 해는 3쌍이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "junho", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$(1, 7)\\ (2, 5)\\ (3, 3)\\ (4, 1)$" },
      lines: [
        { who: "junho", text: "자유투 2개를 2점 슛 1개로 바꾸니 계속 9점이네." },
        { who: "harin", text: "네 가지나 돼. 우리는 하나씩만 고른 거였어." },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "doyun", text: "식 하나로는 내 기록이 하나로 안 정해지는구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2TwoVariableTrade" },
    tex: "\\begin{gathered} ax + by + c = 0 \\\\ (a \\ne 0,\\ b \\ne 0) \\end{gathered}",
    line: "해는 두 수의 짝(순서쌍)이고, 한 방정식에 해가 여러 쌍일 수 있어요.",
  },
};

export default lesson;
