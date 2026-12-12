/**
 * 넓이·부피·거리(고3, 미적분II).
 * 그림 비유: "잘게 잘라 더하기" 하나로 세 가지를 잰다.
 *   넓이 = 가는 막대(길이 = 위 − 아래), 부피 = 얇은 판(단면 넓이 × 두께), 길이 = 짧은 선분(피타고라스 빗변).
 *   색은 앞 레슨과 같다: 초록 = 조각(막대·판·선분), 청록 = 두께·폭 Δx, 주황 = 높이·단면, 파랑 = 곡선과 실제 값.
 * 흐름: 두 곡선 사이 넓이 → 사각뿔을 판으로 쌓기 → 뿔의 1/3 증명 → 구의 부피 → 평면 운동의 거리 → 곡선의 길이.
 * 위젯: H3IntegUseBetweenCurves, H3IntegUseSliceStack, H3IntegUsePathLength
 */
import type { Lesson } from "@/content/types";
import type { H3IntegUseBetweenCurvesState } from "@/widgets/H3IntegUseBetweenCurves";
import type { H3IntegUseSliceStackState } from "@/widgets/H3IntegUseSliceStack";

const between = (s: unknown): H3IntegUseBetweenCurvesState | null =>
  s && typeof s === "object" && "preset" in s && "m" in s && "area" in s ? (s as H3IntegUseBetweenCurvesState) : null;
const slice = (s: unknown): H3IntegUseSliceStackState | null =>
  s && typeof s === "object" && "shape" in s && "knife" in s && "Vn" in s ? (s as H3IntegUseSliceStackState) : null;

