/**
 * 연립일차방정식의 활용(중2).
 * TwoConditionCage로 닭과 토끼 문제를 '바꿔 치기'로 풀어 본 뒤, 같은 문제를 두 식으로 세우고
 * EliminationWorkbench로 푼다. 개수·값, 거리·속력·시간 문제로 넓히고 《손자산경》의 원래 문제로 마무리한다.
 */
import type { Lesson } from "@/content/types";
import type { TwoConditionState } from "@/widgets/TwoConditionCage";

const cage = (s: unknown): TwoConditionState | null =>
  s && typeof s === "object" && "countOk" in s && "sumOk" in s ? (s as TwoConditionState) : null;

const lesson: Lesson = {
  conceptId: "m2-simultaneous-application",

  hook: {
    title: "머리는 열, 다리는 스물여덟",
    comic: [
      {
        scene: "outdoors",
        narration: "체험 농장에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
        lines: [
          { who: "doyun", text: "닭이랑 토끼 우리야. 머리는 10개, 다리는 28개." },
          { who: "harin", text: "각각 몇 마리인지 맞혀 볼까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "proud", pose: "point" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "둘이 비슷할 것 같아. 그럼 5마리씩 아닐까?" },
          { who: "junho", text: "좋아, 다리가 몇 개인지 따져 보자!" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "worried" }],
        prop: { item: "paper", label: "$10 + 20 = 30$" },
        lines: [
          { who: "junho", text: "5마리씩이면 다리가 30개야. 28개보다 2개 많은데?" },
          { who: "harin", text: "머리 10개는 맞는데 다리가 안 맞네." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "pago", text: "머리와 다리, 두 조건을 함께 맞추려면 어떻게 할까요?" },
        ],
      },
    ],
    md: "천 년도 넘게 전해 오는 문제예요. 10마리가 모두 닭인 데서 시작해 토끼를 한 마리씩 늘리면 다리 수가 어떻게 변하는지 보세요.",
    widget: { widget: "TwoConditionCage", params: { mode: "swap", total: 10, sum: 28, b: 0 } },
  },

  steps: [
    {
      id: "swap",
      title: "한 마리씩 바꿔 치기",
      blocks: [
        {
          type: "text",
          md: "머리가 10개니까 동물은 모두 10마리예요. 이 조건은 지킨 채로, 닭을 한 마리 빼고 토끼를 한 마리 넣어 보세요.",
        },
        {
          type: "widget",
          widget: "TwoConditionCage",
          params: { mode: "swap", total: 10, sum: 28, b: 1 },
          caption: "토끼가 한 마리 늘 때마다 다리는 몇 개씩 늘어나나요? 28개가 되는 때는 한 번뿐인가요?",
        },
        {
          type: "text",
          md: "모두 닭이면 다리는 $2 \\times 10 = 20$개예요. 28개가 되려면 8개가 모자라요. 닭 한 마리를 토끼로 바꿀 때마다 다리가 2개씩 늘어나니, $8 \\div 2 = 4$마리를 바꾸면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "닭과 토끼의 머리가 모두 8개, 다리가 모두 22개예요. 토끼는 몇 마리일까요?",
            answer: 3,
            unit: "마리",
            hints: ["8마리가 모두 닭이라면 다리는 몇 개인가요?", "16개에서 22개가 되려면 6개가 더 필요해요. 한 마리를 바꿀 때마다 2개씩 늘어요."],
            explain: "모두 닭이면 다리는 16개라서 6개가 모자라요. 한 마리를 토끼로 바꿀 때마다 2개씩 늘어나니 $6 \\div 2 = 3$마리가 토끼예요. 확인: 닭 5마리와 토끼 3마리는 머리 8개, 다리 $10 + 12 = 22$개예요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          title: "꿩과 토끼",
          md: "이 문제는 중국의 옛 수학책 《손자산경》에 실려 있어요. 책에서는 닭 대신 꿩이 나와요. \"꿩과 토끼가 한 우리에 있다. 위로 머리가 35개, 아래로 다리가 94개이다. 꿩과 토끼는 각각 몇 마리인가?\" 이 문제는 마지막 단계에서 직접 풀어 볼 거예요.",
        },
      ],
    },
    {
      id: "two-equations",
      title: "두 조건을 두 식으로",
      blocks: [
        {
          type: "text",
          md: "이번에는 식으로 풀어요. 닭을 $x$마리, 토끼를 $y$마리라고 하면 문제의 두 문장이 그대로 두 식이 돼요. 아래에서는 $x$와 $y$를 따로 바꿀 수 있어요. 두 식이 각각 언제 참이 되는지 보세요.",
        },
        {
          type: "math",
          tex: "\\begin{cases} x + y = 10 & (\\text{머리의 수}) \\\\ 2x + 4y = 28 & (\\text{다리의 수}) \\end{cases}",
        },
        {
          type: "widget",
          widget: "TwoConditionCage",
          params: { mode: "free", total: 10, sum: 28, a: 2, b: 2, max: 10 },
          caption: "머리 조건만 맞는 경우, 다리 조건만 맞는 경우를 하나씩 만들어 보세요. 둘 다 맞는 경우는요?",
        },
        {
          type: "widget",
          widget: "EliminationWorkbench",
          params: { eq1: [1, 1, 10], eq2: [2, 4, 28], op: "sub" },
          caption: "같은 연립방정식을 가감법으로 풀어 보세요. ①에 2를 곱한 식은 닭·토끼 이야기로 무슨 뜻일까요?",
        },
        {
          type: "anim",
          anim: "M2ChickenRabbitLegs",
          caption: "모든 동물의 다리를 2개씩만 세면 몇 개일까요? 남는 다리는 누구의 것일까요?",
        },
        {
          type: "check",
          key: "two-equations.4",
          question: {
            kind: "choice",
            prompt: "어른 $x$명과 어린이 $y$명이 합해서 7명 입장했어요. 입장료는 어른 3000원, 어린이 1000원이고 모두 13000원을 냈어요. 알맞은 연립방정식은 무엇일까요?",
            choices: [
              "$\\begin{cases} x + y = 7 \\\\ 3000x + 1000y = 13000 \\end{cases}$",
              "$\\begin{cases} x + y = 13000 \\\\ 3000x + 1000y = 7 \\end{cases}$",
              "$\\begin{cases} x + y = 7 \\\\ 1000x + 3000y = 13000 \\end{cases}$",
              "$\\begin{cases} 3000x + 1000y = 7 \\\\ x + y = 13000 \\end{cases}$",
            ],
            answer: 0,
            hints: ["사람 수는 사람 수끼리, 금액은 금액끼리 같다고 놓아요.", "어른 한 명의 입장료가 3000원이니 어른 $x$명의 입장료는 $3000x$원이에요."],
            explain: "사람 수의 합이 7명이니 $x + y = 7$, 입장료의 합이 13000원이니 $3000x + 1000y = 13000$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "연립방정식 활용 문제 푸는 순서",
          md: `① 구하려는 두 가지를 $x$, $y$로 놓기
② 같은 종류의 양끼리 묶어 식 2개 세우기
③ 연립방정식 풀기
④ 구한 해가 문제의 뜻에 맞는지 확인하기`,
        },
      ],
    },
    {
      id: "price-and-count",
      title: "개수와 값 문제",
      blocks: [
        {
          type: "text",
          md: "닭과 토끼 문제는 모습을 바꿔 자주 나타나요. '머리'는 **개수의 합**, '다리'는 **값의 합**으로 바뀔 뿐이에요. 방금 본 입장료 문제를 직접 맞춰 보세요.",
        },
        {
          type: "widget",
          widget: "TwoConditionCage",
          params: {
            mode: "free",
            theme: "token",
            nameA: "어른",
            nameB: "어린이",
            perA: 3000,
            perB: 1000,
            total: 7,
            sum: 13000,
            countLabel: "사람 수",
            sumLabel: "입장료",
            countUnit: "명",
            sumUnit: "원",
            max: 7,
            a: 1,
            b: 1,
          },
          caption: "어른과 어린이는 각각 몇 명인가요? 구한 값을 두 식에 넣어 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "한 개에 800원인 사과와 한 개에 500원인 귤을 합해 12개 사고 7500원을 냈어요. 사과는 몇 개 샀을까요?",
            answer: 5,
            unit: "개",
            hints: ["사과를 $x$개, 귤을 $y$개라 하면 $x + y = 12$, $800x + 500y = 7500$이에요.", "첫 식에 500을 곱해 둘째 식에서 빼 보세요."],
            explain: "$x + y = 12$의 양변에 500을 곱하면 $500x + 500y = 6000$이에요. $800x + 500y = 7500$에서 이것을 빼면 $300x = 1500$, $x = 5$예요. 귤은 7개이고, 확인하면 $4000 + 3500 = 7500$원이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "'**모두 몇 개**'에서 식 하나, '**모두 얼마**'에서 식 하나가 나와요. 개수는 개수끼리, 금액은 금액끼리 등호로 이어요.",
        },
      ],
    },
    {
      id: "distance",
      title: "거리·속력·시간 문제",
      blocks: [
        {
          type: "text",
          md: `집에서 6 km 떨어진 도서관까지 가는데, 처음에는 시속 3 km로 걷다가 도중에 시속 6 km로 뛰어서 모두 1시간 30분이 걸렸어요. 걸은 거리를 $x$ km, 뛴 거리를 $y$ km라고 해요.

- 거리의 합: $x + y = 6$
- 시간의 합: $\\frac{x}{3} + \\frac{y}{6} = \\frac{3}{2}$

둘째 식의 양변에 6을 곱하면 $2x + y = 9$예요.`,
        },
        {
          type: "widget",
          widget: "EliminationWorkbench",
          params: { eq1: [1, 1, 6], eq2: [2, 1, 9], op: "add" },
          caption: "정리한 연립방정식을 풀어 보세요. 걸은 거리와 뛴 거리는 각각 몇 km인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "등산을 하는데 올라갈 때는 시속 2 km로, 내려올 때는 다른 길을 시속 4 km로 걸었어요. 걸은 거리는 모두 10 km이고 걸린 시간은 모두 3시간 30분이에요. 올라간 거리는 몇 km일까요?",
            answer: 4,
            unit: "km",
            hints: ["올라간 거리를 $x$ km, 내려온 거리를 $y$ km라 하면 $x + y = 10$이에요.", "시간의 식은 $\\frac{x}{2} + \\frac{y}{4} = \\frac{7}{2}$이에요. 양변에 4를 곱해요."],
            explain: "$x + y = 10$, $\\frac{x}{2} + \\frac{y}{4} = \\frac{7}{2}$예요. 둘째 식에 4를 곱하면 $2x + y = 14$이고, 여기서 첫 식을 빼면 $x = 4$, $y = 6$이에요. 확인: 올라가는 데 2시간, 내려오는 데 1시간 30분이라 모두 3시간 30분이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "**단위**를 먼저 맞춰요. 속력이 '시속'이면 시간은 '시간'으로 써야 해요. 1시간 30분은 $1.5$시간, 곧 $\\frac{3}{2}$시간이에요. 90이나 1.3으로 쓰면 틀려요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$(\\text{시간}) = \\frac{(\\text{거리})}{(\\text{속력})}$이에요. 거리·속력·시간 문제는 보통 **거리의 합**으로 식 하나, **시간의 합**으로 식 하나를 세워요.",
        },
      ],
    },
    {
      id: "check-answer",
      title: "해가 문제의 뜻에 맞는지",
      blocks: [
        {
          type: "text",
          md: "연립방정식을 풀었다고 끝이 아니에요. 사람 수가 $2.5$명이거나 거리가 음수로 나오면 식을 잘못 세웠거나 계산이 틀린 거예요. 답을 **문제의 문장**에 넣어 두 조건이 다 맞는지 확인해요.",
        },
        {
          type: "text",
          md: "이제 《손자산경》의 원래 문제예요. 머리가 35개, 다리가 94개예요. 바꿔 치기로 찾아도 좋고, $x + y = 35$, $2x + 4y = 94$를 먼저 풀고 와서 맞춰 봐도 좋아요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꿩과 토끼의 머리가 35개, 다리가 94개가 되도록 맞춰 보세요.",
            widget: "TwoConditionCage",
            params: { mode: "swap", nameA: "꿩", total: 35, sum: 94, b: 0 },
            goal: (s) => {
              const c = cage(s);
              return !!c && c.solved && c.a === 23 && c.b === 12;
            },
            hints: ["35마리가 모두 꿩이면 다리는 70개예요. 몇 개가 모자라나요?", "한 마리를 토끼로 바꿀 때마다 다리가 2개씩 늘어요."],
            explain: "$x + y = 35$의 양변에 2를 곱하면 $2x + 2y = 70$이에요. $2x + 4y = 94$에서 이것을 빼면 $2y = 24$, $y = 12$이고 $x = 23$이에요. 꿩 23마리, 토끼 12마리예요. 확인: $46 + 48 = 94$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "활용 문제의 마지막 단계는 **확인**이에요. 구한 값이 자연수여야 하는지, 양수여야 하는지 살피고, 문제의 두 조건에 직접 넣어 봐요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-two-unknowns",
      question: "미지수 하나로도 풀 수 있는데 왜 두 개를 써요?",
      answer: [
        {
          type: "text",
          md: "맞아요, 하나로도 풀려요. 닭을 $x$마리라 하면 토끼는 $(10 - x)$마리라서 $2x + 4(10 - x) = 28$이에요. 그런데 이것은 $y = 10 - x$를 $2x + 4y = 28$에 넣은 것, 곧 **대입법**과 똑같아요. 미지수를 두 개 쓰면 문제의 문장을 생각 없이 그대로 식으로 옮길 수 있어서, 조건이 복잡할수록 실수가 줄어요.",
        },
      ],
      children: [
        {
          id: "why-one-unknown-before",
          question: "미지수 하나로 식을 세우는 건 어떻게 했었죠?",
          answer: [
            {
              type: "text",
              md: "구하려는 것 하나를 $x$로 놓고, 나머지 양을 모두 $x$로 나타낸 다음, 같은 양을 두 가지로 표현해 등호로 이었어요.",
            },
          ],
          leadsTo: "m1-linear-equation-application",
        },
      ],
    },
    {
      id: "why-two-equations",
      question: "식을 왜 꼭 두 개 세워야 해요?",
      answer: [
        {
          type: "text",
          md: "미지수가 2개인데 식이 1개뿐이면 해가 여러 쌍이라 답을 정할 수 없어요. '머리가 10개'만으로는 닭 3마리·토끼 7마리도, 닭 6마리·토끼 4마리도 다 돼요. 식이 하나 더 있어야 하나로 좁혀져요.",
        },
      ],
      leadsTo: "m2-two-variable-equation",
      children: [
        {
          id: "why-find-equations",
          question: "문장에서 식 두 개를 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: "'합해서', '모두', '~보다 ~만큼 많다' 같은 말이 등호 자리예요. 그리고 **같은 종류의 양끼리** 묶어요. 마릿수는 마릿수끼리, 다리 수는 다리 수끼리, 금액은 금액끼리요. 종류가 다른 양을 한 식에 섞으면 안 돼요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-swap-two",
      question: "토끼를 한 마리 늘리면 왜 다리가 꼭 2개씩 늘어요?",
      answer: [
        {
          type: "text",
          md: "전체 마릿수를 지키려면 닭 한 마리가 나가고 토끼 한 마리가 들어와야 해요. 다리 2개가 빠지고 4개가 들어오니 $4 - 2 = 2$개가 늘어요.",
        },
        {
          type: "widget",
          widget: "TwoConditionCage",
          params: { mode: "swap", total: 6, sum: 18, b: 0 },
          caption: "토끼를 0마리에서 6마리까지 늘리며 다리 수를 적어 보세요.",
        },
      ],
      children: [
        {
          id: "why-swap-is-elimination",
          question: "바꿔 치기 풀이와 연립방정식 풀이는 다른 방법이에요?",
          answer: [
            {
              type: "text",
              md: "같은 생각이에요. $x + y = 10$에 2를 곱한 $2x + 2y = 20$은 '모두 닭이라면 다리가 20개'라는 뜻이에요. 이것을 $2x + 4y = 28$에서 빼면 $2y = 8$이 남아요. '모자란 다리 8개는 토끼 한 마리마다 2개씩'이라는 뜻이에요. 가감법이 바꿔 치기를 식으로 적은 셈이에요.",
            },
          ],
          leadsTo: "m2-simultaneous-equations",
        },
      ],
    },
    {
      id: "why-time-formula",
      question: "시간은 왜 거리를 속력으로 나눠요?",
      answer: [
        {
          type: "text",
          md: "시속 3 km는 1시간에 3 km를 간다는 뜻이에요. 그러니 6 km를 가려면 3 km씩 2번, 곧 $6 \\div 3 = 2$시간이 걸려요. $(\\text{거리}) = (\\text{속력}) \\times (\\text{시간})$을 시간에 대해 푼 것이에요.",
        },
      ],
      children: [
        {
          id: "why-minutes-to-hours",
          question: "30분을 왜 0.5시간으로 바꿔 써요?",
          answer: [
            {
              type: "text",
              md: "속력이 '1**시간**에 몇 km'로 주어졌기 때문이에요. 한 식 안에서는 단위가 같아야 계산이 맞아요. 1시간은 60분이니 30분은 $\\frac{30}{60} = \\frac{1}{2}$시간이에요.",
            },
          ],
          leadsTo: "m1-linear-equation-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "set-up",
      title: "식 세우기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 자연수가 있어요. 두 수의 합은 20이고, 큰 수는 작은 수의 3배예요. 큰 수를 $x$, 작은 수를 $y$라 할 때 알맞은 연립방정식은 무엇일까요?",
        choices: [
          "$\\begin{cases} x + y = 20 \\\\ y = 3x \\end{cases}$",
          "$\\begin{cases} x + y = 20 \\\\ x = 3y \\end{cases}$",
          "$\\begin{cases} x - y = 20 \\\\ x = 3y \\end{cases}$",
          "$\\begin{cases} x + y = 20 \\\\ x = y + 3 \\end{cases}$",
        ],
        answer: 1,
        hints: ["'큰 수는 작은 수의 3배'에서 무엇이 무엇의 3배인가요?"],
        explain: "합이 20이니 $x + y = 20$, 큰 수 $x$가 작은 수 $y$의 3배니 $x = 3y$예요. 풀면 $y = 5$, $x = 15$예요.",
      },
    },
    {
      id: "sum-and-difference",
      title: "합과 차",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "합이 15이고 차가 3인 두 수가 있어요. 두 수 중 큰 수를 구해 보세요.",
        answer: 9,
        hints: ["큰 수를 $x$, 작은 수를 $y$라 하면 $x + y = 15$, $x - y = 3$이에요.", "두 식을 변끼리 더해 보세요."],
        explain: "$x + y = 15$와 $x - y = 3$을 더하면 $2x = 18$, $x = 9$예요. 작은 수는 6이고, $9 - 6 = 3$으로 맞아요.",
      },
    },
    {
      id: "bikes-puzzle",
      title: "자전거 보관소",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "자전거 보관소에 두발자전거와 세발자전거가 모두 9대 있고, 바퀴는 모두 22개예요. 두 조건이 모두 맞도록 대수를 맞춰 보세요.",
        widget: "TwoConditionCage",
        params: {
          mode: "free",
          theme: "token",
          nameA: "두발자전거",
          nameB: "세발자전거",
          perA: 2,
          perB: 3,
          total: 9,
          sum: 22,
          countLabel: "대수",
          sumLabel: "바퀴",
          countUnit: "대",
          sumUnit: "개",
          max: 9,
          a: 1,
          b: 1,
        },
        goal: (s) => {
          const c = cage(s);
          return !!c && c.solved && c.a === 5 && c.b === 4;
        },
        hints: ["$x + y = 9$, $2x + 3y = 22$를 세워 보세요.", "첫 식에 2를 곱해 둘째 식에서 빼면 $y$만 남아요."],
        explain: "$x + y = 9$에 2를 곱하면 $2x + 2y = 18$이에요. $2x + 3y = 22$에서 빼면 $y = 4$, 그래서 $x = 5$예요. 두발자전거 5대, 세발자전거 4대이고 바퀴는 $10 + 12 = 22$개예요.",
      },
    },
    {
      id: "ages",
      title: "어머니와 딸의 나이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "현재 어머니와 딸의 나이의 합은 52살이에요. 6년 후에는 어머니의 나이가 딸의 나이의 3배가 돼요. 현재 딸은 몇 살일까요?",
        answer: 10,
        unit: "살",
        hints: ["현재 어머니를 $x$살, 딸을 $y$살이라 하면 6년 후에는 $(x + 6)$살, $(y + 6)$살이에요.", "$x + 6 = 3(y + 6)$을 정리하면 $x = 3y + 12$예요. 이것을 $x + y = 52$에 대입해요."],
        explain: "$x + y = 52$, $x + 6 = 3(y + 6)$이에요. 둘째 식을 정리하면 $x = 3y + 12$이고, 첫 식에 대입하면 $4y + 12 = 52$, $y = 10$이에요. 어머니는 42살이고, 6년 후 48살과 16살이라 3배가 맞아요.",
      },
    },
    {
      id: "digits",
      title: "자리를 바꾼 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "각 자리의 숫자의 합이 11인 두 자리 자연수가 있어요. 십의 자리의 숫자와 일의 자리의 숫자를 바꾼 수는 처음 수보다 27만큼 커요. 처음 수를 구해 보세요.",
        answer: 47,
        hints: ["십의 자리의 숫자를 $x$, 일의 자리의 숫자를 $y$라 하면 처음 수는 $10x + y$예요.", "$10y + x = 10x + y + 27$을 정리하면 $y - x = 3$이에요."],
        explain: "$x + y = 11$이고, 바꾼 수 $10y + x$가 처음 수 $10x + y$보다 27 크니 $10y + x = 10x + y + 27$, 정리하면 $9y - 9x = 27$, 곧 $y - x = 3$이에요. 두 식을 더하면 $2y = 14$, $y = 7$, $x = 4$라서 처음 수는 47이에요. 확인: $74 - 47 = 27$.",
      },
    },
    {
      id: "lake",
      title: "호수 둘레 돌기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "둘레가 2400 m인 호수의 같은 곳에서 가은이와 나은이가 동시에 출발해요. 서로 반대 방향으로 돌면 12분 후에 처음 만나고, 같은 방향으로 돌면 60분 후에 가은이가 나은이를 처음 따라잡아요. 가은이의 속력은 분속 몇 m일까요?",
        answer: 120,
        unit: "m",
        hints: ["반대 방향으로 돌아 만나면, 두 사람이 간 거리의 **합**이 호수 한 바퀴예요.", "같은 방향으로 돌아 따라잡으면, 두 사람이 간 거리의 **차**가 호수 한 바퀴예요."],
        explain: "가은이의 속력을 분속 $x$ m, 나은이의 속력을 분속 $y$ m라 하면 $12x + 12y = 2400$, $60x - 60y = 2400$이에요. 정리하면 $x + y = 200$, $x - y = 40$이고, 더하면 $2x = 240$, $x = 120$이에요. 나은이는 분속 80 m예요. 확인: 12분 동안 $1440 + 960 = 2400$ m, 60분 동안 $7200 - 4800 = 2400$ m.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "junho", mood: "happy" }],
      prop: { item: "paper", label: "$2 \\times 6 + 4 \\times 4 = 28$" },
      lines: [
        { who: "harin", text: "반반이 아니었어! 2개씩만 세면 20개, 8개가 남아." },
        { who: "junho", text: "토끼마다 2개씩 더 있으니까 토끼 4마리, 닭 6마리!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "머리로 식 하나, 다리로 식 하나. 조건마다 식이 하나씩이구나." },
        { who: "pago", text: "두 식에 모두 맞는 답은 이것 하나예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2ChickenRabbitLegs" },
    line: "같은 종류의 양끼리 묶어 조건 두 개를 식 두 개로 세우고, 풀고, 확인해요.",
  },
};

export default lesson;
