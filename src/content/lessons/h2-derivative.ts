/**
 * 도함수와 다항함수의 미분법(고2 미적분I, 미분).
 * 그림 언어: "기울기를 모아 그린 그래프". 위 그림의 곡선 위 점 P에서 접선(주황)의 기울기를 아래 그림에 점 (x, 기울기)로 찍어 모으면
 * 점들이 도함수의 그래프를 그린다. 곱의 미분은 직사각형 넓이가 늘어나는 두 띠(초록·보라)와 귀퉁이(주황)로 본다.
 * 흐름: 기울기 모으기 = 도함수 → xⁿ의 미분 → 상수배·합·차 → 곱의 미분 → 도함수의 그래프 읽기
 * 위젯: H2LimitSlopeTracer, H2LimitProductArea
 */
import type { Lesson } from "@/content/types";
import type { H2LimitSlopeTracerState } from "@/widgets/H2LimitSlopeTracer";

const tr = (s: unknown): H2LimitSlopeTracerState | null =>
  s && typeof s === "object" && "matches" in s && "visited" in s ? (s as H2LimitSlopeTracerState) : null;

const lesson: Lesson = {
  conceptId: "h2-derivative",

  hook: {
    title: "모든 순간의 속도계 기록",
    comic: [
      {
        scene: "classroom",
        narration: "$y = x^2$ 위의 점마다 기울기 구하기",
        actors: [{ who: "minseo", mood: "worried", pose: "think" }, { who: "doyun", mood: "happy", pose: "cheer" }],
        prop: { item: "paper", label: "$f'(1) = 2$, $f'(2) = 4$" },
        lines: [
          { who: "minseo", text: "$x = 1$에서 $2$, $x = 2$에서 $4$… 점마다 극한을 또 계산해야 해?" },
          { who: "doyun", text: "속도계 기록처럼 한\u00a0장에 모아 그리자. 포물선의 기울기니까 또 포물선이겠지!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "happy" }],
        lines: [
          { who: "harin", text: "근데 왼쪽은 내리막이잖아. 거기 기울기는 어디에 찍지?" },
          { who: "pago", text: "기울기를 점으로 모으면 어떤 그래프가 생길까요?" },
        ],
      },
    ],
    md: "위 그림의 점 P를 왼쪽에서 오른쪽으로 옮기며, 아래 그림에 쌓이는 주황 점들이 어떤 모양을 만드는지 보세요.",
    widget: { widget: "H2LimitSlopeTracer", params: { fn: "sq", reveal: false } },
  },

  steps: [
    {
      id: "collect-slopes",
      title: "기울기를 점으로 모으기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSlopeTracer",
          params: { fn: "sq" },
          caption: "P를 x = −2.5부터 2.5까지 옮겨 보세요. 아래 주황 점들은 어떤 그래프 위에 늘어서나요? 다 모으면 '도함수 그래프 다 보기'를 켜 보세요.",
        },
        {
          type: "text",
          md: "$y = x^2$에서 $x = 1$이면 접선의 기울기는 2, $x = 2$이면 4, $x = -1$이면 −2예요. 이 점들 $(1, 2)$, $(2, 4)$, $(-1, -2)$는 모두 **직선 $y = 2x$** 위에 있어요.\n\n'$x$를 넣으면 그 점에서의 접선의 기울기가 나오는' 새 함수가 생긴 거예요. 이 함수를 **도함수**라 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "도함수",
          md: "함수 $f(x)$의 각 $x$에 미분계수 $f'(x)$를 대응시킨 함수를 $f(x)$의 **도함수**라 하고, $f'(x)$, $y'$, $\\frac{dy}{dx}$, $\\frac{d}{dx}f(x)$로 나타내요. 도함수를 구하는 것을 **미분한다**고 해요.",
        },
        { type: "math", tex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}" },
        {
          type: "reveal",
          label: "식으로 확인: y = x²의 도함수",
          blocks: [
            { type: "math", tex: "\\frac{(x + h)^2 - x^2}{h} = \\frac{2xh + h^2}{h}" },
            { type: "math", tex: "= 2x + h \\to 2x" },
            { type: "text", md: "그래서 $(x^2)' = 2x$예요. 아래 그림의 점들이 놓인 직선과 같아요." },
          ],
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^2$일 때 도함수 $f'(x) = 2x$를 이용하면 $f'(3)$의 값은 얼마일까요?",
            answer: 6,
            hints: ["$2x$에 $x = 3$을 넣어요."],
            explain: "$f'(3) = 2 \\times 3 = 6$이에요. 극한을 다시 계산하지 않고도 바로 나와요. 이것이 도함수의 힘이에요.",
          },
        },
      ],
    },
    {
      id: "power-rule",
      title: "xⁿ의 미분",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSlopeTracer",
          params: { fn: "cube", guess: true, reveal: false },
          caption: "이번엔 y = x³이에요. P를 옮겨 주황 점을 모은 뒤, c, n, d를 바꿔 보라 곡선이 점들을 모두 지나게 해 보세요.",
        },
        {
          type: "anim",
          anim: "H2DerivPowerSlabs",
          caption: "정사각형과 정육면체가 $h$만큼 자랄 때 어떤 조각이 몇 개 붙는지 세어 보세요.",
        },
        {
          type: "check",
          key: "power-rule.see",
          question: {
            kind: "choice",
            prompt: "한 변이 $x$인 정육면체가 이번에는 **오른쪽과 위로만** $h$만큼 자라요. 앞쪽으로는 자라지 않아요. 늘어난 부피를 $h$로 나누고 $h$를 0에 다가가게 하면 무엇이 남을까요?",
            choices: ["$x^2$", "$2x$", "$3x^2$", "$2x^2$"],
            answer: 3,
            hints: ["그림의 판 1, 2, 3 가운데 붙지 않는 것은 어느 것인가요?", "$h$를 줄이면 막대는 사라지고 넓은 판만 남아요. 판은 몇 장인가요?"],
            explain: "오른쪽과 위에 $x^2h$짜리 판이 1장씩, 모두 2장 붙고 그 사이에 막대 $xh^2$이 하나 생겨요. $h$로 나누면 $2x^2 + xh$이고, $h$가 0에 다가가면 $2x^2$만 남아요. 앞쪽으로도 자라야 판이 3장이 돼요.",
          },
        },
        {
          type: "text",
          md: "위의 위젯으로 돌아가 봐요. $y = x^3$의 기울기 점들은 포물선 모양이고, 보라 곡선을 $3x^2$으로 맞추면 모든 점을 지나요. 지금까지 찾은 것을 나란히 놓아 볼까요?\n\n$x$ → 1, $x^2$ → $2x$, $x^3$ → $3x^2$\n\n**지수가 앞으로 내려오고, 지수는 1 줄어요.**",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n$이 양의 정수일 때 $(x^n)' = nx^{n-1}$이에요. 상수함수는 그래프가 가로로 누운 직선이라 기울기가 늘 0이니 $(c)' = 0$이에요.",
        },
        {
          type: "check",
          key: "power-rule.3",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^4$일 때 $f'(2)$의 값은 얼마일까요?",
            answer: 32,
            hints: ["$(x^4)' = 4x^3$이에요."],
            explain: "$f'(x) = 4x^3$이니 $f'(2) = 4 \\times 8 = 32$예요.",
          },
        },
      ],
    },
    {
      id: "sum-rule",
      title: "상수배, 합과 차",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSlopeTracer",
          params: { fn: "quad", guess: true, reveal: false },
          caption: "y = x² − 4x + 3의 기울기 점을 모으고, 보라 곡선을 맞춰 보세요. +3은 기울기에 영향을 주나요?",
        },
        {
          type: "text",
          md: "점들은 직선 $y = 2x - 4$ 위에 있어요. $x^2$의 도함수 $2x$와 $-4x$의 도함수 $-4$를 **따로 구해 더한 것**과 같아요.\n\n끝의 $+3$은 사라졌어요. 그래프를 위로 3만큼 올려도 각 점의 가파른 정도는 그대로이기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "- $\\{cf(x)\\}' = cf'(x)$ ($c$는 상수)\n- $\\{f(x) \\pm g(x)\\}' = f'(x) \\pm g'(x)$\n\n그래서 다항함수는 **항마다 미분해서** 더해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 2x^3 - 5x^2 + 7$일 때 $f'(1)$의 값은 얼마일까요?",
            answer: -4,
            hints: ["항마다 미분하면 $f'(x) = 6x^2 - 10x$예요. 7은 어디로 갔나요?"],
            explain: "$f'(x) = 2 \\times 3x^2 - 5 \\times 2x + 0 = 6x^2 - 10x$이니 $f'(1) = 6 - 10 = -4$예요.",
          },
        },
      ],
    },
    {
      id: "product-rule",
      title: "곱의 미분: 넓이로 보기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitProductArea",
          params: { pair: "sq" },
          caption: "가로도 x, 세로도 x인 정사각형이에요. h를 줄이면 초록 띠, 보라 띠, 주황 귀퉁이를 h로 나눈 값은 각각 어디로 가나요?",
        },
        {
          type: "text",
          md: "가로 $f(x)$, 세로 $g(x)$인 직사각형의 넓이가 $f(x)g(x)$예요. $x$가 $h$만큼 늘면 넓이는 **초록 띠**(늘어난 가로 $\\Delta f$ × 세로 $g$), **보라 띠**(가로 $f$ × 늘어난 세로 $\\Delta g$), **주황 귀퉁이**($\\Delta f \\times \\Delta g$)만큼 늘어요.\n\n$h$로 나누고 $h$를 줄이면 초록 띠는 $f'g$로, 보라 띠는 $fg'$로 가는데, 귀퉁이는 **0으로 사라져요.** 귀퉁이는 작은 것끼리 곱한 것이라 훨씬 빨리 작아지거든요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "곱의 미분법",
          md: "$\\{f(x)g(x)\\}' = f'(x)g(x) + f(x)g'(x)$\n\n예: $x \\cdot x$이면 $1 \\cdot x + x \\cdot 1 = 2x$로, $(x^2)' = 2x$와 같아요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "곱의 미분은 $f'(x)g'(x)$가 **아니에요.** $x \\cdot x$에 그렇게 하면 $1 \\times 1 = 1$이 되어 $2x$와 달라요. 넓이 그림에서 띠가 **두 개** 생기는 것을 기억하세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = (x + 1)(2x)$일 때 곱의 미분법으로 $f'(1)$의 값을 구해 보세요.",
            answer: 6,
            hints: ["$(x + 1)' = 1$, $(2x)' = 2$예요.", "$f'(x) = 1 \\times 2x + (x + 1) \\times 2$예요."],
            explain: "$f'(x) = 1 \\cdot 2x + (x + 1) \\cdot 2 = 4x + 2$이니 $f'(1) = 6$이에요. 전개한 $2x^2 + 2x$를 미분해도 $4x + 2$로 같아요.",
          },
        },
      ],
    },
    {
      id: "read-derivative",
      title: "도함수의 그래프 읽기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitSlopeTracer",
          params: { fn: "cubic" },
          caption: "y = x³ − 3x에서 P를 옮겨 보세요. 접선이 가로로 눕는 곳에서 아래 점은 어디에 있나요? 그래프가 내려가는 곳에서는요?",
        },
        {
          type: "text",
          md: "$f(x) = x^3 - 3x$를 미분하면 $f'(x) = 3x^2 - 3$이에요. $x = -1$과 $x = 1$에서 $f'(x) = 0$이라 접선이 **가로로 누워요.** 언덕 꼭대기와 골짜기 바닥이에요.\n\n$-1 < x < 1$에서는 아래 점들이 $x$축 **아래**($f'(x) < 0$)에 있고, 위 그래프는 **내려가요.** 그 밖에서는 $f'(x) > 0$이고 그래프가 올라가요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "도함수의 그래프는 원래 함수의 '오르막·내리막 지도'예요. $f'(x) > 0$이면 오르막, $f'(x) < 0$이면 내리막, $f'(x) = 0$이면 접선이 가로로 누운 곳이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "같은 방법으로 $f(x) = x^3 - 12x$의 그래프에서 접선의 기울기가 0인 점의 $x$좌표를 모두 고르면 무엇일까요?",
            choices: ["$x = 0$", "$x = 2$", "$x = -2$, $x = 2$", "$x = -2\\sqrt{3}$, $x = 0$, $x = 2\\sqrt{3}$"],
            answer: 2,
            hints: ["먼저 미분해요. $f'(x) = 3x^2 - 12$예요.", "$3x^2 - 12 = 0$을 풀어요."],
            explain: "$f'(x) = 3x^2 - 12 = 0$에서 $x^2 = 4$, $x = \\pm 2$예요. $x = 0$, $\\pm 2\\sqrt{3}$은 그래프가 $x$축과 만나는 곳($f(x) = 0$)이지 접선이 눕는 곳이 아니에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "도함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "식 하나로 **모든 점의 기울기**를 바로 구할 수 있어요. 위치를 미분하면 속도, 속도를 미분하면 가속도가 나와요. 다음 단원에서는 도함수의 부호로 그래프를 그리고, 최댓값·최솟값을 찾고, 접선의 방정식을 세워요.",
        },
      ],
      children: [
        {
          id: "why-coef-vs-func",
          question: "미분계수랑 도함수는 뭐가 달라요?",
          answer: [
            {
              type: "text",
              md: "미분계수 $f'(2) = 4$는 한 점에서의 기울기, 곧 **수 하나**예요. 도함수 $f'(x) = 2x$는 모든 $x$에 그 점의 기울기를 대응시킨 **함수**예요. 도함수에 $x = 2$를 넣으면 미분계수가 나와요.",
            },
          ],
          leadsTo: "h2-derivative-coefficient",
        },
      ],
    },
    {
      id: "why-power-down",
      question: "xⁿ을 미분하면 왜 지수가 앞으로 내려와요?",
      answer: [
        {
          type: "text",
          md: "$(x + h)^3 = x^3 + 3x^2h + 3xh^2 + h^3$이에요. $x^3$을 빼고 $h$로 나누면 $3x^2 + 3xh + h^2$, $h \\to 0$이면 $3x^2$만 남아요. 일반적으로 $(x + h)^n$을 전개하면 $h$가 하나 붙은 항이 $n$개 있어서 $nx^{n-1}h$가 되고, 나머지는 $h^2$ 이상이라 사라져요.",
        },
      ],
      children: [
        {
          id: "why-expand-cube",
          question: "(x + h)³은 어떻게 전개해요?",
          answer: [
            {
              type: "text",
              md: "$(x + h)^3 = (x + h)(x + h)^2 = (x + h)(x^2 + 2xh + h^2)$을 하나씩 곱해 정리하면 $x^3 + 3x^2h + 3xh^2 + h^3$이에요. 곱셈 공식 $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$이에요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
    {
      id: "why-constant-zero",
      question: "상수는 왜 미분하면 0이에요?",
      answer: [
        {
          type: "text",
          md: "$y = 3$의 그래프는 가로로 누운 직선이라 어디서나 기울기가 0이에요. 식으로도 $\\frac{3 - 3}{h} = 0$이에요. 그래서 $x^2 + 3$의 그래프는 $x^2$을 위로 올린 것일 뿐, 각 점의 가파른 정도는 똑같아요.",
        },
      ],
      children: [
        {
          id: "why-horizontal",
          question: "y = 3의 그래프는 왜 가로로 누운 직선이에요?",
          answer: [
            {
              type: "text",
              md: "$x$가 무엇이든 $y$가 늘 3이라, $(0, 3)$, $(1, 3)$, $(5, 3)$처럼 높이가 같은 점들이 이어져요. 일차함수 $y = ax + b$에서 기울기 $a = 0$인 경우예요.",
            },
          ],
          leadsTo: "m2-linear-function-graph",
        },
      ],
    },
    {
      id: "why-product-not",
      question: "곱의 미분은 왜 f′g′가 아니에요?",
      answer: [
        {
          type: "text",
          md: "넓이 그림을 떠올려 봐요. 가로와 세로가 **함께** 늘면 넓이는 오른쪽 띠(가로가 늘어난 몫)와 위쪽 띠(세로가 늘어난 몫) 두 곳에서 늘어요. $f'g'$는 귀퉁이 조각에 해당하는데, 이것은 $h$를 줄이면 사라지는 부분이에요.",
        },
      ],
      children: [
        {
          id: "why-corner-vanish",
          question: "귀퉁이 조각은 왜 버려도 돼요?",
          answer: [
            {
              type: "text",
              md: "귀퉁이 넓이는 $\\Delta f \\times \\Delta g$이고, 둘 다 $h$ 정도로 작아요. $h$로 나누어도 $\\frac{\\Delta f}{h} \\times \\Delta g$는 $f'(x) \\times 0 = 0$으로 가요. 위젯에서 주황 귀퉁이 값이 0에 다가가던 것이 이것이에요. 극한에서 0으로 가는 양이라 사라져요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cube-at-2",
      title: "x³의 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^3$일 때 $f'(2)$의 값은 얼마일까요?",
        answer: 12,
        hints: ["$(x^3)' = 3x^2$이에요."],
        explain: "$f'(x) = 3x^2$이니 $f'(2) = 3 \\times 4 = 12$예요.",
      },
    },
    {
      id: "differentiate-quad",
      title: "항마다 미분하기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$f(x) = 4x^2 - 3x + 5$의 도함수는 무엇일까요?",
        choices: ["$8x - 3$", "$4x - 3$", "$8x - 3 + 5$", "$8x^2 - 3$"],
        answer: 0,
        hints: ["$(4x^2)' = 4 \\times 2x$, $(3x)' = 3$, $(5)' = 0$이에요."],
        explain: "$f'(x) = 4 \\times 2x - 3 + 0 = 8x - 3$이에요. 상수 5는 미분하면 0이에요.",
      },
    },
    {
      id: "fit-derivative",
      title: "도함수의 식 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = x^3 - 3x$ 위의 점 P를 옮겨 기울기 점을 모으고, 보라 곡선 $y = cx^n + d$가 그 점들을 **모두** 지나게 c, n, d를 맞춰 보세요.",
        widget: "H2LimitSlopeTracer",
        params: { fn: "cubic", guess: true, reveal: false },
        goal: (s) => {
          const m = tr(s);
          return !!m && m.fn === "cubic" && m.matches;
        },
        hints: ["$x^3$의 도함수와 $-3x$의 도함수를 따로 구해 더해요.", "아래 그림에서 $x = 0$일 때의 기울기가 $d$예요."],
        explain: "$(x^3)' = 3x^2$, $(-3x)' = -3$이니 도함수는 $3x^2 - 3$이에요. $c = 3$, $n = 2$, $d = -3$이면 보라 곡선이 모든 점을 지나요.",
      },
    },
    {
      id: "product-value",
      title: "곱의 미분",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$f(x) = (x + 1)(x^2 - 2)$일 때 $f'(1)$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$f'(x) = 1 \\cdot (x^2 - 2) + (x + 1) \\cdot 2x$예요."],
        explain: "곱의 미분법으로 $f'(x) = (x^2 - 2) + (x + 1) \\cdot 2x$이고, $f'(1) = (1 - 2) + 2 \\times 2 = 3$이에요. 전개해 $x^3 + x^2 - 2x - 2$를 미분해도 $3x^2 + 2x - 2$, $x = 1$이면 3이에요.",
      },
    },
    {
      id: "boss-find-coefficients",
      title: "두 기울기로 식 되찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^3 + ax^2 + bx$에 대하여 $f'(1) = 2$, $f'(-1) = 6$이에요. $f'(2)$의 값은 얼마일까요? ($a$, $b$는 상수)",
        answer: 9,
        hints: ["$f'(x) = 3x^2 + 2ax + b$예요.", "$3 + 2a + b = 2$, $3 - 2a + b = 6$을 연립해요."],
        explain: "$f'(x) = 3x^2 + 2ax + b$에서 $3 + 2a + b = 2$, $3 - 2a + b = 6$이에요. 빼면 $4a = -4$, $a = -1$이고 $b = 1$이에요. $f'(2) = 12 - 4 + 1 = 9$예요.",
      },
    },
    {
      id: "boss-limit-as-derivative",
      title: "극한 속에 숨은 미분계수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{x \\to 1} \\frac{x^5 - 1}{x - 1}$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$f(x) = x^5$이라 하면 $f(1) = 1$이에요. 이 극한은 $\\lim_{x \\to 1}\\frac{f(x) - f(1)}{x - 1}$이에요.", "그것은 $f'(1)$이에요."],
        explain: "$f(x) = x^5$이면 주어진 극한은 $\\lim_{x \\to 1}\\frac{f(x) - f(1)}{x - 1} = f'(1)$이에요. $f'(x) = 5x^4$이니 $f'(1) = 5$예요. 인수분해 $x^5 - 1 = (x - 1)(x^4 + x^3 + x^2 + x + 1)$로 구해도 $1 + 1 + 1 + 1 + 1 = 5$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "찍어 보니 포물선이 아니라 직선 $y = 2x$였어!" },
        { who: "harin", text: "왼쪽 내리막에선 기울기가 음수라 $x$축 아래에 찍혔고." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "이제 $2x$에 넣기만 하면 어느 점의 기울기든 바로 나와." },
        { who: "pago", text: "기울기를 모은 새 함수 $2x$, 이것이 $x^2$의 도함수예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2DerivPowerSlabs" },
    tex: "(x^n)' = nx^{n-1}",
    line: "기울기를 모아 만든 함수가 도함수예요. 조각이 지수만큼 붙어서 그 수가 앞으로 내려와요.",
  },
};

export default lesson;
