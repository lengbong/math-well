/**
 * 방정식과 등식의 성질(중1).
 * 해 찾기는 MysteryBoxExpression(등식 모드), 등식의 성질은 기존 BalanceScale을 params로 재사용한다.
 */
import type { Lesson } from "@/content/types";

type BalanceState = { balanced: boolean; solved: boolean; solution: number | null };
const scale = (s: unknown): BalanceState | null =>
  s && typeof s === "object" && "solved" in s && "balanced" in s ? (s as BalanceState) : null;

const lesson: Lesson = {
  conceptId: "m1-equation-and-solution",

  hook: {
    title: "보이지 않는 무게를 저울로 찾기",
    comic: [
      {
        scene: "lab",
        narration: "과학실의 양팔 저울",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }],
        prop: { item: "scale", label: "균형" },
        lines: [{ who: "minseo", text: "상자 2개와 1 g 추 3개가 추 9개와 균형을 이뤘어." }],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy", pose: "point" }],
        lines: [
          { who: "junho", text: "9에서 3을 빼면 6이네. 상자는 6 g!" },
          { who: "doyun", text: "아니지, 9를 반으로 나눠서 4.5 g 아니야?" },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "thinking" }, { who: "harin", mood: "thinking", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [{ who: "harin", text: "왜 서로 다르지? 균형을 지키면서 상자 하나만 남기려면 어떻게 해야 해?" }],
      },
    ],
    md: "아래 저울의 접시 위 물건을 눌러 내려 보세요. 균형을 지키면서 상자 하나만 남길 수 있나요?",
    widget: { widget: "BalanceScale", params: { equation: "2x + 3 = 9" } },
  },

  steps: [
    {
      id: "equality-and-equation",
      title: "등식과 방정식",
      blocks: [
        {
          type: "widget",
          widget: "MysteryBoxExpression",
          params: { left: "2x+1", right: "7", min: -3, max: 6, x: 0 },
          caption: "왼쪽은 2x + 1, 오른쪽은 7이에요. 보라 상자 x에 여러 수를 넣어 보세요. 양쪽이 같아져 '참'이 되는 수는 몇 개인가요?",
        },
        {
          type: "text",
          md: "저울로 생각하면 왼쪽에 상자 $x$ 2개와 추 1개, 오른쪽에 추 7개가 있는 셈이에요. 이 저울이 균형인지는 상자에 무엇이 들었는지에 따라 달라요.",
        },
        {
          type: "text",
          md: `$2x + 1 = 7$처럼 등호(=)로 두 양이 같다고 쓴 식을 **등식**이라고 해요. 이 등식은 $x = 3$일 때만 참이고, 다른 수에서는 거짓이었어요.
이렇게 $x$의 값에 따라 참도 되고 거짓도 되는 등식을 $x$에 대한 **방정식**, 상자 속 모르는 수 $x$를 **미지수**라고 해요. 방정식을 참으로 만드는 수(여기서는 3)를 **해** 또는 **근**이라 하고, 해를 구하는 것을 **방정식을 푼다**고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x$가 $-1, 0, 1, 2$ 중 하나일 때, 방정식 $3x - 1 = x + 3$의 해는 무엇일까요?",
            choices: ["$-1$", "$0$", "$1$", "$2$"],
            answer: 3,
            hints: ["하나씩 대입해서 좌변과 우변의 값을 비교해 봐요."],
            explain: "$x = 2$를 넣으면 좌변 $3 \\times 2 - 1 = 5$, 우변 $2 + 3 = 5$로 같아요. 다른 수에서는 양변의 값이 달라요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**방정식의 해**는 방정식을 참으로 만드는 수예요. 어떤 수가 해인지 알고 싶으면 **대입해서 양변의 값이 같은지** 확인하면 돼요.",
        },
      ],
    },
    {
      id: "identity",
      title: "언제나 참인 등식: 항등식",
      blocks: [
        {
          type: "text",
          md: "이번엔 $2x + x = 3x$예요. 몇 가지 수를 넣어 참인지 거짓인지 표에 모아 보세요.",
        },
        {
          type: "widget",
          widget: "MysteryBoxExpression",
          params: { left: "2x+x", right: "3x", min: -5, max: 5, x: 1 },
          caption: "음수, 0, 양수를 고루 넣어 보세요. 거짓이 되는 수를 찾을 수 있나요?",
        },
        {
          type: "text",
          md: "$2x + x$를 간단히 하면 $3x$라서, 좌변과 우변은 **모양만 다른 같은 식**이에요. 이처럼 미지수에 **어떤 수를 넣어도 항상 참**인 등식을 그 미지수에 대한 **항등식**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $x$에 대한 항등식은 무엇일까요?",
            choices: ["$x + 3 = 5$", "$2x - x = x$", "$3x = x + 2x + 1$", "$4x = 0$"],
            answer: 1,
            hints: ["좌변을 간단히 했을 때 우변과 똑같아지는 것을 찾아요."],
            explain: "$2x - x$를 간단히 하면 $x$라서 $2x - x = x$는 어떤 $x$에서도 참이에요. $3x = x + 2x + 1$은 우변이 $3x + 1$이라 어떤 $x$에서도 거짓이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**방정식**: 특정한 값에서만 참. **항등식**: 모든 값에서 참. 양변을 각각 간단히 정리했을 때 **좌변과 우변이 똑같으면 항등식**이에요.",
        },
      ],
    },
    {
      id: "balance-properties",
      title: "저울로 보는 등식의 성질",
      blocks: [
        {
          type: "text",
          md: "균형 잡힌 저울은 등식과 같아요. 접시 위 물건을 눌러 **한쪽에서만** 빼 보고, 아래 버튼으로 **양쪽에서 똑같이** 빼거나 나눠 보세요.",
        },
        {
          type: "widget",
          widget: "BalanceScale",
          params: { equation: "3x + 2 = x + 8" },
          caption: "한쪽에서만 빼면 어떻게 되나요? 양쪽에서 똑같이 하면요?",
        },
        {
          type: "anim",
          anim: "M1BalanceSameBoth",
          caption: "한쪽만 바꿀 때와 양쪽에 똑같이 할 때 저울이 어떻게 되는지 보세요.",
        },
        {
          type: "check",
          key: "balance-properties.see",
          question: {
            kind: "numeric",
            prompt: "이번엔 상자 $x$ 3개와 1 g 추 2개가 1 g 추 14개와 균형이에요. 상자 하나는 몇 g일까요?",
            answer: 4,
            unit: "g",
            hints: ["먼저 양쪽에서 추를 똑같이 2개씩 내려요.", "상자 3개와 추 12개가 균형이에요. 양쪽을 똑같이 셋으로 나눠요."],
            explain: "양쪽에서 2 g씩 내리면 $3x = 12$, 양쪽을 3으로 나누면 $x = 4$예요. 확인: $3 \\times 4 + 2 = 14$.",
          },
        },
        {
          type: "text",
          md: "등식의 왼쪽 식을 **좌변**(왼쪽 접시), 오른쪽 식을 **우변**(오른쪽 접시), 둘을 함께 **양변**이라고 해요. 저울에서 알아낸 것, 곧 \"양쪽 접시에 똑같이 하면 균형은 그대로\"를 등식으로 쓰면 이렇게 돼요. 이것을 **등식의 성질**이라고 해요.",
        },
        { type: "math", tex: "\\begin{gathered} a = b \\text{ 이면 } \\\\ a + c = b + c, \\quad a - c = b - c, \\\\ ac = bc, \\quad \\frac{a}{c} = \\frac{b}{c}\\ (c \\ne 0) \\end{gathered}" },
        {
          type: "check",
          key: "balance-properties.4",
          question: {
            kind: "choice",
            prompt: "$a = b$일 때, 다음 중 옳지 **않은** 것은 무엇일까요?",
            choices: ["$a + 3 = b + 3$", "$a - 5 = b - 5$", "$3a = 3b$", "$\\frac{a}{2} = \\frac{b}{3}$"],
            answer: 3,
            hints: ["양변에 **같은** 일을 했는지 살펴봐요."],
            explain: "$\\frac{a}{2} = \\frac{b}{3}$은 양변을 서로 다른 수로 나눴어요. 예를 들어 $a = b = 6$이면 $3 \\ne 2$라서 옳지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "양변을 **0으로 나누는 것은 안 돼요.** 0으로 나누기는 정해지지 않은 계산이에요. 그래서 등식의 성질 마지막 줄에는 $c \\ne 0$이 붙어 있어요.",
        },
      ],
    },
    {
      id: "solve-with-properties",
      title: "등식의 성질로 해 찾기",
      blocks: [
        {
          type: "check",
          key: "solve-with-properties.1",
          question: {
            kind: "puzzle",
            prompt: "양쪽에서 똑같이 빼거나 나눠서 상자 $x$ 하나만 남겨 보세요. 상자 하나의 무게는?",
            widget: "BalanceScale",
            params: { equation: "4x + 1 = 2x + 7", allowOneSide: false },
            goal: (s) => {
              const b = scale(s);
              return !!b && b.solved;
            },
            hints: ["먼저 양쪽에서 $x$ 상자를 똑같이 빼 봐요.", "$2x + 1 = 7$이 되면, 이번엔 추를 빼고 마지막으로 나눠요."],
            explain: "양변에서 $2x$를 빼면 $2x + 1 = 7$, 양변에서 1을 빼면 $2x = 6$, 양변을 2로 나누면 $x = 3$이에요. 확인: $4 \\times 3 + 1 = 13$, $2 \\times 3 + 7 = 13$.",
          },
        },
        {
          type: "text",
          md: "방금 저울에서 한 일이 **등식의 성질을 차례로 쓴 것**이에요. 식으로 적으면 방정식이 $x = (\\text{수})$ 꼴로 바뀌어요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 4x + 1 &= 2x + 7 \\\\ 2x + 1 &= 7 && (\\text{양변} - 2x) \\\\ 2x &= 6 && (\\text{양변} - 1) \\\\ x &= 3 && (\\text{양변} \\div 2) \\end{aligned}",
        },
        {
          type: "text",
          md: "이 저울에는 곱하기 버튼이 없지만, 곱하기도 같은 성질이에요(똑같은 저울을 3대 놓고 한데 모은다고 생각해요). $\\frac{x}{3} = 4$처럼 $x$가 나누어져 있으면 **양변에 3을 곱해** $x = 12$를 얻어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "등식의 성질을 이용해 방정식 $\\frac{x}{3} - 2 = 5$를 풀어 보세요.",
            answer: 21,
            hints: ["먼저 양변에 2를 더해요.", "$\\frac{x}{3} = 7$이 되면 양변에 3을 곱해요."],
            explain: "양변에 2를 더하면 $\\frac{x}{3} = 7$, 양변에 3을 곱하면 $x = 21$이에요. 확인: $21 \\div 3 - 2 = 5$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "방정식 풀기 = 등식의 성질로 **양변에 같은 일을 하면서** $x$만 남기기. 다 풀면 처음 식에 **대입해서 확인**해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-equation-use",
      question: "방정식은 어디에 써요? 왜 배워요?",
      answer: [
        {
          type: "text",
          md: "\"몇 개를 사야 딱 만 원이 될까?\", \"몇 분 뒤에 따라잡을까?\"처럼 **답을 모르는 채로** 조건만 알 때가 많아요. 모르는 수를 $x$로 놓고 조건을 등식으로 쓰면, 저울의 균형을 지키며 $x$만 남겨 답을 찾을 수 있어요. 거꾸로 생각하기 어려운 문제를 차례대로 풀게 해 주는 도구예요.",
        },
      ],
      children: [
        {
          id: "why-guess-enough",
          question: "그냥 수를 하나씩 넣어 보면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "해가 작은 정수라면 넣어 보기로도 찾을 수 있어요. 하지만 해가 $\\frac{3}{2}$나 $-17$이면 언제 찾을지 몰라요. 등식의 성질을 쓰면 어떤 해든 몇 걸음 만에 정확히 찾아요. 수를 넣어 식의 값을 구하는 법은 뿌리 개념에 있어요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
    {
      id: "why-same-both",
      question: "왜 양쪽에 똑같이 하면 등식이 그대로예요?",
      answer: [
        {
          type: "text",
          md: "등식은 '두 양이 같다'는 말이에요. 같은 두 양에 똑같이 3을 더하면 여전히 같고, 똑같이 반으로 나눠도 여전히 같아요. 저울에서 양쪽에 같은 무게를 올리거나 내려도 균형이 유지되는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-multiply-scale",
          question: "곱하기도 저울로 설명할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "균형 잡힌 저울과 똑같은 저울을 두 대 더 만들어 모두 세 대가 되었다고 생각해 보세요. 왼쪽 접시들을 모두 모으고 오른쪽 접시들을 모두 모으면 여전히 균형이에요. 그게 '양변에 3을 곱한다'예요.",
            },
          ],
          children: [
            {
              id: "why-not-divide-zero",
              question: "그런데 왜 0으로는 나누면 안 돼요?",
              answer: [
                {
                  type: "text",
                  md: "$6 \\div 0$을 $\\square$라고 하면 $\\square \\times 0 = 6$이어야 하는데, 0을 곱해서 6이 되는 수는 없어요. 그래서 0으로 나누기는 **정하지 않은** 계산이에요. 양변에 0을 곱하는 건 할 수 있지만 $0 = 0$만 남아 아무것도 알 수 없게 돼요.",
                },
              ],
              leadsTo: "m1-integer-mul-div",
            },
          ],
        },
      ],
    },
    {
      id: "why-equation-vs-equality",
      question: "등식이랑 방정식은 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "등식은 등호로 이은 식 전부예요. 그중에서 **미지수가 있어서, 그 값에 따라 참·거짓이 갈리는** 등식이 방정식이에요. 그러니까 방정식은 등식의 한 종류예요.",
        },
      ],
      children: [
        {
          id: "why-false-equality",
          question: "2 + 3 = 6도 등식이에요?",
          answer: [
            {
              type: "text",
              md: "네, 등호로 이었으니 등식이에요. 다만 **거짓인 등식**이에요. 등식이라는 이름은 참인지 거짓인지가 아니라 '등호로 두 식을 이은 모양'에 붙는 이름이에요.",
            },
          ],
          children: [
            {
              id: "why-no-solution",
              question: "해가 없는 방정식도 있어요?",
              answer: [
                {
                  type: "text",
                  md: "$x + 1 = x + 2$는 어떤 수를 넣어도 우변이 1 더 커서 늘 거짓이에요. 참이 되게 하는 수가 하나도 없으니 **해가 없어요.** 항등식(늘 참)의 정반대인 셈이에요. 그래서 '값에 따라 참도 되고 거짓도 되는' 방정식의 뜻에는 들어맞지 않지만, 풀다가 이런 등식이 나오면 \"해가 없다\"고 말해요. 넣어 보는 수마다 양변의 값을 계산해 보면 늘 거짓인 것을 알 수 있어요.",
                },
              ],
              leadsTo: "m1-variables",
            },
          ],
        },
      ],
    },
    {
      id: "why-equal-sign",
      question: "왜 같다는 기호를 '='로 써요?",
      answer: [
        {
          type: "text",
          md: "두 줄이 나란히 같은 길이로 놓인 모양이 '같다'를 잘 보여 주기 때문이에요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "등호 =는 1557년 영국의 로버트 레코드가 책 『지혜의 숫돌』에서 처음 썼어요. 그는 \"같은 길이의 평행한 두 선분만큼 서로 같은 것은 없다\"고 하면서, '~와 같다'라는 말을 매번 길게 쓰는 수고를 덜려고 이 기호를 만들었다고 적었어요.",
        },
      ],
      children: [
        {
          id: "why-equal-meaning",
          question: "=는 '답은'이라는 뜻 아니에요?",
          answer: [
            {
              type: "text",
              md: "계산 문제에서 $3 + 4 = 7$을 많이 보다 보니 그렇게 느끼기 쉬워요. 하지만 =는 **양쪽이 같다**는 뜻이에요. 그래서 $7 = 3 + 4$도, $2x + 1 = x + 5$도 모두 바른 등식이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-check-solution",
      question: "구한 해가 맞는지 어떻게 알아요?",
      answer: [
        {
          type: "text",
          md: "처음 방정식에 **대입**해 보면 돼요. 양변의 값이 같으면 해가 맞아요. 해의 뜻이 '방정식을 참으로 만드는 수'이니, 대입해서 참인지 보는 것이 가장 확실한 확인이에요.",
        },
      ],
      children: [
        {
          id: "why-original-equation",
          question: "왜 꼭 처음 식에 넣어야 해요?",
          answer: [
            {
              type: "text",
              md: "풀다가 중간 식에서 실수했다면, 그 중간 식에 넣으면 틀린 해도 맞는 것처럼 보일 수 있어요. 처음 식에 넣어야 실수까지 잡아낼 수 있어요. 대입해서 식의 값을 구하는 법은 뿌리 개념에서 연습할 수 있어요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-equation",
      title: "방정식 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 방정식인 것은 무엇일까요?",
        choices: ["$3x - 2 > 4$", "$2x + 3$", "$x + 5 = 2x - 1$", "$4 + 3 = 7$"],
        answer: 2,
        hints: ["방정식은 **등식**이면서 **미지수**가 있어야 해요."],
        explain: "$x + 5 = 2x - 1$은 미지수 $x$가 있는 등식이에요. $3x - 2 > 4$는 부등호를 쓴 식, $2x + 3$은 등호가 없는 식, $4 + 3 = 7$은 미지수가 없는 등식이에요.",
      },
    },
    {
      id: "find-solution",
      title: "해 찾기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$x$가 $-2, -1, 0, 1, 2$ 중 하나일 때, 방정식 $2x + 5 = 1$의 해를 구해 보세요.",
        answer: -2,
        hints: ["하나씩 대입해 좌변이 1이 되는 수를 찾아요."],
        explain: "$x = -2$를 넣으면 $2 \\times (-2) + 5 = 1$로 우변과 같아요.",
      },
    },
    {
      id: "property-blank",
      title: "어떤 성질을 썼을까?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "방정식 $\\frac{x}{4} + 3 = 5$를 풀려고 해요. 양변에서 3을 뺀 다음, 양변에 어떤 수를 곱하면 $x$만 남을까요?",
        answer: 4,
        hints: ["3을 빼면 $\\frac{x}{4} = 2$가 돼요.", "$\\frac{x}{4}$에 무엇을 곱하면 $x$가 될까요?"],
        explain: "양변에서 3을 빼면 $\\frac{x}{4} = 2$이고, 양변에 4를 곱하면 $x = 8$이에요. 확인: $8 \\div 4 + 3 = 5$.",
      },
    },
    {
      id: "balance-puzzle",
      title: "저울 풀기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "저울이 나타내는 방정식 $5x + 2 = 2x + 11$을 등식의 성질로 풀어 상자 하나만 남겨 보세요.",
        widget: "BalanceScale",
        params: { equation: "5x + 2 = 2x + 11", allowOneSide: false },
        goal: (s) => {
          const b = scale(s);
          return !!b && b.solved;
        },
        hints: ["양쪽에서 $x$ 상자를 똑같이 빼요.", "$3x + 2 = 11$이 되면 추를 빼고, 마지막에 나눠요."],
        explain: "양변에서 $2x$를 빼면 $3x + 2 = 11$, 2를 빼면 $3x = 9$, 3으로 나누면 $x = 3$이에요.",
      },
    },
    {
      id: "not-always",
      title: "언제나 옳을까?",
      level: 3,
      question: {
        kind: "choice",
        prompt: "다음 중 옳지 **않은** 것은 무엇일까요?",
        choices: [
          "$a = b$이면 $a - 3 = b - 3$이다.",
          "$a = b$이면 $-2a + 1 = -2b + 1$이다.",
          "$ac = bc$이면 $a = b$이다.",
          "$\\frac{a}{5} = \\frac{b}{5}$이면 $a = b$이다.",
        ],
        answer: 2,
        hints: ["$c$에 아무 수나 넣어도 되는지 생각해 봐요.", "$c = 0$이면 어떻게 될까요?"],
        explain: "$c = 0$이면 $a = 2$, $b = 5$여도 $2 \\times 0 = 5 \\times 0$이 성립해요. 그래서 $ac = bc$라고 해서 $a = b$라고 할 수는 없어요. 양변을 $c$로 나누려면 $c \\ne 0$이어야 해요.",
      },
    },
    {
      id: "identity-ab",
      title: "항등식이 되려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "등식 $ax + 6 = 3x - 2b$가 $x$에 대한 항등식일 때, $a + b$의 값을 구해 보세요.",
        answer: 0,
        hints: ["항등식이면 양변이 **똑같은 식**이어야 해요.", "$x$의 계수끼리, 상수항끼리 같아야 해요: $a = 3$, $6 = -2b$"],
        explain: "양변이 같은 식이어야 하므로 $a = 3$이고 $6 = -2b$에서 $b = -3$이에요. 그래서 $a + b = 0$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "lab",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$x = 3$" },
      lines: [
        { who: "junho", text: "6 g은 상자 2개를 합친 무게였네. 하나는 3 g!" },
        { who: "doyun", text: "난 추 3개를 안 내리고 반으로 나눴어. 3개씩 먼저 내려야 해." },
      ],
    },
    {
      scene: "lab",
      actors: [{ who: "harin", mood: "happy" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [{ who: "minseo", text: "양쪽에 똑같이 하면 균형, 곧 등식은 그대로야." }],
    },
  ],
  summary: {
    picture: { anim: "M1BalanceSameBoth" },
    line: "등식의 양변에 같은 수를 더하고, 빼고, 곱하고, 0이 아닌 수로 나눠도 등식은 그대로예요.",
  },
};

export default lesson;
