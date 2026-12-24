/**
 * 삼각함수의 그래프(고2 대수, 삼각함수).
 * 레슨 내내 쓰는 그림: "관람차 칸의 높이를 돈 각에 따라 적으면 파도". 앞 레슨의 관람차를 그대로 쓴다.
 * 색: sin 그래프 = 파랑(칸의 높이), cos 그래프 = 보라(칸의 가로), 최댓값·최솟값 선 = 초록, 한 주기 화살표 = 보라,
 *     가로선 y = k와 해 = 주황, 부등식의 범위 = 초록 띠.
 * 위젯: H2TrigWaveGraph(trace / transform / solve)
 */
import type { Lesson } from "@/content/types";
import type { H2TrigWaveGraphState } from "@/widgets/H2TrigWaveGraph";

const st = (s: unknown): H2TrigWaveGraphState | null => (s && typeof s === "object" && "mode" in s ? (s as H2TrigWaveGraphState) : null);
const matched = (s: unknown) => {
  const t = st(s);
  return !!t && t.mode === "transform" && t.match;
};

const lesson: Lesson = {
  conceptId: "h2-trig-graph",

  hook: {
    title: "관람차 높이를 기록하면",
    comic: [
      {
        scene: "park",
        narration: "관람차를 한 바퀴 타며",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "harin", mood: "happy" }],
        prop: { item: "paper", label: "돈 각 · 높이" },
        lines: [
          { who: "minseo", text: "칸이 축보다 얼마나 높은지, 조금 돌 때마다 적었어." },
          { who: "harin", text: "가로엔 돈 각, 세로엔 높이를 찍어 보자!" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "똑같은 빠르기로 도니까 높이도 곧게 올랐다 곧게 내려와. 뾰족한 산 모양!" },
          { who: "minseo", text: "꼭대기\u00a0근처에서는 적어\u00a0둔 높이가 거의 같은데…" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "neutral" }],
        lines: [{ who: "harin", text: "그럼 점을 촘촘히 찍어서 이으면, 정말 어떤 모양이 될까?" }],
      },
    ],
    md: "아래에서 관람차를 돌려 보세요. 왼쪽 칸의 파란 높이가 오른쪽 그래프로 그대로 옮겨 적혀요.",
    widget: { widget: "H2TrigWaveGraph", params: { mode: "trace", fn: "sin", deg: 0 } },
  },

  steps: [
    {
      id: "sin-wave",
      title: "높이를 옮겨 적으면 파도",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigWaveGraph",
          params: { mode: "trace", fn: "sin", deg: 90 },
          caption: "끝까지 돌려 보세요. 그래프는 어디에서 가장 높고, 어디에서 가장 낮나요?",
        },
        {
          type: "text",
          md: `가로축은 돈 각 $x$(라디안), 세로축은 칸의 높이 $\\sin x$예요. 칸은 꼭대기($x = \\frac{\\pi}{2}$)에서 1로 가장 높고, 바닥($x = \\frac{3}{2}\\pi$)에서 $-1$로 가장 낮아요. 축 높이(0)는 $0$, $\\pi$, $2\\pi$에서 지나요.

이렇게 그린 $y = \\sin x$의 그래프를 **사인 곡선**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = \\sin x$의 그래프에서 $x = \\frac{3}{2}\\pi$일 때 $y$의 값은 무엇일까요?",
            choices: ["$-1$", "$0$", "$1$", "$\\frac{1}{2}$"],
            answer: 0,
            hints: ["$\\frac{3}{2}\\pi$는 $270^\\circ$예요. 그때 칸은 관람차의 어디에 있나요?"],
            explain: "$270^\\circ$ 돈 칸은 맨 아래에 있어서 높이가 $-1$이에요. 그래프에서도 가장 낮은 점이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = sin x",
          md: "모든 실수 $x$에서 정의되고, 값은 $-1 \\le \\sin x \\le 1$이에요. 최댓값 1, 최솟값 $-1$이에요.",
        },
      ],
    },
    {
      id: "period",
      title: "한 바퀴 더 돌면 같은 모양",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigWaveGraph",
          params: { mode: "trace", fn: "sin", deg: 360, maxDeg: 720, ghost: true },
          caption: "두 바퀴째를 돌려 보세요. 그래프의 둘째 마디는 첫째 마디와 어떻게 다른가요?",
        },
        {
          type: "anim",
          anim: "H2TrigWheel",
          caption: "관람차가 두 바퀴 도는 동안 그래프가 어떻게 되풀이되는지 보세요.",
        },
        {
          type: "check",
          key: "period.2",
          question: {
            kind: "choice",
            prompt: "$\\sin\\frac{13}{6}\\pi$의 값은 무엇일까요?",
            choices: ["$\\frac{1}{2}$", "$-\\frac{1}{2}$", "$\\frac{\\sqrt{3}}{2}$", "$1$"],
            answer: 0,
            hints: ["$\\frac{13}{6}\\pi = 2\\pi + \\frac{\\pi}{6}$이에요. 한 바퀴를 빼면?"],
            explain: "$\\sin\\frac{13}{6}\\pi = \\sin\\left(2\\pi + \\frac{\\pi}{6}\\right) = \\sin\\frac{\\pi}{6} = \\frac{1}{2}$이에요. 주기가 $2\\pi$라서 한 바퀴를 떼어 내도 값이 같아요.",
          },
        },
        {
          type: "text",
          md: `한 바퀴($2\\pi$)를 돌면 칸은 처음 자리로 돌아와요. 그래서 그 뒤의 높이는 처음과 똑같이 되풀이돼요. 식으로 쓰면 $\\sin(x + 2\\pi) = \\sin x$예요.

이렇게 같은 모양이 일정한 간격으로 되풀이되는 함수를 **주기함수**, 그 가장 짧은 간격을 **주기**라고 해요. $y = \\sin x$의 주기는 $2\\pi$예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "주기",
          md: "모든 $x$에서 $f(x + p) = f(x)$가 되는 가장 작은 양수 $p$가 주기예요. $\\sin x$, $\\cos x$의 주기는 $2\\pi$예요.",
        },
      ],
    },
    {
      id: "cos-wave",
      title: "가로를 옮겨 적으면 cos 곡선",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigWaveGraph",
          params: { mode: "trace", fn: "cos", deg: 0, fnChoice: true },
          caption: "이번엔 보라 가로를 높이로 바꿔 옮겨 적어요. sin과 cos를 번갈아 골라 두 그래프를 비교해 보세요.",
        },
        {
          type: "text",
          md: `$y = \\cos x$는 출발할 때($x = 0$) 칸이 오른쪽 끝이라 1에서 시작해요. 모양은 사인 곡선과 같고, **왼쪽으로 $\\frac{\\pi}{2}$만큼 옮긴** 것이에요. 주기도 $2\\pi$, 최댓값 1, 최솟값 $-1$로 같아요.

대칭도 달라요. 코사인 곡선은 **$y$축에 대칭**이라 $\\cos(-x) = \\cos x$, 사인 곡선은 **원점에 대칭**이라 $\\sin(-x) = -\\sin x$예요. 관람차를 거꾸로 $x$만큼 돌리면 높이만 부호가 바뀌고 가로는 그대로이기 때문이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\cos\\left(-\\frac{\\pi}{3}\\right)$의 값은 무엇일까요?",
            choices: ["$\\frac{1}{2}$", "$-\\frac{1}{2}$", "$\\frac{\\sqrt{3}}{2}$", "$-\\frac{\\sqrt{3}}{2}$"],
            answer: 0,
            hints: ["시계 방향으로 $60^\\circ$ 돌면 칸은 오른쪽 아래에 있어요. 가로는 + 예요."],
            explain: "$\\cos(-x) = \\cos x$이니 $\\cos\\left(-\\frac{\\pi}{3}\\right) = \\cos\\frac{\\pi}{3} = \\frac{1}{2}$이에요.",
          },
        },
      ],
    },
    {
      id: "stretch",
      title: "늘이고, 좁히고, 올리기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "슬라이더 $a$, $d$를 움직여 파란 그래프를 주황 점선 $y = 2\\sin x + 1$에 겹쳐 보세요. 초록 점선(최댓값·최솟값)이 어떻게 움직이는지도 보세요.",
            widget: "H2TrigWaveGraph",
            params: { mode: "transform", fn: "sin", a: 1, b: 1, d: 0, target: [2, 1, 1], lock: ["b"] },
            goal: matched,
            hints: ["$a$는 관람차의 반지름처럼 높이를 몇 배로 늘려요.", "$d$는 관람차 축을 위로 올리는 양이에요. $a = 2$, $d = 1$을 해 봐요."],
            explain: "$a = 2$이면 높이가 2배라 $-2$에서 2까지, 여기에 $d = 1$을 더하면 $-1$에서 3까지 움직여요. 최댓값 3, 최솟값 $-1$이에요.",
          },
        },
        {
          type: "text",
          md: "먼저 **위아래**만 봤어요. $|a|$는 파도의 높이를 $|a|$배로 늘이고, $d$는 그래프 전체를 위아래로 옮겨요($d < 0$이면 아래로, 고1 평행이동). 그래서 가장 높은 곳은 $|a| + d$, 가장 낮은 곳은 $-|a| + d$예요. 이때 '한 주기' 화살표의 길이는 변하지 않았어요.",
        },
        {
          type: "widget",
          widget: "H2TrigWaveGraph",
          params: { mode: "transform", fn: "sin", a: 1, b: 2, d: 0, lock: ["a", "d"] },
          caption: "이번엔 옆으로 좁히는 b만 바꿔요. b = 2이면 보라 '한 주기' 화살표는 몇이 되나요?",
        },
        {
          type: "text",
          md: `$y = \\sin 2x$는 관람차가 **2배 빠르게** 도는 거예요. $x = \\pi$만큼만 가도 칸은 벌써 한 바퀴($2\\pi$)를 돌아요. 그래서 주기는 $\\frac{2\\pi}{2} = \\pi$로 짧아져요.

$b$를 바꿔도 초록 점선(최댓값·최솟값)은 그대로예요. $b$는 주기만 $\\frac{2\\pi}{|b|}$로 바꿔요.`,
        },
        { type: "math", tex: "y = a\\sin bx + d" },
        { type: "math", tex: "\\text{주기} = \\frac{2\\pi}{|b|}" },
        {
          type: "callout",
          tone: "idea",
          title: "최댓값과 최솟값",
          md: "$y = a\\sin bx + d$, $y = a\\cos bx + d$의 최댓값은 $|a| + d$, 최솟값은 $-|a| + d$, 주기는 $\\frac{2\\pi}{|b|}$예요.",
        },
      ],
    },
    {
      id: "tan-graph",
      title: "끊어지는 tan 그래프",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigWaveGraph",
          params: { mode: "transform", fn: "tan", a: 1, b: 1, d: 0, lock: ["a", "d"], yMax: 3 },
          caption: "tan 그래프는 어디에서 끊어지나요? b를 바꾸면 끊어진 마디의 간격은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `$\\tan x$는 앞 레슨의 주황 막대, 곧 동경의 기울기예요. 칸이 꼭대기($x = \\frac{\\pi}{2}$)에 가까워질수록 동경이 서서 기울기가 끝없이 커지고, $\\frac{\\pi}{2}$에서는 정의되지 않아요. 그래서 그래프는 $x = \\frac{\\pi}{2} + n\\pi$ ($n$은 정수)에서 끊어지고, 그 세로선(회색 점선)에 한없이 가까워져요. 이런 선을 **점근선**이라고 해요.

또 반 바퀴($\\pi$)를 돌면 동경이 같은 직선 위에 놓여 기울기가 같아요. 그래서 $y = \\tan x$의 주기는 $\\pi$이고, 최댓값·최솟값은 없어요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = \\tan 2x$의 주기는 무엇일까요?",
            choices: ["$\\frac{\\pi}{2}$", "$\\pi$", "$2\\pi$", "$4\\pi$"],
            answer: 0,
            hints: ["$y = \\tan x$의 주기는 $\\pi$예요. 2배 빨리 돌면?", "위 그림에서 $b = 2$로 두고 한 주기 화살표를 봐요."],
            explain: "$y = \\tan bx$의 주기는 $\\frac{\\pi}{|b|}$이니 $\\frac{\\pi}{2}$예요.",
          },
        },
      ],
    },
    {
      id: "solve",
      title: "가로선으로 방정식·부등식 풀기",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigWaveGraph",
          params: { mode: "solve", fn: "sin", k: 0.5, ineqChoice: true },
          caption: "주황 가로선 y = 1/2과 그래프가 만나는 점이 몇 개인가요? '> (선보다 위)'를 고르면 어디가 칠해지나요?",
        },
        {
          type: "text",
          md: `$\\sin x = \\frac{1}{2}$은 '칸의 높이가 $\\frac{1}{2}$이 되는 각은?'이라는 질문이에요. 한 바퀴 도는 동안 칸은 그 높이를 **두 번** 지나요(올라갈 때, 내려올 때). 그래서 $0 \\le x < 2\\pi$에서 해는 $x = \\frac{\\pi}{6}$, $\\frac{5}{6}\\pi$ 두 개예요.

부등식 $\\sin x > \\frac{1}{2}$은 그래프가 가로선보다 **위**인 곳이라 $\\frac{\\pi}{6} < x < \\frac{5}{6}\\pi$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "가로선의 높이 $k$를 바꿔서, 방정식 $\\cos x = k$의 해가 $x = \\frac{2}{3}\\pi$, $\\frac{4}{3}\\pi$가 되게 해 보세요.",
            widget: "H2TrigWaveGraph",
            params: { mode: "solve", fn: "cos", k: 0.5 },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "solve" && t.fn === "cos" && Math.abs(t.k + 0.5) < 1e-9;
            },
            hints: ["$\\frac{2}{3}\\pi$는 $120^\\circ$예요. 그때 칸은 축보다 왼쪽에 있어요.", "$\\cos 120^\\circ$는 $\\cos 60^\\circ$와 크기가 같고 부호가 반대예요."],
            explain: "$\\cos\\frac{2}{3}\\pi = \\cos\\frac{4}{3}\\pi = -\\frac{1}{2}$이라서 $k = -\\frac{1}{2}$이에요. 가로선을 $-\\frac{1}{2}$에 두면 두 점에서 만나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각방정식·부등식은 그래프와 가로선으로",
          md: "$\\sin x = k$의 해 = 그래프 $y = \\sin x$와 가로선 $y = k$가 만나는 점의 $x$좌표예요. $\\sin x > k$의 해 = 그래프가 가로선보다 위에 있는 $x$의 범위예요. 범위($0 \\le x < 2\\pi$ 등)를 꼭 확인해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-curve-shape",
      question: "왜 지그재그가 아니라 둥근 파도 모양이에요?",
      answer: [
        {
          type: "text",
          md: "칸은 같은 빠르기로 돌지만, 높이가 바뀌는 빠르기는 자리마다 달라요. 축 높이를 지날 때 칸은 거의 **위아래로** 움직여서 높이가 빨리 바뀌고, 꼭대기에서는 거의 **옆으로** 움직여서 높이가 거의 안 바뀌어요. 그래서 꼭대기와 바닥은 둥글고, 가운데는 가팔라요.",
        },
      ],
      children: [
        {
          id: "why-height-def",
          question: "칸의 높이가 sin이라는 걸 다시 보고 싶어요",
          answer: [{ type: "text", md: "반지름 1인 원 위에서 각 $x$만큼 돈 점의 $y$좌표가 $\\sin x$, $x$좌표가 $\\cos x$예요. 그래프는 그 $y$좌표를 각마다 찍은 거예요." }],
          leadsTo: "h2-trig-function",
        },
      ],
    },
    {
      id: "why-radian-axis",
      question: "가로축은 왜 360°가 아니라 2π예요?",
      answer: [
        {
          type: "text",
          md: "함수의 그래프는 가로축과 세로축 모두 **수**로 눈금을 매겨요. 라디안은 각을 '반지름 끈 몇 개'라는 수로 나타내니 그대로 가로축 눈금이 돼요. $2\\pi \\approx 6.28$이라 한 바퀴의 그래프는 가로로 약 6.28칸이에요.",
        },
      ],
      children: [
        {
          id: "why-radian-again",
          question: "라디안이 뭐였죠?",
          answer: [{ type: "text", md: "반지름과 같은 길이의 끈을 원에 감았을 때 생기는 각이 1 라디안이에요. 반 바퀴에 끈이 $\\pi$개 들어서 $180^\\circ = \\pi$예요." }],
          leadsTo: "h2-radian",
        },
      ],
    },
    {
      id: "why-b-shorter",
      question: "y = sin 2x는 2배인데 왜 주기가 반으로 짧아져요?",
      answer: [
        {
          type: "text",
          md: "$\\sin 2x$는 '가로축에서 $x$만큼 갔을 때 관람차는 $2x$만큼 돌았다'는 뜻이에요. 관람차가 2배 빨리 도는 거예요. 그러니 한 바퀴($2\\pi$)를 도는 데 가로로 $\\pi$만 가면 돼요. $x = \\frac{\\pi}{4}$를 넣어 보면 $\\sin\\frac{\\pi}{2} = 1$로 벌써 꼭대기예요.",
        },
      ],
      children: [
        {
          id: "why-d-up",
          question: "y = sin x + d는 왜 위로 d만큼 옮겨져요?",
          answer: [
            {
              type: "text",
              md: "모든 점의 높이에 똑같이 $d$를 더했으니 그래프 전체가 위로 $d$만큼 올라가요. 관람차의 축을 $d$만큼 높이 단 것과 같아요. 고1에서 배운 평행이동이에요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-two-solutions",
      question: "sin x = 1/2인데 왜 답이 두 개예요?",
      answer: [
        {
          type: "text",
          md: "한 바퀴 도는 동안 칸은 높이 $\\frac{1}{2}$을 두 번 지나요. 올라가면서 한 번($\\frac{\\pi}{6}$), 꼭대기를 지나 내려오면서 한 번($\\frac{5}{6}\\pi$)이에요. 두 자리는 세로축에 대해 서로 대칭이라 $\\sin(\\pi - x) = \\sin x$예요. 범위를 정하지 않으면 바퀴마다 두 개씩 끝없이 많아요.",
        },
      ],
      children: [
        {
          id: "why-mirror",
          question: "sin(π − x) = sin x는 왜예요?",
          answer: [{ type: "text", md: "$x$만큼 돈 칸과 $\\pi - x$만큼 돈 칸은 관람차의 세로축을 거울로 삼아 마주 보는 자리예요. 좌우만 바뀌고 높이는 같아요." }],
          leadsTo: "h2-trig-function",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "되풀이되는 것은 거의 다 사인 곡선으로 나타내요. 소리는 공기가 떨리는 파동이고, 높은 음일수록 주기가 짧아요. 바닷물이 들고 나는 높이, 계절에 따른 낮의 길이도 사인 곡선을 닮았어요. 집에 들어오는 전기(교류)도 한국에서는 1초에 60번 되풀이되는 사인 곡선이에요.",
        },
      ],
      children: [
        {
          id: "why-60hz",
          question: "1초에 60번 되풀이되면 주기는 얼마예요?",
          answer: [{ type: "text", md: "한 번 되풀이되는 데 $\\frac{1}{60}$초가 걸려요. 주기와 '1초에 몇 번'(진동수)은 서로 역수예요." }],
          leadsTo: "m1-inverse-proportion",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "sin-max-period",
      title: "사인 곡선 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$y = \\sin x$의 최댓값과 주기를 바르게 짝지은 것은 무엇일까요?",
        choices: ["최댓값 1, 주기 $2\\pi$", "최댓값 1, 주기 $\\pi$", "최댓값 $2\\pi$, 주기 1", "최댓값 $\\pi$, 주기 $2\\pi$"],
        answer: 0,
        hints: ["칸의 높이는 반지름 1보다 높아질 수 없어요. 한 바퀴는 몇 라디안인가요?"],
        explain: "칸은 가장 높아야 1이라 최댓값은 1, 한 바퀴($2\\pi$)마다 되풀이되니 주기는 $2\\pi$예요.",
      },
    },
    {
      id: "min-value",
      title: "늘이고 올린 그래프의 최솟값",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$y = 3\\sin x + 1$의 최솟값은 무엇일까요?",
        choices: ["$-2$", "$-3$", "$1$", "$-4$"],
        answer: 0,
        hints: ["$\\sin x$가 가장 작을 때는 $-1$이에요. 그때 $3\\sin x + 1$은?"],
        explain: "$\\sin x = -1$일 때 $3 \\times (-1) + 1 = -2$예요. 최솟값은 $-|a| + d = -3 + 1 = -2$예요.",
      },
    },
    {
      id: "find-abd",
      title: "그래프에서 a, b, d 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$a > 0$, $b > 0$일 때 함수 $y = a\\sin bx + d$의 최댓값이 5, 최솟값이 1, 주기가 $\\pi$예요. $a + b + d$의 값은 얼마일까요?",
        figure: {
          anim: "H2FigSineGraph",
          alt: "좌표평면에 사인 곡선이 그려져 있어요. 가장 높은 곳을 지나는 점선은 y축의 5에, 가장 낮은 곳을 지나는 점선은 y축의 1에 닿아요. 꼭대기에서 다음 꼭대기까지의 가로 길이에 주기 파이라고 적혀 있어요.",
        },
        answer: 7,
        hints: ["최댓값 $a + d = 5$, 최솟값 $-a + d = 1$이에요.", "주기 $\\frac{2\\pi}{b} = \\pi$예요."],
        explain: "두 식을 더하면 $2d = 6$, $d = 3$, 그래서 $a = 2$예요. $\\frac{2\\pi}{b} = \\pi$이니 $b = 2$예요. $a + b + d = 2 + 2 + 3 = 7$이에요.",
      },
    },
    {
      id: "build-wave",
      title: "조건에 맞는 파도 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$a$, $b$, $d$를 움직여 주황 점선과 겹치게 해 보세요. 주황 점선은 최댓값 3, 최솟값 $-1$, 주기 $\\pi$인 $y = a\\sin bx + d$ ($a > 0$) 그래프예요.",
        widget: "H2TrigWaveGraph",
        params: { mode: "transform", fn: "sin", a: 1, b: 1, d: 0, target: [2, 2, 1] },
        goal: matched,
        hints: ["최댓값과 최솟값의 한가운데가 $d$, 그 차의 절반이 $a$예요.", "주기가 $\\pi$가 되려면 관람차가 몇 배 빨리 돌아야 하나요?"],
        explain: "$d = \\frac{3 + (-1)}{2} = 1$, $a = \\frac{3 - (-1)}{2} = 2$, $\\frac{2\\pi}{b} = \\pi$에서 $b = 2$예요. $y = 2\\sin 2x + 1$이에요.",
      },
    },
    {
      id: "count-solutions",
      title: "이차방정식 꼴의 삼각방정식",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$0 \\le x < 2\\pi$에서 방정식 $2\\sin^2 x - \\sin x - 1 = 0$의 해는 모두 몇 개일까요?",
        answer: 3,
        unit: "개",
        hints: ["$\\sin x = t$로 두면 $2t^2 - t - 1 = 0$이에요. 인수분해해 봐요.", "$t = 1$ 또는 $t = -\\frac{1}{2}$이에요. 각각 가로선과 사인 곡선이 몇 번 만나나요?"],
        explain: "$(2t + 1)(t - 1) = 0$이니 $\\sin x = 1$ 또는 $\\sin x = -\\frac{1}{2}$이에요. $\\sin x = 1$은 꼭대기 $x = \\frac{\\pi}{2}$ 하나, $\\sin x = -\\frac{1}{2}$은 $x = \\frac{7}{6}\\pi$, $\\frac{11}{6}\\pi$ 두 개라서 모두 3개예요.",
      },
    },
    {
      id: "cos-inequality",
      title: "코사인 부등식",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$0 \\le x < 2\\pi$에서 부등식 $2\\cos x + 1 < 0$의 해는 무엇일까요?",
        choices: [
          "$\\frac{2}{3}\\pi < x < \\frac{4}{3}\\pi$",
          "$\\frac{\\pi}{3} < x < \\frac{5}{3}\\pi$",
          "$0 \\le x < \\frac{2}{3}\\pi$",
          "$\\frac{\\pi}{6} < x < \\frac{5}{6}\\pi$",
        ],
        answer: 0,
        hints: ["$\\cos x < -\\frac{1}{2}$로 바꿔요.", "코사인 곡선이 가로선 $y = -\\frac{1}{2}$보다 아래인 곳을 찾아요. 만나는 점은 $\\frac{2}{3}\\pi$, $\\frac{4}{3}\\pi$예요."],
        explain: "$\\cos x < -\\frac{1}{2}$이에요. 코사인 곡선은 $\\frac{2}{3}\\pi$와 $\\frac{4}{3}\\pi$에서 $-\\frac{1}{2}$을 지나고, 그 사이($x = \\pi$ 근처, 칸이 왼쪽 끝 가까이)에서 선보다 아래예요.",
      },
    },
  ],

  outro: [
    {
      scene: "night",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "산이 아니라 둥근 파도네! 꼭대기에서는 옆으로 가느라 높이가 거의 그대로였어." },
        { who: "minseo", text: "이렇게 그린 모양이 **사인 곡선**이야." },
      ],
    },
    {
      scene: "night",
      actors: [{ who: "harin", mood: "happy" }, { who: "doyun", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "한 바퀴 더 돌면 칸이 같은 자리를 또 지나니까 파도도 되풀이돼." },
        { who: "doyun", text: "관람차가 도는 한, 파도도 계속 이어지겠다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2TrigWheel" },
    tex: "\\sin(x + 2\\pi) = \\sin x",
    line: "사인 곡선은 $-1$과 $1$ 사이를 오가며 $2\\pi$마다 같은 모양을 되풀이해요.",
  },
};

export default lesson;
