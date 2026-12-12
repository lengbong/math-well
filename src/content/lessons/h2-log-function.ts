/**
 * 로그함수와 그 그래프(고2 대수, 지수함수와 로그함수).
 * 그림 언어: y = x 거울(주황 점선)에 지수함수(파랑)를 비추면 로그함수(초록). 파란 점 P(p, aᵖ) ↔ 초록 점 P′(aᵖ, p)
 * = "aᵖ에 닿으려면 a를 p번 곱한다". 고1 역함수의 거울과 같은 그림이다.
 * 흐름: 거꾸로 묻기(P′ 읽기) → 접어서 그래프 전체 → 밑 a에 따라 증가·감소 → 평행이동과 정의역
 * 위젯: H2ExpFnLogMirror
 */
import type { Lesson } from "@/content/types";
import type { H2ExpFnLogMirrorState } from "@/widgets/H2ExpFnLogMirror";

const mirror = (s: unknown): H2ExpFnLogMirrorState | null =>
  s && typeof s === "object" && "qx" in s && "folded" in s && "throughMarks" in s ? (s as H2ExpFnLogMirrorState) : null;

const lesson: Lesson = {
  conceptId: "h2-log-function",

  hook: {
    title: "몇 번 접어야 할까?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "3번 → 8겹" },
        lines: [
          { who: "doyun", text: "종이를 3번 접으면 $2^{3} = 8$겹이야." },
          { who: "minseo", text: "거꾸로, 겹 수를 넣으면 접은 횟수가 나오는 함수는 뭘까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "junho", text: "거꾸로니까 뒤집어서 $y = \\frac{1}{2^{x}}$이지!" },
          { who: "harin", text: "8을 넣으면 $\\frac{1}{256}$인데, 그게 접은 횟수야?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "neutral" }],
        lines: [{ who: "pago", text: "겹 수를 넣으면 접은 횟수가 나오는 그래프는 어떻게 생겼을까요?" }],
      },
    ],
    md: `아래 파란 점 P를 끌어 보세요. 거울에 비친 초록 점 P′이 무엇을 알려 주나요?`,
    widget: { widget: "H2ExpFnLogMirror", params: { a: 2, px: 3 } },
  },

  steps: [
    {
      id: "ask-backwards",
      title: "거꾸로 묻기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnLogMirror",
          params: { a: 2, px: 1 },
          caption: "파란 점 P를 곡선을 따라 끌어 보세요. P(3, 8)일 때 초록 점 P′의 좌표는 무엇이고, 그것은 무슨 뜻일까요?",
        },
        {
          type: "anim",
          anim: "H2LogMirrorSwap",
          caption: "접은 횟수와 겹 수의 표에서 두 칸을 맞바꿔요. 그래프의 점들이 어디로 옮겨 가는지 보세요.",
        },
        {
          type: "text",
          md: "P(3, 8)은 '2를 3번 곱하면 8'이라는 뜻이에요. 거울에 비친 P′(8, 3)은 좌표를 맞바꿔 **'8이 되려면 2를 3번 곱한다'**, 곧 $\\log_2 8 = 3$을 알려 줘요.\n\n$y = 2^x$는 오르기만 하는 함수라 높이 하나에 $x$가 딱 하나 있어요(일대일대응). 그래서 거꾸로 되돌리는 함수, 곧 **역함수**가 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "로그함수",
          md: "지수함수 $y = a^x$ ($a > 0$, $a \\ne 1$)의 역함수 $y = \\log_a x$를 $a$를 밑으로 하는 **로그함수**라고 해요. $y = \\log_a x \\iff x = a^y$예요.",
        },
        {
          type: "check",
          key: "ask-backwards.3",
          question: {
            kind: "numeric",
            prompt: "로그함수 $y = \\log_2 x$의 그래프가 점 $(16, k)$를 지나요. $k$의 값은 얼마일까요?",
            answer: 4,
            hints: ["16이 되려면 2를 몇 번 곱해야 할까요?", "$2^k = 16$이에요."],
            explain: "$k = \\log_2 16$이고 $2^4 = 16$이니 $k = 4$예요. 거울 건너편 $y = 2^x$에는 점 $(4, 16)$이 있어요.",
          },
        },
      ],
    },
    {
      id: "fold",
      title: "접어서 그래프 전체 보기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnLogMirror",
          params: { a: 2, px: 2, foldable: true },
          caption: "'접기'를 끝까지 밀어 보세요. 파란 곡선은 어디로 넘어가나요? 넘어간 곡선은 어느 직선에 다가가나요?",
        },
        {
          type: "text",
          md: "좌표평면을 거울 $y = x$를 따라 접으면 파란 $y = 2^x$ 전체가 초록 $y = \\log_2 x$로 넘어가요. 점 $(0, 1)$은 $(1, 0)$으로, 점근선 $x$축은 **$y$축**으로 넘어가요.\n\n지수함수의 높이는 늘 양수였어요. 그래서 거울 건너편의 로그함수에는 **양수만** 넣을 수 있어요. 0이나 음수가 되려면 2를 몇 번 곱해야 하는지 답이 없거든요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = logₐx의 그래프",
          md: "정의역은 양의 실수 전체 $\\{x \\mid x > 0\\}$, 치역은 실수 전체예요. 그래프는 늘 점 $(1, 0)$을 지나고, $y$축이 점근선이에요. $y = a^x$의 그래프와 직선 $y = x$에 대하여 대칭이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 로그함수 $y = \\log_3 x$의 그래프 위에 있는 점은 무엇일까요?",
            choices: ["$(0, 1)$", "$(3, 0)$", "$(9, 2)$", "$(2, 9)$"],
            answer: 2,
            hints: ["$y = 3^x$ 위의 점의 좌표를 맞바꾼 점을 찾아요.", "$3^2 = 9$예요."],
            explain: "$y = 3^x$ 위에 $(2, 9)$가 있으니 거울에 비친 $(9, 2)$가 $y = \\log_3 x$ 위에 있어요. 실제로 $\\log_3 9 = 2$예요. $(0, 1)$은 지수함수 쪽 점이고, 로그함수는 $(1, 0)$을 지나요.",
          },
        },
      ],
    },
    {
      id: "base-a",
      title: "밑 a에 따라",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnLogMirror",
          params: { a: 2, bases: [1 / 3, 1 / 2, 2, 3], exp: false, asymptote: true },
          caption: "밑 a를 바꿔 보세요. 그래프가 오르막일 때와 내리막일 때는 언제인가요? 모든 그래프가 지나는 점은?",
        },
        {
          type: "text",
          md: "$a > 1$이면 지수함수가 오르막이었으니 거울에 비친 로그함수도 **오르막**이에요. $0 < a < 1$이면 둘 다 **내리막**이에요.\n\n$a = 2$와 $a = \\frac{1}{2}$을 번갈아 보면 두 그래프가 $x$축을 사이에 두고 위아래로 뒤집혀 있어요. 밑이 무엇이든 $\\log_a 1 = 0$이라 모두 점 $(1, 0)$을 지나요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 1$이면 $y = \\log_a x$는 **증가함수**, $0 < a < 1$이면 **감소함수**예요. $y = \\log_a x$와 $y = \\log_{\\frac{1}{a}} x$의 그래프는 $x$축에 대하여 대칭이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 수 $A = \\log_2 3$, $B = \\log_2 5$, $C = \\log_{\\frac{1}{2}} 3$의 크기를 바르게 비교한 것은 무엇일까요?",
            choices: ["$A < B < C$", "$C < A < B$", "$C < B < A$", "$B < A < C$"],
            answer: 1,
            hints: ["밑이 2인 로그함수는 오르막이에요. 3과 5 중 어디가 높을까요?", "$\\log_{\\frac{1}{2}} 3$은 $\\log_2 3$을 $x$축에 뒤집은 값이에요. 양수일까요, 음수일까요?"],
            explain: "$y = \\log_2 x$는 증가함수라 $\\log_2 3 < \\log_2 5$이고 둘 다 양수예요. $\\log_{\\frac{1}{2}} 3 = -\\log_2 3 < 0$이에요. 그래서 $C < A < B$예요.",
          },
        },
      ],
    },
    {
      id: "translate",
      title: "옮기기와 정의역",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnLogMirror",
          params: { a: 2, shift: true, view: [-4, 8, -4, 6] },
          caption: "m과 n을 바꿔 보세요. 주황 점선(점근선)과 점 (1, 0)은 어디로 가나요? 정의역은 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: "$y = \\log_a(x - m) + n$은 $y = \\log_a x$를 $x$축 방향으로 $m$, $y$축 방향으로 $n$만큼 평행이동한 그래프예요. 점 $(1, 0)$은 $(1 + m, n)$으로, 점근선 $y$축($x = 0$)은 **$x = m$**으로 옮겨 가요.\n\n괄호 안 $x - m$이 양수여야 하니 정의역은 $x > m$이에요. 그래프는 주황 점선 오른쪽에만 있어요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "점근선은 세로선",
          md: "지수함수의 점근선은 가로선 $y = n$, 로그함수의 점근선은 **세로선 $x = m$**이에요. 거울에 비추면 가로선이 세로선이 되기 때문이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $y = \\log_3(x + 2) + 1$의 그래프의 점근선이 직선 $x = p$이고, 그래프가 점 $(7, q)$를 지나요. $p + q$의 값은 얼마일까요?",
            answer: 1,
            hints: ["$x + 2 = x - (-2)$이니 $x$축 방향으로 $-2$만큼 옮긴 것이에요.", "$q = \\log_3 9 + 1$이에요."],
            explain: "점근선은 $x = -2$라 $p = -2$, $q = \\log_3(7 + 2) + 1 = 2 + 1 = 3$이에요. $p + q = 1$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "로그함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "범위가 아주 넓은 양을 다룰 때 써요. 소리의 세기는 겨우 들리는 가장 작은 소리와 가까이서 듣는 제트 엔진 소리가 1조 배 넘게 차이 나서, 세기가 10배가 될 때마다 10데시벨씩 올리는 로그 눈금을 써요. 지진 규모, 산성도(pH)도 로그 눈금이에요. 곱셈으로 커지는 것을 덧셈으로 커지는 눈금에 담는 거예요.",
        },
      ],
      children: [
        {
          id: "why-earthquake",
          question: "지진 규모가 1 크면 에너지는 얼마나 커요?",
          answer: [
            {
              type: "text",
              md: "규모가 1 커지면 지진의 에너지는 약 32배($10^{1.5} \\approx 31.6$배)가 돼요. 규모 7은 규모 5보다 약 1000배($10^3$배) 큰 에너지예요. 눈금은 2 차이인데 실제로는 1000배라서 로그로 나타내는 거예요.",
            },
          ],
          leadsTo: "h2-logarithm",
        },
      ],
    },
    {
      id: "why-positive-domain",
      question: "로그함수에는 왜 양수만 넣을 수 있어요?",
      answer: [
        {
          type: "text",
          md: "$\\log_a x$는 '$a$를 몇 번 곱해야 $x$가 되나'예요. 그런데 양수 $a$를 몇 번 곱하든, 반으로 몇 번 나누든 늘 양수예요. 그래서 0이나 음수는 아무리 해도 만들 수 없고, 답이 없어요. 그림으로는 지수함수 그래프가 $x$축 위에만 있어서, 거울에 비친 로그함수는 $y$축 오른쪽에만 있어요.",
        },
      ],
      children: [
        {
          id: "why-log-zero",
          question: "log₂0은 아주 작은 음수 아니에요?",
          answer: [
            {
              type: "text",
              md: "$x$가 0에 가까워질수록 $\\log_2 x$는 $-10$, $-20$처럼 한없이 작아져요($2^{-10} = \\frac{1}{1024}$). 하지만 어떤 수도 '딱 0'이 되지는 않아서 $\\log_2 0$이라는 값은 없어요. 그래프는 $y$축에 끝없이 다가가기만 해요.",
            },
          ],
          leadsTo: "h2-exponential-function",
        },
      ],
    },
    {
      id: "why-mirror",
      question: "로그함수와 지수함수는 왜 y = x에 대하여 대칭이에요?",
      answer: [
        {
          type: "text",
          md: "서로 역함수이기 때문이에요. $y = 2^x$ 위에 $(3, 8)$이 있으면 $\\log_2 8 = 3$이니 $y = \\log_2 x$ 위에 $(8, 3)$이 있어요. 좌표를 맞바꾼 두 점은 늘 직선 $y = x$를 거울로 마주 봐요.",
        },
      ],
      children: [
        {
          id: "why-inverse-swap",
          question: "역함수는 왜 좌표를 맞바꾼 점이 돼요?",
          answer: [
            {
              type: "text",
              md: "역함수는 나온 값을 넣으면 처음 값을 돌려주는 함수예요. $f(3) = 8$이면 $f^{-1}(8) = 3$이라, 원래 그래프의 점 $(3, 8)$이 역함수에서는 $(8, 3)$이 돼요. 고1 역함수에서 본 '화살표 뒤집기'와 같아요.",
            },
          ],
          leadsTo: "h1-inverse-function",
        },
      ],
    },
    {
      id: "why-slow",
      question: "로그함수는 왜 그렇게 천천히 커져요?",
      answer: [
        {
          type: "text",
          md: "$y = \\log_2 x$에서 높이를 1 올리려면 $x$가 **2배**가 되어야 해요. 높이 10은 $x = 1024$, 높이 20은 $x$가 약 100만이에요. 지수함수가 빨리 커지는 만큼, 거꾸로 본 로그함수는 천천히 커져요.",
        },
      ],
      children: [
        {
          id: "why-double-plus-one",
          question: "x가 2배가 되면 왜 높이가 딱 1 올라가요?",
          answer: [
            {
              type: "text",
              md: "로그의 성질 $\\log_2 (2x) = \\log_2 2 + \\log_2 x = 1 + \\log_2 x$ 때문이에요. 곱셈이 덧셈으로 바뀌는 로그의 성질이 그래프에서는 '2배 가면 1 오르기'로 보여요.",
            },
          ],
          leadsTo: "h2-logarithm",
        },
      ],
    },
    {
      id: "why-x-axis-mirror",
      question: "y = log₁/₂x는 왜 y = log₂x와 x축에 대하여 대칭이에요?",
      answer: [
        {
          type: "text",
          md: "$\\left(\\frac{1}{2}\\right)^y = 2^{-y}$이에요. $\\frac{1}{2}$을 $k$번 곱해 $x$가 되면, 2는 $-k$번 곱해야 $x$가 돼요. 그래서 $\\log_{\\frac{1}{2}} x = -\\log_2 x$이고, 높이가 정확히 반대라 $x$축 위아래로 뒤집힌 그래프예요.",
        },
      ],
      children: [
        {
          id: "why-x-axis-example",
          question: "숫자로 확인해 볼 수 있어요?",
          answer: [
            {
              type: "text",
              md: "$x = 8$이면 $\\log_2 8 = 3$이에요. $\\left(\\frac{1}{2}\\right)^{-3} = 2^3 = 8$이니 $\\log_{\\frac{1}{2}} 8 = -3$이에요. 높이 3과 $-3$, $x$축을 사이에 두고 꼭 마주 봐요. 밑의 변환으로 보아도 $\\log_{\\frac{1}{2}} 8 = \\frac{\\log_2 8}{\\log_2 \\frac{1}{2}} = \\frac{3}{-1}$이에요.",
            },
          ],
          leadsTo: "h2-logarithm",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-pass-point",
      title: "지나는 점 찾기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "로그함수 $y = \\log_3 x$의 그래프가 점 $(k, 2)$를 지나요. $k$의 값은 얼마일까요?",
        answer: 9,
        hints: ["$\\log_3 k = 2$는 3을 2번 곱하면 $k$라는 뜻이에요."],
        explain: "$\\log_3 k = 2$이면 $k = 3^2 = 9$예요. 거울 건너편 $y = 3^x$에는 $(2, 9)$가 있어요.",
      },
    },
    {
      id: "mirror-eight",
      title: "8겹이 되려면",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "파란 점 P를 끌어, 거울에 비친 초록 점 P′의 $x$좌표가 **8**이 되게 해 보세요. 그때 P′은 $\\log_2 8$이 얼마라고 알려 주나요?",
        widget: "H2ExpFnLogMirror",
        params: { a: 2, px: 1 },
        goal: (s) => {
          const m = mirror(s);
          return !!m && m.qx === 8 && m.qy === 3;
        },
        hints: ["P′의 $x$좌표는 P의 $y$좌표(높이)예요.", "파란 곡선의 높이가 8인 곳까지 P를 끌어요."],
        explain: "P(3, 8)일 때 P′(8, 3)이에요. 2를 3번 곱하면 8이니 $\\log_2 8 = 3$이에요.",
      },
    },
    {
      id: "not-true",
      title: "틀린 설명 찾기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "함수 $y = \\log_2(x - 1) + 3$에 대한 설명으로 **옳지 않은** 것은 무엇일까요?",
        choices: ["정의역은 $\\{x \\mid x > 1\\}$이에요.", "점근선은 직선 $x = 1$이에요.", "그래프는 점 $(2, 3)$을 지나요.", "치역은 $\\{y \\mid y > 3\\}$이에요."],
        answer: 3,
        hints: ["$y = \\log_2 x$를 오른쪽으로 1, 위로 3 옮긴 그래프예요.", "로그함수의 치역은 옮겨도 늘 실수 전체예요."],
        explain: "$x - 1 > 0$이라 정의역은 $x > 1$, 점근선은 $x = 1$, $x = 2$에서 $\\log_2 1 + 3 = 3$이에요. 그러나 로그함수는 위아래로 끝없이 뻗으니 치역은 **실수 전체**예요. '$y > 3$'은 지수함수와 헷갈린 것이에요.",
      },
    },
    {
      id: "shift-to-rings",
      title: "두 고리를 지나는 로그함수",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = \\log_2(x - m) + n$의 그래프가 초록 점 $(-1, 1)$, $(2, 3)$을 모두 지나게 $m$과 $n$을 정해 보세요.",
        widget: "H2ExpFnLogMirror",
        params: { a: 2, shift: true, marks: [[-1, 1], [2, 3]], view: [-4, 6, -3, 6] },
        goal: (s) => {
          const m = mirror(s);
          return !!m && m.throughMarks;
        },
        hints: ["높이가 2 올라가려면 점근선에서 잰 거리가 $2 \\times 2 = 4$배가 되어야 해요.", "$2 - m = 4(-1 - m)$을 풀어요."],
        explain: "높이 차 2는 점근선에서 잰 거리가 4배라는 뜻이라 $2 - m = 4(-1 - m)$, $m = -2$예요. 그러면 $(-1, 1)$은 점근선 $x = -2$에서 1만큼 떨어져 $\\log_2 1 + n = 1$, $n = 1$이에요. $y = \\log_2(x + 2) + 1$이에요.",
      },
    },
    {
      id: "inverse-formula",
      title: "역함수의 식",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = 2^{x - 1} + 3$의 역함수가 $g(x) = \\log_2(x - a) + b$일 때, 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: 4,
        hints: ["$y = 2^{x - 1} + 3$을 $x$에 대하여 풀어요. 먼저 $y - 3 = 2^{x - 1}$이에요.", "$x - 1 = \\log_2(y - 3)$이에요. 이제 $x$와 $y$를 바꿔요."],
        explain: "$y - 3 = 2^{x - 1}$에서 $x = \\log_2(y - 3) + 1$이고, $x$와 $y$를 바꾸면 $g(x) = \\log_2(x - 3) + 1$이에요. $a = 3$, $b = 1$이라 $a + b = 4$예요. 점근선도 $y = 3$에서 $x = 3$으로 거울에 비쳐 넘어갔어요.",
      },
    },
    {
      id: "boss-max",
      title: "속이 가장 작을 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $y = \\log_{\\frac{1}{2}}(x^2 - 4x + 12)$의 최댓값은 얼마일까요?",
        answer: -3,
        hints: ["밑이 $\\frac{1}{2}$이라 감소함수예요. 괄호 안이 가장 작을 때 $y$가 가장 커요.", "$x^2 - 4x + 12 = (x - 2)^2 + 8$이에요."],
        explain: "$x^2 - 4x + 12 = (x - 2)^2 + 8 \\ge 8$이고, 감소함수라 괄호 안이 최소인 8일 때 $y$가 최대예요. 최댓값은 $\\log_{\\frac{1}{2}} 8 = -3$이에요($\\left(\\frac{1}{2}\\right)^{-3} = 8$).",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "뒤집는 게 아니라 거울에 비춘 $y = \\log_{2} x$였어!" },
        { who: "minseo", text: "8을 넣으면 $\\log_{2} 8 = 3$, 3번 접으면 돼." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "1024겹이면 $\\log_{2} 1024$, 10번이네." },
        { who: "pago", text: "좌표를 맞바꾸면 역함수, 그게 로그함수예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2LogMirrorSwap" },
    tex: "y = \\log_{a} x \\iff x = a^{y}",
    line: "로그함수는 지수함수의 역함수예요. 그래프는 지수함수를 거울 y = x에 비춘 모양이에요.",
  },
};

export default lesson;
