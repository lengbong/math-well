/**
 * 치환적분법(고3 미적분Ⅱ, 여러 가지 함수의 적분법).
 * 그림 언어: 막대 옮겨 심기. 왼쪽 x 밭의 가는 막대(파랑)를 t = g(x) 밭(보라)으로 옮겨 심으면 폭은 g′(x)배가 되고,
 * 높이에 미리 곱해 둔 g′(x)가 그만큼을 갚아서 넓이가 같다. 주황 = 골라 본 막대 한 개.
 * 조각 고르기: 보라 = t로 놓은 조각, 파랑 = dt가 된 조각.
 * 흐름: 폭이 2배(일차식) → 폭이 곳마다 다름(g′(x)) → 속 함수 찾기(부정적분) → 분모의 미분이 분자 → 정적분은 끝값도 옮긴다
 * 위젯: H3IntegSubstStrips, H3IntegPiecePicker
 */
import type { Lesson } from "@/content/types";
import type { H3IntegPiecePickerState } from "@/widgets/H3IntegPiecePicker";

const picker = (s: unknown): H3IntegPiecePickerState | null =>
  s && typeof s === "object" && "pick" in s && "works" in s ? (s as H3IntegPiecePickerState) : null;

const lesson: Lesson = {
  conceptId: "h3-substitution",

  hook: {
    title: "밭을 옮겨 심으면",
    comic: [
      {
        scene: "park",
        narration: "모양이 낯선 밭",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "paper", label: "$y = \\sin x\\cos x$" },
        lines: [
          { who: "doyun", text: "할머니 밭 테두리를 식으로 쓰면 이렇대. $x = 0$부터 $\\frac{\\pi}{2}$까지야." },
          { who: "junho", text: "사인이랑 코사인을 곱했어? 이런 넓이는 공식표에 없는데!" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "이름표만 $t = \\sin x$로 바꿔 달자. $\\int_0^{\\frac{\\pi}{2}} t\\,dt = \\frac{\\pi^2}{8}$이니까 $1.2$쯤이네." },
          { who: "minseo", text: "높이가 $\\frac{1}{2}$인 직사각형이 밭을 다 덮는데, 그 넓이도 $0.8$이 안 돼." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "worried", pose: "think" }, { who: "junho", mood: "neutral", pose: "point" }],
        lines: [{ who: "junho", text: "밭을 막대로 잘라 옆의 $t$ 밭에 하나씩 옮겨 심어 보자! 그럼 넓이는 얼마가 될까?" }],
      },
    ],
    md: "왼쪽 밭의 막대를 오른쪽 $t$ 밭으로 옮겨 심은 그림이에요. 막대 수를 늘려 보세요.",
    widget: { widget: "H3IntegSubstStrips", params: { preset: "sin", n: 4 } },
  },

  steps: [
    {
      id: "stretch",
      title: "폭이 2배가 되면",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSubstStrips",
          params: { preset: "lin", n: 4, k: 1 },
          caption: "t = 2x + 1이에요. 주황 막대를 바꿔 가며 왼쪽 폭과 오른쪽 폭을 비교해 보세요. 넓이는 어떤가요?",
        },
        {
          type: "text",
          md: "$x$가 0에서 1까지 가면 $t = 2x + 1$은 1에서 3까지 가요. $x$ 밭의 폭 0.25짜리 막대는 $t$ 밭에서 폭이 **0.5로 2배**가 돼요.\n\n그런데 넓이는 같아요. 왼쪽 막대의 높이에 처음부터 $\\times 2$가 붙어 있었기 때문이에요. 높이 2배 × 폭 $\\frac{1}{2}$배 = 넓이 그대로예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$t = 2x + 1$로 옮겨 심으면 폭이 2배가 돼요. 이것을 $dt = 2\\,dx$라고 써요. 높이에 붙은 2가 바로 이 $dt$의 2예요.",
        },
        { type: "math", tex: "\\int_{0}^{1} \\frac{2}{(2x+1)^{2}}\\,dx = \\int_{1}^{3} \\frac{1}{t^{2}}\\,dt" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "오른쪽 밭의 넓이 $\\int_{1}^{3} \\frac{1}{t^{2}}\\,dt$의 값은 얼마일까요? (위젯의 '정확한 넓이'와 비교해 보세요.)",
            answer: 2 / 3,
            hints: ["$\\frac{1}{t^{2}} = t^{-2}$의 부정적분은 $-\\frac{1}{t}$이에요.", "$\\left(-\\frac{1}{3}\\right) - \\left(-\\frac{1}{1}\\right)$을 계산해요."],
            explain: "$\\int_{1}^{3} t^{-2}\\,dt = \\Big[-\\frac{1}{t}\\Big]_{1}^{3} = -\\frac{1}{3} + 1 = \\frac{2}{3}$이에요. 그래서 처음 보는 모양의 왼쪽 넓이도 $\\frac{2}{3}$이에요.",
          },
        },
      ],
    },
    {
      id: "curved",
      title: "폭이 곳마다 다르면",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSubstStrips",
          params: { preset: "sq", n: 6, k: 1, forgetToggle: true },
          caption: "t = x²이에요. 왼쪽 첫 막대와 마지막 막대가 오른쪽에서 얼마나 넓어지나요? 'g′(x) 빼먹기'를 켜고 주황 막대 두 넓이도 비교해 보세요.",
        },
        {
          type: "text",
          md: "$t = x^{2}$이면 $x$가 0 근처일 때 $t$는 아주 조금, $x$가 클 때 $t$는 많이 움직여요. 폭이 늘어나는 비율이 곳마다 다르고, 그 비율이 바로 기울기 $g'(x) = 2x$예요.\n\n그래서 왼쪽 높이에는 $2x$가 곱해져 있어야 해요. 스위치로 $2x$를 빼 버리면 주황 막대 하나만 봐도 $x$ 밭 넓이와 $t$ 밭 넓이가 달라져요. 첫 막대는 왼쪽이 오른쪽의 약 5배예요. 막대마다 어긋나니 두 밭의 넓이가 같다고 할 수 없어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "치환적분법",
          md: "$t = g(x)$로 놓으면 폭이 $g'(x)$배가 되어 $dt = g'(x)\\,dx$예요. 그래서 높이에 $g'(x)$가 곱해진 적분은 $t$만의 적분으로 바뀌어요. 합성함수의 미분법을 거꾸로 쓴 것이에요.",
        },
        { type: "math", tex: "\\int f(g(x))\\,g'(x)\\,dx = \\int f(t)\\,dt" },
        {
          type: "callout",
          tone: "warn",
          title: "dt를 빼먹지 않기",
          md: "$\\int \\cos(x^{2})\\,dx$에서 $t = x^{2}$으로 놓고 $\\int \\cos t\\,dt$로 바꾸면 틀려요. 높이에 $2x$가 없으니 폭의 변화를 갚을 것이 없어요. $dx$를 $dt$로 바꿀 때는 꼭 $g'(x)$가 있어야 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$t = x^{2}$으로 놓을 때 $dt$는 무엇일까요?",
            choices: ["$dt = dx$", "$dt = 2\\,dx$", "$dt = 2x\\,dx$", "$dt = x^{2}\\,dx$"],
            answer: 2,
            hints: ["폭이 늘어나는 비율은 $t = x^{2}$의 기울기예요.", "$(x^{2})' = 2x$예요."],
            explain: "$\\frac{dt}{dx} = 2x$이니 $dt = 2x\\,dx$예요. $x$ 밭의 폭 $dx$가 $t$ 밭에서는 $2x$배가 된다는 뜻이에요.",
          },
        },
      ],
    },
    {
      id: "find-inner",
      title: "속 함수 찾기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$\\int 2x(x^{2}+1)^{3}\\,dx$에서 조각 하나를 $t$로 놓아, 식 전체가 **$t$만의 쉬운 식**이 되게 해 보세요.",
            widget: "H3IntegPiecePicker",
            params: { preset: "poly" },
            goal: (s) => {
              const m = picker(s);
              return !!m && m.works;
            },
            hints: ["괄호 속 조각을 미분하면 무엇이 되나요?", "그 미분이 식의 다른 곳에 그대로 있으면 성공이에요."],
            explain: "$t = x^{2} + 1$로 놓으면 $dt = 2x\\,dx$이고, 식의 $2x\\,dx$가 통째로 $dt$가 돼요. $\\int t^{3}\\,dt = \\frac{1}{4}t^{4} + C$예요.",
          },
        },
        {
          type: "text",
          md: "보라색 $t$로 놓은 조각의 미분(파란 조각)이 **곁에 그대로** 있어야 해요. 그러면 $\\square\\,dx$ 모양의 조각이 $dt$로 바뀌고 식에 $x$가 남지 않아요.\n\n마지막으로 $t$를 다시 $x$의 식으로 되돌려 놓아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "부정적분의 치환 순서",
          md: "① 속에 든 함수를 $t = g(x)$로 놓아요.\n② $dt = g'(x)\\,dx$가 식에 있는지 확인해요.\n③ $t$에 대하여 적분해요.\n④ $t$를 $g(x)$로 되돌려요.",
        },
        { type: "math", tex: "\\int 2x(x^{2}+1)^{3}dx = \\frac{(x^{2}+1)^{4}}{4} + C" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int x\\,e^{x^{2}}\\,dx$는 무엇일까요?",
            choices: ["$e^{x^{2}} + C$", "$\\frac{1}{2}e^{x^{2}} + C$", "$2e^{x^{2}} + C$", "$\\frac{1}{2}x^{2}e^{x^{2}} + C$"],
            answer: 1,
            hints: ["$t = x^{2}$으로 놓으면 $dt = 2x\\,dx$예요.", "식에는 $x\\,dx$만 있으니 $x\\,dx = \\frac{1}{2}dt$예요."],
            explain: "$t = x^{2}$이면 $x\\,dx = \\frac{1}{2}dt$이니 $\\int \\frac{1}{2}e^{t}\\,dt = \\frac{1}{2}e^{t} + C = \\frac{1}{2}e^{x^{2}} + C$예요. 미분하면 $\\frac{1}{2}e^{x^{2}} \\cdot 2x = xe^{x^{2}}$로 되돌아와요.",
          },
        },
      ],
    },
    {
      id: "log-form",
      title: "분모의 미분이 분자에 있으면",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegPiecePicker",
          params: { preset: "frac" },
          caption: "분자와 분모 가운데 어느 쪽을 t로 놓아야 할까요? 둘 다 눌러 보세요.",
        },
        {
          type: "text",
          md: "분모 $x^{2} + 1$을 $t$로 놓으면 $dt = 2x\\,dx$이고, 분자 $2x$가 바로 그것이에요. 그래서 $\\int \\frac{1}{t}\\,dt = \\ln|t| + C$가 돼요.\n\n'분모를 미분했더니 분자가 나왔다'면 이 모양이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "분모 $f(x)$의 미분 $f'(x)$가 분자에 있으면, $t = f(x)$로 놓아 로그로 적분해요.",
        },
        { type: "math", tex: "\\int \\frac{f'(x)}{f(x)}\\,dx = \\ln|f(x)| + C" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int \\frac{\\cos x}{\\sin x}\\,dx$는 무엇일까요?",
            choices: ["$\\ln|\\cos x| + C$", "$\\ln|\\sin x| + C$", "$-\\ln|\\sin x| + C$", "$\\frac{1}{\\sin^{2} x} + C$"],
            answer: 1,
            hints: ["분모 $\\sin x$를 미분해 보세요."],
            explain: "$(\\sin x)' = \\cos x$가 분자에 있어요. $t = \\sin x$로 놓으면 $\\int \\frac{1}{t}\\,dt = \\ln|t| + C = \\ln|\\sin x| + C$예요.",
          },
        },
      ],
    },
    {
      id: "definite",
      title: "정적분은 끝값도 옮겨 심어요",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSubstStrips",
          params: { preset: "sin", n: 8, k: 8 },
          caption: "t = sin x예요. 왼쪽 밭의 양 끝 0과 π/2는 오른쪽 밭에서 어디가 되나요?",
        },
        {
          type: "anim",
          anim: "H3SubstStripMove",
          caption: "막대 하나를 $t = \\sin x$의 밭으로 옮겨 심어 보세요. 폭과 높이는 어떻게 바뀌고, 넓이는 어떻게 되나요?",
        },
        {
          type: "check",
          key: "definite.see",
          question: {
            kind: "choice",
            prompt: "이번에는 왼쪽 밭에서 $x = 0$부터 $x = \\frac{\\pi}{4}$까지만 옮겨 심어요. 오른쪽 $t$ 밭에서는 $t = 0$부터 어디까지 채워질까요?",
            choices: ["$t = \\frac{\\pi}{4}$까지", "$t = \\frac{\\sqrt{2}}{2}$까지", "$t = \\frac{1}{2}$까지", "$t = 1$까지"],
            answer: 1,
            hints: ["왼쪽 밭의 자리 $x$는 오른쪽 밭의 자리 $t = \\sin x$로 가요.", "$\\sin\\frac{\\pi}{4}$의 값을 떠올려요."],
            explain: "$\\sin\\frac{\\pi}{4} = \\frac{\\sqrt{2}}{2} \\approx 0.71$이라 $t = \\frac{\\sqrt{2}}{2}$까지 채워져요. $x$ 밭을 반만 옮겼다고 $t$ 밭도 반($\\frac{1}{2}$)만 채워지는 것은 아니에요. 자리마다 폭이 다르게 바뀌니까요.",
          },
        },
        {
          type: "text",
          md: "할머니 밭 전체로 돌아가 볼게요. 밭을 옮기면 밭의 **양 끝도 옮겨져요**. $x = 0$은 $t = \\sin 0 = 0$으로, $x = \\frac{\\pi}{2}$는 $t = \\sin\\frac{\\pi}{2} = 1$로 가요.\n\n그래서 왼쪽 넓이는 오른쪽 삼각형의 넓이와 같아요.",
        },
        { type: "math", tex: "\\int_{0}^{\\frac{\\pi}{2}} \\sin x\\cos x\\,dx = \\int_{0}^{1} t\\,dt = \\frac{1}{2}" },
        {
          type: "callout",
          tone: "idea",
          md: "정적분에서 $t = g(x)$로 치환하면 끝값도 $a \\to g(a)$, $b \\to g(b)$로 바꿔요. 그러면 $t$를 $x$로 되돌릴 필요가 없어요.",
        },
        { type: "math", tex: "\\int_{a}^{b} f(g(x))g'(x)\\,dx = \\int_{g(a)}^{g(b)} f(t)\\,dt" },
        {
          type: "callout",
          tone: "warn",
          md: "끝값을 그대로 두고 $\\int_{0}^{\\frac{\\pi}{2}} t\\,dt$로 쓰면 틀려요. 이것은 오른쪽 밭의 0부터 $\\frac{\\pi}{2}$까지, 엉뚱한 곳의 넓이예요.",
        },
        {
          type: "check",
          key: "definite.6",
          question: {
            kind: "numeric",
            prompt: "$\\int_{0}^{1} 2x(x^{2}+1)^{3}\\,dx$의 값은 얼마일까요?",
            answer: 15 / 4,
            hints: ["$t = x^{2} + 1$로 놓으면 끝값은 $x = 0 \\to t = 1$, $x = 1 \\to t = 2$예요.", "$\\int_{1}^{2} t^{3}\\,dt$를 계산해요."],
            explain: "$t = x^{2} + 1$이면 $\\int_{1}^{2} t^{3}\\,dt = \\Big[\\frac{t^{4}}{4}\\Big]_{1}^{2} = \\frac{16}{4} - \\frac{1}{4} = \\frac{15}{4}$예요.",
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
          md: "복잡해 보이는 적분을 **아는 모양으로 바꾸는** 가장 흔한 방법이에요. 공식표에 없는 모양 가운데 많은 것이 치환으로 공식표의 모양이 돼요.\n\n단위를 바꾸는 것도 치환이에요. 물이 1분에 6 L씩 나오는 것을 초 단위로 바꾸면 같은 시간이 숫자로는 60배 긴 구간(1분 → 60초, 폭 60배)이 되고 1초에 나오는 양(높이)은 $\\frac{1}{60}$배인 0.1 L가 돼요. 폭과 높이가 서로 갚아서 전체 양은 같아요.",
        },
      ],
      children: [
        {
          id: "why-use-normal",
          question: "통계에서도 치환을 써요?",
          answer: [
            {
              type: "text",
              md: "네. 정규분포를 표준화할 때 $Z = \\frac{X - m}{\\sigma}$로 놓는 것이 바로 치환이에요. 막대 폭이 $\\frac{1}{\\sigma}$배로 바뀌는 만큼 높이(확률밀도)가 $\\sigma$배가 되어서, 넓이(확률)는 그대로예요. 그래서 표준정규분포표 하나로 모든 정규분포의 확률을 구할 수 있어요.",
            },
          ],
          leadsTo: "h2-normal-distribution",
        },
      ],
    },
    {
      id: "why-dx",
      question: "dt = g′(x)dx처럼 dx를 분수처럼 다뤄도 돼요?",
      answer: [
        {
          type: "text",
          md: "그림으로는 막대 폭이 $g'(x)$배가 된다는 뜻이라 자연스러워요. 정확한 이유는 합성함수의 미분법이에요. $F'(t) = f(t)$이면 $F(g(x))$를 미분한 것이 $f(g(x))\\,g'(x)$예요. 그래서 거꾸로 $f(g(x))\\,g'(x)$의 부정적분은 $F(g(x)) + C$예요. $dt = g'(x)\\,dx$는 이것을 짧게 적는 약속이에요.",
        },
      ],
      children: [
        {
          id: "why-chain",
          question: "합성함수를 미분하면 왜 속 함수의 미분을 곱해요?",
          answer: [
            {
              type: "text",
              md: "톱니바퀴를 떠올려요. 속 바퀴 $t = g(x)$가 $x$보다 $g'(x)$배 빠르게 돌고, 겉 바퀴 $F$가 $t$보다 $F'(t)$배 빠르게 돌면, 겉 바퀴는 $x$보다 $F'(t) \\times g'(x)$배 빠르게 돌아요. 빠르기의 배율이 곱해져요.",
            },
          ],
          leadsTo: "h3-quotient-chain-rule",
        },
      ],
    },
    {
      id: "why-which",
      question: "어떤 걸 t로 놓아야 하는지 어떻게 알아요?",
      answer: [
        {
          type: "text",
          md: "괄호 속, 지수 자리, 분모처럼 **안쪽에 숨은 함수**를 찾고, 그 미분이 곁에 있는지 봐요. $2x(x^{2}+1)^{3}$에서는 괄호 속 $x^{2}+1$의 미분 $2x$가 곁에 있었어요. 곁에 없으면 다른 조각을 시험해 봐요.",
        },
      ],
      children: [
        {
          id: "why-which-constant",
          question: "미분이 곁에 딱 맞게 있지 않고 숫자만 다르면요?",
          answer: [
            {
              type: "text",
              md: "숫자(상수배)만 다르면 괜찮아요. $\\int x\\cos(x^{2})\\,dx$는 $x\\,dx = \\frac{1}{2}dt$로 고쳐 $\\frac{1}{2}\\int\\cos t\\,dt$로 풀어요. 상수는 적분 밖으로 꺼낼 수 있으니까요. 하지만 $x$ 같은 **문자**가 모자라면 그렇게 할 수 없어요. $\\int \\cos(x^{2})\\,dx$는 이 방법으로 풀리지 않아요.",
            },
          ],
          leadsTo: "h2-antiderivative",
        },
      ],
    },
    {
      id: "why-limits",
      question: "정적분에서 끝값은 왜 바꿔요?",
      answer: [
        {
          type: "text",
          md: "밭을 옮겼으니 밭의 경계도 옮겨야 해요. $x$ 밭의 경계 $a$, $b$에 있던 막대는 $t$ 밭의 $g(a)$, $g(b)$로 가요. 넓이를 $t$로 잰다면 경계도 $t$로 재야 해요.",
        },
      ],
      children: [
        {
          id: "why-limits-back",
          question: "끝값을 안 바꾸고 x로 되돌려서 계산해도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 부정적분을 먼저 구해 $x$로 되돌린 뒤 원래 끝값을 넣어도 같은 답이에요. $\\int \\sin x\\cos x\\,dx = \\frac{1}{2}\\sin^{2} x + C$이니 $\\Big[\\frac{1}{2}\\sin^{2}x\\Big]_{0}^{\\frac{\\pi}{2}} = \\frac{1}{2}$이에요. 다만 끝값을 바꾸면 되돌리는 일이 줄어서 편해요.",
            },
          ],
          leadsTo: "h2-definite-integral",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-cos",
      title: "변장 벗기기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$\\int 2x\\cos(x^{2})\\,dx$에서 $t$로 놓을 조각을 골라, 식이 **쉬워지게** 해 보세요.",
        widget: "H3IntegPiecePicker",
        params: { preset: "cosq" },
        goal: (s) => {
          const m = picker(s);
          return !!m && m.works;
        },
        hints: ["cos 속에 숨은 함수는 무엇인가요?", "그 함수를 미분한 것이 바깥에 있나요?"],
        explain: "$t = x^{2}$으로 놓으면 $dt = 2x\\,dx$이고 $\\int \\cos t\\,dt = \\sin t + C = \\sin(x^{2}) + C$예요.",
      },
    },
    {
      id: "stretch-width",
      title: "늘어난 막대 폭",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$t = 3x + 1$로 옮겨 심어요. $x$ 밭에서 폭이 $0.1$인 막대는 $t$ 밭에서 폭이 얼마가 될까요?",
        answer: 0.3,
        hints: ["$x$가 1 늘면 $t$는 얼마나 늘어나나요?", "$dt = 3\\,dx$예요."],
        explain: "$t = 3x + 1$의 기울기가 3이라 폭이 3배가 돼요. $0.1 \\times 3 = 0.3$이에요. 이것이 $dt = 3\\,dx$예요.",
      },
    },
    {
      id: "half-factor",
      title: "모자란 숫자 채우기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\int x(x^{2}+3)^{4}\\,dx$는 무엇일까요?",
        choices: ["$\\frac{1}{5}(x^{2}+3)^{5} + C$", "$\\frac{1}{10}(x^{2}+3)^{5} + C$", "$\\frac{2}{5}(x^{2}+3)^{5} + C$", "$\\frac{1}{10}x^{2}(x^{2}+3)^{5} + C$"],
        answer: 1,
        hints: ["$t = x^{2} + 3$이면 $dt = 2x\\,dx$이니 $x\\,dx = \\frac{1}{2}dt$예요.", "$\\frac{1}{2}\\int t^{4}\\,dt$를 계산해요."],
        explain: "$\\frac{1}{2}\\int t^{4}\\,dt = \\frac{1}{2}\\cdot\\frac{t^{5}}{5} + C = \\frac{1}{10}(x^{2}+3)^{5} + C$예요. 미분하면 $\\frac{1}{10}\\cdot 5(x^{2}+3)^{4}\\cdot 2x = x(x^{2}+3)^{4}$로 되돌아와요.",
      },
    },
    {
      id: "sin-square",
      title: "삼각함수 밭 옮기기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\int_{0}^{\\frac{\\pi}{2}} \\sin^{2}x\\cos x\\,dx$의 값은 얼마일까요?",
        answer: 1 / 3,
        hints: ["$t = \\sin x$로 놓아요. 끝값도 바꿔요.", "$\\int_{0}^{1} t^{2}\\,dt$예요."],
        explain: "$t = \\sin x$이면 $dt = \\cos x\\,dx$이고 끝값은 $0 \\to 0$, $\\frac{\\pi}{2} \\to 1$이에요. $\\int_{0}^{1} t^{2}\\,dt = \\frac{1}{3}$이에요.",
      },
    },
    {
      id: "log-over-x",
      title: "로그 속의 로그",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\int_{1}^{e^{2}} \\frac{\\ln x}{x}\\,dx$의 값은 얼마일까요?",
        answer: 2,
        hints: ["$(\\ln x)' = \\frac{1}{x}$가 곁에 있어요.", "$t = \\ln x$로 놓으면 끝값은 $0$과 $2$예요."],
        explain: "$t = \\ln x$이면 $dt = \\frac{1}{x}dx$이고 끝값은 $1 \\to 0$, $e^{2} \\to 2$예요. $\\int_{0}^{2} t\\,dt = \\Big[\\frac{t^{2}}{2}\\Big]_{0}^{2} = 2$예요.",
      },
    },
    {
      id: "unknown-f",
      title: "식을 모르는 함수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연속함수 $f(x)$에 대하여 $\\int_{0}^{1} f(t)\\,dt = 6$이에요. $\\int_{0}^{1} x\\,f(x^{2})\\,dx$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$t = x^{2}$으로 놓으면 $x\\,dx = \\frac{1}{2}dt$예요.", "끝값은 $0 \\to 0$, $1 \\to 1$로 그대로예요."],
        explain: "$t = x^{2}$이면 $\\int_{0}^{1} x f(x^{2})\\,dx = \\frac{1}{2}\\int_{0}^{1} f(t)\\,dt = \\frac{1}{2} \\times 6 = 3$이에요. $f$의 식을 몰라도 밭을 옮겨 심으면 넓이를 알 수 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "doyun", text: "이름표만 바꾸는 게 아니라 밭을 옮기는 거라서, 양\u00a0끝도 같이 옮겨야 했구나." },
        { who: "junho", text: "맨 끝 $\\frac{\\pi}{2}$에 있던 막대가 $t = 1$에 가 있었어!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "그래서 넓이는 $\\int_0^1 t\\,dt = \\frac{1}{2}$. 이제야 직사각형 안에 쏙 들어가네." },
        { who: "pago", text: "옮겨 심을 때는 $dt = g'(x)\\,dx$와 끝값을 함께 옮겨요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3SubstStripMove" },
    tex: "\\begin{gathered} \\int_a^b f(g(x))\\,g'(x)\\,dx \\\\ = \\int_{g(a)}^{g(b)} f(t)\\,dt \\\\ (t = g(x),\\ dt = g'(x)\\,dx) \\end{gathered}",
    line: "$t = g(x)$로 옮기면 폭이 $g'(x)$배가 되고, 높이의 $g'(x)$가 그만큼 갚아 넓이가 같아요.",
  },
};

export default lesson;
