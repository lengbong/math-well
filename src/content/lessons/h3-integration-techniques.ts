/**
 * 여러 가지 함수의 적분(고3 미적분Ⅱ, 여러 가지 함수의 적분법).
 * 그림 언어: 기울기 지도. 파란 짧은 선 = 그 자리의 기울기 f(x)(표지판), 초록 곡선 = 표지판을 따라 걸은 길 y = F(x) + C,
 * 주황 = 적분상수 C(길을 위아래로 옮기는 손잡이). 길 위 표지판이 곡선에 딱 붙으면 F′ = f.
 * 흐름: 지도 읽기(eˣ) → 길을 옮겨도 된다(+C) → 삼각함수 후보 고르기 → 1/x와 ln|x| → aˣ와 공식 모음
 * 위젯: H3IntegSlopeWalk
 */
import type { Lesson } from "@/content/types";
import type { H3IntegSlopeWalkState } from "@/widgets/H3IntegSlopeWalk";

const walk = (s: unknown): H3IntegSlopeWalkState | null =>
  s && typeof s === "object" && "match" in s && "through" in s && "cand" in s ? (s as H3IntegSlopeWalkState) : null;

const lesson: Lesson = {
  conceptId: "h3-integration-techniques",

  hook: {
    title: "표지판만 남은 산길",
    comic: [
      {
        scene: "outdoors",
        narration: "안개 낀 산길",
        actors: [{ who: "doyun", mood: "worried", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "paper", label: "기울기 $e^{x}$" },
        lines: [
          { who: "doyun", text: "안개 때문에 길은 지워지고 기울기 표지판만 남았어." },
          { who: "junho", text: "표지판마다 기울기가 $e^{x}$래! $x = 0$에서는 $1$이고." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "neutral", pose: "think" }],
        lines: [
          { who: "minseo", text: "$x^{n}$처럼 지수를 하나 올리고 나누면, 길은 $\\frac{e^{x+1}}{x+1}$이야." },
          { who: "harin", text: "음, 반대로 지수를 앞으로 내려서 $xe^{x-1}$ 아닐까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "thinking" }, { who: "doyun", mood: "neutral", pose: "point" }],
        lines: [{ who: "doyun", text: "어느 길이든 표지판을 따라가야\u00a0해. 기울기가 어디서나 $e^{x}$인 길은 어떤 곡선일까?" }],
      },
    ],
    md: "파란 짧은 선이 표지판, 초록 곡선이 길이에요. 주황 손잡이로 길을 위아래로 옮겨 보세요.",
    widget: { widget: "H3IntegSlopeWalk", params: { fn: "exp", reveal: false } },
  },

  steps: [
    {
      id: "read-map",
      title: "기울기 지도 읽기",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSlopeWalk",
          params: { fn: "exp" },
          caption: "같은 세로줄의 파란 표지판끼리 비교해 보세요. 오른쪽으로 갈수록 표지판은 어떻게 변하나요?",
        },
        {
          type: "text",
          md: "파란 표지판은 **같은 세로줄에서는 모두 같은 기울기**예요. 기울기가 $x$에만 달려 있기 때문이에요. $x = 0$에서는 기울기 1, $x = 1$에서는 약 2.7($e$)로 점점 가팔라져요.\n\n초록 길 $y = e^{x}$ 위의 진한 표지판은 곡선에 딱 붙어 있어요. 곧 이 길은 어디서나 기울기가 $e^{x}$예요. 미분하면 자기 자신인 $e^{x}$이기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "부정적분 = 표지판을 따라 걸은 길",
          md: "기울기 $f(x)$가 주어졌을 때, 미분하면 $f(x)$가 되는 함수 $F(x)$를 찾는 것이 **부정적분**이에요. 미분 공식을 **거꾸로 읽으면** 돼요.\n$(e^{x})' = e^{x}$이니 $e^{x}$의 부정적분은 $e^{x}$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$F'(x) = e^{x}$인 함수 $F(x)$는 무엇일까요?",
            choices: ["$xe^{x-1}$", "$e^{x}$", "$e^{x+1}$을 $x+1$로 나눈 것", "$\\frac{1}{e^{x}}$"],
            answer: 1,
            hints: ["미분하면 자기 자신이 되는 함수를 떠올려요."],
            explain: "$(e^{x})' = e^{x}$이에요. 그래서 $F(x) = e^{x}$이면 $F'(x) = e^{x}$예요. 지도의 초록 길이 바로 이 곡선이에요.",
          },
        },
      ],
    },
    {
      id: "plus-c",
      title: "길을 옮겨도 된다: 적분상수 C",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSlopeWalk",
          params: { fn: "exp" },
          caption: "주황 손잡이를 위아래로 끌어 보세요. 옮긴 길 위의 진한 표지판도 여전히 곡선에 붙어 있나요?",
        },
        {
          type: "text",
          md: "길을 통째로 위로 2만큼 옮기면 $y = e^{x} + 2$가 돼요. 같은 세로줄의 표지판은 모두 같으니, 옮긴 길도 표지판을 **그대로** 따라가요.\n\n그래서 표지판을 따르는 길은 하나가 아니라 위아래로 얼마든지 있어요. 그 높이 차이를 주황 $C$로 나타내요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "적분상수",
          md: "$F'(x) = f(x)$이면 $f(x)$의 부정적분은 $F(x) + C$ 꼴로 모두 나타나요. $C$를 **적분상수**라 해요. 상수는 미분하면 0이라, 더해도 기울기가 바뀌지 않아요.",
        },
        { type: "math", tex: "\\int e^{x}\\,dx = e^{x} + C" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$F'(x) = e^{x}$이고 $F(0) = 3$이에요. $F(x) = e^{x} + C$에서 상수 $C$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$F(0) = e^{0} + C$이에요.", "$e^{0} = 1$이에요."],
            explain: "$F(0) = e^{0} + C = 1 + C = 3$이니 $C = 2$예요. 지도에서 길이 점 $(0, 3)$을 지나도록 위로 2만큼 옮긴 것이에요.",
          },
        },
      ],
    },
    {
      id: "trig",
      title: "삼각함수: 후보 고르기",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSlopeWalk",
          params: { fn: "sin", cands: ["cos", "negsin", "negcos"], cand: "cos" },
          caption: "이번 표지판은 기울기가 sin x예요. 세 후보 가운데 진한 표지판이 모두 곡선에 붙는 길은 어느 것인가요?",
        },
        {
          type: "text",
          md: "$y = \\cos x$는 $x = 1$ 근처에서 내려가는데 표지판은 올라가라고 해요. 정반대예요. 뒤집은 $y = -\\cos x$로 바꾸면 표지판이 모두 곡선에 붙어요.\n\n미분 공식으로 확인하면 $(\\cos x)' = -\\sin x$이니 $(-\\cos x)' = \\sin x$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "미분 공식 $(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$를 거꾸로 읽어요.",
        },
        { type: "math", tex: "\\int \\sin x\\,dx = -\\cos x + C" },
        { type: "math", tex: "\\int \\cos x\\,dx = \\sin x + C" },
        {
          type: "callout",
          tone: "warn",
          title: "부호 실수",
          md: "$\\sin x$의 부정적분을 $\\cos x + C$로 쓰기 쉬워요. 미분해서 확인하면 $-\\sin x$가 나와 틀린 것을 알 수 있어요. 적분한 뒤에는 늘 **미분해서 되돌아오는지** 확인해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int 3\\cos x\\,dx$는 무엇일까요?",
            choices: ["$3\\sin x + C$", "$-3\\sin x + C$", "$3\\cos x + C$", "$-3\\cos x + C$"],
            answer: 0,
            hints: ["상수배는 그대로 두고 $\\cos x$만 적분해요.", "미분해서 $\\cos x$가 되는 것은?"],
            explain: "$(3\\sin x)' = 3\\cos x$이니 $\\int 3\\cos x\\,dx = 3\\sin x + C$예요.",
          },
        },
      ],
    },
    {
      id: "recip",
      title: "1/x의 길은 양쪽에",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSlopeWalk",
          params: { fn: "recip", cands: ["negrecip2", "lnx", "lnabs"], cand: "negrecip2" },
          caption: "표지판의 기울기가 1/x예요. 왼쪽(x < 0)에도 표지판이 있어요. 왼쪽과 오른쪽 모두에서 표지판을 따르는 후보는 어느 것인가요?",
        },
        {
          type: "text",
          md: "$y = -\\frac{1}{x^{2}}$는 $\\frac{1}{x}$를 **미분해 버린** 것이라 표지판과 전혀 안 맞아요. $y = \\ln x$는 오른쪽에서는 딱 맞지만 왼쪽에는 길이 아예 없어요. 로그는 양수에서만 정의되니까요.",
        },
        {
          type: "anim",
          anim: "H3IntegLnMirror",
          caption: "오른쪽 길 $y = \\ln x$를 $y$축에 비춰 보세요. 비춘 길은 왼쪽 표지판에도 붙을까요?",
        },
        {
          type: "check",
          key: "recip.see",
          question: {
            kind: "choice",
            prompt: "비춘 왼쪽 길 $y = \\ln|x|$에서 $x = -4$인 곳의 접선의 기울기는 얼마일까요?",
            choices: ["$\\frac{1}{4}$", "$-\\frac{1}{4}$", "$-\\frac{1}{16}$", "$x < 0$이라 기울기가 없어요"],
            answer: 1,
            hints: ["거울에 비추면 올라가던 길이 내려가는 길이 돼요.", "표지판의 기울기 $\\frac{1}{x}$에 $x = -4$를 넣어 보세요."],
            explain: "오른쪽 길은 $x = 4$에서 기울기가 $\\frac{1}{4}$이에요. $y$축에 비추면 가파른 정도는 같고 방향만 뒤집혀 $-\\frac{1}{4}$이 돼요. 왼쪽 표지판 $\\frac{1}{x} = \\frac{1}{-4}$과 똑같아요.",
          },
        },
        {
          type: "text",
          md: "$y = \\ln|x|$는 오른쪽 길을 거울에 비춰 왼쪽에도 길을 만들어요. 양쪽 모두 표지판에 붙어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x \\neq 0$에서 $(\\ln|x|)' = \\frac{1}{x}$예요. 그리고 $x > 0$에서 지수가 $-1$이 아닌 실수 $\\alpha$이면 $x^{\\alpha}$의 부정적분은 다항함수 때와 같은 모양이에요.",
        },
        { type: "math", tex: "\\int \\frac{1}{x}\\,dx = \\ln|x| + C" },
        { type: "math", tex: "\\int x^{\\alpha}\\,dx = \\frac{x^{\\alpha+1}}{\\alpha+1} + C" },
        {
          type: "text",
          md: "두 번째 공식은 $\\alpha \\neq -1$일 때만 써요. $\\alpha = -1$이면 분모가 0이 되는데, 그 빈자리를 $\\ln|x|$가 채워요.",
        },
        {
          type: "check",
          key: "recip.6",
          question: {
            kind: "numeric",
            prompt: "정적분 $\\int_{1}^{e^{2}} \\frac{1}{x}\\,dx$의 값은 얼마일까요?",
            answer: 2,
            hints: ["부정적분은 $\\ln|x|$예요.", "$\\ln e^{2} - \\ln 1$을 계산해요."],
            explain: "$\\int_{1}^{e^{2}} \\frac{1}{x}\\,dx = \\Big[\\ln|x|\\Big]_{1}^{e^{2}} = \\ln e^{2} - \\ln 1 = 2 - 0 = 2$예요.",
          },
        },
      ],
    },
    {
      id: "exp-a",
      title: "2ˣ의 길과 공식 모음",
      blocks: [
        {
          type: "widget",
          widget: "H3IntegSlopeWalk",
          params: { fn: "exp2", cands: ["2x", "2xmul", "2xln"], cand: "2x" },
          caption: "기울기가 2ˣ인 표지판이에요. y = 2ˣ는 표지판보다 가파른가요, 완만한가요? 어느 후보가 딱 맞나요?",
        },
        {
          type: "text",
          md: "$(2^{x})' = 2^{x}\\ln 2$예요. $\\ln 2 \\approx 0.69$라 $y = 2^{x}$는 표지판보다 **완만**해요. $y = 2^{x}\\ln 2$는 더 완만해지고요.\n\n기울기를 $\\frac{1}{\\ln 2}$배만큼 키워야 하니 $\\frac{2^{x}}{\\ln 2}$가 맞아요. 실제로 $\\left(\\frac{2^{x}}{\\ln 2}\\right)' = \\frac{2^{x}\\ln 2}{\\ln 2} = 2^{x}$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $a \\neq 1$일 때 $(a^{x})' = a^{x}\\ln a$이니, 거꾸로 읽으면 다음과 같아요.",
        },
        { type: "math", tex: "\\int a^{x}\\,dx = \\frac{a^{x}}{\\ln a} + C" },
        {
          type: "reveal",
          label: "여러 가지 함수의 부정적분 모음",
          blocks: [
            {
              type: "text",
              md: "모두 미분 공식을 거꾸로 읽은 것이에요. 미분해서 확인해 보세요.\n\n- $\\int e^{x}\\,dx = e^{x} + C$\n- $\\int a^{x}\\,dx = \\frac{a^{x}}{\\ln a} + C$\n- $\\int \\frac{1}{x}\\,dx = \\ln|x| + C$\n- $\\int \\sin x\\,dx = -\\cos x + C$\n- $\\int \\cos x\\,dx = \\sin x + C$\n- $\\int \\sec^{2} x\\,dx = \\tan x + C$\n- $\\int \\csc^{2} x\\,dx = -\\cot x + C$\n- $\\int \\sec x\\tan x\\,dx = \\sec x + C$\n- $\\int \\csc x\\cot x\\,dx = -\\csc x + C$",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int 3^{x}\\,dx$는 무엇일까요?",
            choices: ["$3^{x} + C$", "$3^{x}\\ln 3 + C$", "$\\frac{3^{x}}{\\ln 3} + C$", "$\\frac{3^{x+1}}{x+1} + C$"],
            answer: 2,
            hints: ["$(3^{x})' = 3^{x}\\ln 3$이에요.", "$\\ln 3$이 생기지 않도록 미리 나눠 둬요."],
            explain: "$\\left(\\frac{3^{x}}{\\ln 3}\\right)' = \\frac{3^{x}\\ln 3}{\\ln 3} = 3^{x}$이니 답은 $\\frac{3^{x}}{\\ln 3} + C$예요. $\\frac{3^{x+1}}{x+1}$은 $x^{\\alpha}$ 공식을 잘못 가져온 것이에요. 여기서는 $x$가 지수 자리에 있어요.",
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
          md: "자연에서는 **변하는 빠르기**를 먼저 아는 경우가 많아요. 뜨거운 커피가 식는 빠르기, 약이 몸에서 줄어드는 빠르기는 지수함수로, 교류 전류나 진자의 흔들림은 삼각함수로 나타나요.\n\n빠르기(기울기)를 알 때 실제 양(길)을 되찾는 것이 적분이에요. 다항함수만 적분할 수 있으면 이런 현상을 다룰 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-use-speed",
          question: "빠르기만 알면 정말 실제 양을 알 수 있어요?",
          answer: [
            {
              type: "text",
              md: "출발점 하나만 더 알면 돼요. 기울기 지도에서 길은 위아래로 여러 개였지만, \"$x = 0$에서 높이 3\"처럼 한 점을 정하면 길이 하나로 정해져요. 속도로 위치를 구할 때 처음 위치가 필요한 것과 같아요.",
            },
          ],
          leadsTo: "h2-integral-application",
        },
      ],
    },
    {
      id: "why-plus-c",
      question: "왜 꼭 + C를 붙여요?",
      answer: [
        {
          type: "text",
          md: "상수는 미분하면 0이라서, $e^{x}$도 $e^{x} + 2$도 $e^{x} - 5$도 미분하면 모두 $e^{x}$예요. 기울기만 보고는 그중 어느 것인지 알 수 없어요. 그래서 \"이런 것들 전부\"라는 뜻으로 $+ C$를 붙여요.\n\n지도에서는 같은 세로줄의 표지판이 모두 같아서 길을 위아래로 옮겨도 되는 것이었어요.",
        },
      ],
      children: [
        {
          id: "why-plus-c-only",
          question: "위아래로 옮기는 것 말고 다른 모양의 길은 없어요?",
          answer: [
            {
              type: "text",
              md: "없어요. 두 길 $F$, $G$가 모두 표지판을 따르면 $(F - G)' = f - f = 0$이에요. 끊긴 데 없는 한 구간에서 도함수가 늘 0인 함수는 평균값 정리에 따라 그 구간에서 상수예요. 그래서 두 길의 차이는 상수, 곧 위아래로 옮긴 것뿐이에요.\n\n단, $\\frac{1}{x}$처럼 길이 $x = 0$에서 끊기면 왼쪽 길과 오른쪽 길은 따로따로 옮길 수 있어요.",
            },
          ],
          leadsTo: "h2-tangent-line",
        },
      ],
    },
    {
      id: "why-abs",
      question: "1/x의 적분에 왜 절댓값이 붙어요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{1}{x}$는 $x < 0$에서도 정의되는데, $\\ln x$는 $x > 0$에서만 정의돼요. 그래서 $\\ln x$만으로는 왼쪽 길을 만들 수 없어요. $x < 0$에서는 $\\ln(-x)$가 표지판을 따르는 길이에요. 두 경우를 한 번에 쓴 것이 $\\ln|x|$예요.",
        },
      ],
      children: [
        {
          id: "why-abs-check",
          question: "ln(−x)를 미분하면 정말 1/x가 나와요?",
          answer: [
            {
              type: "text",
              md: "합성함수의 미분법으로 확인해요. 속 함수 $-x$의 미분은 $-1$이니 $\\{\\ln(-x)\\}' = \\frac{1}{-x} \\times (-1) = \\frac{1}{x}$예요. 예를 들어 $x = -2$에서 기울기는 $-\\frac{1}{2}$로, 표지판과 같아요.",
            },
          ],
          leadsTo: "h3-exp-log-derivative",
        },
      ],
    },
    {
      id: "why-minus-cos",
      question: "sin x를 적분하면 왜 cos x가 아니라 −cos x예요?",
      answer: [
        {
          type: "text",
          md: "$\\cos x$를 미분하면 $-\\sin x$가 나와요. 부호가 하나 붙으니, $\\sin x$가 나오게 하려면 미리 $-$를 붙여 둬야 해요. 지도에서 $y = \\cos x$는 표지판과 반대 방향으로 기울어 있었어요.",
        },
      ],
      children: [
        {
          id: "why-cos-derivative",
          question: "cos x를 미분하면 왜 −sin x가 돼요?",
          answer: [
            {
              type: "text",
              md: "관람차를 떠올려요. 반지름 1인 관람차의 칸이 각 $x$만큼 돌았을 때 높이(중심 기준)가 $\\sin x$, 중심에서 옆으로 떨어진 거리가 $\\cos x$예요. 꼭대기를 향해 갈 때($0 < x < \\frac{\\pi}{2}$) 높이는 늘고 옆 거리는 줄어요. 그래서 $\\cos x$의 변화율은 음수예요. 정확히 계산하면 $-\\sin x$가 나와요. 덧셈정리로 증명하는 방법은 삼각함수의 미분에서 다뤄요.",
            },
          ],
          leadsTo: "h3-trig-derivative",
        },
      ],
    },
    {
      id: "why-alpha",
      question: "x^α 공식은 왜 α = −1일 때만 안 돼요?",
      answer: [
        {
          type: "text",
          md: "공식에 넣으면 $\\frac{x^{0}}{0}$이 되어 0으로 나누게 돼요. $x^{0} = 1$을 미분하면 0이라, 어떤 거듭제곱 $x^{\\beta}$를 미분해도 $x^{-1}$은 나오지 않아요. 거듭제곱 가족에는 $\\frac{1}{x}$의 길이 없는 거예요.",
        },
      ],
      children: [
        {
          id: "why-alpha-log",
          question: "그 빈자리를 왜 하필 로그가 채워요?",
          answer: [
            {
              type: "text",
              md: "$(\\ln x)' = \\frac{1}{x}$이기 때문이에요. 지수함수 $e^{x}$의 역함수인 로그함수는 기울기가 $\\frac{1}{x}$로, 거듭제곱 가족이 비워 둔 자리에 꼭 맞아요.",
            },
          ],
          leadsTo: "h2-log-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pass-ring",
      title: "고리를 지나는 길",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "기울기가 $e^{x}$인 표지판 지도예요. 주황 손잡이로 길을 옮겨 **주황 고리 $(0, 3)$을 지나게** 해 보세요.",
        widget: "H3IntegSlopeWalk",
        params: { fn: "exp", target: [0, 3] },
        goal: (s) => {
          const m = walk(s);
          return !!m && m.match && m.through;
        },
        hints: ["손잡이는 $x = 0$ 세로줄 위에 있어요.", "$e^{0} = 1$이니 길을 위로 얼마만큼 옮기면 될까요?"],
        explain: "$y = e^{x} + C$가 $(0, 3)$을 지나려면 $1 + C = 3$, 곧 $C = 2$예요. 표지판을 따르면서 한 점을 지나는 길은 하나뿐이에요.",
      },
    },
    {
      id: "cos-back",
      title: "미분을 거꾸로",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$(\\sin x)' = \\cos x$예요. $\\int \\cos x\\,dx$는 무엇일까요?",
        choices: ["$\\sin x + C$", "$-\\sin x + C$", "$\\cos x + C$", "$-\\cos x + C$"],
        answer: 0,
        hints: ["미분하면 $\\cos x$가 되는 함수를 찾아요."],
        explain: "$(\\sin x)' = \\cos x$를 거꾸로 읽으면 $\\int \\cos x\\,dx = \\sin x + C$예요.",
      },
    },
    {
      id: "sin-path",
      title: "sin x 지도의 길",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "기울기가 $\\sin x$인 표지판 지도예요. 알맞은 길 후보를 고르고 길을 옮겨, 표지판을 따르면서 **주황 고리 $(0, 0.5)$를 지나는** 길을 만들어 보세요.",
        widget: "H3IntegSlopeWalk",
        params: { fn: "sin", cands: ["cos", "negsin", "negcos"], cand: "cos", target: [0, 0.5] },
        goal: (s) => {
          const m = walk(s);
          return !!m && m.match && m.through;
        },
        hints: ["$(\\cos x)' = -\\sin x$예요. 어느 후보를 미분해야 $\\sin x$가 될까요?", "$y = -\\cos x + C$에 $x = 0$을 넣으면 $-1 + C$예요."],
        explain: "$\\int \\sin x\\,dx = -\\cos x + C$이고, $(0, 0.5)$를 지나려면 $-1 + C = 0.5$, 곧 $C = 1.5$예요.",
      },
    },
    {
      id: "ln-value",
      title: "로그 길의 높이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x > 0$에서 $F'(x) = \\frac{1}{x}$이고 $F(1) = 2$예요. $F(e^{3})$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$F(x) = \\ln x + C$예요.", "$F(1) = \\ln 1 + C = C$예요."],
        explain: "$F(x) = \\ln x + C$이고 $F(1) = 0 + C = 2$이니 $C = 2$예요. $F(e^{3}) = \\ln e^{3} + 2 = 3 + 2 = 5$예요.",
      },
    },
    {
      id: "left-side",
      title: "왼쪽 구간의 정적분",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "정적분 $\\int_{-e}^{-1} \\frac{1}{x}\\,dx$의 값은 얼마일까요?",
        answer: -1,
        hints: ["$x < 0$인 구간이에요. $\\ln x$는 쓸 수 없어요.", "$\\Big[\\ln|x|\\Big]_{-e}^{-1}$을 계산해요."],
        explain: "$\\int_{-e}^{-1} \\frac{1}{x}\\,dx = \\Big[\\ln|x|\\Big]_{-e}^{-1} = \\ln 1 - \\ln e = 0 - 1 = -1$이에요. 이 구간에서 $\\frac{1}{x} < 0$이라 그래프가 $x$축 아래에 있으니 음수가 맞아요.",
      },
    },
    {
      id: "boss-max",
      title: "되찾은 함수의 최댓값",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x)$에 대하여 $f'(x) = e^{x} - \\sin x$이고 $f(0) = 4$예요. 함수 $g(x) = f(x) - e^{x}$의 최댓값은 얼마일까요?",
        answer: 3,
        hints: ["$f(x) = e^{x} + \\cos x + C$예요. 부호를 미분해서 확인해요.", "$f(0) = 1 + 1 + C = 4$에서 $C$를 구하고, $g(x)$를 정리해요."],
        explain: "$f(x) = e^{x} + \\cos x + C$이고 $f(0) = 2 + C = 4$이니 $C = 2$예요. $g(x) = \\cos x + 2$이고 $\\cos x$의 최댓값이 1이니 $g(x)$의 최댓값은 3이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "surprised", pose: "point" }],
      lines: [
        { who: "minseo", text: "내 길은 $x = 0$에서 기울기가 $0$이었어. 표지판은 $1$인데." },
        { who: "harin", text: "내 길의 기울기는 $\\frac{1}{e}$이야. $x$가 지수에 있으면 $x^{n}$ 규칙을 못 쓰는구나." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "doyun", text: "미분해도 그대로인 $e^{x}$가 길이었네. 위아래로 옮긴 $e^{x} + C$도 되고." },
        { who: "junho", text: "$\\frac{1}{x}$ 표지판은 거울로 비추니까 왼쪽 길까지 나왔어!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3IntegLnMirror" },
    tex: "\\begin{gathered} \\int e^{x}\\,dx = e^{x} + C \\\\ \\int a^{x}\\,dx = \\dfrac{a^{x}}{\\ln a} + C \\\\ (a > 0,\\ a \\neq 1) \\\\ \\int \\frac{1}{x}\\,dx = \\ln|x| + C \\\\ \\int \\sin x\\,dx = -\\cos x + C \\end{gathered}",
    line: "미분 공식을 거꾸로 읽어요. $\\frac{1}{x}$의 길은 $y$축 양쪽에 있어 $\\ln|x| + C$예요.",
  },
};

export default lesson;
