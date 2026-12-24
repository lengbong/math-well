/**
 * 지수함수와 로그함수의 미분(고3 미적분Ⅱ, 여러 가지 함수의 미분).
 * 그림 언어: 지수함수 곡선 위의 점 P에서 그은 접선의 직각삼각형. 초록 = 높이 PH, 주황 = 밑변 TH(접선이 x축과 만나는 곳까지).
 *   밑변은 P를 어디로 옮겨도 같아서 '기울기 = 높이 ÷ 밑변'은 늘 높이에 비례한다. 밑변이 꼭 1이 되는 밑이 e.
 * 흐름: 이자 나눠 받기로 e 만나기 → 기울기는 높이에 비례 → 기울기 = 높이인 곡선 eˣ → 자연로그와 aˣ의 미분 → ln x의 미분(거울)
 * 위젯: H3FuncDerivCompound(이자 계단), H3FuncDerivExpSlope(exp: 높이와 밑변, log: 가로와 1)
 */
import type { Lesson } from "@/content/types";
import type { H3FuncDerivExpSlopeState } from "@/widgets/H3FuncDerivExpSlope";

const slope = (s: unknown): H3FuncDerivExpSlopeState | null =>
  s && typeof s === "object" && "lnA" in s && "base" in s && "tx" in s ? (s as H3FuncDerivExpSlopeState) : null;

const B = "#2563eb"; // 파랑(곡선)
const G = "#059669"; // 초록(높이)
const Y = "#d97706"; // 주황(밑변·접선)

