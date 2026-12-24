/**
 * 부분적분법(고3 미적분Ⅱ, 여러 가지 함수의 적분법).
 * 그림 언어: 사각형 나누기. 가로축 f(x), 세로축 g(x)인 평면에서 점 (f(x), g(x))가 그리는 곡선이
 * 주황 사각형 f(b)g(b)를 초록(곡선 왼쪽 = ∫f g′ dx, 구하려는 것)과 파랑(곡선 아래 = ∫f′ g dx, 바꿔서 생긴 것)으로 나눈다.
 * 조각 고르기: 보라 = 미분할 쪽 f, 초록 = 적분할 쪽 g′, 파랑 = 새로 생긴 적분.
 * 흐름: 초록 + 파랑 = 사각형(곱의 미분 거꾸로) → x eˣ에서 어느 쪽을 미분할까 → x cos x → ln x = ln x · 1 → 정적분
 * 위젯: H3IntegPartsArea, H3IntegPiecePicker
 */
import type { Lesson } from "@/content/types";
import type { H3IntegPartsAreaState } from "@/widgets/H3IntegPartsArea";

const area = (s: unknown): H3IntegPartsAreaState | null =>
  s && typeof s === "object" && "green" in s && "blue" in s && "rect" in s ? (s as H3IntegPartsAreaState) : null;

