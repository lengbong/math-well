/**
 * 일차부등식의 풀이와 활용(중2).
 * InequalityStepSolver로 이항 → 나누기(부등호 방향은 학생이 고름)를 하고,
 * InequalitySolutionRay로 해를 수직선에 나타내거나 수를 넣어 '최대 몇 개'를 찾는다.
 */
import type { Lesson } from "@/content/types";
import type { InequalityRayState } from "@/widgets/InequalitySolutionRay";
import type { InequalityStepState } from "@/widgets/InequalityStepSolver";

const solver = (s: unknown): InequalityStepState | null =>
  s && typeof s === "object" && "solved" in s && "boundary" in s ? (s as InequalityStepState) : null;
const marked = (s: unknown) => {
  const r = s && typeof s === "object" && "mode" in s ? (s as InequalityRayState) : null;
  return r && r.mode === "mark" ? r : null;
};

const lesson: Lesson = {
  conceptId: "m2-linear-inequality",

  hook: {
    title: "만 원으로 몇 권까지?",
    comic: [
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy" }],
        prop: { item: "bill", label: "$10000$원" },
        lines: [
          { who: "harin", text: "만 원으로 $1500$원짜리 필통 하나는 꼭\u00a0사야\u00a0해." },
          { who: "minseo", text: "남은 돈으로 $800$원짜리 공책을 최대한. 계산할게!" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "minseo", mood: "proud", pose: "point" }, { who: "junho", mood: "worried" }],
        prop: { item: "calculator", label: "$8500 \\div 800 = 10.625$" },
        lines: [
          { who: "minseo", text: "$8500 \\div 800 = 10.625$. 반올림하면 $11$권이야." },
          { who: "junho", text: "잠깐, $11$권 값이 진짜 만\u00a0원 안에 들어가?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "harin", text: "개수는 반올림하면 안 되나? 몇 권까지 살\u00a0수\u00a0있지?" },
        ],
      },
    ],
    md: "공책을 $x$권 산다면 조건은 $800x + 1500 \\le 10000$이에요. 아래에서 $x$에 수를 넣어 몇 권까지 되는지 찾아보세요.",
    widget: { widget: "InequalitySolutionRay", params: { mode: "test", inequality: "800x + 1500 <= 10000", min: 0, max: 14, x: 3 } },
  },

  steps: [
    {
      id: "transpose",
      title: "부등식에서도 이항할 수 있어요",
      blocks: [
        {
          type: "text",
          md: "부등식의 양변에 같은 수를 더하거나 빼도 부등호 방향은 그대로였어요. 그러니 방정식처럼 **이항**할 수 있어요. $x$항은 좌변으로, 상수항은 우변으로 모아 보세요.",
        },
        {
          type: "widget",
          widget: "InequalityStepSolver",
          params: { inequality: "3x - 5 < x + 7" },
          caption: "한 걸음씩 풀어 보세요. 이항할 때 부등호 방향이 바뀐 적이 있나요?",
        },
        {
          type: "text",
          md: "부등식의 모든 항을 좌변으로 이항해 정리했을 때 $(\\text{일차식}) > 0$, $(\\text{일차식}) < 0$, $(\\text{일차식}) \\ge 0$, $(\\text{일차식}) \\le 0$ 중 하나가 되는 부등식을 **일차부등식**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 일차부등식인 것은 무엇일까요?",
            choices: ["$2x + 1 > 2x - 3$", "$x^2 - 1 < x^2 + x$", "$3 - 1 < 5$", "$x + 2 = 5$"],
            answer: 1,
            hints: ["모든 항을 좌변으로 옮겨 정리해 보세요. 일차식이 남나요?"],
            explain: "$x^2 - 1 < x^2 + x$를 정리하면 $-x - 1 < 0$이라 일차부등식이에요. $2x + 1 > 2x - 3$은 정리하면 $4 > 0$으로 $x$가 사라지고, $3 - 1 < 5$에는 미지수가 없고, $x + 2 = 5$는 방정식이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**이항**은 양변에 같은 수를 더하거나 빼는 일이라서, 부등식에서도 부등호 방향을 바꾸지 않고 쓸 수 있어요.",
        },
      ],
    },
    {
      id: "divide-negative",
      title: "x의 계수가 음수일 때",
      blocks: [
        {
          type: "text",
          md: "이항해서 $ax > b$ 꼴이 되면 마지막으로 양변을 $x$의 계수 $a$로 나눠요. 이때가 조심할 곳이에요. 아래 부등식을 풀면서 나누는 순간 부등호를 어떻게 할지 직접 골라 보세요.",
        },
        {
          type: "widget",
          widget: "InequalityStepSolver",
          params: { inequality: "-2x + 3 >= 9" },
          caption: "일부러 틀린 쪽도 한번 골라 보세요. 판이 어떤 수를 넣어 확인해 주나요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "풀이 판으로 부등식 $5 - 3x < 2x - 10$을 풀어 보세요.",
            widget: "InequalityStepSolver",
            params: { inequality: "5 - 3x < 2x - 10" },
            goal: (s) => {
              const b = solver(s);
              return !!b && b.solved && b.boundary === 3 && b.dir === "right";
            },
            hints: ["$2x$를 좌변으로, 5를 우변으로 이항해요.", "$-5x < -15$가 돼요. 음수로 나눌 때 부등호는 어떻게 되나요?"],
            explain: "이항하면 $-3x - 2x < -10 - 5$, 곧 $-5x < -15$예요. 양변을 음수 $-5$로 나누면 방향이 바뀌어 $x > 3$이에요. 확인: $x = 4$이면 좌변 $-7$, 우변 $-2$라서 참이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "일차부등식 푸는 순서",
          md: `① $x$항은 좌변, 상수항은 우변으로 **이항**
② 양변을 정리해 $ax > b$, $ax < b$, $ax \\ge b$, $ax \\le b$ 꼴로
③ 양변을 $a$로 나누기 — $a$가 **음수면 부등호 방향을 바꿔요**`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "방향을 바꾸는 것은 **음수로 곱하거나 나눌 때**뿐이에요. $x - 3 > -5$에서 $-3$을 이항해 $x > -2$가 될 때는 바뀌지 않아요. 우변이 음수라고 해서 바꾸는 것도 아니에요. $2x < -6$은 양수 2로 나누니 $x < -3$ 그대로예요.",
        },
      ],
    },
    {
      id: "number-line",
      title: "해를 수직선 위에 나타내기",
      blocks: [
        {
          type: "text",
          md: "부등식의 해는 범위라서 수직선에 그리면 한눈에 보여요. 경계의 수가 해에 **들어가면 ●**, **들어가지 않으면 ○**로 표시하고, 해가 있는 쪽으로 선을 그어요.",
        },
        {
          type: "widget",
          widget: "InequalitySolutionRay",
          params: { mode: "mark", inequality: "2x - 1 >= 5", min: -2, max: 8, boundary: 0, dir: "left", closed: false },
          caption: "먼저 부등식을 풀고, 그 해를 수직선에 나타내 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "부등식 $-3x + 2 > 8$을 풀고, 그 해를 수직선 위에 나타내 보세요.",
            widget: "InequalitySolutionRay",
            params: { mode: "mark", inequality: "-3x + 2 > 8", min: -7, max: 5, boundary: 0, dir: "right", closed: false },
            goal: (s) => {
              const m = marked(s);
              return !!m && m.boundary === -2 && m.dir === "left" && !m.closed;
            },
            hints: ["2를 이항하면 $-3x > 6$이에요.", "음수 $-3$으로 나누면 방향이 바뀌어요. 경계의 수는 해에 들어가나요?"],
            explain: "$-3x > 6$의 양변을 $-3$으로 나누면 $x < -2$예요. 경계 $-2$는 해가 아니라서 ○로 표시하고 왼쪽으로 선을 그어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x > a$, $x < a$는 경계에 **○**, $x \\ge a$, $x \\le a$는 경계에 **●**. 큰 쪽이면 오른쪽으로, 작은 쪽이면 왼쪽으로 선을 그어요.",
        },
      ],
    },
    {
      id: "messy",
      title: "괄호·소수·분수가 있는 부등식",
      blocks: [
        {
          type: "text",
          md: `복잡한 부등식도 방정식 때처럼 먼저 깔끔하게 만들어요.

- **괄호**는 분배법칙으로 풀어요.
- 계수가 **소수**면 양변에 10, 100 등을 곱해요.
- 계수가 **분수**면 양변에 분모의 최소공배수를 곱해요.

곱하는 수가 모두 양수라서 부등호 방향은 그대로예요.`,
        },
        {
          type: "math",
          tex: "\\begin{aligned} 0.3x - 1 &\\le 0.5x + 0.2 \\\\ 3x - 10 &\\le 5x + 2 && (\\text{양변} \\times 10) \\end{aligned}",
        },
        {
          type: "widget",
          widget: "InequalityStepSolver",
          params: { inequality: "3x - 10 <= 5x + 2" },
          caption: "10을 곱해 정수로 바꾼 부등식이에요. 끝까지 풀어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "부등식 $\\frac{x}{2} - \\frac{x - 1}{3} > 1$의 해는 $x > \\square$예요. $\\square$에 알맞은 수를 구해 보세요.",
            answer: 4,
            hints: ["양변에 2와 3의 최소공배수 6을 곱해요. 분자 $x - 1$에는 괄호를 씌워요.", "$3x - 2(x - 1) > 6$을 풀어요."],
            explain: "양변에 6을 곱하면 $3x - 2(x - 1) > 6$, 괄호를 풀면 $3x - 2x + 2 > 6$, 곧 $x + 2 > 6$이라서 $x > 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "분모를 없앨 때 분자가 여러 항이면 **괄호**를 씌워요. $-\\frac{x - 1}{3}$에 6을 곱하면 $-2(x - 1) = -2x + 2$예요. $-2x - 2$로 쓰는 실수가 아주 많아요.",
        },
      ],
    },
    {
      id: "application",
      title: "활용: 최대 몇 개, 적어도 몇 번",
      blocks: [
        {
          type: "anim",
          anim: "M2NotebookBudget",
          caption: "만 원 안에 필통과 공책을 차례로 채우며 공책이 몇 권까지 들어가는지 지켜보세요.",
        },
        {
          type: "check",
          key: "application.see",
          question: {
            kind: "numeric",
            prompt: "그림에서 필통만 $3000$원짜리로 바꿨어요. 만 원 안에서 $800$원짜리 공책은 최대 몇 권까지 살 수 있을까요?",
            answer: 8,
            unit: "권",
            hints: ["필통 값을 먼저 빼면 공책에 쓸 돈은 얼마인가요?", "$800$원씩 몇 번 들어가는지 보세요. 남은 돈이 $800$원보다 적으면 한 권을 더 못 사요."],
            explain: "공책에 쓸 돈은 $10000 - 3000 = 7000$원이에요. $7000 \\div 800 = 8.75$이고 권수는 자연수라서 최대 $8$권이에요. $9$권이면 $10200$원이라 넘어요.",
          },
        },
        {
          type: "text",
          md: `다시 처음 문제로 돌아가 식으로 풀어 봐요. $800x + 1500 \\le 10000$에서 $800x \\le 8500$, 그래서 $x \\le 10.625$예요. 공책의 수는 자연수라서 **최대 10권**이에요.

이번에는 수영장이에요. 한 번 갈 때마다 1500원을 내는 방법과, 한 달 회원권 20000원을 사는 방법이 있어요. 한 달에 $x$번 간다면, 몇 번 이상 가야 회원권이 이득일까요?`,
        },
        {
          type: "widget",
          widget: "InequalitySolutionRay",
          params: { mode: "test", inequality: "1500x > 20000", min: 8, max: 18, x: 10 },
          caption: "매번 내는 돈이 회원권 값보다 커지는 것은 몇 번째부터인가요?",
        },
        {
          type: "check",
          key: "application.2",
          question: {
            kind: "numeric",
            prompt: "위 수영장 문제에서, 한 달에 적어도 몇 번 가야 회원권을 사는 쪽이 이득일까요?",
            answer: 14,
            unit: "번",
            hints: ["$1500x > 20000$을 풀어요.", "$x > 13.33\\cdots$이에요. 횟수는 자연수예요."],
            explain: "$1500x > 20000$의 양변을 1500으로 나누면 $x > \\frac{40}{3} = 13.33\\cdots$이에요. 이를 만족하는 가장 작은 자연수는 14라서 14번 이상 가야 해요. 13번이면 19500원으로 회원권보다 싸요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부등식 활용 문제 푸는 순서",
          md: `① 구하려는 것을 $x$로 놓기
② '이상, 이하, 넘지 않게' 같은 말을 찾아 부등식 세우기
③ 부등식 풀기
④ 문제의 뜻에 맞는 답 고르기 — 개수·횟수는 **자연수**예요`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-transpose-keeps",
      question: "이항할 때는 왜 부등호 방향이 안 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "이항은 사실 양변에 같은 수를 **더하거나 빼는** 일이에요. $3x - 5 < 7$에서 $-5$를 이항하는 것은 양변에 5를 더하는 것과 같아요. 더하거나 뺄 때는 두 수가 수직선에서 나란히 옮겨 갈 뿐이라 순서가 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-negative-transpose",
          question: "음수 항을 이항해도 안 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "안 바뀌어요. 음수 항 $-5$를 이항하는 것은 양변에 $5$를 **더하는** 일이에요. 방향이 바뀌는 것은 음수를 **곱하거나 나눌 때**뿐이에요. '음수가 보이면 뒤집는다'가 아니라 '음수로 곱하거나 나누면 뒤집는다'예요.",
            },
          ],
          leadsTo: "m2-inequality",
          children: [
            {
              id: "why-what-transpose",
              question: "이항이 왜 양변에 더하는 것과 같았죠?",
              answer: [
                {
                  type: "text",
                  md: "$x - 5 = 7$의 양변에 5를 더하면 좌변의 $-5 + 5$가 0이 되어 사라지고 우변에 $+5$가 생겨요. 겉으로는 $-5$가 부호를 바꿔 건너간 것처럼 보여요. 이것을 줄여 부르는 말이 이항이에요.",
                },
              ],
              leadsTo: "m1-linear-equation",
            },
          ],
        },
      ],
    },
    {
      id: "why-minus-x",
      question: "−x > 3이 x < −3이 되는 게 아무래도 이상해요.",
      answer: [
        {
          type: "text",
          md: "수를 넣어 확인해 봐요. $x = -4$이면 $-x = 4$라서 $4 > 3$은 참이에요. $x = -2$이면 $-x = 2$라서 $2 > 3$은 거짓이에요. $-3$보다 **작은** 수들이 해가 맞아요.",
        },
        {
          type: "widget",
          widget: "InequalitySolutionRay",
          params: { mode: "test", inequality: "-x > 3", min: -8, max: 4, x: 0 },
          caption: "참이 되는 수는 −3의 어느 쪽에 모여 있나요?",
        },
      ],
      children: [
        {
          id: "why-without-dividing",
          question: "음수로 나누지 않고 풀 수는 없어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $-x > 3$에서 $-x$를 우변으로, 3을 좌변으로 이항하면 $-3 > x$예요. 이항만 했으니 방향은 그대로이고, 읽어 보면 '$x$는 $-3$보다 작다', 곧 $x < -3$이에요. 음수로 나눠 방향을 바꾼 결과와 똑같아요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
    {
      id: "why-one-answer",
      question: "해는 범위인데 왜 답이 '10권'처럼 하나예요?",
      answer: [
        {
          type: "text",
          md: "부등식의 해는 $x \\le 10.625$라는 범위가 맞아요. 그런데 문제는 '**최대** 몇 권'을 물었고, 공책의 수는 **자연수**예요. 범위 안의 자연수 $1, 2, \\cdots, 10$ 가운데 가장 큰 것을 답한 거예요.",
        },
      ],
      children: [
        {
          id: "why-not-round",
          question: "10.625를 반올림해서 11권이라고 하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "안 돼요. 11권이면 $800 \\times 11 + 1500 = 10300$원이라 만 원을 넘어요. '최대'를 물을 때는 경계보다 작은 쪽의 자연수를 골라야 해요. 거꾸로 수영장 문제처럼 '적어도'를 물을 때는 $13.33\\cdots$보다 큰 쪽의 자연수 14를 골라요.",
            },
          ],
          leadsTo: "e6-quotient-rounding",
        },
      ],
    },
    {
      id: "why-open-closed",
      question: "수직선에서 ●와 ○를 꼭 구분해야 해요?",
      answer: [
        {
          type: "text",
          md: "네. 경계의 수 하나가 답을 바꾸기도 해요. $x < 3$을 만족하는 자연수는 $1, 2$의 2개인데, $x \\le 3$을 만족하는 자연수는 $1, 2, 3$의 3개예요. ○는 '이 수는 아니에요', ●는 '이 수도 돼요'라는 표시예요.",
        },
      ],
      children: [
        {
          id: "why-boundary-sign",
          question: "어떤 부등호가 ●예요?",
          answer: [
            {
              type: "text",
              md: "등호가 붙은 $\\le$, $\\ge$가 ●예요. '같다'도 되니까 경계의 수가 해에 들어가요. 등호가 없는 $<$, $>$는 경계의 수가 해가 아니라서 ○예요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "basic-solve",
      title: "몸풀기 부등식",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "부등식 $4x - 3 < 9$의 해는 $x < \\square$예요. $\\square$에 알맞은 수를 구해 보세요.",
        answer: 3,
        hints: ["$-3$을 우변으로 이항해요."],
        explain: "$4x < 9 + 3 = 12$이고, 양변을 양수 4로 나누면 $x < 3$이에요.",
      },
    },
    {
      id: "negative-coefficient",
      title: "음수로 나누기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "부등식 $-2x \\ge 8$의 해는 무엇일까요?",
        choices: ["$x \\ge -4$", "$x \\le -4$", "$x \\ge 4$", "$x \\le 4$"],
        answer: 1,
        hints: ["양변을 $-2$로 나눠요. 부등호 방향은요?"],
        explain: "양변을 음수 $-2$로 나누면 방향이 바뀌어 $x \\le -4$예요. 확인: $x = -5$이면 $-2 \\times (-5) = 10 \\ge 8$로 참이에요.",
      },
    },
    {
      id: "solver-puzzle",
      title: "풀이 판 도전",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "풀이 판으로 부등식 $7 - 2x \\ge 4x - 11$을 풀어 보세요.",
        widget: "InequalityStepSolver",
        params: { inequality: "7 - 2x >= 4x - 11" },
        goal: (s) => {
          const b = solver(s);
          return !!b && b.solved && b.boundary === 3 && b.dir === "left";
        },
        hints: ["$4x$를 좌변으로, 7을 우변으로 이항해요.", "$-6x \\ge -18$이에요. 음수로 나누면 방향이 바뀌어요."],
        explain: "이항하면 $-2x - 4x \\ge -11 - 7$, 곧 $-6x \\ge -18$이에요. 양변을 $-6$으로 나누면 $x \\le 3$이에요. 확인: $x = 3$이면 양변이 모두 1이라 참이에요.",
      },
    },
    {
      id: "mark-puzzle",
      title: "수직선에 나타내기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "부등식 $2(x - 1) \\le 5x + 7$을 풀고, 그 해를 수직선 위에 나타내 보세요.",
        widget: "InequalitySolutionRay",
        params: { mode: "mark", showInequality: false, min: -8, max: 4, boundary: 0, dir: "left", closed: false },
        goal: (s) => {
          const m = marked(s);
          return !!m && m.boundary === -3 && m.dir === "right" && m.closed;
        },
        hints: ["괄호를 풀면 $2x - 2 \\le 5x + 7$이에요.", "이항하면 $-3x \\le 9$예요. 경계의 수는 해에 들어가나요?"],
        explain: "$2x - 2 \\le 5x + 7$에서 이항하면 $-3x \\le 9$이고, 양변을 $-3$으로 나누면 $x \\ge -3$이에요. 경계 $-3$이 해에 들어가니 ●로 표시하고 오른쪽으로 선을 그어요.",
      },
    },
    {
      id: "bread-and-milk",
      title: "빵은 최대 몇 개?",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "한 개에 1200원인 빵과 한 개에 900원인 우유를 합해 10개 사려고 해요. 전체 값이 11000원 이하가 되게 하려면 빵은 최대 몇 개까지 살 수 있을까요?",
        answer: 6,
        unit: "개",
        hints: ["빵을 $x$개 사면 우유는 $(10 - x)$개예요.", "$1200x + 900(10 - x) \\le 11000$을 풀어요."],
        explain: "빵을 $x$개 사면 $1200x + 900(10 - x) \\le 11000$이에요. 정리하면 $300x + 9000 \\le 11000$, $300x \\le 2000$, $x \\le 6.66\\cdots$이라서 최대 6개예요. 확인: 빵 6개와 우유 4개는 $7200 + 3600 = 10800$원, 빵 7개와 우유 3개는 $8400 + 2700 = 11100$원이에요.",
      },
    },
    {
      id: "find-coefficient",
      title: "해가 주어졌을 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x$에 대한 일차부등식 $ax - 3 > 5$의 해가 $x < -2$일 때, 상수 $a$의 값을 구해 보세요.",
        answer: -4,
        hints: ["이항하면 $ax > 8$이에요. 해의 부등호 방향이 바뀐 것은 무엇을 뜻할까요?", "$a$가 음수라서 $x < \\frac{8}{a}$예요. 이것이 $x < -2$와 같아야 해요."],
        explain: "$ax > 8$인데 해가 $x < -2$로 방향이 바뀌었으니 $a$는 음수예요. 양변을 $a$로 나누면 $x < \\frac{8}{a}$이고 $\\frac{8}{a} = -2$라서 $a = -4$예요. 확인: $-4x - 3 > 5$는 $-4x > 8$, $x < -2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$800 \\times 11 + 1500 = 10300$" },
      lines: [
        { who: "minseo", text: "$11$권이면 $10300$원이네. 반올림하면 안\u00a0됐어." },
        { who: "junho", text: "계산대 앞에서 $300$원 모자랄 뻔했다!" },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "happy" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "harin", text: "$x \\le 10.625$ 안의 가장 큰 자연수, $10$권까지구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2NotebookBudget" },
    tex: "\\begin{gathered} ax > b,\\ a > 0 \\Rightarrow x > \\frac{b}{a} \\\\ ax > b,\\ a < 0 \\Rightarrow x < \\frac{b}{a} \\end{gathered}",
    line: "이항해 정리하고, 음수로 나누면 부등호를 뒤집어요. 개수는 범위 안의 자연수로 답해요.",
  },
};

export default lesson;
