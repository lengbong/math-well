/**
 * 역함수(고1 공통수학2, 함수).
 * 그림 언어: 화살표 뒤집기(초록 화살 = 역함수)와 직선 y = x 거울(주황 점선). 파랑 = 원래 함수 f, 초록 = 역함수 f⁻¹.
 * 흐름: 화살표 뒤집기 → 뒤집을 수 없는 경우(일대일대응이어야) → 되돌리는 기계(f⁻¹∘f = I) → y = x 거울 → 식으로 구하기
 * 위젯: FuncArrowMapper(뒤집기), FuncMachineChain(되돌리는 기계 만들기), FuncInverseMirror(y = x로 접기)
 */
import type { Lesson } from "@/content/types";
import type { FuncArrowMapperState } from "@/widgets/FuncArrowMapper";
import type { FuncInverseMirrorState } from "@/widgets/FuncInverseMirror";
import type { FuncMachineChainState } from "@/widgets/FuncMachineChain";

const arrows = (s: unknown): FuncArrowMapperState | null =>
  s && typeof s === "object" && "arrows" in s && "flipIsFunction" in s ? (s as FuncArrowMapperState) : null;
const chain = (s: unknown): FuncMachineChainState | null =>
  s && typeof s === "object" && "order" in s && "identity" in s ? (s as FuncMachineChainState) : null;
const mirror = (s: unknown): FuncInverseMirrorState | null =>
  s && typeof s === "object" && "onMirror" in s && "fold" in s ? (s as FuncInverseMirrorState) : null;

