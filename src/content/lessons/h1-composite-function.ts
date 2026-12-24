/**
 * 합성함수(고1 공통수학2, 함수).
 * 그림 언어: 함수 = 기계, 합성 = 기계 두 대를 이어 붙인 것. 파랑 = 먼저 지나는 기계 f, 보라 = 다음 기계 g, 분홍 = 이어 붙인 기계 g∘f.
 * 흐름: 기계 잇기 → 화살표 두 번 = 한 번(정의) → 순서를 바꾸면(교환법칙 ×) → 식으로 합성 → 세 대 묶기(결합법칙 ○)
 * 위젯: FuncMachineChain(기계 이어 붙이기), FuncArrowMapper(세 집합 화살표)
 */
import type { Lesson } from "@/content/types";
import type { FuncMachineChainState } from "@/widgets/FuncMachineChain";

const chain = (s: unknown): FuncMachineChainState | null =>
  s && typeof s === "object" && "order" in s && "composite" in s ? (s as FuncMachineChainState) : null;

const F_PLUS3 = { name: "f", ops: [{ op: "+", n: 3 }] };
const G_TIMES2 = { name: "g", ops: [{ op: "*", n: 2 }] };

const lesson: Lesson = {
  conceptId: "h1-composite-function",

  hook: {
    title: "아이템 두 개, 어느 것부터?",
    comic: [
      {
        scene: "home",
        narration: "게임하는 중",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun" }],
        prop: { item: "phone", label: "지금 점수 1점" },
        lines: [
          { who: "junho", text: "아이템 두 개 얻었다! 파랑은 3점 더하기, 보라는 점수 2배야." },
          { who: "doyun", text: "지금 1점이잖아. 어느\u00a0것부터 쓸 거야?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "3 × 2나 2 × 3이나 같잖아. 순서는 상관없어!" },
          { who: "minseo", text: "난 순서에 따라 점수가 다를 것 같은데." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "pago", text: "두 순서로 아이템을 쓰면 1점은 각각 몇 점이 될까요?" },
        ],
      },
    ],
    md: `아래 기계에 점수 1을 넣고 **'순서 바꾸기'**도 눌러 보세요. 파란 기계가 $+3$, 보라 기계가 $\\times 2$예요.`,
    widget: { widget: "FuncMachineChain", params: { machines: [F_PLUS3, G_TIMES2], x: 1, xRange: [0, 10], swap: true } },
  },

  steps: [
    {
      id: "two-machines",
      title: "기계 두 대 이어 붙이기",
      blocks: [
        {
          type: "widget",
          widget: "FuncMachineChain",
          params: { machines: [F_PLUS3, G_TIMES2], x: 1, xRange: [0, 10] },
          caption: "x를 1, 2, 3으로 바꿔 넣어 보세요. 중간에 나온 파란 수가 어디로 들어가나요?",
        },
        {
          type: "text",
          md: "파란 기계 $f$에서 나온 수가 **그대로** 보라 기계 $g$에 들어가요. 1을 넣으면 $f$에서 4가 나오고, 4가 $g$에 들어가 8이 나와요.\n\n두 기계를 한 상자에 넣고 겉에서 보면, 1을 넣었더니 8이 나오는 **새 기계 하나**처럼 보여요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "함수 두 개를 이어 붙인 것도 **하나의 함수**예요. $x$를 넣으면 먼저 $f(x)$가 나오고, 그것을 $g$에 넣어 $g(f(x))$가 나와요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x + 3$, $g(x) = 2x$일 때, 4를 넣어 $f$를 지나고 이어서 $g$를 지나면 얼마가 나올까요?",
            answer: 14,
            hints: ["먼저 $f(4)$를 구해요.", "$f(4) = 7$을 $g$에 넣어요."],
            explain: "$f(4) = 4 + 3 = 7$이고, 이것을 $g$에 넣으면 $g(7) = 2 \\times 7 = 14$예요.",
          },
        },
      ],
    },
    {
      id: "arrows-twice",
      title: "화살표 두 번 = 화살표 한 번",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: {
            columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: ["a", "b", "c"] }, { name: "Z", items: ["p", "q", "r"] }],
            arrows: [[0, 0], [1, 2], [2, 2]],
            arrows2: [[0, 0], [1, 1], [2, 2]],
            composite: true,
            checks: [],
          },
          caption: "파란 화살표(f)를 따라간 다음 보라 화살표(g)를 따라가 보세요. 그다음 '바로 가는 화살표 보기'를 켜 보세요.",
        },
        {
          type: "text",
          md: "1에서 파란 화살을 따라가면 $a$, 거기서 보라 화살을 따라가면 $p$예요. 두 번 갈 길을 **분홍 화살 하나로** 바로 가는 것이 합성함수예요.\n\n분홍 화살은 $X$에서 출발해 $Z$에 도착해요. 가운데 $Y$는 잠깐 들르는 정거장이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "합성함수",
          md: "두 함수 $f: X \\to Y$, $g: Y \\to Z$에 대하여 $X$의 각 원소 $x$에 $Z$의 원소 $g(f(x))$를 대응시키는 함수를 $f$와 $g$의 **합성함수**라 하고 $g \\circ f$로 나타내요.",
        },
        { type: "math", tex: "(g \\circ f)(x) = g(f(x))" },
        {
          type: "callout",
          tone: "warn",
          md: "$g \\circ f$는 **$f$를 먼저** 지나요. 기호는 왼쪽부터 쓰지만, 계산은 $g(f(x))$처럼 $x$에 가까운 안쪽 괄호부터 해요. 오른쪽에 있는 $f$가 $x$를 먼저 만난다고 기억해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그림에서 $(g \\circ f)(2)$는 무엇일까요?",
            choices: ["$a$", "$c$", "$q$", "$r$"],
            answer: 3,
            hints: ["2에서 파란 화살을 먼저 따라가요.", "$f(2) = c$예요. 이제 $c$에서 보라 화살을 따라가요."],
            explain: "$f(2) = c$이고 $g(c) = r$이니 $(g \\circ f)(2) = g(f(2)) = g(c) = r$이에요. $c$는 중간 정거장이라 답이 아니에요.",
          },
        },
      ],
    },
    {
      id: "order-matters",
      title: "순서를 바꾸면",
      blocks: [
        {
          type: "widget",
          widget: "FuncMachineChain",
          params: { machines: [F_PLUS3, G_TIMES2], x: 1, xRange: [0, 10], swap: true },
          caption: "'순서 바꾸기'를 눌러 보세요. 같은 수를 넣었는데 나온 수가 같나요?",
        },
        {
          type: "anim",
          anim: "H1CompositeOrderBars",
          caption: "점수를 막대로 놓고 두 순서로 기계를 지나게 했어요. 어느 순서에서 무엇이 두 배가 되는지 보세요.",
        },
        {
          type: "check",
          key: "order-matters.see",
          question: {
            kind: "numeric",
            prompt: "파란 기계를 $+3$ 대신 $+7$로 바꾸고 보라 기계는 $\\times 2$ 그대로예요. 1점을 넣을 때, $+7$을 먼저 지난 점수는 $\\times 2$를 먼저 지난 점수보다 몇 점 더 클까요?",
            answer: 7,
            unit: "점",
            hints: ["$+7$을 먼저 지나면 막대 전체가 두 배가 돼요.", "두 점수를 각각 구해서 빼 봐요."],
            explain: "$+7$ 먼저는 $(1 + 7) \\times 2 = 16$점, $\\times 2$ 먼저는 $1 \\times 2 + 7 = 9$점이에요. 차이는 7점이에요. 붙인 7까지 두 배가 되었기 때문이에요.",
          },
        },
        {
          type: "text",
          md: "처음의 $+3$ 기계로 돌아가 볼게요. $f$ 다음 $g$이면 1 → 4 → 8이지만, $g$ 다음 $f$이면 1 → 2 → 5예요. **같은 기계 두 대라도 잇는 순서에 따라 다른 함수**가 돼요.\n\n양말을 신고 신발을 신는 것과, 신발을 신고 양말을 신는 것이 다른 것과 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "일반적으로 $g \\circ f \\ne f \\circ g$예요. 합성함수에서는 **교환법칙이 성립하지 않아요.**",
        },
        {
          type: "check",
          key: "order-matters.3",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^2$, $g(x) = x - 2$일 때 $(f \\circ g)(5)$의 값은 얼마일까요?",
            answer: 9,
            hints: ["$f \\circ g$는 $g$를 먼저 지나요.", "$g(5) = 3$을 $f$에 넣어요."],
            explain: "$(f \\circ g)(5) = f(g(5)) = f(3) = 3^2 = 9$예요. 순서를 바꾼 $(g \\circ f)(5) = g(25) = 23$과 달라요.",
          },
        },
      ],
    },
    {
      id: "by-formula",
      title: "식으로 이어 붙이기",
      blocks: [
        {
          type: "widget",
          widget: "FuncMachineChain",
          params: { machines: [F_PLUS3, { name: "g", ops: [{ op: "sq" }] }], x: 1, xRange: [-5, 5], swap: true, algebra: true },
          caption: "아래 칸에서 파란 식이 g의 x 자리에 통째로 들어가는 것을 보세요. 순서를 바꾸면 무엇이 어디에 들어가나요?",
        },
        {
          type: "text",
          md: "수를 하나씩 넣는 대신 **$x$를 그대로 넣어** 보면 이어 붙인 기계의 식이 나와요. $g(x) = x^2$의 $x$ 자리에 파란 상자 $f(x) = x + 3$을 통째로 넣으면 $(x + 3)^2$이에요.",
        },
        { type: "math", tex: "(g \\circ f)(x) = g(x + 3) = (x + 3)^2" },
        {
          type: "callout",
          tone: "idea",
          md: "$(g \\circ f)(x)$의 식은 **$g$의 식에서 $x$ 자리에 $f(x)$의 식을 괄호째 넣어** 구해요. 괄호를 빼먹으면 $x + 3^2$처럼 전혀 다른 식이 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 2x - 1$, $g(x) = x^2 + 1$일 때 $(g \\circ f)(x)$를 전개한 식에서 $x$의 계수는 얼마일까요?",
            answer: -4,
            hints: ["$g$의 $x$ 자리에 $(2x - 1)$을 넣어요.", "$(2x - 1)^2 = 4x^2 - 4x + 1$이에요."],
            explain: "$(g \\circ f)(x) = (2x - 1)^2 + 1 = 4x^2 - 4x + 2$이니 $x$의 계수는 $-4$예요.",
          },
        },
      ],
    },
    {
      id: "three-machines",
      title: "세 대를 묶는 법",
      blocks: [
        {
          type: "widget",
          widget: "FuncMachineChain",
          params: {
            machines: [
              { name: "f", ops: [{ op: "+", n: 1 }] },
              { name: "g", ops: [{ op: "*", n: 2 }] },
              { name: "h", ops: [{ op: "-", n: 3 }] },
            ],
            x: 2,
            xRange: [-5, 10],
            group: true,
          },
          caption: "'묶는 법'을 바꿔 보세요. 점선 상자가 옮겨 가도 나온 수가 달라지나요?",
        },
        {
          type: "text",
          md: "기계 세 대를 이을 때, 앞 두 대를 먼저 한 덩어리로 보든 뒤 두 대를 한 덩어리로 보든 **수가 지나가는 길은 똑같아요**. 2 → 3 → 6 → 3이에요.\n\n그래서 묶는 괄호를 생략하고 $h \\circ g \\circ f$라고 써도 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "세 함수의 합성에서는 **결합법칙** $h \\circ (g \\circ f) = (h \\circ g) \\circ f$가 성립해요. 또 항등함수 $I$를 앞이나 뒤에 이어도 그대로예요: $f \\circ I = I \\circ f = f$.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x + 1$, $g(x) = 2x$, $h(x) = x - 3$일 때 $(h \\circ g \\circ f)(5)$의 값은 얼마일까요?",
            answer: 9,
            hints: ["오른쪽의 $f$부터 차례로 지나요.", "$f(5) = 6$, $g(6) = 12$예요."],
            explain: "$f(5) = 6$, $g(6) = 12$, $h(12) = 9$예요. 어떻게 묶어도 같은 길을 지나니 답은 9예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "합성함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "여러 단계를 거치는 계산은 어디에나 있어요. 해외 쇼핑에서 달러 가격을 원으로 바꾸고(1단계) 그다음 할인 쿠폰을 적용해요(2단계). 두 단계를 합성함수 하나로 만들어 두면 가격이 몇 개든 식 하나로 한 번에 계산할 수 있어요.\n\n컴퓨터 프로그램도 작은 함수들을 이어 붙여 큰 일을 해요.",
        },
      ],
      children: [
        {
          id: "why-not-one-by-one",
          question: "그냥 한 단계씩 계산하면 되잖아요?",
          answer: [
            {
              type: "text",
              md: "한 번이라면 그래도 돼요. 하지만 수백 개를 계산하거나, \"마지막 값이 13이 되려면 처음에 얼마를 넣어야 할까?\"처럼 거꾸로 물을 때는 이어 붙인 식 $(g \\circ f)(x) = 2x + 6$이 있어야 $2x + 6 = 13$을 풀 수 있어요.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-right-first",
      question: "g∘f는 왜 오른쪽에 있는 f부터 해요? 거꾸로 쓴 것 같아요.",
      answer: [
        {
          type: "text",
          md: "$g \\circ f$는 $g(f(x))$를 줄여 쓴 거예요. $g(f(x))$에서 $x$를 가장 먼저 만나는 것은 안쪽의 $f$예요. 괄호 안부터 계산하는 것처럼 **$x$에 가까운 쪽부터** 해요. $\\circ$ 기호는 그 순서를 그대로 옮겨 적은 것이에요.",
        },
      ],
      children: [
        {
          id: "why-whole-expression",
          question: "x 자리에 식을 통째로 넣는다는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "중1 때 $2x + 1$에 $x = 3$을 넣어 식의 값을 구했죠? 그때 $x$ 자리에 수 3을 넣었다면, 이번에는 **수 대신 식** $x + 3$을 넣는 거예요. 넣는 것이 덩어리이니 괄호로 감싸서 $2(x + 3) + 1$처럼 써요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
    {
      id: "why-order",
      question: "순서를 바꾸면 왜 결과가 달라져요?",
      answer: [
        {
          type: "text",
          md: "기계는 들어온 수에만 일을 해요. \"3 더하기 → 2배\"는 더한 3까지 2배가 되지만, \"2배 → 3 더하기\"는 3이 2배가 되지 않아요. 그래서 $2(x + 3) = 2x + 6$과 $2x + 3$으로 달라져요.",
        },
      ],
      children: [
        {
          id: "why-order-same",
          question: "순서를 바꿔도 같은 경우는 없어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $f(x) = x + 2$, $g(x) = x + 5$는 어느 순서로 이어도 $x + 7$이에요. 또 항등함수 $I(x) = x$는 어떤 함수와 어느 순서로 이어도 그 함수 그대로예요. 다만 이런 경우는 특별해서, \"늘 같다\"고 말할 수는 없어요.",
            },
          ],
          leadsTo: "h1-function",
        },
      ],
    },
    {
      id: "why-domain-fit",
      question: "합성하려면 f에서 나온 수를 g가 받을 수 있어야 한다는데, 왜요?",
      answer: [
        {
          type: "text",
          md: "앞 기계에서 나온 수가 다음 기계에 들어갈 수 없으면 기계가 멈춰요. 예를 들어 $f(x) = x - 1$, $g(x) = \\frac{1}{x}$이면 1을 넣었을 때 $f(1) = 0$이 나오는데, $g$는 0을 받을 수 없어요. 그래서 **$f$의 치역이 $g$의 정의역에 포함**되어야 $g \\circ f$를 생각할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-divide-zero",
          question: "1/x에 0을 넣으면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$\\frac{1}{0}$은 \"0에 무엇을 곱해야 1이 될까?\"라는 뜻인데, 0에는 무엇을 곱해도 0이라서 그런 수가 없어요. 그래서 어떤 수도 0으로 나눌 수 없어요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-value",
      title: "두 기계 통과",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x + 5$, $g(x) = 3x$일 때 $(g \\circ f)(1)$의 값은 얼마일까요?",
        answer: 18,
        hints: ["$g \\circ f$는 $f$를 먼저 지나요.", "$f(1) = 6$이에요."],
        explain: "$(g \\circ f)(1) = g(f(1)) = g(6) = 3 \\times 6 = 18$이에요.",
      },
    },
    {
      id: "read-table",
      title: "표로 따라가기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "함수 $f$와 $g$가 다음과 같아요.\n\n$f(1) = 2$, $f(2) = 3$, $f(3) = 1$\n$g(1) = 3$, $g(2) = 1$, $g(3) = 2$\n\n$(f \\circ g)(1)$은 무엇일까요?",
        choices: ["1", "2", "3", "알 수 없어요"],
        answer: 0,
        hints: ["$f \\circ g$는 $g$를 먼저 지나요.", "$g(1) = 3$을 $f$에 넣어요."],
        explain: "$(f \\circ g)(1) = f(g(1)) = f(3) = 1$이에요. 화살표로 보면 1 → 3 → 1로, 한 바퀴 돌아 제자리예요.",
      },
    },
    {
      id: "make-thirteen",
      title: "13을 만들어라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "기계 $f(x) = x + 3$과 $g(x) = 2x$를 이어 붙여 **13이 나오게** 해 보세요. 넣는 수는 정수만 쓸 수 있어요. 순서도 바꿀 수 있어요.",
        widget: "FuncMachineChain",
        params: { machines: [F_PLUS3, G_TIMES2], x: 1, xRange: [0, 10], swap: true },
        goal: (s) => {
          const m = chain(s);
          return !!m && m.out === 13;
        },
        hints: ["$f$ 다음 $g$이면 $2(x + 3) = 2x + 6$이 나와요. 이 수는 늘 짝수예요.", "$g$ 다음 $f$이면 $2x + 3$이 나와요. $2x + 3 = 13$이 되는 $x$는?"],
        explain: "$(g \\circ f)(x) = 2x + 6$은 정수 $x$에서 늘 짝수라 13이 될 수 없어요. 순서를 바꾼 $(f \\circ g)(x) = 2x + 3$에서 $2x + 3 = 13$이면 $x = 5$예요. 순서가 답을 가른 셈이에요.",
      },
    },
    {
      id: "difference",
      title: "순서에 따른 차이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$f(x) = 2x + 1$, $g(x) = x^2$일 때 $(f \\circ g)(2) - (g \\circ f)(2)$의 값은 얼마일까요?",
        answer: -16,
        hints: ["$(f \\circ g)(2) = f(g(2))$, $(g \\circ f)(2) = g(f(2))$를 따로 구해요.", "$g(2) = 4$, $f(2) = 5$예요."],
        explain: "$(f \\circ g)(2) = f(4) = 9$, $(g \\circ f)(2) = g(5) = 25$예요. 따라서 $9 - 25 = -16$이에요.",
      },
    },
    {
      id: "boss-commute",
      title: "순서를 바꿔도 같으려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 함수 $f(x) = 2x + a$, $g(x) = 3x - 1$에 대하여 $f \\circ g = g \\circ f$가 성립할 때, 상수 $a$의 값은 얼마일까요?",
        answer: -1 / 2,
        hints: ["$(f \\circ g)(x)$와 $(g \\circ f)(x)$를 각각 식으로 구해요.", "$(f \\circ g)(x) = 6x - 2 + a$, $(g \\circ f)(x) = 6x + 3a - 1$이에요. 모든 $x$에서 같아야 해요."],
        explain: "$(f \\circ g)(x) = 2(3x - 1) + a = 6x - 2 + a$, $(g \\circ f)(x) = 3(2x + a) - 1 = 6x + 3a - 1$이에요. 두 식이 같으려면 상수항이 같아야 하니 $-2 + a = 3a - 1$, 곧 $a = -\\frac{1}{2}$이에요.",
      },
    },
  ],
  outro: [
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised", pose: "stand" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "phone", label: "8점과 5점" },
      lines: [
        { who: "junho", text: "어, 파랑 먼저면 8점인데 보라 먼저면 5점이야!" },
        { who: "doyun", text: "같은 아이템인데 순서가 결과를 바꿨네." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "그런데 왜 하필 3점 차이가 나?" },
        { who: "minseo", text: "파랑을 먼저 쓰면 더한 3점까지 두\u00a0배가 되거든." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1CompositeOrderBars" },
    tex: "(g \\circ f)(x) = g(f(x))",
    line: "$g \\circ f$는 $f$를 먼저 지나는 함수 하나예요. 순서를 바꾸면 보통 결과가 달라져요.",
  },
};

export default lesson;