const lesson: Lesson = {
  conceptId: "h3-exp-log-derivative",

  hook: {
    title: "이자를 자주 받으면 부자가 될까?",
    comic: [
      {
        scene: "home",
        narration: "이런 은행이 있다면",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "neutral", pose: "point" }],
        lines: [
          { who: "doyun", text: "1년 이자가 100%! 1만\u00a0원을 맡기면 2만\u00a0원이 돼." },
          { who: "minseo", text: "반년마다 50%씩 나눠 받으면 이자에도 이자가 붙어. 2.25만\u00a0원이야." },
        ],
        prop: { item: "bill", label: "1만 원" },
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "neutral", pose: "point" }],
        lines: [
          { who: "harin", text: "그럼 매일, 매초 나눠 받으면 돈이 끝없이 불어나지 않을까?" },
          { who: "junho", text: "세 번으로 나눠 보니 2.37만\u00a0원. 조금밖에 안\u00a0느는데? 어디선가 막힐걸." },
        ],
        prop: { item: "calculator" },
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }],
        lines: [{ who: "doyun", text: "끝없이 잘게 나눠 받으면, 1년\u00a0뒤 돈은 얼마까지 커질까?" }],
        prop: { item: "calendar", label: "1년" },
      },
    ],
    md: `아래 슬라이더로 1년 동안 나눠 받는 횟수를 늘려 보세요. 1년 뒤 금액은 어떻게 변하나요?`,
    widget: { widget: "H3FuncDerivCompound", params: { index: 0 } },
  },

  steps: [
    {
      id: "meet-e",
      title: "끝없이 나눠도 넘지 못하는 수 e",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivCompound",
          params: { index: 1 },
          caption: "n을 끝까지 늘려 보세요. 주황 계단의 끝은 어디까지 올라가나요? '2.718… 선 보기'도 켜 보세요.",
        },
        {
          type: "text",
          md: "n번에 나눠 받으면 한 번 받을 때마다 금액이 $\\left(1 + \\frac{1}{n}\\right)$배가 되고, 이것이 n번 되풀이돼요. 1년에 한 번이면 2, 반년마다면 2.25, 매일이면 약 2.7146이에요.\n\n늘어나기는 하지만 점점 조금씩만 늘어서, **2.71828…이라는 수에 한없이 다가갈 뿐** 넘지 못해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "수 e",
          md: "$n$이 한없이 커질 때 $\\left(1 + \\frac{1}{n}\\right)^n$이 다가가는 값을 $e$로 나타내요. $\\frac{1}{n}$을 $x$로 바꿔 쓰면 다음과 같아요. $e = 2.71828\\cdots$은 무리수예요.",
        },
        { type: "math", tex: "e = \\lim_{x \\to 0}\\,(1 + x)^{\\frac{1}{x}}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "1만 원을 1년 이자율 100%로 맡기고 이자를 **석 달마다 4번** 나눠 받으면, 1년 뒤 금액은 몇 만 원일까요? (소수 둘째 자리까지)",
            answer: 2.44,
            tolerance: 0.006,
            unit: "만 원",
            hints: ["한 번에 $1 + \\frac{1}{4} = 1.25$배씩 불어나요.", "$1.25$를 네 번 곱해요."],
            explain: "$\\left(1 + \\frac{1}{4}\\right)^4 = 1.25^4 = 2.44140625$이니 약 2.44만 원이에요. 위젯에서 n = 4일 때와 같아요.",
          },
        },
      ],
    },
    {
      id: "slope-height",
      title: "지수함수의 기울기는 높이에 비례해요",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivExpSlope",
          params: { mode: "exp", a: 2, px: 0 },
          caption: "점 P를 이리저리 옮겨 보세요. 초록 높이는 바뀌는데, 주황 밑변 TH는 어떤가요?",
        },
        {
          type: "anim",
          anim: "H3ExpTriangleStretch",
          caption: "왜 밑변은 늘 같을까요? 곡선과 접선 삼각형을 통째로 옮기고 늘려 보며 지켜보세요.",
        },
        {
          type: "check",
          key: "slope-height.5",
          question: {
            kind: "choice",
            prompt: "$y = 2^x$에서 $x = 1$일 때 접선의 기울기는 약 1.39예요. 높이가 2배인 $x = 2$에서 접선의 기울기는 약 얼마일까요?",
            choices: ["1.39", "2.08", "2.77", "4"],
            answer: 2,
            hints: ["기울기는 높이에 비례해요.", "$x = 2$의 높이 4는 $x = 1$의 높이 2의 2배예요."],
            explain: "그림에서 높이 1일 때 기울기가 0.693이었어요. 기울기는 높이에 비례하니 높이가 4인 $x = 2$에서는 $4 \\times 0.693 \\approx 2.77$이에요. 위젯에서 P를 $x = 1$에서 $x = 2$로 옮겨 보면 밑변은 그대로 1.44, 높이만 2에서 4로 2배가 돼요.",
          },
        },
        {
          type: "text",
          md: `이제 말로 정리해 봐요. 파란 곡선 $\\textcolor{${B}}{y = 2^x}$ 위의 점 P에서 접선(주황 선)을 그었어요. 접선의 기울기는 직각삼각형의 $\\frac{\\textcolor{${G}}{\\text{높이 PH}}}{\\textcolor{${Y}}{\\text{밑변 TH}}}$예요.\n\nP를 어디로 옮겨도 **주황 밑변은 늘 1.44**예요. 그래서 높이가 2배가 되면 기울기도 2배가 돼요. "기울기 ÷ 높이"는 늘 0.693으로 같아요.`,
        },
        {
          type: "text",
          md: "왜 그럴까요? 미분계수의 정의에 넣어 보면 $2^x$가 통째로 앞으로 빠져나와요.",
        },
        { type: "math", tex: "\\frac{2^{x+h} - 2^x}{h} = 2^x \\cdot \\frac{2^h - 1}{h}" },
        {
          type: "callout",
          tone: "idea",
          md: `지수함수 $y = a^x$의 기울기는 **(지금 높이) × (일정한 수)**예요. 그 일정한 수는 $x = 0$에서의 기울기 $\\lim_{h \\to 0}\\frac{a^h - 1}{h}$이에요. $a = 2$이면 약 0.693이에요.`,
        },
      ],
    },
    {
      id: "slope-equals-height",
      title: "기울기 = 높이인 곡선",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivExpSlope",
          params: { mode: "exp", a: 2, px: 0.5, aSlider: true },
          caption: "밑 a를 바꿔 보세요. 주황 밑변이 꼭 1칸이 되는 a는 얼마쯤인가요?",
        },
        {
          type: "text",
          md: `a를 키우면 곡선이 가팔라지고 주황 밑변은 짧아져요. 밑변이 **꼭 1**이 되면 기울기 = $\\frac{\\textcolor{${G}}{\\text{높이}}}{1}$ = 높이예요. 그때 a는 약 2.72, 바로 앞에서 만난 수 $e$예요.\n\n$y = e^x$는 어느 점에서나 **기울기가 높이와 같은** 곡선이에요. 특히 $x = 0$에서 높이 1이니 기울기도 1이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "eˣ의 미분",
          md: "$y = e^x$는 미분해도 자기 자신이에요. $x = 0$에서의 기울기가 1이라는 것을 극한으로 쓰면 아래 둘째 식이에요.",
        },
        { type: "math", tex: "(e^x)' = e^x" },
        { type: "math", tex: "\\lim_{x \\to 0}\\frac{e^x - 1}{x} = 1" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 2e^x + x^2$일 때, $f'(0)$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$(e^x)' = e^x$, $(x^2)' = 2x$예요.", "$f'(x) = 2e^x + 2x$에 $x = 0$을 넣어요."],
            explain: "$f'(x) = 2e^x + 2x$이니 $f'(0) = 2 \\cdot 1 + 0 = 2$예요.",
          },
        },
      ],
    },
    {
      id: "natural-log",
      title: "자연로그와 aˣ의 미분",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivExpSlope",
          params: { mode: "exp", a: 3, px: 0, aSlider: true },
          caption: "a = 2, 3, 4로 바꾸며 '기울기 ÷ 높이'를 적어 보세요. 그 값은 a와 어떤 관계일까요?",
        },
        {
          type: "text",
          md: "밑이 $e$인 로그 $\\log_e x$를 **자연로그**라 하고 $\\ln x$로 써요. 위젯의 '기울기 ÷ 높이'는 $a = 2$이면 0.693, $a = 3$이면 1.099예요. 계산기로 $\\ln 2$, $\\ln 3$을 구해 보면 똑같아요.\n\n까닭은 $a = e^{\\ln a}$이기 때문이에요. 그래서 $a^h - 1 = e^{h\\ln a} - 1$이고, 앞 단계의 극한을 쓰면 $\\frac{a^h - 1}{h} \\to \\ln a$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "aˣ의 미분",
          md: "$a > 0$, $a \\ne 1$일 때, 기울기 = 높이 × $\\ln a$예요.",
        },
        { type: "math", tex: "(a^x)' = a^x \\ln a" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $y = 3^x$의 도함수는 무엇일까요?",
            choices: ["$x \\cdot 3^{x-1}$", "$3^x$", "$3^x \\ln 3$", "$\\frac{3^x}{\\ln 3}$"],
            answer: 2,
            hints: ["지수함수의 기울기는 (높이) × (일정한 수)예요.", "그 일정한 수가 $\\ln 3$이에요."],
            explain: "$(a^x)' = a^x \\ln a$에서 $a = 3$이니 $(3^x)' = 3^x \\ln 3$이에요. $x \\cdot 3^{x-1}$은 $x^n$의 미분법을 잘못 가져온 것이에요. 지수함수는 변수가 지수에 있어요.",
          },
        },
      ],
    },
    {
      id: "log-derivative",
      title: "ln x의 기울기는 1/x",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivExpSlope",
          params: { mode: "log", px: 2 },
          caption: "점 P를 옮기며 접선이 y축까지 '내려간 길이'를 보세요. 그다음 'y = eˣ와 거울' 스위치를 켜 보세요.",
        },
        {
          type: "text",
          md: `$y = \\ln x$ 위의 점 P에서 y축까지 가는 동안 접선은 **늘 1만큼만** 내려가요. 가로로 간 거리는 $\\textcolor{${G}}{x}$이니 기울기는 $\\frac{1}{\\textcolor{${G}}{x}}$예요.\n\n$y = \\ln x$는 $y = e^x$를 거울 $y = x$에 비춘 그래프예요. 스위치를 켜면 $y = e^x$ 위의 점 P′에 앞에서 본 '밑변이 늘 1'인 점선 삼각형이 보여요. 그 삼각형을 거울에 비춘 것이 지금의 '세로가 늘 1'인 삼각형이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "로그함수의 미분",
          md: "$x > 0$에서 $(\\ln x)' = \\frac{1}{x}$이에요. 밑이 $a$이면 $\\log_a x = \\frac{\\ln x}{\\ln a}$이므로 아래 둘째 식이 돼요.",
        },
        { type: "math", tex: "(\\ln x)' = \\frac{1}{x}" },
        { type: "math", tex: "(\\log_a x)' = \\frac{1}{x \\ln a}" },
        {
          type: "reveal",
          label: "식으로 확인하기",
          blocks: [
            { type: "math", tex: "\\frac{\\ln(x+h) - \\ln x}{h} = \\frac{1}{h}\\ln\\left(1 + \\frac{h}{x}\\right)" },
            {
              type: "text",
              md: "$t = \\frac{h}{x}$로 놓으면 이 식은 $\\frac{1}{x}\\ln(1 + t)^{\\frac{1}{t}}$이에요. $h \\to 0$이면 $t \\to 0$이고, $(1 + t)^{\\frac{1}{t}} \\to e$이니 $\\frac{1}{x}\\ln e = \\frac{1}{x}$이에요. 같은 방법으로 $\\lim_{x \\to 0}\\frac{\\ln(1 + x)}{x} = 1$도 얻어요.",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = \\ln x$ 위의 점 $(4, \\ln 4)$에서 접선의 기울기는 얼마일까요?",
            answer: 1 / 4,
            hints: ["$(\\ln x)' = \\frac{1}{x}$이에요.", "$x = 4$를 넣어요."],
            explain: "$(\\ln x)' = \\frac{1}{x}$이니 $x = 4$에서 기울기는 $\\frac{1}{4}$이에요. 위젯에서 P를 $x = 4$에 두면 가로 4 동안 1만큼 내려가요.",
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
          md: "'지금 양에 비례해서 변하는' 것은 모두 $e^x$로 나타나요. 세균은 많을수록 빨리 늘고, 뜨거운 커피는 주변과 온도 차가 클수록 빨리 식고, 방사성 물질은 남은 양이 많을수록 빨리 줄어요. '기울기 = 높이 × 일정한 수'가 바로 이 성질이에요.",
        },
      ],
      children: [
        {
          id: "why-use-growth",
          question: "그럼 2ˣ 같은 다른 지수함수는요?",
          answer: [
            {
              type: "text",
              md: "$2^x = e^{x \\ln 2}$처럼 모든 지수함수는 $e$를 밑으로 바꿔 쓸 수 있어요. 그래서 과학에서는 밑을 $e$ 하나로 통일하고, 빠르기는 지수 앞의 수(여기서는 $\\ln 2$)로 나타내요. 지수함수의 그래프 모양은 고2에서 배웠어요.",
            },
          ],
          leadsTo: "h2-exponential-function",
        },
      ],
    },
    {
      id: "why-not-infinite",
      question: "이자를 더 자주 받는데 왜 끝없이 커지지 않아요?",
      answer: [
        {
          type: "text",
          md: "자주 받을수록 한 번에 붙는 이자 $\\frac{1}{n}$이 작아지기 때문이에요. 횟수는 늘지만 한 번의 몫이 줄어서, 두 힘이 겨루다가 2.718…에서 멈춰요. 위젯에서 n을 365에서 525600으로 1000배 넘게 늘려도 금액은 0.004만큼밖에 늘지 않아요.",
        },
      ],
      children: [
        {
          id: "why-one-power",
          question: "1에 가까운 수를 무한 번 곱하면 그냥 1 아니에요?",
          answer: [
            {
              type: "text",
              md: "밑이 1에 다가가는 동시에 지수가 커지기 때문에 '1'이라고 단정할 수 없어요. 밑이 1로 다가가는 빠르기와 지수가 커지는 빠르기가 정확히 맞물리면 $e$가 나와요. 이렇게 두 부분이 함께 변하는 꼴은 함숫값을 넣지 말고 극한으로 따져야 해요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
    {
      id: "why-e",
      question: "왜 하필 2.718…처럼 이상한 수를 밑으로 써요?",
      answer: [
        {
          type: "text",
          md: "기울기와 높이가 **똑같아지는 밑이 그 수 하나뿐**이기 때문이에요. 밑이 $e$이면 $(e^x)' = e^x$로 미분 공식에 쓸데없는 수가 붙지 않아요. 다른 밑은 늘 $\\ln a$가 따라붙어요.",
        },
      ],
      children: [
        {
          id: "why-e-history",
          question: "e라는 이름은 누가 붙였어요?",
          answer: [
            {
              type: "text",
              md: "17세기에 야코프 베르누이가 바로 이 연속복리 문제를 연구하면서 $\\left(1 + \\frac{1}{n}\\right)^n$이 2와 3 사이의 값에 다가간다는 것을 알아냈어요. 그 뒤 18세기에 오일러가 이 수를 $e$라는 문자로 나타내고 소수점 아래 여러 자리까지 계산해서, 지금의 이름이 자리 잡았어요.",
            },
          ],
        },
        {
          id: "why-ln-name",
          question: "ln은 log와 뭐가 달라요?",
          answer: [
            {
              type: "text",
              md: "$\\ln x$는 $\\log_e x$를 짧게 쓴 것뿐이에요. 로그의 성질($\\ln xy = \\ln x + \\ln y$ 등)은 그대로 성립해요. 상용로그 $\\log_{10}$이 계산에 편했다면, 자연로그는 미분에 편한 로그예요.",
            },
          ],
          leadsTo: "h2-logarithm",
        },
      ],
    },
    {
      id: "why-not-power-rule",
      question: "xⁿ의 미분처럼 (3ˣ)′ = x·3ˣ⁻¹ 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $x^n$의 미분법은 **밑이 변하고 지수가 고정**된 함수에 쓰는 거예요. $3^x$는 거꾸로 밑이 고정이고 지수가 변해요. 실제로 $x = 0$에서 $x \\cdot 3^{x-1} = 0$인데, 그래프 $y = 3^x$의 $x = 0$에서의 기울기는 0이 아니라 약 1.1이에요.",
        },
      ],
      children: [
        {
          id: "why-power-rule-root",
          question: "xⁿ의 미분법은 어떻게 나왔었죠?",
          answer: [
            {
              type: "text",
              md: "$(x+h)^n$을 전개하면 $x^n + nx^{n-1}h + (h^2$이 곱해진 항들$)$이에요. $x^n$을 빼고 $h$로 나눈 뒤 $h \\to 0$이면 $nx^{n-1}$만 남아요. 지수가 고정된 자연수라서 전개할 수 있었던 거예요.",
            },
          ],
          leadsTo: "h2-derivative",
        },
      ],
    },
    {
      id: "why-one-over-x",
      question: "로그를 미분하면 왜 로그가 사라지고 1/x이 돼요?",
      answer: [
        {
          type: "text",
          md: "$y = \\ln x$는 $y = e^x$를 거울 $y = x$에 비춘 것이에요. 거울에 비추면 가로와 세로가 바뀌니 기울기는 **역수**가 돼요. $e^x$ 위의 점 $(t, e^t)$에서 기울기는 $e^t$이니, 비친 점 $(e^t, t)$에서 $\\ln x$의 기울기는 $\\frac{1}{e^t}$이에요. 그 점의 $x$좌표가 $e^t$이니 곧 $\\frac{1}{x}$이에요.",
        },
      ],
      children: [
        {
          id: "why-mirror-reciprocal",
          question: "거울에 비추면 왜 기울기가 역수가 돼요?",
          answer: [
            {
              type: "text",
              md: "기울기는 (세로로 간 거리) ÷ (가로로 간 거리)예요. 직선 $y = x$에 비추면 점 $(a, b)$가 $(b, a)$로 가서 가로와 세로가 맞바뀌어요. 그래서 $\\frac{\\text{세로}}{\\text{가로}}$가 $\\frac{\\text{가로}}{\\text{세로}}$로, 곧 역수가 돼요. 역함수의 그래프가 $y = x$에 대칭인 것과 같은 이야기예요.",
            },
          ],
          leadsTo: "h1-inverse-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-exp-at-zero",
      title: "0에서의 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = e^x + 3x$일 때, $f'(0)$의 값은 얼마일까요?",
        answer: 4,
        hints: ["$e^x$는 미분해도 $e^x$예요.", "$f'(x) = e^x + 3$이에요."],
        explain: "$f'(x) = e^x + 3$이니 $f'(0) = e^0 + 3 = 1 + 3 = 4$예요.",
      },
    },
    {
      id: "find-e",
      title: "밑변이 1인 곡선 찾기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "밑 $a$를 조절해서 **'기울기 ÷ 높이'가 1**이 되게, 곧 주황 밑변 TH가 꼭 1이 되게 해 보세요.",
        widget: "H3FuncDerivExpSlope",
        params: { mode: "exp", a: 2, px: 0.5, aSlider: true },
        goal: (s) => {
          const m = slope(s);
          return !!m && Math.abs(m.lnA - 1) <= 0.01;
        },
        hints: ["$a$를 키우면 밑변이 짧아져요.", "$a$가 2.7과 2.75 사이쯤일 때를 찾아보세요."],
        explain: "$a \\approx 2.72$일 때 밑변이 1이 되고 기울기 = 높이가 돼요. 이 밑이 $e = 2.71828\\cdots$이고, '기울기 ÷ 높이'는 $\\ln a$였으니 $\\ln e = 1$이에요.",
      },
    },
    {
      id: "tangent-through-origin",
      title: "원점을 지나는 접선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "곡선 $y = e^x$ 위의 점 P를 옮겨서, P에서 그은 접선이 **원점을 지나게** 해 보세요.",
        widget: "H3FuncDerivExpSlope",
        params: { mode: "exp", aE: true, px: -1 },
        goal: (s) => {
          const m = slope(s);
          return !!m && Math.abs(m.lnA - 1) < 1e-3 && Math.abs(m.tx) < 1e-3;
        },
        hints: ["접선이 x축과 만나는 점 T가 원점에 오면 돼요.", "$y = e^x$에서 밑변 TH는 늘 1이에요. 그럼 H는 어디에 있어야 할까요?"],
        explain: "$y = e^x$에서는 밑변이 늘 1이니, T가 원점이려면 H가 $x = 1$에 있어야 해요. 곧 P$(1, e)$이고, 접선의 기울기는 높이와 같은 $e$라서 접선은 $y = ex$예요.",
      },
    },
    {
      id: "x-ln-x",
      title: "곱의 미분법과 함께",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x \\ln x$일 때, $f'(e)$의 값은 얼마일까요?",
        answer: 2,
        hints: ["곱의 미분법 $\\{f(x)g(x)\\}' = f'(x)g(x) + f(x)g'(x)$를 써요.", "$f'(x) = 1 \\cdot \\ln x + x \\cdot \\frac{1}{x}$예요."],
        explain: "$f'(x) = \\ln x + x \\cdot \\frac{1}{x} = \\ln x + 1$이에요. $f'(e) = \\ln e + 1 = 1 + 1 = 2$예요.",
      },
    },
    {
      id: "boss-two-limits",
      title: "두 극한을 한꺼번에",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "극한값 $\\displaystyle\\lim_{x \\to 0}\\frac{\\ln(1 + 3x)}{e^{2x} - 1}$을 구해 보세요.",
        answer: 3 / 2,
        hints: [
          "$\\lim_{t \\to 0}\\frac{\\ln(1+t)}{t} = 1$, $\\lim_{t \\to 0}\\frac{e^t - 1}{t} = 1$을 쓰려면 분자를 $3x$, 분모를 $2x$로 나눠야 해요.",
          "$\\frac{\\ln(1+3x)}{3x} \\cdot \\frac{2x}{e^{2x} - 1} \\cdot \\frac{3x}{2x}$로 바꿔 써요.",
        ],
        explain: "주어진 식은 $\\frac{\\ln(1+3x)}{3x} \\cdot \\frac{2x}{e^{2x} - 1} \\cdot \\frac{3}{2}$이에요. $x \\to 0$이면 $3x \\to 0$, $2x \\to 0$이니 앞의 두 분수는 각각 1로 가요. 극한값은 $1 \\cdot 1 \\cdot \\frac{3}{2} = \\frac{3}{2}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "매초 나눠 받아도 2.718…만\u00a0원을 못 넘네. 횟수만 생각했어." },
        { who: "junho", text: "그 수가 $e$였지! 횟수가 늘어도 한\u00a0번에 붙는 이자율은 그만큼 줄어드니까." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "proud" }],
      lines: [
        { who: "doyun", text: "그 $e$가 기울기와 높이가 똑같은 곡선의 밑이었어." },
        { who: "minseo", text: "그래서 $e^x$는 미분해도 자기 자신이야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3ExpTriangleStretch" },
    tex: "\\begin{gathered} (e^x)' = e^x \\\\ (\\ln x)' = \\frac{1}{x} \\ (x > 0) \\end{gathered}",
    line: "지수함수의 기울기는 높이에 비례하고, 그 비율이 꼭 $1$인 밑이 $e$예요.",
  },
};

export default lesson;
