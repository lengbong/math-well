/**
 * 삼각함수의 극한과 미분(고3 미적분Ⅱ, 여러 가지 함수의 미분).
 * 그림 언어 ① 부채꼴 끼워 넣기: 반지름 1, 중심각 x인 부채꼴. 파랑 = sin x(높이·작은 삼각형), 주황 = x(호·부채꼴), 초록 = tan x(접선 조각·큰 삼각형).
 *   확대할수록 세 길이가 같아진다(확대하면 곡선이 직선).
 * 그림 언어 ② 기울기 따라 그리기: 곡선 위의 점 P에서 접선(주황)의 기울기를 분홍 점으로 찍으면 분홍 점들이 도함수의 그래프가 된다.
 * 흐름: 작은 각에서 sin x ≈ x → 넓이로 끼워 sin x / x → 1 → sin x의 기울기 = cos x(덧셈정리로 확인) → cos x의 기울기 = −sin x
 * 위젯: H3FuncDerivSectorSqueeze, H3FuncDerivSlopeTracer
 */
import type { Lesson } from "@/content/types";
import type { H3FuncDerivSlopeTracerState } from "@/widgets/H3FuncDerivSlopeTracer";

const tracer = (s: unknown): H3FuncDerivSlopeTracerState | null =>
  s && typeof s === "object" && "fn" in s && "slope" in s && "dots" in s ? (s as H3FuncDerivSlopeTracerState) : null;

const B = "#2563eb"; // 파랑
const G = "#059669"; // 초록
const Y = "#d97706"; // 주황
const D = "#db2777"; // 분홍(기울기 점)

