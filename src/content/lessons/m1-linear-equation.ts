/**
 * 일차방정식의 풀이(중1).
 * BalanceScale로 '양쪽에서 같은 것 빼기'를 보고, TransposeFlipBoard로 그것이 곧 이항(부호를 바꿔 옮기기)임을 본다.
 * 음수 항·분수 해는 BalanceScale이 못 다루므로 TransposeFlipBoard로 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { TransposeFlipState } from "@/widgets/TransposeFlipBoard";

const board = (s: unknown): TransposeFlipState | null =>
  s && typeof s === "object" && "solved" in s && "pending" in s ? (s as TransposeFlipState) : null;

const lesson: Lesson = {
  conceptId: "m1-linear-equation",

  hook: {
    title: "건너가면 부호가 바뀐다?",
    comic: [
      {
        scene: "classroom",
        narration: "쉬는 시간",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "minseo", mood: "neutral" },
        ],
        lines: [
          { who: "doyun", text: "형이 알려 줬어. 항을 등호 건너편으로 넘기면 된대!" },
          { who: "minseo", text: "그럼 $2x + 3 = 9$로 차근차근 해 볼게." },
        ],
        prop: { item: "paper", label: "$2x + 3 = 9$" },
      },
      {
        scene: "classroom",
        actors: [
          { who: "minseo", mood: "happy", pose: "point" },
          { who: "junho", mood: "surprised" },
        ],
        lines: [
          { who: "minseo", text: "3을 넘기면 $2x = 9 + 3$, 그러니까 $x = 6$이야." },
          { who: "junho", text: "넣어 보니까 15인데? 9가 아니잖아!" },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "doyun", mood: "worried", pose: "think" },
          { who: "harin", mood: "thinking" },
        ],
        lines: [
          { who: "doyun", text: "아, 맞다. 형이 부호도 바꾸라고 했어!" },
          { who: "harin", text: "넘어가기만 하는데 왜 $+3$이 $-3$이 돼야 해?" },
        ],
      },
    ],
    md: "아래 판에서 $+3$을 눌러 건너편으로 보내 보세요. 사라진 $+3$과 새로 생긴 $-3$은 어떤 사이일까요?",
    widget: { widget: "TransposeFlipBoard", params: { equation: "2x + 3 = 9" } },
  },

  steps: [
    {
      id: "transpose-why",
      title: "이항은 양변에서 같은 수를 빼는 일",
      blocks: [
        {
          type: "widget",
          widget: "BalanceScale",
          params: { equation: "2x + 3 = 9", allowDivide: false },
          caption: "2x + 3 = 9인 저울이에요. 양쪽에서 1 추를 하나씩 세 번 빼 보세요. 왼쪽 추가 사라질 때 오른쪽은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "저울에서 $2x + 3 = 9$의 추 3개를 없애려면 **양쪽에서** 3개씩 빼야 했어요.",
        },
        {
          type: "text",
          md: "이번엔 같은 일을 식으로 천천히 해 봐요. 옮길 항을 누르면 **양변에 반대 항**이 놓이고, 짝을 지우면 0이 되어 사라져요.",
        },
        {
          type: "widget",
          widget: "TransposeFlipBoard",
          params: { equation: "2x + 3 = 9", slow: true, allowDivide: false },
          caption: "+3을 누른 다음 짝을 지워 보세요. 남은 모습을 처음 식과 견주면 +3은 결국 어떻게 된 셈인가요?",
        },
        {
          type: "anim",
          anim: "M1TransposeJump",
          caption: "양변에서 3을 뺀 식을 처음 식과 견주며, +3이 어디로 가서 무엇이 되는지 보세요.",
        },
        {
          type: "check",
          key: "transpose-why.5",
          question: {
            kind: "choice",
            prompt: "$x - 4 = 7$에서 $-4$를 이항한 식은 무엇일까요?",
            choices: ["$x = 7 - 4$", "$x = 7 + 4$", "$x = -7 - 4$", "$x + 4 = 7$"],
            answer: 1,
            hints: ["$-4$를 없애려면 양변에 무엇을 더해야 할까요?"],
            explain: "양변에 4를 더하면 $x - 4 + 4 = 7 + 4$, 곧 $x = 7 + 4$예요. $-4$가 우변으로 건너가며 $+4$가 됐어요. 그래서 $x = 11$이에요.",
          },
        },
        {
          type: "text",
          md: "그림에서 $2x + 3 = 9$에 한 일을 식으로 적으면 이래요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 2x + 3 &= 9 \\\\ 2x + \\underbrace{3 - 3}_{0} &= 9 - 3 \\\\ 2x &= 9 - 3 \\end{aligned}",
        },
        {
          type: "callout",
          tone: "idea",
          title: "이항",
          md: "등식의 한 변에 있는 항을 **부호를 바꾸어** 다른 변으로 옮기는 것을 **이항**이라고 해요. 이항은 새 규칙이 아니라 '양변에 같은 수를 더하거나 빼기'를 한 번에 줄여 쓴 거예요.",
        },
      ],
    },
    {
      id: "transpose-solve",
      title: "이항으로 일차방정식 풀기",
      blocks: [
        {
          type: "widget",
          widget: "TransposeFlipBoard",
          params: { equation: "3x - 5 = x + 7" },
          caption: "이제 항을 한 번 누르면 바로 건너가요. 보라 x 항은 모두 한쪽에, 주황 수 항은 모두 다른 쪽에 모은 뒤 정리하고 나눠 보세요.",
        },
        {
          type: "text",
          md: "보라 $x$ 항을 좌변에, 주황 수 항을 우변에 모으고 나니 남은 일은 **동류항 정리**와 **$x$의 계수로 나누기**뿐이었어요. 어떤 항부터 옮겨도 답은 $x = 6$으로 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이항과 정리로 방정식 $5x + 4 = 2x - 8$을 풀어 보세요. 저울로는 풀 수 없는 방정식이에요.",
            widget: "TransposeFlipBoard",
            params: { equation: "5x + 4 = 2x - 8" },
            goal: (s) => {
              const b = board(s);
              return !!b && b.solved && b.solution === -4;
            },
            hints: ["$2x$를 좌변으로, $+4$를 우변으로 옮겨 보세요.", "정리하면 $3x = -12$예요. 마지막으로 양변을 나눠요."],
            explain: "$5x - 2x = -8 - 4$, 곧 $3x = -12$이고 양변을 3으로 나누면 $x = -4$예요. 확인: 좌변 $5 \\times (-4) + 4 = -16$, 우변 $2 \\times (-4) - 8 = -16$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "일차방정식 푸는 순서",
          md: `① $x$항은 좌변, 상수항은 우변으로 **이항**
② 양변을 정리해 $ax = b$ 꼴로
③ 양변을 $x$의 계수 $a$로 나누어 $x = \\frac{b}{a}$
④ 처음 식에 대입해 **확인**`,
        },
      ],
    },
    {
      id: "what-is-linear",
      title: "일차방정식이란?",
      blocks: [
        {
          type: "widget",
          widget: "TransposeFlipBoard",
          params: { equation: "4x + 1 = 2x + 4" },
          caption: "끝까지 풀어 보세요. 해가 꼭 정수일 필요가 있을까요?",
        },
        {
          type: "text",
          md: `$4x + 1 = 2x + 4$를 풀면 $2x = 3$, $x = \\frac{3}{2}$이에요. 해는 분수일 수도, 음수일 수도 있어요. 대입하면 양변이 모두 7로 맞아요.`,
        },
        {
          type: "text",
          md: `판에서 모든 항을 좌변으로 옮겨 정리하면 $2x - 3 = 0$이 돼요. 이렇게 $(x\\text{에 대한 일차식}) = 0$, 곧 $ax + b = 0$ ($a \\ne 0$) 꼴로 정리되는 방정식을 $x$에 대한 **일차방정식**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 $x$에 대한 일차방정식인 것은 무엇일까요?",
            choices: ["$2x - 1 = 2x + 5$", "$x^2 - 1 = 0$", "$3x + 2 = x$", "$x + 3 = 3 + x$"],
            answer: 2,
            hints: ["모든 항을 좌변으로 옮겨 정리해 봐요. $ax + b = 0$에서 $a \\ne 0$인가요?"],
            explain: "$3x + 2 = x$를 정리하면 $2x + 2 = 0$이라 일차방정식이에요. $2x - 1 = 2x + 5$는 정리하면 $-6 = 0$으로 $x$가 사라지고, $x + 3 = 3 + x$는 $0 = 0$이 되는 항등식이에요. $x^2 - 1 = 0$은 차수가 2예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^2$이 보인다고 바로 '일차방정식이 아니다'라고 하면 안 돼요. $x^2 + x = x^2 + 3$은 정리하면 $x - 3 = 0$이라 일차방정식이에요. **반드시 정리한 뒤에** 판단해요.",
        },
      ],
    },
    {
      id: "messy-coefficients",
      title: "괄호·소수·분수가 있는 방정식",
      blocks: [
        {
          type: "widget",
          widget: "M1AlgClearFractions",
          params: { equation: "x/2 - 1/3 = x/3 + 1" },
          caption: "분수가 있는 방정식이에요. 양변에 곱할 수를 1, 2, 3, …으로 바꿔 보세요. 네 카드가 모두 초록(정수)이 되는 가장 작은 수는?",
        },
        {
          type: "text",
          md: `양변에 **6**을 곱하자 네 카드가 모두 초록이 되었어요. 12, 18도 되지만 6이 가장 작아요. 6은 분모 2와 3의 **최소공배수**예요. 주황 카드 1에도 6을 곱해 6이 된 것을 놓치지 마세요.

그래서 $\\frac{x}{2} - \\frac{1}{3} = \\frac{x}{3} + 1$은 양변에 6을 곱하면 $3x - 2 = 2x + 6$이 돼요.

- 계수가 **분수**면 양변에 분모의 최소공배수를 곱해요.
- 계수가 **소수**면 양변에 10, 100 등을 곱해 정수로 바꿔요.
- **괄호**가 있으면 분배법칙으로 먼저 풀어요.`,
        },
        {
          type: "widget",
          widget: "TransposeFlipBoard",
          params: { equation: "3x - 2 = 2x + 6" },
          caption: "분모를 없앤 식 3x − 2 = 2x + 6이에요. 끝까지 풀어서 처음 식에 대입해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "방정식 $0.3x - 0.5 = 0.1x + 0.3$을 풀어 보세요.",
            answer: 4,
            hints: ["양변에 10을 곱하면 계수가 모두 정수가 돼요.", "$3x - 5 = x + 3$을 풀어요."],
            explain: "양변에 10을 곱하면 $3x - 5 = x + 3$, 이항하면 $2x = 8$, 그래서 $x = 4$예요. 확인: $1.2 - 0.5 = 0.7$, $0.4 + 0.3 = 0.7$.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "분모를 없앨 때는 **모든 항**에 곱해요. $\\frac{x}{2} + 1 = \\frac{x}{3}$의 양변에 6을 곱하면 $3x + 6 = 2x$예요. 상수항 1에도 6을 곱해야 해서 $3x + 1 = 2x$가 아니에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "괄호는 풀고, 소수·분수는 양변에 같은 수를 곱해 정수로 바꾼 뒤 **이항 → 정리 → 나누기**. 결국 모든 일차방정식은 같은 길로 풀려요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-linear-use",
      question: "이항은 왜 배워요? 저울로 풀면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "저울은 추와 상자가 0개보다 많을 때만 그릴 수 있어요. $5x + 4 = 2x - 8$처럼 **빼는 항**이 있거나 해가 음수·분수면 저울에 올릴 수가 없죠. 이항은 저울의 생각(양쪽에 같은 일 하기)을 그대로 지키면서, 어떤 일차방정식이든 같은 순서로 풀게 해 줘요.",
        },
      ],
      children: [
        {
          id: "why-balance-same",
          question: "그럼 저울에서 배운 건 이제 필요 없어요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 이항할 때마다 속으로는 '양변에서 같은 수를 뺐다(더했다)'는 저울의 원리가 일하고 있어요. 헷갈리면 언제든 저울로 돌아가 확인하면 돼요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
    {
      id: "why-sign-flips",
      question: "이항하면 왜 부호가 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "$+3$을 좌변에서 없애려면 양변에서 똑같이 3을 **빼야** 해요. 그러면 좌변에서는 $3 - 3 = 0$이 되어 사라지고, 우변에는 $-3$이 새로 생겨요. 겉으로는 $+3$이 건너가서 $-3$으로 바뀐 것처럼 보일 뿐이에요.",
        },
        {
          type: "widget",
          widget: "TransposeFlipBoard",
          params: { equation: "x + 5 = 2", slow: true, allowDivide: false },
          caption: "+5를 눌러 양변에 무엇이 놓이는지 보고, 짝을 지워 보세요.",
        },
      ],
      children: [
        {
          id: "why-must-transpose",
          question: "그럼 이항은 꼭 해야 해요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 등식의 성질로 '양변에서 3을 뺀다'고 써도 똑같이 풀려요. 이항은 그 과정을 줄여 쓰는 방법일 뿐이에요. 헷갈릴 때는 언제든 양변에 같은 일을 하는 방식으로 돌아가면 돼요.",
            },
          ],
          children: [
            {
              id: "why-coef-not-transpose",
              question: "2x = 6에서 2도 이항해서 넘길 수 있어요?",
              answer: [
                {
                  type: "text",
                  md: "아니에요. 2는 더해진 항이 아니라 $x$에 **곱해진** 수예요. 곱해진 수를 없애려면 양변을 2로 **나눠야** 해서 $x = \\frac{6}{2} = 3$이 돼요. $x = 6 - 2$나 $x = -2 \\times 6$처럼 부호를 바꿔 넘기는 건 틀린 방법이에요.",
                },
              ],
              leadsTo: "m1-equation-and-solution",
            },
          ],
        },
      ],
    },
    {
      id: "why-linear-name",
      question: "왜 '일차'방정식이라고 불러요?",
      answer: [
        {
          type: "text",
          md: "모든 항을 한쪽으로 모아 정리하면 $ax + b = 0$처럼 **일차식** $= 0$ 꼴이 되기 때문이에요. 이차식 $= 0$ 꼴이 되면 이차방정식이라고 불러요(중3에서 배워요).",
        },
      ],
      children: [
        {
          id: "why-x2-cancel",
          question: "x²이 있어도 일차방정식일 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. $x^2 + 2x = x^2 + 4$는 양변의 $x^2$이 이항하면서 사라져 $2x - 4 = 0$이 돼요. 정리한 뒤의 모양으로 판단해요.",
            },
          ],
          children: [
            {
              id: "why-degree",
              question: "차수는 어떻게 정했었죠?",
              answer: [
                {
                  type: "text",
                  md: "한 항에서 문자가 곱해진 개수가 그 항의 차수이고, 식에서 가장 큰 차수가 그 식의 차수예요. $2x - 4$는 $2x$의 차수가 1이라 일차식이에요.",
                },
              ],
              leadsTo: "m1-linear-expression",
            },
          ],
        },
      ],
    },
    {
      id: "why-lcm",
      question: "분수가 있으면 왜 최소공배수를 곱해요?",
      answer: [
        {
          type: "text",
          md: "양변에 같은 수를 곱해도 등식은 그대로예요. 그래서 모든 분모로 나누어떨어지는 수(공배수)를 곱하면 분모가 한꺼번에 사라져요. 그중 **가장 작은** 공배수를 쓰면 계산할 수가 작아서 편해요.",
        },
      ],
      children: [
        {
          id: "why-any-multiple",
          question: "다른 공배수를 곱하면 틀려요?",
          answer: [
            {
              type: "text",
              md: "틀리지 않아요. $\\frac{x}{2} - \\frac{1}{3} = \\frac{x}{3} + 1$에 6 대신 12를 곱하면 $6x - 4 = 4x + 12$가 되고, 풀면 똑같이 $x = 8$이에요. 수가 커져서 조금 번거로울 뿐이에요.",
            },
          ],
          children: [
            {
              id: "why-lcm-find",
              question: "최소공배수는 어떻게 구했었죠?",
              answer: [
                {
                  type: "text",
                  md: "두 수의 배수를 늘어놓아 처음 겹치는 수를 찾거나, 소인수분해해서 모든 소인수를 가장 큰 지수로 모아 곱해요. 2와 3의 최소공배수는 6, 4와 6의 최소공배수는 12예요.",
                },
              ],
              leadsTo: "m1-gcd-lcm",
            },
          ],
        },
      ],
    },
    {
      id: "why-fraction-answer",
      question: "답이 분수로 나와도 돼요?",
      answer: [
        {
          type: "text",
          md: "돼요. $4x + 1 = 2x + 4$의 해는 $x = \\frac{3}{2}$이에요. 대입해 보면 양변이 모두 7로 같아요. 방정식은 해가 '깔끔한 수'인지가 아니라 **참이 되는지**가 중요해요.",
        },
      ],
      children: [
        {
          id: "why-no-or-all",
          question: "정리했더니 x가 사라지면요?",
          answer: [
            {
              type: "text",
              md: "$x + 1 = x + 3$처럼 정리했을 때 $0 \\times x = 2$가 되면 어떤 수도 참으로 만들지 못해 **해가 없어요.** $2x + 2 = 2(x + 1)$처럼 $0 \\times x = 0$이 되면 어떤 수든 참이라 **항등식**이에요. 둘 다 $x$의 계수가 0이라 일차방정식은 아니에요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "simple-solve",
      title: "몸풀기 방정식",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "방정식 $3x + 7 = -8$을 풀어 보세요.",
        answer: -5,
        hints: ["$+7$을 우변으로 이항해요."],
        explain: "$3x = -8 - 7 = -15$이라서 $x = -5$예요. 확인: $3 \\times (-5) + 7 = -8$.",
      },
    },
    {
      id: "transpose-right",
      title: "바른 이항",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$2x - 3 = 5 - x$를 이항하여 $x$항은 좌변, 상수항은 우변으로 모은 식은 무엇일까요?",
        choices: ["$2x + x = 5 + 3$", "$2x - x = 5 - 3$", "$2x + x = 5 - 3$", "$2x - x = 5 + 3$"],
        answer: 0,
        hints: ["$-x$는 좌변으로, $-3$은 우변으로 옮기면서 부호를 바꿔요."],
        explain: "$-x$가 좌변으로 오면 $+x$, $-3$이 우변으로 가면 $+3$이라서 $2x + x = 5 + 3$이에요. 정리하면 $3x = 8$, $x = \\frac{8}{3}$이에요.",
      },
    },
    {
      id: "parentheses",
      title: "괄호가 있는 방정식",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "방정식 $4(x - 1) = x + 11$을 풀어 보세요.",
        answer: 5,
        hints: ["먼저 괄호를 풀어요: $4x - 4 = x + 11$"],
        explain: "$4x - 4 = x + 11$에서 이항하면 $3x = 15$, 그래서 $x = 5$예요. 확인: $4 \\times 4 = 16$, $5 + 11 = 16$.",
      },
    },
    {
      id: "board-puzzle",
      title: "이항 판 풀기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이항 판으로 방정식 $7 - 2x = 3x + 12$를 풀어 보세요.",
        widget: "TransposeFlipBoard",
        params: { equation: "7 - 2x = 3x + 12" },
        goal: (s) => {
          const b = board(s);
          return !!b && b.solved && b.solution === -1;
        },
        hints: ["$3x$를 좌변으로, $7$을 우변으로 옮겨 봐요.", "정리하면 $-5x = 5$예요. 음수로 나누는 것도 괜찮아요."],
        explain: "$-2x - 3x = 12 - 7$, 곧 $-5x = 5$이고 양변을 $-5$로 나누면 $x = -1$이에요. 확인: $7 + 2 = 9$, $-3 + 12 = 9$.",
      },
    },
    {
      id: "fraction-equation",
      title: "분수가 있는 방정식",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "방정식 $\\frac{2x - 1}{3} - \\frac{x - 2}{4} = 2$를 풀어 보세요. (분수로 답해도 돼요.)",
        answer: 22 / 5,
        hints: ["양변에 3과 4의 최소공배수 12를 곱해요. 분자에 괄호를 씌워요.", "$4(2x - 1) - 3(x - 2) = 24$를 풀어요."],
        explain: "양변에 12를 곱하면 $4(2x - 1) - 3(x - 2) = 24$, 괄호를 풀면 $8x - 4 - 3x + 6 = 24$, 곧 $5x + 2 = 24$라서 $5x = 22$, $x = \\frac{22}{5}$예요.",
      },
    },
    {
      id: "find-a",
      title: "해가 주어졌을 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x$에 대한 일차방정식 $ax - 3 = 2x + 5$의 해가 $x = 4$일 때, 상수 $a$의 값을 구해 보세요.",
        answer: 4,
        hints: ["해가 $x = 4$라는 건 $x$에 4를 넣으면 등식이 참이라는 뜻이에요.", "$4a - 3 = 13$을 풀어요."],
        explain: "$x = 4$를 대입하면 $4a - 3 = 8 + 5 = 13$이라서 $4a = 16$, $a = 4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [
        { who: "minseo", mood: "surprised" },
        { who: "junho", mood: "happy" },
      ],
      lines: [
        { who: "minseo", text: "그냥 넘기는 게 아니라 양변에서 3을 뺀 거였어. $x = 3$!" },
        { who: "junho", text: "이번엔 넣어 보니까 딱 9야!" },
      ],
      prop: { item: "paper", label: "$2x + 3 - 3 = 9 - 3$" },
    },
    {
      scene: "classroom",
      actors: [
        { who: "harin", mood: "happy", pose: "point" },
        { who: "doyun", mood: "happy" },
      ],
      lines: [
        { who: "harin", text: "왼쪽 $+3$은 사라지고 오른쪽에 $-3$이 생겨서 부호가 바뀌는구나." },
        { who: "doyun", text: "형 말은 그걸 짧게 줄인 거였네." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M1TransposeJump" },
    tex: "x + a = b \\;\\to\\; x = b - a",
    line: "이항은 양변에 같은 수를 더하거나 빼는 일을 줄여 쓴 거라서, 건너가면 부호가 바뀌어요.",
  },
};

export default lesson;
