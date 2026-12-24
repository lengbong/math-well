/**
 * 지수·로그 방정식과 부등식(고2 대수, 지수함수와 로그함수).
 * 그림 언어: 곡선과 가로선. 파란 곡선(지수·로그함수)과 주황 가로선 y = k가 만나는 초록 점의 x좌표 = 방정식의 해,
 * 곡선이 가로선보다 위(아래)인 x의 범위 = 부등식의 해(x축 위 띠). 내리막 곡선이면 '위'인 곳이 왼쪽으로 바뀐다.
 * 흐름: 같은 밑으로 맞추기 → 같은 밑이 안 되면 로그 → 지수부등식(밑 < 1이면 방향 바뀜) → 로그방정식(진수 조건) → 로그부등식
 * 위젯: H2ExpFnCrossing
 */
import type { Lesson } from "@/content/types";
import type { H2ExpFnCrossingState } from "@/widgets/H2ExpFnCrossing";

const crossing = (s: unknown): H2ExpFnCrossingState | null =>
  s && typeof s === "object" && "matches" in s && "solLo" in s && "side" in s ? (s as H2ExpFnCrossingState) : null;

const lesson: Lesson = {
  conceptId: "h2-exp-log-equation",

  hook: {
    title: "언제 8마리가 될까?",
    comic: [
      {
        scene: "lab",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "doyun" }],
        prop: { item: "clock", label: "1시간마다 2배" },
        lines: [
          { who: "harin", text: "이 세균은 1시간마다 2배로 늘어난대." },
          { who: "doyun", text: "한 마리가 8마리 되려면 몇 시간이 걸릴까?" },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "$2^{x} = 8$이니까 $8 \\div 2$. 4시간이지!" },
          { who: "doyun", text: "4시간이면 $2^{4} = 16$마리 아니야?" },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "thinking" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "pago", text: "8마리가 되는 때와 8마리보다 많은 때는 언제일까요?" },
        ],
      },
    ],
    md: `아래 파란 곡선은 $y = 2^x$, 주황 가로선은 $y = 8$이에요. 둘이 만나는 초록 점과, 곡선이 가로선보다 위인 곳을 찾아보세요.`,
    widget: { widget: "H2ExpFnCrossing", params: { a: 2, k: 8, view: [-2, 5, -1, 12] } },
  },

  steps: [
    {
      id: "same-base",
      title: "같은 밑으로 맞추기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnCrossing",
          params: { a: 4, k: 8, view: [-2, 3, -1, 12] },
          caption: "파란 곡선 y = 4ˣ과 주황 가로선 y = 8이 만나는 점의 x좌표를 읽어 보세요. 정수가 아니네요. 어떻게 계산으로 구할까요?",
        },
        {
          type: "text",
          md: "4와 8은 둘 다 2를 거듭 곱한 수예요. $4 = 2^2$, $8 = 2^3$이니 $4^x = (2^2)^x = 2^{2x}$이고, 방정식은 $2^{2x} = 2^3$이 돼요.\n\n$y = 2^x$는 오르기만 하는 곡선이라 높이가 같으면 $x$도 같아요. 그래서 지수끼리 같다고 놓으면 $2x = 3$, $x = \\frac{3}{2}$이에요. 그림의 초록 점과 꼭 맞아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "밑을 같게",
          md: "$a > 0$, $a \\ne 1$일 때 $a^{p} = a^{q} \\iff p = q$예요. 양변을 **같은 밑의 거듭제곱**으로 나타낸 뒤 지수를 비교해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "방정식 $9^x = 3^{x + 3}$의 해는 얼마일까요?",
            answer: 3,
            hints: ["$9 = 3^2$이에요. 왼쪽을 밑이 3인 거듭제곱으로 바꿔요.", "$3^{2x} = 3^{x + 3}$에서 지수를 비교해요."],
            explain: "$9^x = 3^{2x}$이니 $3^{2x} = 3^{x + 3}$, $2x = x + 3$, $x = 3$이에요. 확인: $9^3 = 729 = 3^6$이에요.",
          },
        },
      ],
    },
    {
      id: "use-log",
      title: "같은 밑이 안 되면",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnCrossing",
          params: { a: 2, k: 5, kSlider: true, kRange: [-1, 8, 0.5], view: [-3, 4, -2, 9] },
          caption: "가로선의 높이 k를 바꿔 보세요. k = 5일 때 만나는 점의 x좌표는 어떻게 적히나요? k가 0 이하이면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "5는 2의 거듭제곱으로 깔끔하게 나타나지 않아요. 그래도 곡선과 가로선은 분명히 한 점에서 만나요. 그 $x$좌표가 바로 '2를 몇 번 곱해야 5인가', 곧 $\\log_2 5 \\approx 2.32$예요.\n\n가로선을 $x$축 아래로 내리면 만나지 않아요. 지수함수의 값은 늘 양수라서 $2^x = 0$이나 $2^x = -1$은 해가 없어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$k > 0$이면 $a^x = k$의 해는 $x = \\log_a k$ 하나예요. $k \\le 0$이면 해가 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "방정식 $3^x = 7$의 해는 무엇일까요?",
            choices: ["$x = \\frac{7}{3}$", "$x = \\log_7 3$", "$x = \\log_3 7$", "해가 없어요"],
            answer: 2,
            hints: ["3을 몇 번 곱해야 7이 되는지가 답이에요.", "'$a$를 몇 번 곱해야 $b$'는 $\\log_a b$예요."],
            explain: "$3^x = 7$이면 로그의 뜻에 따라 $x = \\log_3 7$이에요. 3과 9 사이의 값이라 1과 2 사이의 수예요($\\approx 1.77$).",
          },
        },
      ],
    },
    {
      id: "exp-inequality",
      title: "지수부등식: 위에 있는 곳",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnCrossing",
          params: { a: 2, bases: [1 / 2, 2], k: 4, ineq: ">", view: [-4, 4, -1, 9] },
          caption: "초록 띠는 곡선이 가로선보다 위에 있는 x예요. 밑을 2에서 1/2로 바꾸면 띠는 어느 쪽으로 가나요?",
        },
        {
          type: "anim",
          anim: "H2ExpIneqFlip",
          caption: "곡선 $y = 2^{x}$를 $y$축 거울에 뒤집으면 $y = \\left(\\frac{1}{2}\\right)^{x}$예요. 가로선보다 위인 곳은 어디로 갈까요?",
        },
        {
          type: "check",
          key: "exp-inequality.see",
          question: {
            kind: "choice",
            prompt: "그림의 내리막 곡선 $y = \\left(\\frac{1}{2}\\right)^{x}$에서 가로선을 $y = 8$로 올려요. $\\left(\\frac{1}{2}\\right)^{x} > 8$의 해는 무엇일까요?",
            choices: ["$x > 3$", "$x < -3$", "$x > -3$", "$x < 3$"],
            answer: 1,
            hints: ["높이가 8인 점의 $x$좌표부터 찾아요. $\\left(\\frac{1}{2}\\right)^{x} = 8$", "내리막 곡선이 가로선보다 위인 곳은 만나는 점의 어느 쪽인가요?"],
            explain: "$\\left(\\frac{1}{2}\\right)^{-3} = 8$이라 만나는 점은 $x = -3$이에요. 내리막 곡선은 그 왼쪽이 더 높으니 $x < -3$이에요.",
          },
        },
        {
          type: "text",
          md: "$2^x > 4$는 '파란 곡선이 높이 4보다 위'인 $x$를 찾는 문제예요. 오르막이라 만나는 점 $x = 2$보다 **오른쪽**, 곧 $x > 2$예요. 식으로는 $2^x > 2^2$에서 지수를 비교해 $x > 2$예요.\n\n$\\left(\\frac{1}{2}\\right)^x > 4$는 내리막 곡선이라 위에 있는 곳이 만나는 점 $x = -2$보다 **왼쪽**이에요. 그래서 $x < -2$, 부등호 방향이 뒤집혀요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "밑이 1보다 작으면 방향이 바뀌어요",
          md: "$a > 1$이면 $a^{p} < a^{q} \\iff p < q$ (방향 그대로), $0 < a < 1$이면 $a^{p} < a^{q} \\iff p > q$ (방향 반대)예요. 밑을 같게 만든 뒤 **밑이 1보다 큰지 작은지** 꼭 확인해요.",
        },
        {
          type: "check",
          key: "exp-inequality.3",
          question: {
            kind: "choice",
            prompt: "부등식 $\\left(\\frac{1}{3}\\right)^x < 9$의 해는 무엇일까요?",
            choices: ["$x < -2$", "$x > -2$", "$x < 2$", "$x > 2$"],
            answer: 1,
            hints: ["$9 = \\left(\\frac{1}{3}\\right)^{-2}$이에요.", "밑 $\\frac{1}{3}$은 1보다 작아요. 부등호 방향은?"],
            explain: "$9 = \\left(\\frac{1}{3}\\right)^{-2}$이니 $\\left(\\frac{1}{3}\\right)^x < \\left(\\frac{1}{3}\\right)^{-2}$이에요. 밑이 1보다 작아 방향이 바뀌어 $x > -2$예요. 내리막 곡선이 높이 9보다 아래인 곳은 만나는 점의 오른쪽이에요.",
          },
        },
      ],
    },
    {
      id: "log-equation",
      title: "로그방정식: 정의역부터",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpFnCrossing",
          params: { kind: "log", a: 2, m: 1, k: 3, view: [-1, 11, -3, 5] },
          caption: "파란 곡선 y = log₂(x − 1)은 회색 점선 x = 1의 오른쪽에만 있어요. 가로선 y = 3과 만나는 점의 x좌표는?",
        },
        {
          type: "text",
          md: "$\\log_2(x - 1) = 3$은 '2를 3번 곱하면 $x - 1$'이라는 뜻이에요. 그래서 $x - 1 = 2^3 = 8$, $x = 9$예요.\n\n로그 안의 수(**진수**)는 양수여야 하니, 로그방정식은 먼저 $x - 1 > 0$처럼 **진수 조건**을 적어 두고 풀어요. 마지막에 나온 답이 이 조건을 만족하는지 확인해요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "가짜 해 조심",
          md: "$\\log_2 x + \\log_2(x - 2) = 3$을 $\\log_2 x(x - 2) = 3$으로 합치면 $x(x - 2) = 8$, $x = 4$ 또는 $x = -2$가 나와요. 그런데 진수 조건 $x > 0$, $x - 2 > 0$에서 $x > 2$라 **$x = 4$만** 해예요. 합친 식은 원래 식보다 넓은 범위에서 정의되기 때문이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "방정식 $\\log_3(x + 1) = 2$의 해는 얼마일까요?",
            answer: 8,
            hints: ["진수 조건: $x + 1 > 0$.", "$x + 1 = 3^2$이에요."],
            explain: "$x + 1 = 3^2 = 9$이니 $x = 8$이고, $x + 1 = 9 > 0$이라 조건도 맞아요.",
          },
        },
      ],
    },
    {
      id: "log-inequality",
      title: "로그부등식: 칠해 보기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "부등식 $\\log_2(x - 1) < 3$의 해를 칠해 보세요. ◆를 경계까지 끌고, 칠할 쪽을 고르면 돼요. 칠한 곳 위의 곡선이 모두 초록(참)이고, 참인 곳을 빠짐없이 칠해야 해요.",
            widget: "H2ExpFnCrossing",
            params: { kind: "log", a: 2, m: 1, k: 3, ineq: "<", answer: true, b: 0, side: "right", view: [-1, 11, -3, 5] },
            goal: (s) => {
              const c = crossing(s);
              return !!c && c.matches;
            },
            hints: ["곡선이 가로선 $y = 3$보다 아래인 곳은 만나는 점의 어느 쪽인가요?", "만나는 점은 $x = 9$예요. 왼쪽을 고르면 곡선이 없는 $x \\le 1$은 저절로 빠져요."],
            explain: "곡선이 높이 3보다 아래인 곳은 만나는 점 $x = 9$의 왼쪽인데, 곡선은 $x > 1$에만 있어요. 그래서 해는 $1 < x < 9$예요. 식으로는 진수 조건 $x > 1$과 $x - 1 < 2^3$을 함께 만족하는 범위예요.",
          },
        },
        {
          type: "text",
          md: "로그부등식은 두 조건이 함께 필요해요. 곡선이 있는 곳(**진수 조건** $x > 1$)과, 그중 가로선보다 아래인 곳($x - 1 < 8$)이에요. 둘의 공통부분이 $1 < x < 9$예요.\n\n밑이 1보다 작으면 내리막 곡선이라, 지수부등식처럼 부등호 방향이 바뀌어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 1$이면 $\\log_a p < \\log_a q \\iff 0 < p < q$, $0 < a < 1$이면 $\\log_a p < \\log_a q \\iff p > q > 0$이에요. **진수 조건과 함께** 풀어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "부등식 $\\log_{\\frac{1}{2}}(x - 2) > -1$의 해는 무엇일까요?",
            choices: ["$x > 4$", "$x < 4$", "$2 < x < 4$", "$x > 2$"],
            answer: 2,
            hints: ["$-1 = \\log_{\\frac{1}{2}} 2$예요.", "밑이 1보다 작아 방향이 바뀌고, 진수 조건 $x > 2$도 있어요."],
            explain: "$-1 = \\log_{\\frac{1}{2}} 2$이니 $\\log_{\\frac{1}{2}}(x - 2) > \\log_{\\frac{1}{2}} 2$예요. 밑이 1보다 작아 $x - 2 < 2$, 곧 $x < 4$이고, 진수 조건 $x > 2$와 합쳐 $2 < x < 4$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'얼마나 걸리나'를 묻는 문제가 대부분 지수방정식·부등식이에요. 해마다 5%씩 불어나는 예금이 2배가 되는 데 몇 년 걸리는지, 반감기가 5730년인 탄소-14가 처음의 $\\frac{1}{8}$로 줄었다면 몇 년이 지났는지($\\left(\\frac{1}{2}\\right)^t = \\frac{1}{8}$, 반감기 3번 = 약 17190년) 같은 질문이에요.",
        },
      ],
      children: [
        {
          id: "why-rule-72",
          question: "2배가 되는 기간을 어림하는 방법이 있어요?",
          answer: [
            {
              type: "text",
              md: "'72의 법칙'이라는 어림법이 있어요. 해마다 $r$%씩 불어나면 약 $\\frac{72}{r}$년 만에 2배가 돼요. 5%면 약 14.4년이에요. 정확히 풀면 $1.05^n = 2$에서 $n = \\frac{\\log 2}{\\log 1.05} \\approx 14.2$년이라 꽤 잘 맞아요.",
            },
          ],
          leadsTo: "h2-logarithm",
        },
      ],
    },
    {
      id: "why-flip",
      question: "밑이 1보다 작으면 왜 부등호 방향이 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "밑이 1보다 작으면 곡선이 **내리막**이에요. 오른쪽(큰 $x$)으로 갈수록 낮아지니, 더 높은 값은 더 왼쪽(작은 $x$)에 있어요. 예를 들어 $\\left(\\frac{1}{2}\\right)^1 = \\frac{1}{2}$이 $\\left(\\frac{1}{2}\\right)^3 = \\frac{1}{8}$보다 크지만, 지수는 $1 < 3$이에요.",
        },
      ],
      children: [
        {
          id: "why-flip-like-negative",
          question: "음수를 곱하면 부등호가 바뀌는 것과 비슷한 거예요?",
          answer: [
            {
              type: "text",
              md: "같은 원리예요. 일차부등식에서 양변에 $-1$을 곱하면 큰 수가 작은 수로 뒤집혀 부등호가 바뀌었죠. 내리막 함수를 거치는 것도 크기 순서를 뒤집는 일이라 부등호가 바뀌어요. 오르막 함수는 순서를 그대로 지켜요.",
            },
          ],
          leadsTo: "m2-linear-inequality",
        },
      ],
    },
    {
      id: "why-compare-exponent",
      question: "밑이 같으면 왜 지수끼리 같다고 해도 돼요?",
      answer: [
        {
          type: "text",
          md: "지수함수 $y = a^x$는 오르기만 하거나 내리기만 해요. 그래서 가로선 하나와 **딱 한 번** 만나요. $a^p$와 $a^q$의 높이가 같다면 그 높이에 있는 $x$는 하나뿐이니 $p = q$예요.",
        },
      ],
      children: [
        {
          id: "why-one-to-one",
          question: "가로선과 딱 한 번 만나는 게 왜 중요해요?",
          answer: [
            {
              type: "text",
              md: "그것이 일대일함수라는 뜻이에요. 다른 $x$는 늘 다른 $y$로 가니, $y$가 같으면 $x$도 같아요. $y = x^2$처럼 가로선과 두 번 만나는 함수는 $x^2 = 9$에서 $x = 3$만 말하면 $-3$을 빠뜨려요.",
            },
          ],
          leadsTo: "h1-function",
        },
      ],
    },
    {
      id: "why-check-domain",
      question: "로그방정식은 왜 답을 구한 뒤 다시 확인해요?",
      answer: [
        {
          type: "text",
          md: "로그는 진수가 양수일 때만 뜻이 있어요. 그런데 $\\log_a p + \\log_a q = \\log_a pq$처럼 식을 합치면 $p$, $q$가 둘 다 음수여도 $pq$는 양수가 되어 식이 살아나요. 합친 식은 원래 식보다 넓은 곳에서 정의되니, 원래 식에서는 안 되는 '가짜 해'가 섞일 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-log-product",
          question: "logₐp + logₐq = logₐpq는 왜 성립해요?",
          answer: [
            {
              type: "text",
              md: "$\\log_a p = m$, $\\log_a q = n$이면 $p = a^m$, $q = a^n$이라 $pq = a^{m + n}$이에요. 그러니 $\\log_a pq = m + n$이에요. 단, 처음부터 $p > 0$, $q > 0$일 때의 이야기예요.",
            },
          ],
          leadsTo: "h2-logarithm",
        },
      ],
    },
    {
      id: "why-substitute",
      question: "4ˣ − 6·2ˣ + 8 = 0 같은 식은 어떻게 풀어요?",
      answer: [
        {
          type: "text",
          md: "$4^x = (2^x)^2$이라, $2^x$를 한 덩어리 $t$로 보면 $t^2 - 6t + 8 = 0$, 이차방정식이 돼요. 이때 $t = 2^x > 0$이라는 조건을 꼭 붙여요. 지수함수의 값은 늘 양수이기 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-t-positive",
          question: "t > 0 조건을 빼먹으면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "$4^x - 2^x - 2 = 0$이면 $t^2 - t - 2 = (t - 2)(t + 1) = 0$에서 $t = 2$ 또는 $t = -1$이에요. 그런데 파란 곡선 $y = 2^x$는 $x$축 위에만 있어서 높이 $-1$인 가로선과 만나지 않아요. 그래서 $t = -1$은 버리고 $2^x = 2$, $x = 1$만 해예요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-same-base",
      title: "같은 밑으로",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "방정식 $2^{x + 1} = 16$의 해는 얼마일까요?",
        answer: 3,
        hints: ["16은 2를 몇 번 곱한 수인가요?", "$2^{x + 1} = 2^4$이에요."],
        explain: "$16 = 2^4$이니 $x + 1 = 4$, $x = 3$이에요.",
      },
    },
    {
      id: "paint-above-eight",
      title: "8보다 위인 곳",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "부등식 $2^x > 8$의 해를 칠해 보세요. ◆를 끌고 칠할 쪽을 골라요.",
        widget: "H2ExpFnCrossing",
        params: { a: 2, k: 8, ineq: ">", answer: true, b: 0, side: "right", view: [-2, 5, -1, 12] },
        goal: (s) => {
          const c = crossing(s);
          return !!c && c.matches;
        },
        hints: ["파란 곡선과 가로선이 만나는 점을 찾아요.", "오르막 곡선이라 만나는 점의 오른쪽이 더 높아요."],
        explain: "$2^x > 2^3$이고 밑 2가 1보다 크니 $x > 3$이에요. 그림에서도 만나는 점 $x = 3$의 오른쪽에서 곡선이 가로선보다 위예요.",
      },
    },
    {
      id: "paint-half-power",
      title: "내리막 곡선의 부등식",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "부등식 $\\left(\\frac{1}{2}\\right)^x < 4$의 해를 칠해 보세요.",
        widget: "H2ExpFnCrossing",
        params: { a: 1 / 2, k: 4, ineq: "<", answer: true, b: 0, side: "left", view: [-4, 4, -1, 9] },
        goal: (s) => {
          const c = crossing(s);
          return !!c && c.matches;
        },
        hints: ["$4 = \\left(\\frac{1}{2}\\right)^{-2}$이에요.", "내리막 곡선이 높이 4보다 아래인 곳은 만나는 점의 어느 쪽일까요?"],
        explain: "$\\left(\\frac{1}{2}\\right)^x < \\left(\\frac{1}{2}\\right)^{-2}$이고 밑이 1보다 작아 방향이 바뀌니 $x > -2$예요. 그림에서도 만나는 점 $x = -2$의 오른쪽에서 곡선이 가로선보다 아래예요.",
      },
    },
    {
      id: "log-fake-root",
      title: "가짜 해 걸러내기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "방정식 $\\log_2(x + 2) + \\log_2(x - 1) = 2$의 해는 얼마일까요?",
        answer: 2,
        hints: ["진수 조건: $x + 2 > 0$, $x - 1 > 0$이라 $x > 1$이에요.", "$(x + 2)(x - 1) = 2^2$을 풀고, 조건에 맞는 것만 남겨요."],
        explain: "$\\log_2(x + 2)(x - 1) = 2$에서 $(x + 2)(x - 1) = 4$, $x^2 + x - 6 = 0$, $(x + 3)(x - 2) = 0$이에요. $x = -3$은 진수 조건 $x > 1$에 맞지 않으니 해는 $x = 2$뿐이에요.",
      },
    },
    {
      id: "boss-substitute",
      title: "한 덩어리로 보기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "방정식 $4^x - 6 \\cdot 2^x + 8 = 0$의 모든 실근의 합은 얼마일까요?",
        answer: 3,
        hints: ["$2^x = t$ ($t > 0$)로 놓으면 $4^x = t^2$이에요.", "$t^2 - 6t + 8 = 0$에서 $t = 2$ 또는 $t = 4$예요."],
        explain: "$2^x = t$ ($t > 0$)라 하면 $t^2 - 6t + 8 = (t - 2)(t - 4) = 0$, $t = 2$ 또는 4예요. 둘 다 양수이니 $2^x = 2$에서 $x = 1$, $2^x = 4$에서 $x = 2$이고 합은 3이에요.",
      },
    },
    {
      id: "boss-double-money",
      title: "예금이 2배가 되는 해",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "해마다 5%씩 이자가 붙어(복리) 예금이 $1.05$배씩 늘어요. 처음 예금의 2배 이상이 되는 것은 최소 몇 년 뒤일까요? (단, $\\log 2 = 0.3010$, $\\log 1.05 = 0.0212$로 계산해요.)",
        answer: 15,
        unit: "년",
        hints: ["$n$년 뒤 예금은 처음의 $1.05^n$배예요. $1.05^n \\ge 2$를 풀어요.", "양변에 상용로그를 취하면 $n \\log 1.05 \\ge \\log 2$예요."],
        explain: "$1.05^n \\ge 2$의 양변에 상용로그를 취하면 $n \\times 0.0212 \\ge 0.3010$, $n \\ge 14.19\\cdots$이에요. $n$은 자연수이니 최소 15년이에요. (실제로 $1.05^{14} \\approx 1.98$, $1.05^{15} \\approx 2.08$이에요.)",
      },
    },
  ],

  outro: [
    {
      scene: "lab",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "2로 나누는 게 아니었네. $8 = 2^{3}$이니까 3시간!" },
        { who: "doyun", text: "많아지는 때는 곡선이 가로선보다 위로 올라간 쪽이야." },
      ],
    },
    {
      scene: "lab",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "답 하나가 아니라 범위로 나오는 게 부등식이구나." },
        { who: "pago", text: "만나는 점은 방정식, 위인\u00a0곳은 부등식의 해예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2ExpIneqFlip" },
    tex: "\\begin{gathered} a^{p} = a^{q} \\iff p = q \\\\ (a > 0,\\ a \\neq 1) \\end{gathered}",
    line: "밑을 같게 맞춰 지수끼리 비교해요. 밑이 1보다 작으면 부등호 방향이 바뀌고, 로그는 진수 조건부터 봐요.",
  },
};

export default lesson;