const lesson: Lesson = {
  conceptId: "h3-by-parts",

  hook: {
    title: "직접 못 재면 빼서 잰다",
    comic: [
      {
        scene: "classroom",
        narration: "숙제의 마지막 문제",
        actors: [{ who: "junho", mood: "worried" }, { who: "harin", mood: "neutral", pose: "point" }],
        prop: { item: "paper", label: "$\\int xe^{x}\\,dx$" },
        lines: [
          { who: "junho", text: "치환해도 안 풀려. $x$랑 $e^{x}$가 딱 붙어서 안 떨어져!" },
          { who: "harin", text: "공식표에도 없는 모양이네. 곱이라서 그런가?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "harin", text: "합은 하나씩 적분해서 더했잖아. 그럼 곱은 $\\frac{x^2}{2} \\times e^{x}$ 아닐까?" },
          { who: "doyun", text: "영수증 맞추듯 거꾸로 미분해 봤는데, $xe^{x}$ 말고 뭐가 더 붙어." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "pago", mood: "neutral", pose: "point" }, { who: "harin", mood: "surprised" }],
        lines: [{ who: "pago", text: "적분을 넓이로 봐요. 직접 재기 어려우면, 쉬운 넓이에서 빼서 잴 수는 없을까요?" }],
      },
    ],
    md: "가로 $x$, 세로 $e^{x}$인 곡선이 주황 사각형을 초록과 파랑으로 나눠요. $b$를 움직여 보세요.",
    widget: { widget: "H3IntegPartsArea", params: { preset: "xex", b: 1.5 } },
  },

  steps: [
    {
      id: "rectangle",
      title: "초록 + 파랑 = 사각형",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegPartsArea",
          params: { preset: "xex", b: 1 },
          caption: "b를 조금 늘려 보세요. 사각형이 넓어질 때 초록과 파랑은 각각 어디가 늘어나나요?",
        },
        {
          type: "text",
          md: "가로를 $f(x) = x$, 세로를 $g(x) = e^{x}$로 놓으면 곡선이 주황 사각형을 두 조각으로 나눠요. 초록은 곡선 왼쪽, 파랑은 곡선 아래예요. 합치면 언제나 사각형 $f(b)\\,g(b)$예요.\n\n가로가 $x$ 그대로라 곡선은 그냥 $y = e^{x}$의 그래프예요. 그래서 파랑은 $e^{x}$ 아래 넓이 $\\int_{0}^{b} e^{x}\\,dx$예요. 초록은 가로로 얇게 자른 띠를 쌓은 것인데, 곡선 위 점 $(x, e^{x})$ 높이의 띠는 길이가 $x$, 두께는 $e^{x}$가 늘어난 만큼($e^{x}\\,dx$)이라 초록은 $\\int_{0}^{b} xe^{x}\\,dx$예요.\n\n$b$를 조금 늘리면 사각형은 **위쪽 띠**와 **오른쪽 띠**만큼 커져요. 위쪽 띠는 초록에, 오른쪽 띠는 파랑에 붙어요. 이것이 곱의 미분법 $(fg)' = fg' + f'g$의 그림이에요.",
        },
        {
          type: "anim",
          anim: "H3PartsRectSplit",
          caption: "같은 $dx$가 만드는 초록 가로 띠와 파랑 세로 띠를 보세요. $b$가 커지면 두 조각은 어떻게 자라나요?",
        },
        {
          type: "check",
          key: "rectangle.see",
          question: {
            kind: "choice",
            prompt: "$b$를 2까지 늘리면 주황 사각형의 넓이는 $2 \\times e^{2} = 2e^{2}$이고, 파랑은 $e^{2} - 1$이에요. 초록은 얼마일까요?",
            choices: ["$e^{2} - 1$", "$2e^{2}$", "$e^{2} + 1$", "$3e^{2} - 1$"],
            answer: 2,
            hints: ["초록과 파랑을 합치면 늘 주황 사각형이에요.", "$2e^{2} - (e^{2} - 1)$에서 괄호를 풀 때 부호를 살펴요."],
            explain: "$2e^{2} - (e^{2} - 1) = 2e^{2} - e^{2} + 1 = e^{2} + 1$이에요. $b$가 달라져도 초록은 사각형에서 파랑을 빼면 나와요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부분적분법",
          md: "곱의 미분법 $\\{f(x)g(x)\\}' = f(x)g'(x) + f'(x)g(x)$의 양변을 적분해서 옮기면 다음과 같아요. 초록 = 사각형 − 파랑이에요.",
        },
        { type: "math", tex: "\\int f g'\\,dx = fg - \\int f' g\\,dx" },
        {
          type: "check",
          key: "rectangle.4",
          question: {
            kind: "choice",
            prompt: "그림에서 $b = 1$일 때 주황 사각형의 넓이는 $1 \\times e = e$예요. 파랑이 $e - 1$이면 초록은 얼마일까요?",
            choices: ["$e$", "$e - 1$", "$1$", "$2e - 1$"],
            answer: 2,
            hints: ["초록 + 파랑 = 사각형이에요."],
            explain: "초록 = 사각형 − 파랑 $= e - (e - 1) = 1$이에요. 곧 $\\int_{0}^{1} xe^{x}\\,dx = 1$이에요.",
          },
        },
      ],
    },
    {
      id: "choose-f",
      title: "어느 쪽을 미분할까",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegPiecePicker",
          params: { preset: "xex" },
          caption: "x eˣ에서 미분할 쪽(f)을 x로도, eˣ로도 골라 보세요. 남은 적분(파랑)은 어느 쪽이 쉬운가요?",
        },
        {
          type: "text",
          md: "부분적분법을 쓰면 곱 하나는 **미분**되고(보라 $f \\to f'$) 다른 하나는 **적분**돼요(초록 $g' \\to g$). 남은 적분 $\\int f'g\\,dx$가 처음보다 쉬워져야 성공이에요.\n\n$x$를 미분하면 1이 되어 사라지지만, $e^{x}$는 미분해도 적분해도 그대로예요. 그래서 $f = x$로 놓아요.",
        },
        { type: "math", tex: "\\int xe^{x}dx = xe^{x} - \\int e^{x}dx" },
        { type: "math", tex: "= xe^{x} - e^{x} + C" },
        {
          type: "callout",
          tone: "idea",
          md: "**미분하면 간단해지는 쪽**을 $f$로, **적분할 수 있는 쪽**을 $g'$으로 놓아요. 다항식은 미분할수록 차수가 내려가서 보통 $f$가 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\int_{0}^{1} xe^{x}\\,dx$의 값은 얼마일까요? (앞 단계 그림의 초록 넓이와 비교해 보세요.)",
            answer: 1,
            hints: ["부정적분은 $xe^{x} - e^{x}$예요.", "$(1\\cdot e - e) - (0 - 1)$을 계산해요."],
            explain: "$\\Big[xe^{x} - e^{x}\\Big]_{0}^{1} = (e - e) - (0 - 1) = 1$이에요. 그림에서 $b = 1$일 때의 초록 넓이와 같아요.",
          },
        },
      ],
    },
    {
      id: "trig",
      title: "x cos x도 같은 방법으로",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegPiecePicker",
          params: { preset: "xcos" },
          caption: "이번에도 미분할 쪽을 골라 보세요. 어느 쪽을 골라야 x가 사라지나요?",
        },
        {
          type: "text",
          md: "$f = x$, $g' = \\cos x$로 놓으면 $f' = 1$, $g = \\sin x$예요. 남은 적분은 $\\int \\sin x\\,dx = -\\cos x + C$뿐이에요.\n\n거꾸로 $f = \\cos x$로 놓으면 $x$가 $\\frac{1}{2}x^{2}$으로 커져서 더 어려워져요.",
        },
        { type: "math", tex: "\\int x\\cos x\\,dx = x\\sin x + \\cos x + C" },
        {
          type: "callout",
          tone: "warn",
          title: "부호 조심",
          md: "$x\\sin x - \\int \\sin x\\,dx$에서 $\\int \\sin x\\,dx = -\\cos x$이니, 빼면 $+\\cos x$가 돼요. 마지막에 미분해서 $x\\cos x$로 돌아오는지 확인해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int x\\sin x\\,dx$는 무엇일까요?",
            choices: ["$x\\cos x - \\sin x + C$", "$-x\\cos x + \\sin x + C$", "$-x\\cos x - \\sin x + C$", "$\\frac{1}{2}x^{2}\\sin x + C$"],
            answer: 1,
            hints: ["$f = x$, $g' = \\sin x$로 놓으면 $g = -\\cos x$예요.", "$-x\\cos x - \\int(-\\cos x)\\,dx$를 계산해요."],
            explain: "$\\int x\\sin x\\,dx = -x\\cos x + \\int \\cos x\\,dx = -x\\cos x + \\sin x + C$예요. 미분하면 $-\\cos x + x\\sin x + \\cos x = x\\sin x$로 되돌아와요.",
          },
        },
      ],
    },
    {
      id: "ln",
      title: "곱이 안 보여도: ln x = ln x × 1",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegPiecePicker",
          params: { preset: "lnx" },
          caption: "ln x 하나뿐인 적분이에요. 1을 곱해 두 조각으로 나눴어요. 어느 쪽을 미분해야 할까요?",
        },
        {
          type: "text",
          md: "$\\ln x$의 부정적분은 아직 몰라요. 하지만 미분은 알아요: $(\\ln x)' = \\frac{1}{x}$. 그래서 $\\ln x$를 미분할 쪽 $f$로, 보이지 않던 1을 적분할 쪽 $g'$으로 놓아요.\n\n그러면 $x \\cdot \\frac{1}{x} = 1$로 약분되어 남은 적분이 $\\int 1\\,dx$가 돼요.",
        },
        { type: "math", tex: "\\int \\ln x\\,dx = x\\ln x - x + C" },
        {
          type: "callout",
          tone: "idea",
          md: "적분은 모르지만 미분은 아는 함수($\\ln x$ 같은)는 $\\times 1$을 붙여 $f$로 놓으면 부분적분법을 쓸 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\int_{1}^{e} \\ln x\\,dx$의 값은 얼마일까요?",
            answer: 1,
            hints: ["$\\Big[x\\ln x - x\\Big]_{1}^{e}$를 계산해요.", "$\\ln e = 1$, $\\ln 1 = 0$이에요."],
            explain: "$\\Big[x\\ln x - x\\Big]_{1}^{e} = (e - e) - (0 - 1) = 1$이에요.",
          },
        },
      ],
    },
    {
      id: "definite",
      title: "정적분의 부분적분",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegPartsArea",
          params: { preset: "xcos", b: 1 },
          caption: "f = x, g = sin x예요. b를 오른쪽 끝 π/2까지 늘려 보세요. 초록(∫x cos x dx)은 사각형에서 파랑(∫sin x dx)을 뺀 것인가요?",
        },
        {
          type: "text",
          md: "정적분에서도 그림은 같아요. 사각형은 끝값에서의 곱 $\\Big[fg\\Big]_{a}^{b} = f(b)g(b) - f(a)g(a)$이고, 거기서 파랑을 빼면 초록이에요. 이 그림은 $f(a) = 0$이라 작은 사각형이 없어요.",
        },
        { type: "math", tex: "\\int_{a}^{b} fg'\\,dx = \\Big[fg\\Big]_{a}^{b} - \\int_{a}^{b} f'g\\,dx" },
        {
          type: "callout",
          tone: "idea",
          md: "정적분에서는 $fg$ 부분에도 끝값을 넣어요. 사각형의 넓이를 빠뜨리지 않는 거예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int_{0}^{\\frac{\\pi}{2}} x\\cos x\\,dx$의 값은 무엇일까요?",
            choices: ["$\\frac{\\pi}{2}$", "$\\frac{\\pi}{2} - 1$", "$\\frac{\\pi}{2} + 1$", "$1$"],
            answer: 1,
            hints: ["사각형은 $\\Big[x\\sin x\\Big]_{0}^{\\frac{\\pi}{2}} = \\frac{\\pi}{2}$예요.", "파랑은 $\\int_{0}^{\\frac{\\pi}{2}} \\sin x\\,dx = 1$이에요."],
            explain: "$\\Big[x\\sin x\\Big]_{0}^{\\frac{\\pi}{2}} - \\int_{0}^{\\frac{\\pi}{2}}\\sin x\\,dx = \\frac{\\pi}{2} - 1$이에요. 사각형 − 파랑 = 초록이에요.",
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
          md: "$x$와 다른 함수가 **곱해진 적분**은 과학과 통계에 자주 나와요. 무게중심을 구할 때, 대학에서 배우는 확률에서 평균(기댓값)을 구할 때 $\\int x f(x)\\,dx$ 꼴이 생겨요. $f(x)$가 지수함수나 삼각함수면 부분적분법이 필요해요.",
        },
      ],
      children: [
        {
          id: "why-use-center",
          question: "무게중심을 왜 적분으로 구해요?",
          answer: [
            {
              type: "text",
              md: "막대를 잘게 잘라, 조각마다 '위치 × 무게'를 더하고 전체 무게로 나누면 무게중심이에요. 잘게 잘라 더하는 것이 적분이라 $\\int x \\times (\\text{그 자리의 무게})\\,dx$가 돼요. 곱해진 적분이 그래서 생겨요.",
            },
          ],
          leadsTo: "h2-integral-application",
        },
      ],
    },
    {
      id: "why-formula",
      question: "부분적분 공식은 왜 성립해요?",
      answer: [
        {
          type: "text",
          md: "곱의 미분법 $(fg)' = f'g + fg'$을 양변 적분하면 $fg = \\int f'g\\,dx + \\int fg'\\,dx$예요. 하나를 건너편으로 옮긴 것이 부분적분 공식이에요. 그림에서는 사각형 = 파랑 + 초록이에요.",
        },
      ],
      children: [
        {
          id: "why-product-rule",
          question: "곱의 미분법은 왜 그런 모양이에요?",
          answer: [
            {
              type: "text",
              md: "가로 $f$, 세로 $g$인 사각형을 생각해요. 가로가 $\\Delta f$, 세로가 $\\Delta g$만큼 늘면 넓이는 오른쪽 띠 $\\Delta f \\cdot g$와 위쪽 띠 $f \\cdot \\Delta g$, 그리고 모서리의 아주 작은 조각 $\\Delta f\\,\\Delta g$만큼 늘어요. 모서리 조각은 다른 둘보다 훨씬 빨리 0이 되니, 변화율은 $f'g + fg'$이에요.",
            },
          ],
          leadsTo: "h2-derivative",
        },
      ],
    },
    {
      id: "why-choose",
      question: "어느 쪽을 f로 놓을지 어떻게 정해요?",
      answer: [
        {
          type: "text",
          md: "두 가지를 봐요. $g'$은 **적분할 수 있어야** 하고, $f$는 **미분하면 간단해지면** 좋아요. 다항식은 미분할수록 차수가 내려가고, $\\ln x$는 미분하면 $\\frac{1}{x}$로 간단해져요. 지수함수와 삼각함수는 적분해도 모양이 거의 그대로라 $g'$으로 쓰기 좋아요.",
        },
      ],
      children: [
        {
          id: "why-choose-ln",
          question: "ln x는 왜 늘 미분할 쪽이에요?",
          answer: [
            {
              type: "text",
              md: "$\\ln x$를 적분할 쪽 $g'$에 두면 $\\int \\ln x\\,dx$를 먼저 알아야 하는데, 그것이 바로 부분적분법으로 구하는 것이에요. 반대로 미분은 $(\\ln x)' = \\frac{1}{x}$로 간단해서, 곁의 $x$의 거듭제곱과 약분돼요.",
            },
          ],
          leadsTo: "h3-exp-log-derivative",
        },
      ],
    },
    {
      id: "why-not-subst",
      question: "x eˣ는 치환적분으로 풀면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "치환은 '속 함수의 미분이 곁에 있을 때' 통해요. $e^{x}$ 속의 $x$를 $t$로 놓아도 아무것도 바뀌지 않고, $t = e^{x}$로 놓으면 $dt = e^{x}dx$라 $\\int \\ln t\\,dt$가 남아요. 이것을 풀려면 결국 부분적분법이 필요해요.",
        },
      ],
      children: [
        {
          id: "why-not-subst-both",
          question: "두 방법을 함께 쓰는 경우도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $\\int x e^{2x}\\,dx$에서 $g' = e^{2x}$를 적분할 때 $t = 2x$ 치환으로 $g = \\frac{1}{2}e^{2x}$를 얻어요. 한 문제에서 부분적분과 치환이 차례로 쓰이는 거예요.",
            },
          ],
          leadsTo: "h3-substitution",
        },
      ],
    },
    {
      id: "why-no-c",
      question: "g를 구할 때 왜 적분상수 C를 안 붙여요?",
      answer: [
        {
          type: "text",
          md: "붙여도 사라지기 때문이에요. $g$ 대신 $g + k$를 쓰면 $f(g + k) - \\int f'(g + k)\\,dx = fg + fk - \\int f'g\\,dx - fk$로, 더한 $fk$가 빠져요. 그래서 가장 간단한 $g$ 하나만 쓰고 $C$는 마지막에 한 번 붙여요.",
        },
      ],
      children: [
        {
          id: "why-no-c-check",
          question: "그 계산에서 ∫f′k dx는 왜 fk예요?",
          answer: [
            {
              type: "text",
              md: "$k$는 상수라 밖으로 꺼내면 $k\\int f'\\,dx = kf$예요(적분상수는 마지막에 모아요). $f'$의 부정적분은 $f$이니까요. 미분과 적분이 서로 되돌리는 관계라는 것이 여기서도 쓰여요.",
            },
          ],
          leadsTo: "h3-integration-techniques",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "green-one",
      title: "초록을 1로",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$b$를 바꿔 **초록 넓이 $\\int_{0}^{b} xe^{x}\\,dx$가 1**이 되게 해 보세요.",
        widget: "H3IntegPartsArea",
        params: { preset: "xex", b: 0.5 },
        goal: (s) => {
          const m = area(s);
          return !!m && Math.abs(m.green - 1) < 0.001;
        },
        hints: ["초록 = 사각형 − 파랑이에요. 값 표시줄을 보며 $b$를 늘려 보세요.", "$b = 1$이면 사각형 $e$, 파랑 $e - 1$이에요."],
        explain: "초록 $= be^{b} - (e^{b} - 1) = (b - 1)e^{b} + 1$이에요. $b = 1$이면 $0 + 1 = 1$이에요.",
      },
    },
    {
      id: "leftover",
      title: "남은 적분",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\int xe^{x}\\,dx$에서 $f = x$, $g' = e^{x}$로 놓으면 $xe^{x} - \\int \\square\\,dx$가 돼요. $\\square$는 무엇일까요?",
        choices: ["$xe^{x}$", "$e^{x}$", "$x$", "$\\frac{1}{2}x^{2}e^{x}$"],
        answer: 1,
        hints: ["남은 적분은 $\\int f'g\\,dx$예요.", "$f' = 1$, $g = e^{x}$예요."],
        explain: "$f' = 1$, $g = e^{x}$이니 $\\int f'g\\,dx = \\int e^{x}\\,dx$예요. 그림의 파란 조각이에요.",
      },
    },
    {
      id: "double-exp",
      title: "e²ˣ와의 곱",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\int xe^{2x}\\,dx = (ax + b)e^{2x} + C$일 때, 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: 1 / 4,
        hints: ["$f = x$, $g' = e^{2x}$로 놓으면 $g = \\frac{1}{2}e^{2x}$예요.", "남은 적분은 $\\int \\frac{1}{2}e^{2x}\\,dx = \\frac{1}{4}e^{2x}$예요."],
        explain: "$\\int xe^{2x}\\,dx = \\frac{1}{2}xe^{2x} - \\frac{1}{4}e^{2x} + C = \\left(\\frac{1}{2}x - \\frac{1}{4}\\right)e^{2x} + C$이니 $a = \\frac{1}{2}$, $b = -\\frac{1}{4}$, $a + b = \\frac{1}{4}$이에요.",
      },
    },
    {
      id: "ln-pick",
      title: "ln x의 부정적분",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\int 2\\ln x\\,dx$는 무엇일까요? ($x > 0$)",
        choices: ["$\\frac{2}{x} + C$", "$2x\\ln x + C$", "$2x\\ln x - 2x + C$", "$(\\ln x)^{2} + C$"],
        answer: 2,
        hints: ["$\\int \\ln x\\,dx = x\\ln x - x + C$예요.", "상수 2는 밖으로 꺼내요."],
        explain: "$2\\int \\ln x\\,dx = 2(x\\ln x - x) + C = 2x\\ln x - 2x + C$예요. $\\frac{2}{x}$는 미분해 버린 것이고, $(\\ln x)^{2}$은 $\\int \\frac{2\\ln x}{x}\\,dx$의 답이에요.",
      },
    },
    {
      id: "twice",
      title: "두 번 나누기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\int_{0}^{1} x^{2}e^{x}\\,dx = ae + b$일 때, 유리수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: -1,
        hints: ["$f = x^{2}$, $g' = e^{x}$로 한 번: $\\Big[x^{2}e^{x}\\Big]_{0}^{1} - 2\\int_{0}^{1} xe^{x}\\,dx$예요.", "$\\int_{0}^{1} xe^{x}\\,dx = 1$이었어요."],
        explain: "$\\int_{0}^{1} x^{2}e^{x}\\,dx = \\Big[x^{2}e^{x}\\Big]_{0}^{1} - 2\\int_{0}^{1} xe^{x}\\,dx = e - 2 \\times 1 = e - 2$예요. $a = 1$, $b = -2$이니 $a + b = -1$이에요.",
      },
    },
    {
      id: "rect-minus-blue",
      title: "식 없이 사각형으로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "미분 가능한 두 함수 $f(x)$, $g(x)$에 대하여 $f(0) = 0$, $f(1) = 2$, $g(1) = 3$이고 $\\int_{0}^{1} f'(x)g(x)\\,dx = 4$예요. $\\int_{0}^{1} f(x)g'(x)\\,dx$의 값은 얼마일까요? (단, $f'$, $g'$은 연속)",
        answer: 2,
        hints: ["초록 = 사각형 − 파랑이에요.", "사각형은 $\\Big[f(x)g(x)\\Big]_{0}^{1} = f(1)g(1) - f(0)g(0)$이에요."],
        explain: "$\\int_{0}^{1} fg'\\,dx = \\Big[fg\\Big]_{0}^{1} - \\int_{0}^{1} f'g\\,dx = (2 \\times 3 - 0) - 4 = 2$예요. $f(0) = 0$이라 $g(0)$을 몰라도 돼요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "harin", text: "곱을 미분하면 항이 두 개 나오니까, 하나씩 적분해서 곱하면 안 맞았던 거네." },
        { who: "doyun", text: "사각형 $xe^{x}$를 미분한 두 항이 초록이랑 파랑이었어. 사각형에서 파랑을 덜어 내면 되고." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "junho", text: "답은 $xe^{x} - e^{x} + C$! 거꾸로 미분하니까 $xe^{x}$만 딱 남아." },
        { who: "pago", text: "미분하면 간단해지는 쪽을 $f$로 놓으면 파랑이 쉬워져요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3PartsRectSplit" },
    tex: "\\int fg'\\,dx = fg - \\int f'g\\,dx",
    line: "곡선이 사각형 $fg$를 둘로 나눠서, 구하려는 조각 = 사각형 − 다른 조각이에요.",
  },
};

export default lesson;
