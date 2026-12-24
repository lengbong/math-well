/**
 * 연립일차방정식의 풀이(중2).
 * TwoConditionCage로 '두 조건을 모두 만족하는 것은 하나'임을 보고,
 * EliminationWorkbench로 가감법(곱해서 계수 맞추기 → 더하거나 빼서 없애기)을,
 * SubstitutionSlot으로 대입법(한 식을 다른 식의 문자 자리에 끼워 넣기)을 직접 해 본다.
 * 그래프의 교점으로 푸는 것은 m2-graph-simultaneous에서 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { EliminationState } from "@/widgets/EliminationWorkbench";
import type { SubstitutionState } from "@/widgets/SubstitutionSlot";

const bench = (s: unknown): EliminationState | null =>
  s && typeof s === "object" && "eliminated" in s && "result" in s ? (s as EliminationState) : null;
const slot = (s: unknown): SubstitutionState | null =>
  s && typeof s === "object" && "substituted" in s && "stage" in s ? (s as SubstitutionState) : null;

const lesson: Lesson = {
  conceptId: "m2-simultaneous-equations",

  hook: {
    title: "사과 한 개는 얼마일까요?",
    comic: [
      {
        scene: "shop",
        narration: "낱개 값은 안 적힌 과일 가게",
        actors: [{ who: "clerk", name: "가게 주인", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
        prop: { item: "apple", count: 1 },
        lines: [
          { who: "clerk", text: "사과 2개에 배 1개는 3500원, 사과 1개에 배 1개는 2300원!" },
          { who: "doyun", text: "3개에 3500원이니까 사과 하나에 1166원쯤!" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "thinking", pose: "point" }],
        lines: [
          { who: "harin", text: "잠깐, 사과랑 배 값이 같다는 법은 없잖아." },
          { who: "junho", text: "그럼 사과 한 개 값은 어떻게 알아내?" },
        ],
      },
    ],
    md: "아래에 두 묶음을 나란히 놓았어요. '더하기'를 '빼기'로 바꾸면 무엇이 남는지 보세요.",
    widget: {
      widget: "EliminationWorkbench",
      params: { eq1: [2, 1, 3500], eq2: [1, 1, 2300], op: "add", picture: true, xName: "사과", yName: "배", unit: "원", lock: ["m", "n"] },
    },
  },

  steps: [
    {
      id: "system-and-solution",
      title: "연립방정식과 그 해",
      blocks: [
        {
          type: "text",
          md: "미지수가 2개인 일차방정식 하나는 해가 여러 쌍이었어요. 조건이 **하나 더** 있으면 어떨까요? 저금통에 500원짜리와 100원짜리 동전이 모두 7개 있고, 금액은 1900원이에요. 두 조건을 한꺼번에 맞춰 보세요.",
        },
        {
          type: "widget",
          widget: "TwoConditionCage",
          params: {
            mode: "free",
            theme: "token",
            nameA: "500원 동전",
            nameB: "100원 동전",
            perA: 500,
            perB: 100,
            total: 7,
            sum: 1900,
            countLabel: "개수",
            sumLabel: "금액",
            countUnit: "개",
            sumUnit: "원",
            max: 7,
            a: 1,
            b: 1,
          },
          caption: "개수만 맞는 경우는 여러 가지예요. 금액까지 맞는 경우는 몇 가지인가요?",
        },
        {
          type: "math",
          tex: "\\begin{cases} x + y = 7 \\\\ 500x + 100y = 1900 \\end{cases}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 연립방정식 $\\begin{cases} x + y = 5 \\\\ 2x + y = 7 \\end{cases}$의 해는 무엇일까요?",
            choices: ["$(1, 4)$", "$(2, 3)$", "$(3, 2)$", "$(3, 1)$"],
            answer: 1,
            hints: ["두 방정식에 **모두** 대입해서 참인지 확인해요.", "$(1, 4)$와 $(3, 2)$는 첫 식은 맞아요. 둘째 식은요?"],
            explain: "$(2, 3)$은 $2 + 3 = 5$, $2 \\times 2 + 3 = 7$로 두 식이 모두 참이에요. $(1, 4)$와 $(3, 2)$는 첫 식만, $(3, 1)$은 둘째 식만 참이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "연립방정식",
          md: "두 방정식을 한 쌍으로 묶어 놓은 것을 **연립방정식**이라고 해요. 두 방정식을 **동시에** 참이 되게 하는 $x$, $y$의 값 또는 순서쌍 $(x, y)$가 연립방정식의 **해**이고, 해를 구하는 것을 연립방정식을 **푼다**고 해요.",
        },
      ],
    },
    {
      id: "elimination-basic",
      title: "가감법 ①: 더하거나 빼서 없애기",
      blocks: [
        {
          type: "text",
          md: "수를 하나씩 넣어 보지 않고 푸는 방법이 있어요. 미지수가 1개인 방정식은 풀 수 있으니, **미지수 하나를 없애면** 돼요. 과일 묶음에서 한 묶음을 빼자 배가 사라졌던 것처럼요. 두 식을 변끼리 더하거나 빼 보세요.",
        },
        {
          type: "widget",
          widget: "EliminationWorkbench",
          params: { eq1: [2, 1, 7], eq2: [1, -1, 2], op: "sub", lock: ["m", "n"] },
          caption: "더하기와 빼기 중 어느 쪽에서 미지수가 사라지나요? 그 미지수의 계수는 위아래로 어떻게 생겼나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립방정식 $\\begin{cases} x + 2y = 8 \\\\ x - y = 2 \\end{cases}$의 해에서 $y$의 값을 구해 보세요.",
            answer: 2,
            hints: ["두 식의 $x$의 계수가 같아요. 더할까요, 뺄까요?", "위 식에서 아래 식을 빼면 $3y = 6$이에요."],
            explain: "$x$의 계수가 둘 다 1로 같으니 변끼리 빼요. $(x + 2y) - (x - y) = 8 - 2$에서 $3y = 6$, $y = 2$예요. 대입하면 $x - 2 = 2$, $x = 4$예요. 확인: $4 + 4 = 8$, $4 - 2 = 2$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "없애려는 미지수의 계수의 **절댓값이 같을 때**, 부호가 **같으면 빼고** 부호가 **다르면 더하면** 그 미지수가 사라져요. 이렇게 한 미지수를 없애는 것을 **소거**한다고 해요.",
        },
      ],
    },
    {
      id: "elimination-scale",
      title: "가감법 ②: 계수를 맞춘 다음 없애기",
      blocks: [
        {
          type: "text",
          md: "계수의 절댓값이 처음부터 같지 않을 때도 있어요. 그럴 때는 등식의 양변에 같은 수를 **곱해서** 맞춰요. 아래에서 ①과 ②에 곱할 수를 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "EliminationWorkbench",
          params: { eq1: [3, 2, 12], eq2: [1, 1, 5], op: "sub" },
          caption: "x를 없애는 방법과 y를 없애는 방법을 둘 다 찾아보세요. 두 방법의 해가 같은가요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "가감법 작업대로 연립방정식 $\\begin{cases} 2x + 3y = 13 \\\\ 3x - 2y = 0 \\end{cases}$을 끝까지 풀어 보세요.",
            widget: "EliminationWorkbench",
            params: { eq1: [2, 3, 13], eq2: [3, -2, 0], op: "add" },
            goal: (s) => {
              const b = bench(s);
              return !!b && b.solved && b.x === 2 && b.y === 3;
            },
            hints: ["$y$의 계수 3과 $-2$를 둘 다 6으로 맞춰 보세요.", "①에 2, ②에 3을 곱하면 $6y$와 $-6y$가 돼요. 부호가 다르니 더해요."],
            explain: "① $\\times 2$는 $4x + 6y = 26$, ② $\\times 3$은 $9x - 6y = 0$이에요. 더하면 $13x = 26$, $x = 2$예요. ①에 대입하면 $4 + 3y = 13$, $y = 3$이에요. 확인: $3 \\times 2 - 2 \\times 3 = 0$.",
          },
        },
        {
          type: "anim",
          anim: "M2SimultaneousFruit",
          caption: "묶음을 두 번 사면 개수도 값도 두 배예요. 무엇이 같아지는지 보세요.",
        },
        {
          type: "check",
          key: "elimination-scale.see",
          question: {
            kind: "numeric",
            prompt: "귤 $5$개와 감 $2$개는 $3100$원, 귤 $1$개와 감 $1$개는 $800$원이에요. 귤 $1$개는 얼마일까요?",
            answer: 500,
            unit: "원",
            hints: ["두 번째 묶음을 두 번 사면 감의 개수가 같아져요.", "감을 덜어 내면 귤은 몇 개 남나요?"],
            explain: "두 번째 묶음을 두 번 사면 귤 $2$개, 감 $2$개에 $1600$원이에요. 첫 묶음에서 덜어 내면 귤 $3$개가 $3100 - 1600 = 1500$원이라 귤 $1$개는 $500$원이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "가감법",
          md: `두 방정식을 변끼리 더하거나 빼서 한 미지수를 없애 푸는 방법이 **가감법**이에요.
① 없앨 미지수의 계수의 절댓값이 같아지도록 각 식에 알맞은 수를 곱해요.
② 부호가 같으면 빼고, 다르면 더해요.
③ 남은 일차방정식을 풀어요.
④ 구한 값을 처음 식에 대입해 나머지 미지수를 구해요.`,
        },
      ],
    },
    {
      id: "substitution",
      title: "대입법: 통째로 끼워 넣기",
      blocks: [
        {
          type: "text",
          md: "한 식이 $y = 2x + 1$처럼 '$y = \\cdots$' 꼴이면 더 빠른 길이 있어요. $y$와 $2x + 1$은 같은 수니까, 다른 식의 $y$ 자리에 $2x + 1$을 **통째로 넣어도** 돼요. ②에서 넣을 자리를 눌러 보세요.",
        },
        {
          type: "widget",
          widget: "SubstitutionSlot",
          params: { solvedFor: "y", k: 2, c: 1, eq: [3, 1, 11] },
          caption: "끼워 넣고 나면 ②에 미지수가 몇 개 남나요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "대입법으로 연립방정식 $\\begin{cases} x = 3y - 1 \\\\ 2x + y = 12 \\end{cases}$을 끝까지 풀어 보세요.",
            widget: "SubstitutionSlot",
            params: { solvedFor: "x", k: 3, c: -1, eq: [2, 1, 12] },
            goal: (s) => {
              const b = slot(s);
              return !!b && b.solved && b.x === 5 && b.y === 2;
            },
            hints: ["①은 '$x = \\cdots$' 꼴이에요. ②의 어느 자리에 넣어야 할까요?", "넣으면 $2(3y - 1) + y = 12$가 돼요."],
            explain: "②의 $x$ 자리에 $3y - 1$을 넣으면 $2(3y - 1) + y = 12$, 괄호를 풀면 $6y - 2 + y = 12$, 곧 $7y = 14$라서 $y = 2$예요. ①에 대입하면 $x = 3 \\times 2 - 1 = 5$예요. 확인: $2 \\times 5 + 2 = 12$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "대입법",
          md: "한 방정식을 한 미지수에 대해 푼 다음($y = \\cdots$ 또는 $x = \\cdots$), 그 식을 다른 방정식에 **대입**해 미지수를 없애 푸는 방법이 **대입법**이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "대입할 때는 꼭 **괄호**째 넣어요. $3x - y = 4$에 $y = 2x + 1$을 넣으면 $3x - (2x + 1) = 4$예요. 괄호 없이 $3x - 2x + 1 = 4$로 쓰면 부호가 틀려요.",
        },
      ],
    },
    {
      id: "messy-systems",
      title: "복잡한 연립방정식",
      blocks: [
        {
          type: "text",
          md: "괄호가 있으면 풀고, 계수가 소수나 분수면 양변에 알맞은 수를 곱해 정수로 바꿔요. 그러면 늘 보던 모양이 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{cases} 0.3x + 0.2y = 1.2 \\\\ 2(x - 1) + y = 5 \\end{cases} \\;\\Longrightarrow\\; \\begin{cases} 3x + 2y = 12 \\\\ 2x + y = 7 \\end{cases}",
        },
        {
          type: "widget",
          widget: "EliminationWorkbench",
          params: { eq1: [3, 2, 12], eq2: [2, 1, 7], op: "sub" },
          caption: "정리한 연립방정식이에요. 끝까지 풀고, 처음의 소수·괄호 식에 넣어 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립방정식 $\\begin{cases} \\frac{x}{2} + \\frac{y}{4} = 2 \\\\ x + y = 6 \\end{cases}$의 해에서 $y$의 값을 구해 보세요.",
            answer: 4,
            hints: ["첫 식의 양변에 4를 곱해 분모를 없애요.", "$2x + y = 8$과 $x + y = 6$을 변끼리 빼요."],
            explain: "첫 식에 4를 곱하면 $2x + y = 8$이에요. 여기서 $x + y = 6$을 빼면 $x = 2$이고, $2 + y = 6$에서 $y = 4$예요. 확인: $\\frac{2}{2} + \\frac{4}{4} = 2$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 연립방정식이든 **정리 → 미지수 하나 없애기 → 일차방정식 풀기 → 대입**의 길로 풀려요. 마지막에는 구한 해를 **두 식 모두**에 넣어 확인해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-add-equations",
      question: "두 식을 더하거나 빼도 왜 괜찮아요?",
      answer: [
        {
          type: "text",
          md: "등식의 양변에 **같은 수**를 더해도 등식은 그대로예요. 그런데 $x - y = 2$라면 $x - y$와 2는 같은 수예요. 그래서 다른 등식의 좌변에는 $x - y$를, 우변에는 2를 더해도 양변에 같은 수를 더한 셈이에요. 저울 두 개가 각각 균형이면, 왼쪽 접시끼리 오른쪽 접시끼리 합쳐도 균형인 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-multiply-equation",
          question: "식에 수를 곱하면 해가 달라지지 않아요?",
          answer: [
            {
              type: "text",
              md: "달라지지 않아요. $x + y = 5$의 양변에 2를 곱한 $2x + 2y = 10$은 겉모습만 다른 같은 조건이에요. $(2, 3)$을 넣으면 앞의 식은 $5 = 5$, 뒤의 식은 $10 = 10$으로 둘 다 참이에요. 단, **양변의 모든 항**에 곱해야 해요.",
            },
          ],
          children: [
            {
              id: "why-equality-properties",
              question: "등식의 성질이 뭐였죠?",
              answer: [
                {
                  type: "text",
                  md: "등식의 양변에 같은 수를 더하거나, 빼거나, 곱하거나, 0이 아닌 같은 수로 나누어도 등식은 성립한다는 성질이에요. 저울 양쪽에 같은 일을 하면 균형이 유지되는 것과 같아요.",
                },
              ],
              leadsTo: "m1-equation-and-solution",
            },
          ],
        },
      ],
    },
    {
      id: "why-which-method",
      question: "가감법과 대입법 중 어느 것을 써야 해요?",
      answer: [
        {
          type: "text",
          md: "어느 쪽으로 풀어도 해는 같아요. 한 식이 이미 $y = \\cdots$나 $x = \\cdots$ 꼴이거나 계수가 1인 미지수가 있으면 대입법이 편하고, 그렇지 않으면 가감법이 편한 경우가 많아요.",
        },
      ],
      children: [
        {
          id: "why-eliminate",
          question: "왜 자꾸 미지수를 하나 없애려고 해요?",
          answer: [
            {
              type: "text",
              md: "미지수가 1개인 일차방정식은 이미 풀 줄 알기 때문이에요. 처음 보는 문제를 **이미 풀 줄 아는 문제로 바꾸는 것**이 수학에서 아주 자주 쓰는 방법이에요. 가감법과 대입법은 없애는 방식만 다를 뿐 목표가 같아요.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-check-both",
      question: "구한 해를 한 식에만 넣어 확인하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "안 돼요. 연립방정식의 해는 두 식을 **동시에** 만족해야 해요. 한 식만 만족하는 순서쌍은 아주 많아요. $x + y = 5$만 보면 $(1, 4)$, $(2, 3)$, $(3, 2)$가 모두 맞지만, $2x + y = 7$까지 맞는 것은 $(2, 3)$뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-one-eq-many",
          question: "한 식만으로는 왜 해가 여러 쌍이었죠?",
          answer: [
            {
              type: "text",
              md: "모르는 것이 둘인데 조건이 하나라서, $x$를 정할 때마다 그에 맞는 $y$가 하나씩 생겼어요.",
            },
          ],
          leadsTo: "m2-two-variable-equation",
        },
      ],
    },
    {
      id: "why-both-vanish",
      question: "x와 y가 둘 다 사라지면 어떻게 돼요?",
      answer: [
        {
          type: "text",
          md: "두 가지 경우가 있어요. $x + y = 2$와 $2x + 2y = 4$는 첫 식에 2를 곱해 빼면 $0 = 0$이 돼요. 두 식이 사실 **같은 식**이라 조건이 하나뿐이고, 해가 무수히 많아요. $x + y = 2$와 $2x + 2y = 5$는 $0 = 1$이라는 거짓이 나와요. 두 조건이 서로 어긋나서 **해가 없어요.**",
        },
      ],
      children: [
        {
          id: "why-same-equation",
          question: "0 = 0이 나오면 왜 해가 무수히 많아요?",
          answer: [
            {
              type: "text",
              md: "$2x + 2y = 4$는 $x + y = 2$의 양변에 2를 곱한 것이라 새로운 조건이 아니에요. 결국 조건은 $x + y = 2$ 하나뿐이고, 미지수가 2개인 일차방정식 하나는 해가 무수히 많았어요.",
            },
          ],
          leadsTo: "m2-two-variable-equation",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "add-directly",
      title: "바로 더하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "연립방정식 $\\begin{cases} x + y = 7 \\\\ x - y = 3 \\end{cases}$의 해에서 $x$의 값을 구해 보세요.",
        answer: 5,
        hints: ["$y$의 계수가 1과 $-1$이에요. 변끼리 더해 보세요."],
        explain: "변끼리 더하면 $2x = 10$, $x = 5$예요. 대입하면 $5 + y = 7$, $y = 2$예요. 확인: $5 - 2 = 3$.",
      },
    },
    {
      id: "substitute-form",
      title: "대입한 식",
      level: 1,
      question: {
        kind: "choice",
        prompt: "연립방정식 $\\begin{cases} y = x + 2 \\\\ 2x + y = 11 \\end{cases}$에서 첫 식을 둘째 식에 대입해 정리한 식은 무엇일까요?",
        choices: ["$2x + 2 = 11$", "$3x + 2 = 11$", "$3x = 11$", "$x + 2 = 11$"],
        answer: 1,
        hints: ["$y$ 자리에 $x + 2$를 괄호째 넣어요."],
        explain: "$2x + (x + 2) = 11$이니 $3x + 2 = 11$이에요. 풀면 $x = 3$, $y = 5$예요.",
      },
    },
    {
      id: "bench-puzzle",
      title: "작업대 도전",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가감법 작업대로 연립방정식 $\\begin{cases} 3x + 4y = 10 \\\\ 2x - 3y = 1 \\end{cases}$을 끝까지 풀어 보세요.",
        widget: "EliminationWorkbench",
        params: { eq1: [3, 4, 10], eq2: [2, -3, 1], op: "sub" },
        goal: (s) => {
          const b = bench(s);
          return !!b && b.solved && b.x === 2 && b.y === 1;
        },
        hints: ["$x$의 계수 3과 2를 둘 다 6으로 맞추거나, $y$의 계수 4와 $-3$을 12와 $-12$로 맞춰요.", "①에 2, ②에 3을 곱하고 빼면 $17y = 17$이에요."],
        explain: "① $\\times 2$는 $6x + 8y = 20$, ② $\\times 3$은 $6x - 9y = 3$이에요. 빼면 $17y = 17$, $y = 1$이에요. ①에 대입하면 $3x + 4 = 10$, $x = 2$예요. 확인: $2 \\times 2 - 3 \\times 1 = 1$.",
      },
    },
    {
      id: "slot-puzzle",
      title: "끼워 넣기 도전",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "대입법으로 연립방정식 $\\begin{cases} y = -2x + 7 \\\\ 3x - 2y = 7 \\end{cases}$을 끝까지 풀어 보세요.",
        widget: "SubstitutionSlot",
        params: { solvedFor: "y", k: -2, c: 7, eq: [3, -2, 7] },
        goal: (s) => {
          const b = slot(s);
          return !!b && b.solved && b.x === 3 && b.y === 1;
        },
        hints: ["②의 $y$ 자리에 $-2x + 7$을 괄호째 넣어요.", "$3x - 2(-2x + 7) = 7$에서 괄호를 풀 때 부호를 조심해요."],
        explain: "$3x - 2(-2x + 7) = 7$의 괄호를 풀면 $3x + 4x - 14 = 7$, 곧 $7x = 21$이라서 $x = 3$이에요. ①에 대입하면 $y = -6 + 7 = 1$이에요. 확인: $3 \\times 3 - 2 \\times 1 = 7$.",
      },
    },
    {
      id: "messy-system",
      title: "괄호와 분수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연립방정식 $\\begin{cases} 2(x + y) - y = 10 \\\\ \\frac{x}{3} + \\frac{y}{2} = 3 \\end{cases}$의 해가 $x = p$, $y = q$일 때, $p + q$의 값을 구해 보세요.",
        answer: 7,
        hints: ["첫 식은 괄호를 풀고, 둘째 식은 양변에 6을 곱해요.", "$2x + y = 10$, $2x + 3y = 18$이에요. 변끼리 빼요."],
        explain: "첫 식은 $2x + y = 10$, 둘째 식은 6을 곱해 $2x + 3y = 18$이에요. 둘째에서 첫째를 빼면 $2y = 8$, $y = 4$이고 $2x + 4 = 10$에서 $x = 3$이에요. 그래서 $p + q = 7$이에요. 확인: $\\frac{3}{3} + \\frac{4}{2} = 3$.",
      },
    },
    {
      id: "find-constants",
      title: "해에서 상수 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연립방정식 $\\begin{cases} ax + by = 5 \\\\ bx - ay = 5 \\end{cases}$의 해가 $x = 3$, $y = 1$일 때, 상수 $a$, $b$에 대하여 $a + b$의 값을 구해 보세요.",
        answer: 3,
        hints: ["해를 두 식에 대입하면 $a$, $b$에 대한 연립방정식이 돼요.", "$3a + b = 5$, $-a + 3b = 5$를 풀어요."],
        explain: "$x = 3$, $y = 1$을 대입하면 $3a + b = 5$, $3b - a = 5$예요. 첫 식에서 $b = 5 - 3a$를 둘째 식에 대입하면 $3(5 - 3a) - a = 5$, $15 - 10a = 5$, $a = 1$이고 $b = 2$예요. 그래서 $a + b = 3$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$3500 - 2300 = 1200$" },
      lines: [
        { who: "doyun", text: "두 묶음은 사과 1개 차이였네. 사과가 1200원!" },
        { who: "harin", text: "2300원에서 빼면 배는 1100원이야." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "junho", mood: "proud", pose: "cheer" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "개수가 다르면 묶음을 두 번 사서 맞추면 되겠다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2SimultaneousFruit" },
    line: "계수를 같게 맞춘 뒤 두 식을 빼거나 더하면 미지수 하나가 사라져요.",
  },
};

export default lesson;