const lesson: Lesson = {
  conceptId: "h3-trig-derivative",

  hook: {
    title: "관람차는 언제 가장 빨리 올라갈까?",
    comic: [
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "관람차에 탄 사람의 높이는 사인 그래프처럼 오르내린대." },
          { who: "harin", text: "그럼 언제 가장 빨리 올라가는 거야?" },
        ],
        prop: { anim: "H3TrigWheelRise", t: 0 },
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "높이 올라갈수록 빨라지겠지! 꼭대기\u00a0근처가 제일\u00a0빠를걸." },
          { who: "minseo", text: "꼭대기에선 오히려 잠깐 멈춘 것 같던데?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "worried" }, { who: "pago", mood: "happy", pose: "point" }],
        lines: [{ who: "pago", text: "높이가 변하는 빠르기는 어디서 가장 크고, 어디서\u00a00일까요?" }],
      },
    ],
    md: "높이가 변하는 빠르기는 그래프의 **접선의 기울기**예요. 아래 곡선 $y = \\sin x$ 위의 점 P를 옮기며 주황 접선이 언제 가장 가파른지 보세요.",
    widget: { widget: "H3FuncDerivSlopeTracer", params: { fn: "sin", k: 2, trail: false, toggle: false } },
  },

  steps: [
    {
      id: "small-angle",
      title: "작은 각에서는 높이 ≈ 호",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivSectorSqueeze",
          params: { x: 0.8, mode: "length" },
          caption: "중심각 x를 0에 가깝게 줄여 보세요. 그다음 '자동 확대'를 켜고 다시 줄여 보세요. 세 색 선의 길이가 어떻게 되나요?",
        },
        {
          type: "text",
          md: `반지름이 1인 원에서 중심각이 $x$(라디안)인 부채꼴의 **호의 길이는 $\\textcolor{${Y}}{x}$**예요. 라디안은 각을 반지름 1인 호의 길이로 재는 방법이었어요.\n\n늘 $\\textcolor{${B}}{\\sin x} < \\textcolor{${Y}}{x} < \\textcolor{${G}}{\\tan x}$예요. 그런데 x를 줄이며 확대해 보면 세 선이 거의 같은 길이가 돼요. 아주 작은 부분을 확대하면 휜 호도 곧은 선처럼 보이기 때문이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x$가 0에 아주 가까우면 $\\sin x \\approx x$예요. 둘의 비 $\\frac{\\sin x}{x}$는 1에 다가가요. 단, $x$는 **라디안**으로 잰 각이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위젯에서 $x = 0.05$로 하면 $\\frac{\\sin x}{x}$는 얼마쯤일까요?",
            choices: ["0.05쯤", "0.5쯤", "1에 아주 가까운 값(0.9996쯤)", "20쯤"],
            answer: 2,
            hints: ["작은 각에서 파란 높이와 주황 호는 길이가 거의 같았어요.", "길이가 거의 같은 두 수를 나누면?"],
            explain: "$\\sin 0.05 \\approx 0.04998$이라 $\\frac{\\sin 0.05}{0.05} \\approx 0.9996$이에요. 높이와 호가 거의 같으니 비는 1에 아주 가까워요.",
          },
        },
      ],
    },
    {
      id: "squeeze",
      title: "넓이로 끼워 넣기",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivSectorSqueeze",
          params: { x: 0.8, mode: "area", zoom: true },
          caption: "파란 삼각형, 주황 부채꼴, 초록 삼각형이 차례로 안에 들어 있어요. x를 줄이면 세 넓이는 어떻게 되나요?",
        },
        {
          type: "text",
          md: `세 도형은 안에서부터 차례로 들어 있으니 넓이도 그 순서예요. 삼각형 넓이는 $\\frac{1}{2} \\times 1 \\times$ 높이, 부채꼴 넓이는 $\\frac{1}{2} \\times 1^2 \\times x$예요.`,
        },
        { type: "math", tex: `\\tfrac{1}{2}\\textcolor{${B}}{\\sin x} < \\tfrac{1}{2}\\textcolor{${Y}}{x} < \\tfrac{1}{2}\\textcolor{${G}}{\\tan x}` },
        {
          type: "text",
          md: "각 변을 $\\frac{1}{2}\\sin x$로 나누고 뒤집으면 $\\cos x < \\frac{\\sin x}{x} < 1$이에요. $x \\to 0$이면 $\\cos x \\to 1$이니, 사이에 **끼인** $\\frac{\\sin x}{x}$도 1로 갈 수밖에 없어요. $x < 0$일 때도 $\\frac{\\sin(-x)}{-x} = \\frac{\\sin x}{x}$라 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각함수의 극한",
          md: "$x$의 단위가 라디안일 때 $\\displaystyle\\lim_{x \\to 0}\\frac{\\sin x}{x} = 1$이에요. 이것을 쓰면 $\\displaystyle\\lim_{x \\to 0}\\frac{\\tan x}{x} = \\lim_{x \\to 0}\\frac{\\sin x}{x} \\cdot \\frac{1}{\\cos x} = 1$도 얻어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "극한값 $\\displaystyle\\lim_{x \\to 0}\\frac{\\sin 5x}{x}$를 구해 보세요.",
            answer: 5,
            hints: ["$\\frac{\\sin 5x}{x} = \\frac{\\sin 5x}{5x} \\times 5$로 바꿔 써요.", "$x \\to 0$이면 $5x \\to 0$이에요."],
            explain: "$\\frac{\\sin 5x}{x} = 5 \\cdot \\frac{\\sin 5x}{5x}$이고, $5x = t$로 놓으면 $t \\to 0$일 때 $\\frac{\\sin t}{t} \\to 1$이니 극한값은 $5 \\times 1 = 5$예요.",
          },
        },
      ],
    },
    {
      id: "sin-slope",
      title: "sin x의 기울기를 찍어 보면",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivSlopeTracer",
          params: { fn: "sin", k: 0 },
          caption: "점 P를 0부터 2π까지 한 칸씩 옮겨 분홍 기울기 점을 찍어 보세요. 분홍 점들은 어떤 그래프를 이루나요? 다 찍었으면 스위치를 켜 보세요.",
        },
        {
          type: "anim",
          anim: "H3TrigWheelRise",
          caption: "바퀴 위의 점 P가 아주 조금 움직일 때 높이가 얼마나 오르는지, 확대해서 지켜보세요.",
        },
        {
          type: "text",
          md: `$x = 0$에서 기울기는 1이에요. 바로 앞에서 구한 $\\lim_{h \\to 0}\\frac{\\sin h}{h} = 1$이 '원점에서 $y = \\sin x$의 기울기'였던 거예요.\n\n꼭대기 $x = \\frac{\\pi}{2}$에서 기울기 0, $x = \\pi$에서 −1… $\\textcolor{${D}}{\\text{분홍 점}}$들은 $y = \\cos x$의 그래프를 그려요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "sin x의 미분",
          md: "$(\\sin x)' = \\cos x$",
        },
        {
          type: "reveal",
          label: "덧셈정리로 확인하기",
          blocks: [
            { type: "text", md: "$\\sin(x + h) = \\sin x\\cos h + \\cos x\\sin h$를 쓰면 평균변화율이 두 조각으로 나뉘어요." },
            { type: "math", tex: "\\frac{\\sin(x+h) - \\sin x}{h}" },
            { type: "math", tex: "= \\sin x \\cdot \\frac{\\cos h - 1}{h} + \\cos x \\cdot \\frac{\\sin h}{h}" },
            {
              type: "text",
              md: "$h \\to 0$이면 $\\frac{\\sin h}{h} \\to 1$이에요. 또 $\\frac{\\cos h - 1}{h} = -\\frac{\\sin h}{h} \\cdot \\frac{\\sin h}{\\cos h + 1} \\to -1 \\cdot \\frac{0}{2} = 0$이에요. 그래서 남는 것은 $\\cos x$뿐이에요.",
            },
          ],
        },
        {
          type: "check",
          key: "sin-slope.4",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = \\sin x$ 위의 점 $\\left(\\frac{\\pi}{3}, \\frac{\\sqrt{3}}{2}\\right)$에서 접선의 기울기는 얼마일까요?",
            answer: 1 / 2,
            hints: ["$(\\sin x)' = \\cos x$예요.", "$\\cos\\frac{\\pi}{3}$을 구해요."],
            explain: "기울기는 $\\cos\\frac{\\pi}{3} = \\frac{1}{2}$이에요. 위젯에서 P를 $\\frac{\\pi}{3}$(60°)에 두면 분홍 점이 높이 0.5에 찍혀요.",
          },
        },
      ],
    },
    {
      id: "cos-slope",
      title: "cos x의 기울기는 −sin x",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivSlopeTracer",
          params: { fn: "cos", k: 0 },
          caption: "이번엔 y = cos x예요. 0에서 π까지 곡선은 내려가요. 그동안 분홍 점은 x축 위에 있나요, 아래에 있나요?",
        },
        {
          type: "text",
          md: "$0 < x < \\pi$에서 $\\cos x$의 그래프는 내려가니 기울기가 음수예요. 분홍 점들은 $y = \\sin x$를 **뒤집은** 모양, 곧 $y = -\\sin x$의 그래프를 그려요.\n\n덧셈정리 $\\cos(x + h) = \\cos x\\cos h - \\sin x\\sin h$로 같은 계산을 하면, 이번에는 빼기 때문에 $-\\sin x$가 남아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "cos x의 미분",
          md: "$(\\cos x)' = -\\sin x$",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(\\cos x)' = \\sin x$라고 부호를 빠뜨리기 쉬워요. $x = \\frac{\\pi}{2}$에서 cos 그래프는 내려가고 있으니 기울기가 음수($-1$)여야 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 2\\cos x + \\sin x$일 때, $f'\\!\\left(\\frac{\\pi}{2}\\right)$의 값은 얼마일까요?",
            answer: -2,
            hints: ["$f'(x) = -2\\sin x + \\cos x$예요."],
            explain: "$f'(x) = -2\\sin x + \\cos x$이니 $f'\\!\\left(\\frac{\\pi}{2}\\right) = -2 \\cdot 1 + 0 = -2$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "삼각함수를 미분해서 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "용수철에 매단 추, 그네, 교류 전기, 소리처럼 되풀이해 흔들리는 것은 사인함수로 나타나요. 위치가 $\\sin t$이면 속도는 $\\cos t$예요. 그래서 '가운데를 지날 때 가장 빠르고, 끝에서 잠깐 멈춘다'는 것을 계산으로 정확히 말할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-use-swing",
          question: "왜 가운데에서 가장 빠르고 끝에서 멈춰요?",
          answer: [
            {
              type: "text",
              md: "위치 $\\sin t$가 가장 높은(끝) $t = \\frac{\\pi}{2}$에서 속도 $\\cos\\frac{\\pi}{2} = 0$이고, 가운데($\\sin t = 0$)를 지나는 $t = 0, \\pi$에서 속도의 크기 $|\\cos t| = 1$이 가장 커요. 그래프로 보면 물결의 꼭대기에서 접선이 가로로 눕고, 가운데에서 가장 가팔라요.",
            },
          ],
          leadsTo: "h2-trig-graph",
        },
      ],
    },
    {
      id: "why-radian",
      question: "왜 꼭 라디안이어야 해요? 도(°)로 재면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "도로 재면 호의 길이가 각의 수와 같지 않아요. $x^\\circ$는 $\\frac{\\pi x}{180}$라디안이니 $\\frac{\\sin x^\\circ}{x} \\to \\frac{\\pi}{180} \\approx 0.0175$가 돼요. 그러면 $(\\sin x)'$에도 $\\frac{\\pi}{180}$이 붙어 버려요. 라디안은 '각 = 호의 길이'라서 비가 깔끔하게 1이 돼요.",
        },
      ],
      children: [
        {
          id: "why-radian-def",
          question: "라디안이 '호의 길이'라는 게 무슨 뜻이었죠?",
          answer: [
            {
              type: "text",
              md: "반지름과 같은 길이의 끈을 원 둘레에 감았을 때, 그 끈이 만드는 중심각이 1라디안이에요. 반지름이 1이면 중심각 $x$라디안인 호의 길이는 정확히 $x$예요. 그래서 그림의 주황 호의 길이를 $x$라고 쓸 수 있었어요.",
            },
          ],
          leadsTo: "h2-radian",
        },
      ],
    },
    {
      id: "why-zero-over-zero",
      question: "sin x / x에 x = 0을 넣으면 0/0인데 어떻게 1이에요?",
      answer: [
        {
          type: "text",
          md: "$x = 0$에서는 이 식의 값이 정의되지 않아요. 극한은 '넣었을 때'가 아니라 **0에 다가갈 때** 값이 어디로 가는지예요. 분자와 분모가 둘 다 0으로 가지만 같은 빠르기로 가서, 그 비는 1로 가요.",
        },
      ],
      children: [
        {
          id: "why-limit-is-slope",
          question: "이 극한이 그래프에서 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "$\\frac{\\sin x}{x} = \\frac{\\sin x - \\sin 0}{x - 0}$은 원점과 점 $(x, \\sin x)$를 이은 직선의 기울기예요. $x \\to 0$이면 이것은 원점에서 $y = \\sin x$의 **미분계수**가 돼요. 그래서 $\\lim_{x \\to 0}\\frac{\\sin x}{x} = 1$은 '원점에서 사인 곡선의 기울기가 1'이라는 말이에요.",
            },
          ],
          leadsTo: "h2-derivative-coefficient",
        },
      ],
    },
    {
      id: "why-squeeze",
      question: "사이에 끼우기만 했는데 왜 극한이 정해져요?",
      answer: [
        {
          type: "text",
          md: "$\\cos x < \\frac{\\sin x}{x} < 1$에서 아래쪽 벽 $\\cos x$와 위쪽 벽 $1$이 둘 다 1로 다가가요. 두 벽 사이가 0으로 좁아지니 가운데 끼인 값은 다른 곳으로 갈 틈이 없어요. 이것을 함수의 극한의 대소 관계라고 해요.",
        },
      ],
      children: [
        {
          id: "why-squeeze-rule",
          question: "그 성질을 정확히 말하면요?",
          answer: [
            {
              type: "text",
              md: "$a$에 가까운 $x$에서 $f(x) \\le h(x) \\le g(x)$이고 $\\lim f(x) = \\lim g(x) = L$이면 $\\lim h(x) = L$이에요. 고2 함수의 극한에서 배운 대소 관계예요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
    {
      id: "why-cos-minus",
      question: "cos x를 미분하면 왜 마이너스가 붙어요?",
      answer: [
        {
          type: "text",
          md: "$y = \\cos x$는 $x = 0$에서 꼭대기라 출발하자마자 **내려가요**. 내려가는 동안 기울기는 음수이니 도함수는 0과 π 사이에서 음수여야 해요. $\\sin x$는 그 구간에서 양수라 $-\\sin x$가 맞아요.",
        },
      ],
      children: [
        {
          id: "why-cos-minus-shift",
          question: "cos 그래프는 sin을 옮긴 것인데 왜 도함수는 다르게 생겼어요?",
          answer: [
            {
              type: "text",
              md: "$\\cos x = \\sin\\left(x + \\frac{\\pi}{2}\\right)$예요. 그래프를 왼쪽으로 $\\frac{\\pi}{2}$ 옮기면 기울기 그래프도 똑같이 옮겨지니, $\\cos x$의 도함수는 $\\cos\\left(x + \\frac{\\pi}{2}\\right) = -\\sin x$예요. 다르게 생긴 것이 아니라 같이 옮겨진 거예요. 도함수가 음수인 구간에서 함수가 감소한다는 것도 떠올려 보세요.",
            },
          ],
          leadsTo: "h2-monotonic-extrema",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "flat-tangent",
      title: "접선이 눕는 곳",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$y = \\sin x$ 위의 점 P를 옮겨서 **접선이 가로로 누운 곳**(기울기 0)을 찾아보세요.",
        widget: "H3FuncDerivSlopeTracer",
        params: { fn: "sin", k: 2, toggle: false },
        goal: (s) => {
          const m = tracer(s);
          return !!m && m.fn === "sin" && Math.abs(m.slope) < 1e-6;
        },
        hints: ["곡선의 꼭대기나 바닥을 찾아보세요.", "분홍 기울기 점이 x축 위에 오면 돼요."],
        explain: "꼭대기 $x = \\frac{\\pi}{2}$나 바닥 $x = \\frac{3\\pi}{2}$에서 기울기가 0이에요. 식으로는 $(\\sin x)' = \\cos x = 0$인 곳이에요.",
      },
    },
    {
      id: "warm-sum",
      title: "합의 미분",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = \\sin x + \\cos x$일 때, $f'(0)$의 값은 얼마일까요?",
        answer: 1,
        hints: ["$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$예요."],
        explain: "$f'(x) = \\cos x - \\sin x$이니 $f'(0) = 1 - 0 = 1$이에요.",
      },
    },
    {
      id: "cos-steepest",
      title: "cos의 가장 가파른 내리막",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = \\cos x$ 위의 점 P를 옮겨서 접선의 기울기가 **−1**이 되게 해 보세요.",
        widget: "H3FuncDerivSlopeTracer",
        params: { fn: "cos", k: 2, toggle: false },
        goal: (s) => {
          const m = tracer(s);
          return !!m && m.fn === "cos" && Math.abs(m.slope + 1) < 1e-6;
        },
        hints: ["$(\\cos x)' = -\\sin x$예요. $-\\sin x = -1$이 되려면?", "$\\sin x = 1$인 곳이에요."],
        explain: "$-\\sin x = -1$, 곧 $\\sin x = 1$인 $x = \\frac{\\pi}{2}$에서 기울기가 −1이에요. 그래프로는 $\\cos x$가 0을 지나며 가장 가파르게 내려가는 곳이에요.",
      },
    },
    {
      id: "sin-ratio",
      title: "비율이 다른 극한",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "극한값 $\\displaystyle\\lim_{x \\to 0}\\frac{\\sin 2x}{3x}$를 구해 보세요.",
        answer: 2 / 3,
        hints: ["$\\frac{\\sin 2x}{3x} = \\frac{\\sin 2x}{2x} \\cdot \\frac{2x}{3x}$로 바꿔 써요."],
        explain: "$\\frac{\\sin 2x}{3x} = \\frac{\\sin 2x}{2x} \\cdot \\frac{2}{3}$이고 $\\frac{\\sin 2x}{2x} \\to 1$이니 극한값은 $\\frac{2}{3}$이에요.",
      },
    },
    {
      id: "boss-one-minus-cos",
      title: "1 − cos x는 얼마나 작을까",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "극한값 $\\displaystyle\\lim_{x \\to 0}\\frac{1 - \\cos x}{x^2}$을 구해 보세요.",
        answer: 1 / 2,
        hints: [
          "분모와 분자에 $1 + \\cos x$를 곱해 보세요.",
          "$(1 - \\cos x)(1 + \\cos x) = 1 - \\cos^2 x = \\sin^2 x$예요.",
        ],
        explain: "$\\frac{1 - \\cos x}{x^2} = \\frac{\\sin^2 x}{x^2(1 + \\cos x)} = \\left(\\frac{\\sin x}{x}\\right)^2 \\cdot \\frac{1}{1 + \\cos x}$이에요. $x \\to 0$이면 $1^2 \\cdot \\frac{1}{2} = \\frac{1}{2}$이에요. 그래서 $x$가 작을 때 $\\cos x \\approx 1 - \\frac{x^2}{2}$예요.",
      },
    },
  ],
  outro: [
    {
      scene: "park",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "꼭대기와 바닥에서는 위로 가는 빠르기가 $0$이었어. 거꾸로 생각했네." },
        { who: "minseo", text: "가운데 높이를 올라갈 때 가장 빨라. 기울기가 $\\cos 0 = 1$이야." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그래서 기울기를 찍으면 $\\cos x$의 그래프가 되는구나." },
        { who: "pago", text: "$(\\sin x)' = \\cos x$, 맞아요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3TrigWheelRise" },
    tex: "\\begin{gathered} (\\sin x)' = \\cos x \\\\ (\\cos x)' = -\\sin x \\end{gathered}",
    line: "높이 $\\sin x$의 기울기는 $\\cos x$예요. 가운데 높이를 올라갈 때 가장 크고, 꼭대기·바닥에서 $0$이에요.",
  },
};

export default lesson;