const lesson: Lesson = {
  conceptId: "h3-integral-application",

  hook: {
    title: "식빵의 부피는 한 장씩 더하면 돼요",
    comic: [
      {
        scene: "kitchen",
        narration: "아침 식탁",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "box", label: "통식빵" },
        lines: [
          { who: "doyun", text: "통식빵을 얇게 썰면 한 장은 거의 납작한 판이야. 병원 CT도 이렇게 찍는대." },
          { who: "minseo", text: "그럼 한 장의 부피는 단면 넓이 × 두께겠네." },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "junho", mood: "proud", pose: "cheer" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { anim: "H3VolPlatesToBars", t: 0 },
        lines: [
          { who: "junho", text: "밑면 한 변 $6$, 높이 $6$인 사각뿔은 기둥 $216$의 딱 절반, $108$이지!" },
          { who: "harin", text: "꼭짓점이 뾰족하면 왜 하필 절반이야?" },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "minseo", mood: "worried", pose: "think" }, { who: "pago", pose: "peek", mood: "neutral" }],
        lines: [
          { who: "minseo", text: "판 3장으로 쌓아 더하면 $112$인데, 판이 삐져나와서 진짜보다 커." },
          { who: "pago", text: "판을 한없이 얇게 쌓으면, 판 부피의 합은 기둥 부피의 몇 배에 다가갈까요?" },
        ],
      },
    ],
    md: "사각뿔을 쌓은 얇은 초록 판의 개수를 늘리며, 판 부피의 합이 기둥 부피의 몇 배에 다가가는지 보세요.",
    widget: { widget: "H3IntegUseSliceStack", params: { shape: "pyramid", s: 6, h: 6, n: 3, knife: 2, graph: false } },
  },

  steps: [
    {
      id: "between-curves",
      title: "두 곡선 사이의 넓이: 막대 길이는 위 − 아래",
      blocks: [
        {
          type: "text",
          md: "앞 레슨에서는 곡선과 $x$축 사이를 막대로 잘랐어요. 이번에는 파란 직선 $y = 2x$와 보라 곡선 $y = x^2$ **사이**를 잘라요. 초록 막대 하나의 길이(주황)는 (위 곡선의 값) − (아래 곡선의 값)이에요. '두 곡선 함께 옮기기'로 두 곡선을 똑같이 내려 보세요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseBetweenCurves",
          params: { preset: "line-parabola", m: 2, n: 8, lock: ["m"], cRange: [-3, 1, 0.5], view: [-0.5, 2.5, -3.6, 5.4] },
          caption: "두 곡선이 x축 아래로 내려가도 주황 막대의 길이와 넓이는 그대로인가요?",
        },
        {
          type: "text",
          md: "두 곡선은 $2x = x^2$, 즉 $x = 0$과 $x = 2$에서 만나요. 그 사이에서 막대 길이 $2x - x^2$에 폭 $\\Delta x$를 곱해 모두 더하고 극한을 보내면 넓이예요.",
        },
        { type: "math", tex: "\\int_{0}^{2} (2x - x^{2})\\,dx = 4 - \\frac{8}{3} = \\frac{4}{3}" },
        {
          type: "callout",
          tone: "idea",
          md: "$a \\le x \\le b$에서 $f(x) \\ge g(x)$일 때, 두 곡선 사이의 넓이는\n\n$\\int_{a}^{b} \\{f(x) - g(x)\\}\\,dx$ (위 − 아래)\n\n예요. 곡선이 $x$축 아래에 있어도 그대로 써요. 막대 길이는 위치가 아니라 **차이**니까요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $y = x + 2$와 곡선 $y = x^2$으로 둘러싸인 부분의 넓이는 얼마일까요?",
            answer: 9 / 2,
            hints: ["$x + 2 = x^2$에서 두 곡선이 만나는 곳은 $x = -1$, $x = 2$예요.", "그 사이에서는 직선이 위에 있어요. $\\int_{-1}^{2} (x + 2 - x^2)\\,dx$를 계산해요."],
            explain: "$\\int_{-1}^{2} (x + 2 - x^2)\\,dx = \\left[\\frac{x^2}{2} + 2x - \\frac{x^3}{3}\\right]_{-1}^{2} = \\frac{10}{3} - \\left(-\\frac{7}{6}\\right) = \\frac{9}{2}$이에요.",
          },
        },
      ],
    },
    {
      id: "stack-plates",
      title: "얇은 판을 쌓아 부피 구하기",
      blocks: [
        {
          type: "text",
          md: "밑면이 한 변 6인 정사각형이고 높이가 6인 사각뿔이에요. 꼭짓점에서 아래로 $x$만큼 내려간 곳을 청록 칼로 자르면 단면(주황)은 정사각형이에요. 칼을 움직여 단면의 한 변이 얼마인지 보세요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseSliceStack",
          params: { shape: "pyramid", s: 6, h: 6, n: 4, knife: 2 },
          caption: "꼭짓점에서 x만큼 내려가면 단면의 한 변은 얼마인가요? 판을 늘리면 판 부피의 합은 어디에 다가가나요?",
        },
        {
          type: "text",
          md: "이 뿔은 높이와 밑변이 같아서, 꼭짓점에서 $x$만큼 내려가면 단면의 한 변도 $x$예요. 그래서 단면의 넓이는 $S(x) = x^2$이에요.\n\n판 한 장의 부피는 (단면 넓이) × (두께 $\\Delta x$)이니, 판을 쌓은 것은 **아래 그래프 $y = S(x)$의 막대**와 똑같아요. 판을 한없이 얇게 하면 부피는 그 그래프 아래 넓이, 곧 정적분이에요.",
        },
        { type: "math", tex: "V = \\int_{0}^{6} x^{2}\\,dx = \\frac{6^{3}}{3} = 72" },
        {
          type: "anim",
          anim: "H3VolPlatesToBars",
          caption: "판 한 장이 그래프의 막대 하나가 되는 것을 보세요. 판을 한없이 얇게 하면 부피는 어떤 넓이가 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "위치 $x$에서 자른 단면의 넓이가 $S(x)$인 입체의 부피는 $V = \\int_{a}^{b} S(x)\\,dx$예요. 부피 = 단면 넓이 그래프 아래의 넓이예요.",
        },
        {
          type: "check",
          key: "stack-plates.5",
          question: {
            kind: "choice",
            prompt: "이 사각뿔의 부피 72는 같은 밑면(넓이 36)과 높이(6)를 가진 사각기둥의 부피의 몇 배일까요?",
            choices: ["$\\frac{1}{2}$배", "$\\frac{1}{3}$배", "$\\frac{2}{3}$배", "$\\frac{1}{4}$배"],
            answer: 1,
            hints: ["사각기둥의 부피는 (밑넓이) × (높이) = $36 \\times 6$이에요."],
            explain: "사각기둥은 $36 \\times 6 = 216$이고 $\\frac{72}{216} = \\frac{1}{3}$이에요. 위젯에서 판을 늘리면 '판 합 ÷ 기둥'이 0.333…에 다가가는 것도 볼 수 있어요.",
          },
        },
      ],
    },
    {
      id: "cone-third",
      title: "뿔의 부피에 1/3이 붙는 이유",
      blocks: [
        {
          type: "text",
          md: "이번에는 밑면의 반지름이 3, 높이가 4인 원뿔이에요. 칼로 자르면 단면은 원이에요. 꼭짓점에서 $x$만큼 내려가면 단면의 반지름은 $\\frac{3}{4}x$예요(꼭짓점에서 멀어질수록 같은 비율로 커져요).",
        },
        {
          type: "widget",
          widget: "H3IntegUseSliceStack",
          params: { shape: "cone", r: 3, h: 4, n: 4, knife: 2 },
          caption: "칼을 꼭짓점에서 2배 멀리 옮기면 단면의 넓이는 몇 배가 되나요?",
        },
        {
          type: "text",
          md: "단면의 넓이는 $S(x) = \\pi\\left(\\frac{3}{4}x\\right)^2 = \\frac{9\\pi}{16}x^2$으로, **$x^2$에 비례**해요. 그래서 부피를 구할 때 $\\int x^2\\,dx = \\frac{x^3}{3}$이 나오고, 여기서 $\\frac{1}{3}$이 생겨요.",
        },
        { type: "math", tex: "V = \\int_{0}^{4} \\frac{9\\pi}{16}x^{2}\\,dx = \\frac{9\\pi}{16} \\times \\frac{64}{3} = 12\\pi" },
        {
          type: "callout",
          tone: "idea",
          md: "밑넓이가 $S$, 높이가 $h$인 뿔은 꼭짓점에서 $x$만큼 내려간 단면의 넓이가 $S \\cdot \\frac{x^2}{h^2}$이에요. 그래서\n\n$V = \\int_{0}^{h} \\frac{S}{h^2}x^2\\,dx = \\frac{1}{3}Sh$\n\n중학교에서 외운 뿔의 부피 공식이 이렇게 증명돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 2, 높이가 6인 원뿔의 부피는 $\\square\\pi$예요. $\\square$에 알맞은 수는 무엇일까요?",
            answer: 8,
            unit: "π",
            hints: ["밑넓이는 $\\pi \\times 2^2 = 4\\pi$예요.", "$\\frac{1}{3} \\times (\\text{밑넓이}) \\times (\\text{높이})$를 계산해요."],
            explain: "$\\frac{1}{3} \\times 4\\pi \\times 6 = 8\\pi$예요. 적분으로는 $S(x) = \\pi\\left(\\frac{x}{3}\\right)^2$, $\\int_0^6 \\frac{\\pi}{9}x^2\\,dx = \\frac{\\pi}{9} \\times 72 = 8\\pi$예요.",
          },
        },
      ],
    },
    {
      id: "sphere-volume",
      title: "구의 부피",
      blocks: [
        {
          type: "text",
          md: "반지름이 3인 구를 중심에서 높이 $x$인 곳에서 잘라요. 그림의 직각삼각형을 보세요. 빗변은 반지름 3(검정), 세로는 높이 $|x|$(청록), 가로가 단면의 반지름(주황)이에요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseSliceStack",
          params: { shape: "sphere", r: 3, n: 6, knife: 1 },
          caption: "칼이 중심에 있을 때와 꼭대기에 있을 때 단면은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "피타고라스 정리로 단면의 반지름은 $\\sqrt{9 - x^2}$이니 단면의 넓이는 $S(x) = \\pi(9 - x^2)$이에요. $x$는 $-3$부터 $3$까지 움직여요.",
        },
        { type: "math", tex: "V = \\int_{-3}^{3} \\pi(9 - x^{2})\\,dx = \\pi(54 - 18) = 36\\pi" },
        {
          type: "text",
          md: "반지름이 $r$이면 같은 방법으로 $V = \\int_{-r}^{r} \\pi(r^2 - x^2)\\,dx = \\frac{4}{3}\\pi r^3$이에요. $r = 3$이면 $\\frac{4}{3}\\pi \\times 27 = 36\\pi$로 맞아요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "아르키메데스는 구의 부피가 꼭 맞게 둘러싼 원기둥 부피의 $\\frac{2}{3}$라는 것을 알아냈고, 이 발견을 무척 자랑스러워했다고 전해져요. 위젯의 '판 합 ÷ 기둥'도 판을 늘리면 0.667…에 다가가요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 3인 구에서, 중심에서 높이 $x = 2$인 곳을 자른 단면의 넓이는 $\\square\\pi$예요. $\\square$에 알맞은 수는 무엇일까요?",
            answer: 5,
            unit: "π",
            hints: ["단면의 반지름을 $\\rho$라 하면 $\\rho^2 + 2^2 = 3^2$이에요."],
            explain: "$\\rho^2 = 9 - 4 = 5$이니 단면의 넓이는 $\\pi\\rho^2 = 5\\pi$예요.",
          },
        },
      ],
    },
    {
      id: "plane-motion",
      title: "평면 위를 움직인 거리: 짧은 선분 더하기",
      blocks: [
        {
          type: "text",
          md: "점 P가 시각 $t$에 $(2\\cos t,\\ 2\\sin t)$에 있어요. $t = 0$부터 $t = \\pi$까지 점이 지나간 길(파란 점선)을 짧은 초록 선분으로 이어 봐요. 선분 하나의 길이는 가로(청록)와 세로(주황)로 만든 직각삼각형의 빗변이에요.",
        },
        {
          type: "widget",
          widget: "H3IntegUsePathLength",
          params: { preset: "circle", n: 3 },
          caption: "선분을 늘리면 선분 길이의 합은 어떤 수에 다가가나요?",
        },
        {
          type: "text",
          md: "아주 짧은 시간 $\\Delta t$ 동안 가로로 $\\Delta x \\approx x'(t)\\Delta t$, 세로로 $\\Delta y \\approx y'(t)\\Delta t$만큼 움직여요. 그래서 선분 하나의 길이는 약 $\\sqrt{x'(t)^2 + y'(t)^2}\\,\\Delta t$이고, 이것을 모두 더한 극한이 움직인 거리예요.",
        },
        { type: "math", tex: "s = \\int_{a}^{b} \\sqrt{\\left(\\frac{dx}{dt}\\right)^{2} + \\left(\\frac{dy}{dt}\\right)^{2}}\\,dt" },
        {
          type: "text",
          md: "이 예에서는 $\\frac{dx}{dt} = -2\\sin t$, $\\frac{dy}{dt} = 2\\cos t$라 근호 안은 $4\\sin^2 t + 4\\cos^2 t$이고, $\\sin^2 t + \\cos^2 t = 1$이라 4예요. 그래서 거리는 $\\int_0^\\pi 2\\,dt = 2\\pi$, 반지름 2인 반원의 길이와 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\sqrt{x'(t)^2 + y'(t)^2}$은 그 순간의 **속력**이에요. 평면 위에서 움직인 거리 = 속력을 시간에 대해 적분한 값이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 P$(3\\cos t,\\ 3\\sin t)$가 $t = 0$부터 $t = 2\\pi$까지 움직인 거리는 $\\square\\pi$예요. $\\square$에 알맞은 수는 무엇일까요?",
            answer: 6,
            unit: "π",
            hints: ["속력은 $\\sqrt{(-3\\sin t)^2 + (3\\cos t)^2}$이에요.", "$\\sin^2 t + \\cos^2 t = 1$을 써요."],
            explain: "속력은 늘 $\\sqrt{9} = 3$이니 거리는 $\\int_0^{2\\pi} 3\\,dt = 6\\pi$예요. 반지름 3인 원 한 바퀴의 둘레와 같아요.",
          },
        },
      ],
    },
    {
      id: "curve-length",
      title: "곡선 y = f(x)의 길이",
      blocks: [
        {
          type: "text",
          md: "곡선 $y = \\frac{2}{3}x^{\\frac{3}{2}}$ $(0 \\le x \\le 3)$을 짧은 선분으로 이어 봐요. 이번에는 가로 $\\Delta x$(청록)마다 세로 $\\Delta y$(주황)가 얼마나 올라가는지가 선분의 길이를 정해요.",
        },
        {
          type: "widget",
          widget: "H3IntegUsePathLength",
          params: { preset: "power", n: 3 },
          caption: "선분 길이의 합은 14/3 ≈ 4.667에 다가가나요?",
        },
        {
          type: "text",
          md: "$x$를 시각처럼 보면 점은 $(x,\\ f(x))$이고, $\\frac{dx}{dx} = 1$, $\\frac{dy}{dx} = f'(x)$예요. 위의 거리 식에 넣으면 곡선의 길이가 돼요.",
        },
        { type: "math", tex: "l = \\int_{a}^{b} \\sqrt{1 + \\{f'(x)\\}^{2}}\\,dx" },
        {
          type: "text",
          md: "여기서 $f'(x) = \\sqrt{x}$라 $l = \\int_0^3 \\sqrt{1 + x}\\,dx = \\left[\\frac{2}{3}(1 + x)^{\\frac{3}{2}}\\right]_0^3 = \\frac{2}{3}(8 - 1) = \\frac{14}{3}$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = \\frac{2}{3}x^{\\frac{3}{2}}$의 $0 \\le x \\le 8$ 부분의 길이는 얼마일까요?",
            answer: 52 / 3,
            hints: ["$f'(x) = \\sqrt{x}$이니 $\\sqrt{1 + \\{f'(x)\\}^2} = \\sqrt{1 + x}$예요.", "$\\int_0^8 \\sqrt{1 + x}\\,dx$에서 $(1 + 8)^{\\frac{3}{2}} = 27$이에요."],
            explain: "$\\int_0^8 \\sqrt{1 + x}\\,dx = \\frac{2}{3}\\left(9^{\\frac{3}{2}} - 1\\right) = \\frac{2}{3}(27 - 1) = \\frac{52}{3}$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-below-axis",
      question: "곡선이 $x$축 아래로 내려가도 정말 위 − 아래만 하면 돼요?",
      answer: [
        {
          type: "text",
          md: "네. 막대의 길이는 두 곡선이 어디에 있든 (위의 $y$) − (아래의 $y$)예요. 예를 들어 위가 $-1$, 아래가 $-4$이면 길이는 $-1 - (-4) = 3$이에요. 위젯에서 두 곡선을 함께 내려도 넓이가 그대로였지요.",
        },
      ],
      children: [
        {
          id: "why-negative-integral",
          question: "그럼 곡선 하나를 그냥 적분하면 $x$축 아래 부분은 왜 음수가 나와요?",
          answer: [
            {
              type: "text",
              md: "$\\int f(x)\\,dx$는 위 곡선이 $f$, 아래 곡선이 $x$축($y = 0$)인 막대 합이에요. $f(x) < 0$이면 막대 길이 $f(x) - 0$이 음수라 합도 음수가 돼요. 넓이를 구할 때는 위 − 아래가 되도록 $\\int \\{0 - f(x)\\}\\,dx$처럼 써요.",
            },
          ],
          leadsTo: "h2-definite-integral",
        },
      ],
    },
    {
      id: "why-plate",
      question: "왜 단면 넓이 × 두께를 더하면 부피가 돼요?",
      answer: [
        {
          type: "text",
          md: "아주 얇은 판은 위아래 면이 거의 같아서 '아주 납작한 기둥'으로 볼 수 있어요. 기둥의 부피는 밑넓이 × 높이이니 판 한 장의 부피는 $S(x) \\times \\Delta x$예요. 판을 한없이 얇게 하면 어림의 오차가 사라져요.",
        },
      ],
      children: [
        {
          id: "why-prism",
          question: "기둥의 부피는 왜 밑넓이 × 높이예요?",
          answer: [
            {
              type: "text",
              md: "밑면과 똑같은 두께 1짜리 판을 높이만큼 쌓으면 기둥이 돼요. 판 한 장의 부피가 밑넓이 × 1이니, $h$장이면 밑넓이 × $h$예요.",
            },
          ],
          leadsTo: "m1-prism-cylinder-measure",
        },
      ],
    },
    {
      id: "why-one-third",
      question: "뿔의 부피에는 왜 하필 $\\frac{1}{3}$이 붙어요?",
      answer: [
        {
          type: "text",
          md: "뿔의 단면 넓이는 꼭짓점에서 거리 $x$의 **제곱**에 비례해요. 그래서 부피는 $\\int_0^h x^2\\,dx = \\frac{h^3}{3}$ 꼴이 되고, 여기서 3이 나와요. 단면 넓이가 일정한 기둥이었다면 $\\int_0^h 1\\,dx = h$라서 $\\frac{1}{3}$이 없어요.",
        },
      ],
      leadsTo: "m1-pyramid-cone-sphere-measure",
      children: [
        {
          id: "why-square-ratio",
          question: "단면 넓이는 왜 거리의 제곱에 비례해요?",
          answer: [
            {
              type: "text",
              md: "꼭짓점에서 $x$만큼 내려간 단면은 밑면과 닮은 도형이고, 닮음비는 $x : h$예요. 닮은 도형의 넓이의 비는 닮음비의 제곱이라 $S(x) : S = x^2 : h^2$이에요.",
            },
          ],
          leadsTo: "m2-similarity",
        },
      ],
    },
    {
      id: "why-root",
      question: "길이를 구하는 식에는 왜 $\\sqrt{\\ }$가 있어요?",
      answer: [
        {
          type: "text",
          md: "짧은 선분 하나는 가로 $\\Delta x$, 세로 $\\Delta y$인 직각삼각형의 빗변이에요. 피타고라스 정리로 빗변은 $\\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$이라 $\\sqrt{\\ }$가 들어가요.",
        },
      ],
      leadsTo: "m2-pythagorean",
      children: [
        {
          id: "why-speed",
          question: "$\\sqrt{x'(t)^2 + y'(t)^2}$이 왜 속력이에요?",
          answer: [
            {
              type: "text",
              md: "$x'(t)$는 가로로 움직이는 빠르기, $y'(t)$는 세로로 움직이는 빠르기예요. 두 방향의 빠르기를 직각삼각형의 두 변으로 놓으면 실제로 움직이는 방향의 빠르기가 빗변이에요. 매개변수로 나타낸 함수의 미분에서 배운 $x'(t)$, $y'(t)$가 여기서 쓰여요.",
            },
          ],
          leadsTo: "h3-implicit-parametric",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "댐에 담긴 물의 양(높이마다 수면의 넓이를 쌓아요), CT로 재는 장기의 부피, 휘어진 도로나 케이블의 길이, 지도 위 경로로 움직인 거리처럼 자를 대거나 저울에 올릴 수 없는 양을 계산할 때 써요. 모두 '잘게 잘라 더하기'예요.",
        },
      ],
      children: [
        {
          id: "why-line-motion",
          question: "직선 위를 움직일 때의 거리와는 어떻게 달라요?",
          answer: [
            {
              type: "text",
              md: "수직선 위에서는 속도 $v(t)$ 하나만 있어서 움직인 거리가 $\\int |v(t)|\\,dt$였어요. 평면에서는 가로·세로 두 방향이 있어 속력이 $\\sqrt{x'(t)^2 + y'(t)^2}$으로 바뀐 것뿐이에요.",
            },
          ],
          leadsTo: "h2-integral-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "knife-quarter",
      title: "넓이가 밑면의 1/4인 단면",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "밑면이 한 변 6인 정사각형, 높이가 6인 사각뿔이에요. 칼을 옮겨 단면의 넓이가 밑면 넓이 36의 $\\frac{1}{4}$이 되는 곳을 찾아보세요.",
        widget: "H3IntegUseSliceStack",
        params: { shape: "pyramid", s: 6, h: 6, n: 4, knife: 1, showVolume: false, lock: ["n"] },
        goal: (s) => {
          const g = slice(s);
          return !!g && g.shape === "pyramid" && g.knife === 3;
        },
        hints: ["$36$의 $\\frac{1}{4}$은 9예요. 넓이가 9인 정사각형의 한 변은 얼마인가요?", "이 뿔은 꼭짓점에서 $x$만큼 내려가면 단면의 한 변도 $x$예요."],
        explain: "넓이 9 = 한 변 3인 정사각형이고, 꼭짓점에서 3 내려간 곳(높이의 절반)이에요. 거리가 $\\frac{1}{2}$배이면 넓이는 $\\left(\\frac{1}{2}\\right)^2 = \\frac{1}{4}$배예요.",
      },
    },
    {
      id: "area-expression",
      title: "넓이를 나타내는 식",
      level: 1,
      question: {
        kind: "choice",
        prompt: "곡선 $y = \\sqrt{x}$와 $y = x^2$은 $x = 0$, $x = 1$에서 만나고, 그 사이에서는 $y = \\sqrt{x}$가 위에 있어요. 두 곡선으로 둘러싸인 넓이를 나타낸 식은 무엇일까요?",
        choices: [
          "$\\int_0^1 (\\sqrt{x} - x^2)\\,dx$",
          "$\\int_0^1 (x^2 - \\sqrt{x})\\,dx$",
          "$\\int_0^1 (\\sqrt{x} + x^2)\\,dx$",
          "$\\int_0^1 \\sqrt{x}\\,dx$",
        ],
        answer: 0,
        hints: ["막대 하나의 길이는 (위 곡선) − (아래 곡선)이에요."],
        explain: "막대 길이가 $\\sqrt{x} - x^2$이니 넓이는 $\\int_0^1 (\\sqrt{x} - x^2)\\,dx = \\frac{2}{3} - \\frac{1}{3} = \\frac{1}{3}$이에요.",
      },
    },
    {
      id: "area-nine-half",
      title: "넓이가 9/2가 되는 기울기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 $y = mx$와 곡선 $y = x^2$으로 둘러싸인 넓이가 $\\frac{9}{2}$가 되도록 기울기 $m$을 맞춰 보세요. (넓이는 화면에 나오지 않아요.)",
        widget: "H3IntegUseBetweenCurves",
        params: { preset: "line-parabola", m: 1, n: 10, showArea: false, lock: ["c"], view: [-0.6, 4, -1, 13] },
        goal: (s) => {
          const g = between(s);
          return !!g && g.preset === "line-parabola" && g.m === 3;
        },
        hints: ["두 곡선은 $x = 0$, $x = m$에서 만나요.", "$\\int_0^m (mx - x^2)\\,dx = \\frac{m^3}{2} - \\frac{m^3}{3} = \\frac{m^3}{6}$이에요."],
        explain: "넓이는 $\\frac{m^3}{6} = \\frac{9}{2}$이니 $m^3 = 27$, $m = 3$이에요.",
      },
    },
    {
      id: "sphere-16pi",
      title: "구의 단면 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "반지름이 5인 구를 칼로 잘라, 단면의 넓이가 $16\\pi$가 되는 높이를 찾아보세요. (단면 넓이는 화면에 나오지 않아요.)",
        widget: "H3IntegUseSliceStack",
        params: { shape: "sphere", r: 5, n: 6, knife: 0, showS: false, showVolume: false, graph: false, lock: ["n"] },
        goal: (s) => {
          const g = slice(s);
          return !!g && g.shape === "sphere" && Math.abs(g.knife) === 3;
        },
        hints: ["단면의 넓이가 $16\\pi$이면 단면의 반지름은 4예요.", "빗변 5, 가로 4인 직각삼각형의 세로는 얼마인가요?"],
        explain: "단면의 반지름 4, 구의 반지름 5이니 $x^2 + 4^2 = 5^2$에서 $|x| = 3$이에요. 중심에서 위로 3이나 아래로 3인 곳이에요.",
      },
    },
    {
      id: "motion-distance",
      title: "곡선을 따라 움직인 거리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "점 P의 시각 $t$에서의 위치가 $\\left(t^2,\\ \\frac{2}{3}t^3\\right)$일 때, $t = 0$부터 $t = \\sqrt{3}$까지 P가 움직인 거리는 얼마일까요?",
        answer: 14 / 3,
        hints: [
          "$\\frac{dx}{dt} = 2t$, $\\frac{dy}{dt} = 2t^2$이에요.",
          "속력은 $\\sqrt{4t^2 + 4t^4} = 2t\\sqrt{1 + t^2}$이에요. $1 + t^2 = u$로 치환해 보세요.",
        ],
        explain: "거리는 $\\int_0^{\\sqrt{3}} 2t\\sqrt{1 + t^2}\\,dt = \\left[\\frac{2}{3}(1 + t^2)^{\\frac{3}{2}}\\right]_0^{\\sqrt{3}} = \\frac{2}{3}(8 - 1) = \\frac{14}{3}$이에요.",
      },
    },
    {
      id: "sine-square-solid",
      title: "보스: 정사각형 단면의 입체",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 입체를 $x$축 위의 점 $(x, 0)$ $(0 \\le x \\le \\pi)$을 지나고 $x$축에 수직인 평면으로 자르면, 단면이 한 변의 길이가 $\\sqrt{\\sin x}$인 정사각형이에요. 이 입체의 부피는 얼마일까요?",
        answer: 2,
        hints: ["단면의 넓이는 $S(x) = (\\sqrt{\\sin x})^2 = \\sin x$예요.", "$V = \\int_0^\\pi \\sin x\\,dx$이고, $\\sin x$의 부정적분은 $-\\cos x$예요."],
        explain: "$V = \\int_0^\\pi \\sin x\\,dx = [-\\cos x]_0^\\pi = 1 - (-1) = 2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "kitchen",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "절반이 아니었네. 판을 늘릴수록 $72$로 다가가." },
        { who: "minseo", text: "$\\int_0^6 x^2\\,dx = 72$, 기둥 $216$의 $\\frac{1}{3}$이야." },
      ],
    },
    {
      scene: "kitchen",
      actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "단면 넓이가 $x^2$에 비례해서 $\\frac{1}{3}$이 나오는 거구나." },
        { who: "pago", text: "부피는 단면 넓이 그래프 아래의 넓이예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3VolPlatesToBars" },
    tex: "\\begin{gathered}\\text{넓이} = \\int_{a}^{b} \\{f(x) - g(x)\\}\\,dx \\\\ (f(x) \\ge g(x)) \\\\ V = \\int_{a}^{b} S(x)\\,dx \\\\ l = \\int_{a}^{b} \\sqrt{1 + \\{f'(x)\\}^{2}}\\,dx\\end{gathered}",
    line: "넓이는 막대, 부피는 판, 길이는 짧은 선분으로 잘게 잘라 더한 극한, 곧 정적분이에요.",
  },
};

export default lesson;