const lesson: Lesson = {
  conceptId: "h1-inverse-function",

  hook: {
    title: "처음 수를 맞혀라",
    comic: [
      {
        scene: "classroom",
        narration: "쉬는 시간, 수 맞히기",
        actors: [{ who: "minseo", mood: "happy", pose: "stand" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "2배 하고 +1 → 7" },
        lines: [
          { who: "minseo", text: "내가 고른 수를 2배 하고 1을 더했더니 7이 나왔어." },
          { who: "doyun", text: "처음에 고른 수가 뭔지 맞혀 볼게." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "proud", pose: "point" }, { who: "minseo", mood: "worried", pose: "think" }],
        lines: [
          { who: "doyun", text: "곱했으면 나누고 더했으면 빼지. 7\u00a0÷\u00a02\u00a0−\u00a01은 2.5!" },
          { who: "minseo", text: "2.5를 2배 하고 1을 더하면 7이 안 나오는데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "surprised", pose: "think" }],
        lines: [
          { who: "junho", text: "그럼 7에서 뭐부터 되돌려야 처음 수가 나오는 거야?" },
        ],
      },
    ],
    md: "**'화살표 뒤집기'**를 켜고 $f(x) = 2x + 1$의 화살표를 $7$에서 거꾸로 따라가 보세요. 뒤집은 화살표도 함수일까요?",
    widget: {
      widget: "FuncArrowMapper",
      params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: [3, 5, 7] }], arrows: [[0, 0], [1, 1], [2, 2]], edit: false, flip: true, values: true },
    },
  },

  steps: [
    {
      id: "flip-arrows",
      title: "화살표를 뒤집으면",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: [3, 5, 7] }], arrows: [[0, 0], [1, 1], [2, 2]], edit: false, flip: true, values: true },
          caption: "'화살표 뒤집기'를 켰다 껐다 해 보세요. 뒤집은 초록 화살은 Y의 원소마다 하나씩 나가나요?",
        },
        {
          type: "text",
          md: "파란 화살 $2 \\to 5$를 뒤집으면 초록 화살 $5 \\to 2$가 돼요. $Y$의 원소마다 초록 화살이 딱 하나씩 나가니, **뒤집은 화살표도 $Y$에서 $X$로의 함수**예요.\n\n이 함수는 나온 수를 보고 처음 수를 찾아 주는 '되돌리기 함수'예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "역함수",
          md: "함수 $f: X \\to Y$가 일대일대응일 때, $Y$의 각 원소 $y$에 $f(x) = y$인 $X$의 원소 $x$를 대응시키는 함수를 $f$의 **역함수**라 하고 $f^{-1}: Y \\to X$로 나타내요. 읽을 때는 'f 인버스'라고 해요.",
        },
        { type: "math", tex: "y = f(x) \\iff x = f^{-1}(y)" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "실수 전체에서 정의된 함수 $f(x) = 3x - 2$에 대하여 $f^{-1}(7)$의 값은 얼마일까요?",
            answer: 3,
            hints: ["$f^{-1}(7) = a$라 하면 $f(a) = 7$이에요.", "$3a - 2 = 7$을 풀어요."],
            explain: "$f^{-1}(7) = a$이면 $f(a) = 7$, 곧 $3a - 2 = 7$이에요. $a = 3$이에요. 실제로 $f(3) = 7$이니 7에서 거꾸로 가면 3이에요.",
          },
        },
      ],
    },
    {
      id: "cannot-flip",
      title: "뒤집을 수 없을 때",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: { columns: [{ name: "X", items: [-1, 0, 1] }, { name: "Y", items: [0, 1, 2] }], arrows: [[0, 1], [1, 0], [2, 1]], edit: false, flip: true },
          caption: "f(x) = x²의 화살표예요. 뒤집으면 1과 2에서 무슨 일이 생기나요?",
        },
        {
          type: "text",
          md: "뒤집으면 1에서 초록 화살이 **두 개** 나가고(1로 가야 할지 −1로 가야 할지 몰라요), 2에서는 **하나도** 안 나가요. 뒤집은 것이 함수가 아니에요.\n\n화살이 한 곳에 겹쳐 꽂히면(일대일함수가 아니면), 또 화살을 못 받은 원소가 있으면(치역 ≠ 공역) 뒤집을 수 없어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "함수 $f$의 역함수가 존재하려면 $f$가 **일대일대응**이어야 해요. 거꾸로, 일대일대응이면 늘 역함수가 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "실수 전체에서 실수 전체로의 함수 가운데 **역함수가 존재하는** 것은 무엇일까요?",
            choices: ["$y = x^2$", "$y = 2x - 4$", "$y = |x|$", "$y = 3$"],
            answer: 1,
            hints: ["가로선을 대 보면 두 번 이상 만나는 함수가 있어요.", "치역이 실수 전체가 되는지도 따져요."],
            explain: "$y = 2x - 4$는 일대일함수이고 치역도 실수 전체라 일대일대응이에요. $y = x^2$, $y = |x|$는 $x = 1$, $x = -1$의 함숫값이 같고, $y = 3$은 치역이 $\\{3\\}$뿐이라 역함수가 없어요.",
          },
        },
      ],
    },
    {
      id: "undo-machine",
      title: "되돌리는 기계 만들기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "기계 $f$는 '× 2 → + 1'이에요. 기계 $g$의 계산 두 칸을 골라, $f$와 $g$를 이은 기계가 **어떤 수를 넣어도 그 수를 그대로** 내놓게 해 보세요. 아래 표의 마지막 줄을 보세요.",
            widget: "FuncMachineChain",
            params: {
              machines: [{ name: "f", ops: [{ op: "*", n: 2 }, { op: "+", n: 1 }] }, { name: "g", ops: [{ op: "+", n: 1 }, { op: "*", n: 1 }], tone: "geometry" }],
              x: 3,
              xRange: [-5, 10],
              build: 1,
              table: [-2, 0, 1, 3, 5],
            },
            goal: (s) => {
              const m = chain(s);
              return !!m && m.identity;
            },
            hints: ["$f$가 마지막에 한 '+ 1'부터 취소해요.", "첫째 칸은 '− 1', 둘째 칸은 '× 2'를 취소하는 계산이에요."],
            explain: "'− 1 → ÷ 2'로 만들면 $g(x) = \\frac{x - 1}{2}$이고, $g(f(x)) = \\frac{(2x + 1) - 1}{2} = x$예요. 순서를 바꿔 '÷ 2 → − 1'로 하면 $x + \\frac{1}{2} - 1$이 되어 되돌아가지 않아요.",
          },
        },
        {
          type: "anim",
          anim: "H1InverseUndoMachine",
          caption: "3을 넣어 7이 나온 기계를 두 가지 순서로 되돌려요. 어느 순서가 처음 수 3으로 돌아오는지 보세요.",
        },
        {
          type: "check",
          key: "undo-machine.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 '$\\times 4$ → $-3$' 기계에서 17이 나왔어요. 처음에 넣은 수는 얼마일까요?",
            answer: 5,
            hints: ["마지막에 한 $-3$부터 취소해요.", "$17 + 3$을 구한 다음 $\\times 4$를 취소해요."],
            explain: "마지막의 $-3$을 $+3$으로 먼저 취소해 $17 + 3 = 20$, 그다음 $\\times 4$를 $\\div 4$로 취소해 $20 \\div 4 = 5$예요. 다시 넣으면 $5 \\times 4 - 3 = 17$이에요.",
          },
        },
        {
          type: "text",
          md: "퍼즐의 기계 $f$로 돌아가면, $f$가 마지막에 한 일부터 **거꾸로 취소**해야 해요. 양말 신고 신발을 신었다면, 벗을 때는 신발부터 벗는 것처럼요.\n\n퍼즐 표의 마지막 줄이 모두 초록이 되면, 어떤 수를 넣어도 처음 수로 돌아온다는 뜻이에요. 이런 기계 $g$가 바로 $f$의 역함수 $f^{-1}$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$f$와 그 역함수를 이으면 아무것도 안 한 것, 곧 **항등함수**가 돼요.",
        },
        { type: "math", tex: "(f^{-1} \\circ f)(x) = x" },
        { type: "math", tex: "(f \\circ f^{-1})(y) = y" },
      ],
    },
    {
      id: "mirror",
      title: "그래프는 y = x 거울",
      blocks: [
        {
          type: "widget",
          widget: "FuncInverseMirror",
          params: { kind: "linear", a: 2, b: 1, px: 1 },
          caption: "파란 점 P를 끌면 초록 점 P′은 어디로 가나요? 그다음 '접기'를 끝까지 밀어 보세요.",
        },
        {
          type: "text",
          md: "$P(1, 3)$이 $y = 2x + 1$ 위에 있다는 것은 $f(1) = 3$이라는 뜻이에요. 그러면 $f^{-1}(3) = 1$이니, 역함수의 그래프에는 **좌표를 맞바꾼** 점 $P'(3, 1)$이 있어요.\n\n좌표를 맞바꾼 두 점은 주황 점선 $y = x$를 거울로 마주 보고 있어요. 그래서 좌표평면을 $y = x$를 따라 접으면 파란 그래프가 초록 그래프에 겹쳐요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "함수 $y = f(x)$의 그래프와 그 역함수 $y = f^{-1}(x)$의 그래프는 **직선 $y = x$에 대하여 대칭**이에요. 점 $(a, b)$를 직선 $y = x$에 대하여 대칭이동하면 $(b, a)$가 되기 때문이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $y = f(x)$의 그래프가 점 $(2, 5)$를 지나요. 역함수 $y = f^{-1}(x)$의 그래프가 반드시 지나는 점은 무엇일까요?",
            choices: ["$(2, 5)$", "$(5, 2)$", "$(-2, -5)$", "$(-5, -2)$"],
            answer: 1,
            hints: ["$f(2) = 5$이면 $f^{-1}(5)$는?", "좌표를 맞바꿔요."],
            explain: "$f(2) = 5$이면 $f^{-1}(5) = 2$이니 역함수의 그래프는 $(5, 2)$를 지나요. $(2, 5)$를 $y = x$ 거울에 비춘 점이에요.",
          },
        },
      ],
    },
    {
      id: "find-formula",
      title: "역함수의 식 구하기",
      blocks: [
        {
          type: "widget",
          widget: "FuncInverseMirror",
          params: { kind: "linear", a: 2, b: 1, px: 1, sliders: true, pair: false, fold: 1 },
          caption: "a와 b를 바꿔 보세요. 접어서 생긴 초록 그래프의 식은 파란 식과 어떤 관계인가요?",
        },
        {
          type: "text",
          md: "거울에 비추는 것은 **$x$와 $y$를 맞바꾸는 것**이었어요. 그래서 식으로는 두 단계면 돼요. $y = 2x + 1$로 해 볼게요.\n\n① $x$에 대하여 풀어요(되돌리는 기계). ② $x$와 $y$를 바꿔요(거울).",
        },
        { type: "math", tex: "y = 2x + 1 \\;\\Rightarrow\\; x = \\frac{y - 1}{2}" },
        { type: "math", tex: "\\Rightarrow\\; y = \\frac{x - 1}{2}" },
        {
          type: "callout",
          tone: "idea",
          title: "역함수를 구하는 순서",
          md: "① $y = f(x)$를 $x$에 대하여 풀어 $x = f^{-1}(y)$로 나타내요.\n② $x$와 $y$를 서로 바꾸어 $y = f^{-1}(x)$로 써요.\n이때 $f$의 정의역과 치역이 $f^{-1}$에서는 치역과 정의역으로 서로 바뀌어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = 3x + 6$의 역함수를 $f^{-1}(x) = ax + b$라 할 때, $a + b$의 값은 얼마일까요?",
            answer: -5 / 3,
            hints: ["$y = 3x + 6$을 $x$에 대하여 풀면 $x = \\frac{y - 6}{3}$이에요.", "$x$와 $y$를 바꾸면 $y = \\frac{1}{3}x - 2$예요."],
            explain: "$y = 3x + 6$에서 $x = \\frac{1}{3}y - 2$이고, $x$와 $y$를 바꾸면 $f^{-1}(x) = \\frac{1}{3}x - 2$예요. $a + b = \\frac{1}{3} - 2 = -\\frac{5}{3}$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "역함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "\"결과를 보고 원인을 찾는\" 일은 어디에나 있어요. 섭씨온도를 화씨로 바꾸는 식이 있으면, 거꾸로 화씨를 섭씨로 바꾸는 식이 역함수예요. 암호를 만드는 규칙이 있으면, 암호를 푸는 규칙이 역함수예요.\n\n고2에서 배우는 로그함수도 지수함수의 역함수예요.",
        },
      ],
      children: [
        {
          id: "why-celsius",
          question: "섭씨를 화씨로 바꾸는 식을 거꾸로 하면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "화씨 $F$는 섭씨 $C$로 $F = 1.8C + 32$예요. 이것을 $C$에 대하여 풀면 $C = \\frac{F - 32}{1.8}$이에요. 화씨 212도를 넣으면 섭씨 100도, 물이 끓는 온도가 나와요. 일차방정식을 푸는 것과 같은 일이에요.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-not-reciprocal",
      question: "f⁻¹(x)는 1/f(x) 아니에요? −1이 붙었잖아요.",
      answer: [
        {
          type: "text",
          md: "아니에요. $f^{-1}$은 **되돌리는 함수**의 이름이지 역수가 아니에요. $f(x) = 2x + 1$이면 $f^{-1}(x) = \\frac{x - 1}{2}$이고, $\\frac{1}{f(x)} = \\frac{1}{2x + 1}$과 전혀 달라요. $f^{-1}(3) = 1$이지만 $\\frac{1}{f(3)} = \\frac{1}{7}$이에요.",
        },
      ],
      children: [
        {
          id: "why-minus-one-name",
          question: "그럼 왜 하필 −1을 붙여 써요?",
          answer: [
            {
              type: "text",
              md: "역수는 곱하면 1이 되는 짝이에요. $2$의 역수 $\\frac{1}{2}$은 $2 \\times \\frac{1}{2} = 1$이죠. 마찬가지로 $f^{-1}$은 $f$에 **합성하면 항등함수 $I$가 되는 짝**이에요($f^{-1} \\circ f = I$). 곱셈에서 1이 '곱해도 그대로'이듯 합성에서는 $I$가 '아무것도 안 하는 것'이라, 짝을 뜻하는 $-1$ 표시를 빌려 썼어요. 고2에서는 수의 역수도 $2^{-1}$처럼 쓰는 법을 배워요.",
            },
          ],
          leadsTo: "e6-reciprocal-division",
        },
      ],
    },
    {
      id: "why-swap",
      question: "역함수를 구할 때 마지막에 x와 y를 왜 바꿔요?",
      answer: [
        {
          type: "text",
          md: "$x = \\frac{y - 1}{2}$도 이미 역함수예요. 다만 함수는 보통 **넣는 수를 $x$, 나오는 수를 $y$**로 쓰기로 약속했어요. 그 약속에 맞춰 이름만 바꾼 것이 $y = \\frac{x - 1}{2}$이에요. 이렇게 써야 원래 함수와 한 좌표평면에 함께 그려 비교할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-swap-mirror",
          question: "x와 y를 바꾸면 왜 y = x에 대칭이에요?",
          answer: [
            {
              type: "text",
              md: "점 $(a, b)$와 $(b, a)$를 이은 선분은 기울기가 $-1$이라 직선 $y = x$와 수직이고, 그 중점 $\\left(\\frac{a + b}{2}, \\frac{a + b}{2}\\right)$은 직선 $y = x$ 위에 있어요. 그러니 두 점은 $y = x$를 거울로 마주 본 점이에요. 이것이 직선 $y = x$에 대한 대칭이동이에요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-bijection-only",
      question: "왜 일대일대응일 때만 역함수가 있어요?",
      answer: [
        {
          type: "text",
          md: "역함수도 함수라서 $Y$의 원소마다 화살이 **딱 하나씩** 나가야 해요. 원래 함수에서 두 화살이 한 곳에 꽂혔다면 뒤집었을 때 그곳에서 화살이 두 개 나가고, 화살을 못 받은 곳이 있었다면 뒤집었을 때 그곳에서 나가는 화살이 없어요. 둘 다 없어야 하니 일대일대응이어야 해요.",
        },
      ],
      children: [
        {
          id: "why-restrict-domain",
          question: "y = x²처럼 일대일대응이 아니면 방법이 없어요?",
          answer: [
            {
              type: "text",
              md: "정의역을 줄이면 돼요. $x \\ge 0$인 부분만 쓰면 $y = x^2$은 $\\{x \\mid x \\ge 0\\}$에서 $\\{y \\mid y \\ge 0\\}$으로의 일대일대응이 되고, 그 역함수가 바로 $y = \\sqrt{x}$예요. 무리함수에서 자세히 봐요.",
            },
          ],
          leadsTo: "h1-function",
        },
      ],
    },
    {
      id: "why-reverse-order",
      question: "되돌릴 때는 왜 거꾸로 된 순서로 해요?",
      answer: [
        {
          type: "text",
          md: "마지막에 한 일이 맨 바깥에 있기 때문이에요. '× 2 → + 1'을 거친 수는 맨 바깥에 '+ 1'이 씌워져 있어요. 그것을 먼저 벗겨야(− 1) 안쪽의 '× 2'를 벗길 수 있어요(÷ 2). 그래서 $(g \\circ f)^{-1} = f^{-1} \\circ g^{-1}$처럼 순서가 뒤집혀요.",
        },
      ],
      children: [
        {
          id: "why-reverse-check",
          question: "정말 거꾸로 해야 돌아오는지 수로 확인할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "3을 넣어 봐요. '× 2 → + 1'을 지나면 $3 \\to 6 \\to 7$이에요. 거꾸로 '− 1 → ÷ 2'를 하면 $7 \\to 6 \\to 3$으로 돌아와요. 순서를 그대로 둔 '÷ 2 → − 1'은 $7 \\to 3.5 \\to 2.5$라 3이 아니에요. 먼저 지난 기계를 나중에 되돌리는 것, 이것이 합성의 순서예요.",
            },
          ],
          leadsTo: "h1-composite-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-inverse-value",
      title: "거꾸로 한 걸음",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "실수 전체에서 정의된 함수 $f(x) = 2x - 4$에 대하여 $f^{-1}(6)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$f(a) = 6$인 $a$를 찾아요.", "$2a - 4 = 6$이에요."],
        explain: "$f^{-1}(6) = a$이면 $f(a) = 6$이니 $2a - 4 = 6$, $a = 5$예요.",
      },
    },
    {
      id: "mirror-meet",
      title: "거울 위의 점",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$y = 2x - 3$의 그래프 위의 점 P를 끌어, P와 거울에 비친 점 P′이 **한 점으로 겹치게** 해 보세요.",
        widget: "FuncInverseMirror",
        params: { kind: "linear", a: 2, b: -3, px: 1, foldable: false },
        goal: (s) => {
          const m = mirror(s);
          return !!m && m.onMirror;
        },
        hints: ["P와 P′은 거울 $y = x$를 사이에 두고 마주 봐요. 둘이 겹치려면 P가 어디에 있어야 할까요?", "P가 거울 위에 있으려면 $x$좌표와 $y$좌표가 같아야 해요: $2x - 3 = x$."],
        explain: "P가 직선 $y = x$ 위에 있으면 거울에 비쳐도 제자리예요. $2x - 3 = x$에서 $x = 3$, 곧 P(3, 3)이에요. 이 점은 $f$와 $f^{-1}$의 그래프 위에 모두 있어요.",
      },
    },
    {
      id: "fix-one-arrow",
      title: "화살 하나 옮겨 뒤집기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "지금 화살표는 뒤집으면 함수가 되지 않아요. **화살 하나만** 다른 곳으로 옮긴 뒤 '화살표 뒤집기'를 켜서, 뒤집은 화살표도 함수가 되게 해 보세요.",
        widget: "FuncArrowMapper",
        params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: ["a", "b", "c"] }], arrows: [[0, 0], [1, 0], [2, 2]], flip: true, checks: ["function", "oneToOne", "onto"] },
        goal: (s) => {
          const m = arrows(s);
          return !!m && m.flipped && m.flipIsFunction && m.isFunction && m.arrows.length === 3;
        },
        hints: ["뒤집으면 $a$에서 화살이 두 개, $b$에서는 하나도 안 나가요.", "1이나 2 가운데 하나의 화살을 $b$로 옮겨요."],
        explain: "예를 들어 2의 화살을 $b$로 옮기면 $1 \\to a$, $2 \\to b$, $3 \\to c$로 일대일대응이 돼요. 그러면 뒤집은 화살표도 $Y$의 원소마다 하나씩 나가 역함수가 생겨요. 1의 화살을 옮겨도 정답이에요.",
      },
    },
    {
      id: "two-conditions",
      title: "두 조건으로 식 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = ax + b$에 대하여 $f(1) = 5$, $f^{-1}(11) = 3$이에요. 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$f^{-1}(11) = 3$은 $f(3) = 11$과 같은 말이에요.", "$a + b = 5$, $3a + b = 11$을 연립해요."],
        explain: "$f(1) = 5$에서 $a + b = 5$, $f^{-1}(11) = 3$에서 $f(3) = 11$, 곧 $3a + b = 11$이에요. 두 식에서 $a = 3$, $b = 2$이고 $a + b = 5$예요. 사실 첫 식이 곧 답이었어요.",
      },
    },
    {
      id: "boss-meet-off-mirror",
      title: "거울 밖에서 만나는 두 그래프",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = ax + b$의 그래프와 그 역함수 $y = f^{-1}(x)$의 그래프가 모두 점 $(1, 3)$을 지나요. 상수 $a$, $b$에 대하여 $ab$의 값은 얼마일까요?",
        answer: -4,
        hints: ["$y = f(x)$가 $(1, 3)$을 지나니 $f(1) = 3$이에요.", "$y = f^{-1}(x)$가 $(1, 3)$을 지나니 $f^{-1}(1) = 3$, 곧 $f(3) = 1$이에요."],
        explain: "$f(1) = 3$에서 $a + b = 3$, $f(3) = 1$에서 $3a + b = 1$이에요. 빼면 $2a = -2$, $a = -1$, $b = 4$이고 $ab = -4$예요. $f(x) = -x + 4$는 그래프가 $y = x$에 대하여 스스로 대칭이라 역함수가 자기 자신이에요. 그래서 거울 밖의 점 $(1, 3)$에서도 만나요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised", pose: "stand" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "7 → 6 → 3" },
      lines: [
        { who: "doyun", text: "아, 더한 1부터 빼야 했네! 7에서 6, 그리고 3." },
        { who: "minseo", text: "맞아, 내가 고른 수는 3이었어." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "양말 신고 신발 신었으면 신발부터 벗는 거네!" },
        { who: "doyun", text: "마지막에 한\u00a0일부터 거꾸로, 기억할게." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H1InverseUndoMachine" },
    tex: "y = f(x) \\iff x = f^{-1}(y)",
    line: "일대일대응 $f$를 거꾸로 되돌리는 함수가 $f^{-1}$예요. $f$와 $f^{-1}$의 그래프는 $y = x$에 대칭이에요.",
  },
};

export default lesson;
