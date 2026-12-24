/**
 * 로그의 뜻과 성질(고2 대수). 앞 두 레슨의 그림을 그대로 쓴다: "수 = 1에서 출발해 같은 타일을 곱한 줄".
 * 로그 = 그 줄의 **타일 수 세기**. log₂32 = 5 (×2 타일 5장).
 * - 곱하기 = 두 줄 이어 붙이기 → 타일 수가 더해진다. 나누기 = 지우기 → 빼진다.
 * - 밑 바꾸기 = 작은 타일 g장을 큰 타일 하나로 묶어 다시 세기.
 * - 타일 수가 정수가 아닌 로그는 y = 2ˣ 곡선에서 옆으로 읽는다.
 * 색: ×타일 = 주황(M)·보라(N), ÷타일 = 분홍 점선, 큰 타일 = 청록, 곡선 = 파랑, 높이 선 = 주황, 답 = 초록.
 */
import type { Lesson } from "@/content/types";
import type { H2ExpLogTilesState } from "@/widgets/H2ExpLogTiles";

const tiles = (s: unknown): H2ExpLogTilesState | null =>
  s && typeof s === "object" && "mode" in s && "hit" in s ? (s as H2ExpLogTilesState) : null;

const lesson: Lesson = {
  conceptId: "h2-logarithm",

  hook: {
    title: "몇 번 곱해야 1024가 될까요?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "2배, 4배, 8배" },
        lines: [
          { who: "doyun", text: "접을 때마다 두께가 2배니까, 1024배는 $1024 \\div 2$, 512번 접으면 돼." },
          { who: "minseo", text: "세 번만 접어도 벌써 8배인데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "doyun", mood: "worried" }],
        lines: [
          { who: "junho", text: "그럼 2를 몇 번 곱해야 1024가 되는 거야?" },
        ],
      },
    ],
    md: `아래에서 **1**부터 ×2 타일을 한 장씩 놓아 보세요. 몇 장째에 1024가 되나요?`,
    widget: { widget: "H2ExpLogTiles", params: { mode: "log", base: 2, target: 1024, x: 0, xMax: 12 } },
  },

  steps: [
    {
      id: "count",
      title: "로그 = 타일 세기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "log", base: 2, target: 32, x: 0, xMax: 8 },
          caption: "목표는 32예요. 동그라미 **1**에서 출발해 주황 **×2 타일**을 한 장씩 놓아 보세요. 몇 장에서 '딱 맞아요'가 나오나요?",
        },
        {
          type: "text",
          md: "32가 되는 순간의 **타일 수**는 5장, 곧 $2^{5} = 32$예요. '2를 몇 번 곱해야 32인가?'의 답 5를 기호로 $\\log_{2} 32 = 5$라고 쓰고, '로그 2의 32'라고 읽어요.",
        },
        { type: "math", tex: "2^{5} = 32 \\iff \\log_{2} 32 = 5" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\log_{3} 81$의 값은?",
            answer: 4,
            hints: ["1에서 출발해 ×3 타일을 몇 장 놓아야 81이 되나요?", "3, 9, 27, 81…"],
            explain: "$3 \\times 3 \\times 3 \\times 3 = 81$, 곧 ×3 타일 4장이라 $\\log_{3} 81 = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a^{x} = N$일 때 $x = \\log_{a} N$이라 쓰고, **a를 밑**, **N을 진수**라고 해요. 그림으로는 **밑 a 타일로 N을 만들 때의 타일 수**예요. 밑은 $a > 0$, $a \\neq 1$이고 진수는 $N > 0$이어야 해요(까닭은 아래 '왜?'에서).",
        },
      ],
    },
    {
      id: "below-one",
      title: "1과 1보다 작은 수의 로그",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "log", base: 2, target: 1 / 8, x: 1, xMin: -5, xMax: 5 },
          caption: "목표는 1/8이에요. ×2 타일은 놓을수록 커지기만 하니, 타일 수를 0보다 아래로 내려 **÷2 타일**(분홍 점선)을 놓아 보세요. 타일 수가 0일 때 값은? 1/8을 만들려면 타일 수가 얼마여야 하나요?",
        },
        {
          type: "text",
          md: "- 타일이 없으면 1이니 $\\log_{2} 1 = 0$\n- ×2 타일 한 장이면 2이니 $\\log_{2} 2 = 1$\n- ÷2 타일 세 장이면 $\\frac{1}{8}$이니 $\\log_{2} \\frac{1}{8} = -3$",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\log_{5} 1$의 값은?",
            choices: ["0", "1", "5", "정할 수 없다"],
            answer: 0,
            hints: ["5를 몇 번 곱해야 1이 되나요?", "타일이 하나도 없을 때 값은 얼마였나요?"],
            explain: "$5^{0} = 1$이라서 $\\log_{5} 1 = 0$이에요. 밑이 무엇이든 1의 로그는 0이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\log_{a} 1 = 0$, $\\log_{a} a = 1$. 진수가 1보다 작으면 로그는 **음수**(÷ 타일)예요.",
        },
      ],
    },
    {
      id: "product",
      title: "곱하기는 줄 이어 붙이기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "logmul", base: 2, p: 3, q: 2 },
          caption: "M = 8(**주황** 타일 3장)과 N = 4(**보라** 타일 2장)를 곱하면 두 줄을 **이어 붙인** 초록 테두리 줄이 돼요. 그 줄의 타일 수는? M과 N의 타일 수를 바꾸고, [나누기]도 골라 보세요.",
        },
        {
          type: "text",
          md: "8 × 4 = 32의 줄은 주황 3장 뒤에 보라 2장을 이어 붙인 5장이에요. 곱의 타일 수는 타일 수의 합이에요.",
        },
        { type: "math", tex: "\\log_{2}(8 \\times 4) = 3 + 2 = 5" },
        {
          type: "anim",
          anim: "H2LogTableMultiply",
          caption: "곱셈을 하지 않고 2의 거듭제곱 표만으로 $32 \\times 64$를 구해요. 곱셈이 무엇으로 바뀌는지 보세요.",
        },
        {
          type: "check",
          key: "product.see",
          question: {
            kind: "choice",
            prompt: "같은 표로 **$8 \\times 64$**를 곱셈 없이 구하려고 해요. $n$이 몇인 줄을 찾아야 할까요?",
            choices: ["$n = 18$", "$n = 9$", "$n = 72$"],
            answer: 1,
            hints: ["8과 64는 각각 $n$이 몇인 줄에 있나요?", "두 줄을 이어 붙이면 타일 수는 어떻게 되나요?"],
            explain: "8은 $n = 3$, 64는 $n = 6$인 줄이에요. 이어서 곱하면 횟수는 $3 + 6 = 9$이고, 그 줄의 값 512가 $8 \\times 64$예요. 횟수끼리 **곱하는** 것이 아니라 더해요.",
          },
        },
        {
          type: "text",
          md: "곱하면 타일 수가 **더해지고**, 나누면 타일이 한 쌍씩 지워져 **빼져요**. 또 M을 k번 곱한 $M^{k}$은 M의 줄을 k번 이어 붙인 것이라 타일 수가 **k배**예요.",
        },
        {
          type: "check",
          key: "product.4",
          question: {
            kind: "numeric",
            prompt: "$\\log_{2} 48 - \\log_{2} 3$의 값은?",
            answer: 4,
            hints: ["빼기는 나누기로 바꿀 수 있어요: $\\log_{2} \\frac{48}{3}$", "$48 \\div 3 = 16$이에요."],
            explain: "$\\log_{2} 48 - \\log_{2} 3 = \\log_{2} \\frac{48}{3} = \\log_{2} 16 = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $a \\neq 1$, $M > 0$, $N > 0$일 때\n\n$\\log_{a} MN = \\log_{a} M + \\log_{a} N$\n\n$\\log_{a} \\dfrac{M}{N} = \\log_{a} M - \\log_{a} N$\n\n$\\log_{a} M^{k} = k\\log_{a} M$ (k는 실수)",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\log_{a}(M + N)$은 $\\log_{a} M + \\log_{a} N$이 **아니에요**. 예를 들어 $\\log_{2}(4 + 4) = \\log_{2} 8 = 3$인데 $\\log_{2} 4 + \\log_{2} 4 = 4$예요. 줄을 이어 붙이는 것은 **곱하기**이지 더하기가 아니에요.",
        },
      ],
    },
    {
      id: "between",
      title: "타일 1.58장? 곡선에서 읽기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogCurve",
          params: { mode: "log", base: 2, N: 3 },
          caption: "높이 3에서 **주황 선**을 따라 오른쪽으로 파란 곡선까지 간 뒤, **초록 점선**을 따라 아래로 내려오면 x가 보여요. 높이 N을 1, 2, 4, 8로 옮기면 x는 정수가 되나요? N이 1보다 작으면요?",
        },
        {
          type: "text",
          md: "3을 ×2 타일로 만들 수 있을까요? 1장이면 2, 2장이면 4라서 딱 맞는 장수가 없어요. 그래서 지수의 확장에서 본 곡선을 써요. **파란 곡선**은 타일 수 x를 소수까지 넓혀 높이 $2^{x}$을 이은 것, 곧 $y = 2^{x}$이에요.\n\n높이 3에서 내려오면 $x \\approx 1.58$이에요. 곧 $2^{1.58} \\approx 3$이고 $\\log_{2} 3 \\approx 1.58$이에요. 타일 수가 정수가 아니어도 로그는 분명히 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\log_{2} 5$는 어느 범위에 있나요?",
            choices: ["0과 1 사이", "1과 2 사이", "2와 3 사이", "3과 4 사이"],
            answer: 2,
            hints: ["5는 2의 몇 제곱과 몇 제곱 사이에 있나요?", "$2^{2} = 4$, $2^{3} = 8$이에요."],
            explain: "$4 < 5 < 8$, 곧 $2^{2} < 5 < 2^{3}$이라서 $2 < \\log_{2} 5 < 3$이에요. (실제 값은 약 2.32)",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곡선 $y = a^{x}$에서 **높이 N인 점의 x좌표가 $\\log_{a} N$**이에요. N이 양수이기만 하면 그런 점이 딱 하나 있어요.",
        },
      ],
    },
    {
      id: "change-base",
      title: "큰 타일로 다시 세기: 밑 바꾸기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "log", base: 2, target: 64, x: 6, xMax: 8, bundle: true, lock: ["x"] },
          caption: "64는 ×2 타일 6장이에요. 작은 타일 **두 장을 묶어 큰 타일 하나(×4)**로 보세요(청록 상자). 큰 타일로는 몇 장인가요? 세 장씩 묶으면(×8)요?",
        },
        {
          type: "text",
          md: "작은 타일 6장을 2장씩 묶으면 큰 타일 3장이라 $\\log_{4} 64 = 3$, 3장씩 묶으면 2장이라 $\\log_{8} 64 = 2$예요. **작은 타일 수를 '큰 타일 하나에 든 작은 타일 수'로 나누면** 돼요.",
        },
        { type: "math", tex: "\\log_{4} 64 = \\frac{\\log_{2} 64}{\\log_{2} 4} = \\frac{6}{2} = 3" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\log_{9} 27$의 값은? (분수나 소수로 써요.)",
            answer: 3 / 2,
            hints: ["작은 타일을 ×3으로 하면 27은 몇 장, 9는 몇 장인가요?", "27 = 3 타일 3장, 큰 타일 9 = 3 타일 2장이에요."],
            explain: "$\\log_{9} 27 = \\frac{\\log_{3} 27}{\\log_{3} 9} = \\frac{3}{2}$이에요. 큰 타일(×9) 한 장 반이면 27이에요. 확인: $9^{\\frac{3}{2}} = (\\sqrt{9})^{3} = 27$",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**밑 바꾸기**: $a > 0$, $a \\neq 1$, $b > 0$, $c > 0$, $c \\neq 1$일 때\n\n$\\log_{a} b = \\dfrac{\\log_{c} b}{\\log_{c} a}$\n\n어떤 타일(c)로 세든, b의 타일 수를 a의 타일 수로 나누면 a 타일로 센 수가 나와요.",
        },
      ],
    },
    {
      id: "common-log",
      title: "상용로그: 10 타일로 세기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "log", base: 10, target: 1000, x: 0, xMax: 6 },
          caption: "이번에는 **×10 타일**로 1000을 만들어 보세요. 몇 장인가요? 그 장수와 1000의 자릿수는 어떤 관계인가요?",
        },
        {
          type: "text",
          md: "우리는 수를 10씩 묶어 세요. 그래서 **밑이 10인 로그**를 특히 많이 쓰고, 이것을 **상용로그**라 해요. 밑 10을 생략해 $\\log 1000 = 3$처럼 써요. 상용로그표에 따르면 $\\log 2 \\approx 0.3010$이에요. 실제로 $2^{10} = 1024$는 $10^{3} = 1000$과 비슷하니 $10\\log 2 \\approx 3$이에요.\n\n그러면 $\\log 200 = \\log 2 + \\log 100 = \\log 2 + 2 \\approx 2.3010$이에요(곱하기는 타일 수 더하기). 정수 부분 2는 200이 **세 자리 수**라는 것을 알려 줘요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\log 2 = 0.3010$으로 할 때, $2^{20}$은 몇 자리 정수인가요?",
            answer: 7,
            hints: ["$\\log 2^{20} = 20 \\log 2$예요.", "$20 \\times 0.3010 = 6.02$예요. $10^{6}$과 $10^{7}$ 중 어디에 가깝나요?"],
            explain: "$\\log 2^{20} = 20 \\times 0.3010 = 6.02$라서 $10^{6} < 2^{20} < 10^{7}$이에요. $10^{6}$은 7자리 수 중 가장 작은 수이니 $2^{20}$은 **7자리** 수예요. 실제로 $2^{20} = 1048576$이에요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "로그는 17세기 초 스코틀랜드의 **네이피어**가 1614년에 발표했어요. 곱셈을 덧셈으로 바꿔 천문학·항해의 큰 계산을 쉽게 하려는 것이었어요. 곧이어 영국의 **브리그스**가 밑을 10으로 한 상용로그표를 만들었고, 계산기가 나오기 전까지 수백 년 동안 과학자들은 로그표로 계산했어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-invent",
      question: "로그는 왜 만들었어요?",
      answer: [
        {
          type: "text",
          md: "**곱셈을 덧셈으로** 바꾸려고요. 큰 두 수를 곱하는 대신, 로그표에서 두 수의 로그를 찾아 **더하고**, 그 합을 다시 표에서 거꾸로 찾으면 곱이 나와요. 손으로 계산하던 시절에는 곱셈보다 덧셈이 훨씬 빠르고 실수가 적었어요.",
        },
      ],
      children: [
        {
          id: "why-mult-add",
          question: "곱하면 지수가 더해지는 건 왜예요?",
          answer: [
            {
              type: "text",
              md: "$2^{3} \\times 2^{5}$은 2를 세 번 곱한 것에 2를 다섯 번 더 곱한 것이니, 모두 2를 여덟 번 곱한 $2^{8}$이에요. 타일 그림에서 두 줄을 이어 붙이면 타일 수가 더해지는 것과 같아요. 로그는 바로 이 '지수'를 꺼내 보는 기호예요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-base-condition",
      question: "밑은 왜 1이면 안 되고, 양수여야 해요?",
      answer: [
        {
          type: "text",
          md: "**밑이 1**이면 ×1 타일을 아무리 놓아도 값이 늘 1이에요. 그래서 '1을 몇 번 곱해야 5?'의 답은 없고, '1을 몇 번 곱해야 1?'의 답은 아무 수나 다 되어 하나로 정할 수 없어요.\n\n**밑이 음수**이면 $(-2)^{\\frac{1}{2}}$처럼 실수로 정해지지 않는 거듭제곱이 생겨서, 곡선처럼 이어지게 셀 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-neg-base-exp",
          question: "밑이 음수면 왜 유리수 지수가 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$(-8)^{\\frac{1}{3}} = -2$인데 $(-8)^{\\frac{2}{6}} = \\sqrt[6]{64} = 2$처럼 같은 지수에서 값이 달라져요. 그래서 유리수·실수 지수는 밑이 양수일 때만 정했고, 로그의 밑도 양수여야 해요.",
            },
          ],
          leadsTo: "h2-rational-exponent",
        },
        {
          id: "why-base-fraction",
          question: "그럼 밑이 1/2이어도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 밑 $\\frac{1}{2}$은 '×1/2 타일', 곧 반씩 줄이는 타일이에요. $\\left(\\frac{1}{2}\\right)^{3} = \\frac{1}{8}$이니 $\\log_{\\frac{1}{2}} \\frac{1}{8} = 3$, $\\left(\\frac{1}{2}\\right)^{-3} = 8$이니 $\\log_{\\frac{1}{2}} 8 = -3$이에요. 양수이고 1만 아니면 밑이 될 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-positive-antilog",
      question: "진수는 왜 양수여야 해요?",
      answer: [
        {
          type: "text",
          md: "1에서 출발해 양수 타일을 곱하거나 나누면 **늘 양수**예요. 그래서 $2^{x}$은 0도, 음수도 될 수 없어요. $\\log_{2}(-4)$나 $\\log_{2} 0$은 '2를 몇 번 곱해야 −4(또는 0)?'인데 그런 지수가 없어요. 곡선 $y = 2^{x}$이 x축 위에만 있는 것도 이 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-never-zero",
          question: "계속 반으로 나누면 언젠가 0이 되지 않아요?",
          answer: [
            {
              type: "text",
              md: "안 돼요. $\\frac{1}{2}, \\frac{1}{4}, \\frac{1}{8}, \\ldots$은 0에 끝없이 가까워지지만, 양수를 2로 나누면 늘 양수가 남아요. 그래서 곡선 $y = 2^{x}$은 왼쪽으로 갈수록 x축에 붙을 듯 다가갈 뿐 닿지 않아요.",
            },
          ],
          leadsTo: "h2-rational-exponent",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "아주 큰 범위의 수를 **한 자 눈금**에 담을 때 로그를 써요.\n\n- **지진 규모**: 규모가 1 커지면 지진파의 진폭은 10배, 나오는 에너지는 약 32배예요.\n- **소리(데시벨)**: 소리의 세기가 10배가 될 때마다 10 dB씩 올라가요.\n- **pH**: 수소 이온 농도가 10배 진해질 때마다 pH가 1씩 작아져요.",
        },
      ],
      children: [
        {
          id: "why-log-scale",
          question: "왜 그냥 수를 안 쓰고 로그 눈금을 써요?",
          answer: [
            {
              type: "text",
              md: "속삭임과 제트기 소리는 세기가 수십억 배 넘게 차이 나요. 그대로 쓰면 숫자가 너무 커서 비교하기 어렵지만, 로그를 쓰면 '0~140 dB'처럼 한 손에 잡히는 범위가 돼요. 로그는 '몇 배인가'를 '몇 칸인가'로 바꿔 주는 눈금이에요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "log2-16",
      title: "타일 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\log_{2} 16$의 값은?",
        answer: 4,
        hints: ["1에서 출발해 ×2 타일을 몇 장 놓아야 16이 되나요?", "2, 4, 8, 16…"],
        explain: "$2^{4} = 16$이라서 $\\log_{2} 16 = 4$예요.",
      },
    },
    {
      id: "log3-ninth",
      title: "나누기 타일",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\log_{3} \\frac{1}{9}$의 값은? (음수는 앞에 - 를 붙여 써요.)",
        answer: -2,
        hints: ["1을 $\\frac{1}{9}$로 만들려면 ÷3 타일이 몇 장 필요한가요?", "÷ 타일은 타일 수가 0보다 작은 쪽이에요."],
        explain: "$1 \\div 3 \\div 3 = \\frac{1}{9}$, 곧 $3^{-2} = \\frac{1}{9}$이라서 $\\log_{3} \\frac{1}{9} = -2$예요.",
      },
    },
    {
      id: "two-tiles-81",
      title: "두 장으로 81",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "밑을 바꿔서 **타일 딱 2장**으로 81을 만들어 보세요.",
        widget: "H2ExpLogTiles",
        params: { mode: "log", bases: [2, 3, 9], base: 3, target: 81, x: 0, xMax: 6 },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.mode === "log" && t.hit && t.x === 2;
        },
        hints: ["밑 3으로는 81이 몇 장인가요? 그 타일을 2장씩 묶은 큰 타일은 얼마인가요?", "같은 수를 두 번 곱해 81이 되는 수는?"],
        explain: "$9 \\times 9 = 81$이라서 밑 9 타일 2장이면 돼요. 곧 $\\log_{9} 81 = 2$예요. 밑 3으로는 4장($\\log_{3} 81 = 4$)이고, 9 타일 하나가 3 타일 2장이니 $\\frac{4}{2} = 2$로도 확인할 수 있어요.",
      },
    },
    {
      id: "log6-sum",
      title: "더하면 곱",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\log_{6} 4 + \\log_{6} 9$의 값은?",
        answer: 2,
        hints: ["로그끼리 더하면 진수끼리 곱해요.", "$4 \\times 9 = 36$이에요."],
        explain: "$\\log_{6} 4 + \\log_{6} 9 = \\log_{6} 36 = \\log_{6} 6^{2} = 2$예요. $\\log_{6} 4$와 $\\log_{6} 9$는 각각 정수가 아니지만 더하면 2예요.",
      },
    },
    {
      id: "change-base-chain",
      title: "밑 바꾸기 사슬",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\log_{2} 3 \\times \\log_{3} 8$의 값은?",
        answer: 3,
        hints: ["두 로그를 모두 같은 밑(예: 2)으로 바꿔 보세요.", "$\\log_{3} 8 = \\dfrac{\\log_{2} 8}{\\log_{2} 3}$"],
        explain: "$\\log_{3} 8 = \\dfrac{\\log_{2} 8}{\\log_{2} 3}$이라서 곱은 $\\log_{2} 3 \\times \\dfrac{\\log_{2} 8}{\\log_{2} 3} = \\log_{2} 8 = 3$이에요.",
      },
    },
    {
      id: "digits-2-50",
      title: "자릿수 세기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\log 2 = 0.3010$으로 할 때, $2^{50}$은 몇 자리 정수인가요?",
        answer: 16,
        hints: ["$\\log 2^{50} = 50 \\log 2$를 계산해요.", "$\\log N$의 정수 부분이 k이면 N은 $10^{k}$ 이상 $10^{k+1}$ 미만이에요."],
        explain: "$\\log 2^{50} = 50 \\times 0.3010 = 15.05$라서 $10^{15} < 2^{50} < 10^{16}$이에요. $10^{15}$은 16자리 수 중 가장 작은 수이니 $2^{50}$은 **16자리**예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "접은 횟수만큼 2를 곱하는 거였네. 512번이 아니라 10번!" },
        { who: "minseo", text: "그래서 $\\log_{2} 1024$가 10이구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "5번 더 접으면 $1024 \\times 32$배, 접은\u00a0횟수는 $10 + 5 = 15$번!" },
        { who: "pago", text: "두께의 배수는 곱해지고, 접은 횟수는 더해져요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2LogTableMultiply" },
    tex: "a^{x} = N \\iff x = \\log_{a} N",
    line: "로그는 밑을 몇 번 곱했는지 세는 수예요. 두 수를 곱하면 그 횟수끼리 더해져요.",
  },
};

export default lesson;
