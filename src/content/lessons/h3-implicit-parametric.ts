/**
 * 매개변수·음함수·역함수의 미분법(고3 미적분II, 여러 가지 미분법).
 * 그림 언어: "곡선 위를 걷는 점". 점이 가로로 가는 빠르기(주황 화살표)와 세로로 가는 빠르기(보라 화살표)를 이으면
 *   파란 화살표가 되고 그 방향이 접선. 기울기 = 세로 ÷ 가로.
 *   원(음함수)에서는 "가로로 1 가면 곡선 위에 남으려고 세로로 얼마 가야 하나", 역함수에서는 "거울에 비치면 가로·세로가 바뀐다".
 * 흐름: 시간으로 그리는 곡선 → 기울기 = 세로 빠르기 ÷ 가로 빠르기 → 함수가 아닌 곡선(원) → 거울에 비친 기울기(역함수)
 * 위젯: H3DiffMethodCurveWalker(param·implicit), H3DiffMethodInverseSlope
 */
import type { Lesson } from "@/content/types";
import type { H3DiffMethodCurveWalkerState } from "@/widgets/H3DiffMethodCurveWalker";
import type { H3DiffMethodInverseSlopeState } from "@/widgets/H3DiffMethodInverseSlope";

const walker = (s: unknown): H3DiffMethodCurveWalkerState | null =>
  s && typeof s === "object" && "mode" in s && "slope" in s ? (s as H3DiffMethodCurveWalkerState) : null;
const mirror = (s: unknown): H3DiffMethodInverseSlopeState | null =>
  s && typeof s === "object" && "inv" in s && "m" in s ? (s as H3DiffMethodInverseSlopeState) : null;

const lesson: Lesson = {
  conceptId: "h3-implicit-parametric",

  hook: {
    title: "공은 지금 어느 쪽으로 날아가요?",
    comic: [
      {
        scene: "sports",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "neutral" }],
        lines: [
          { who: "junho", text: "비스듬히 던졌다! 가로로는 1초에 3\u00a0m씩 꾸준히 가." },
          { who: "harin", text: "위로는 점점 느려지다가 나중엔 내려오네." },
        ],
        prop: { item: "ball" },
      },
      {
        scene: "sports",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "농구할 때 보면 공이 꼭대기에서 잠깐 멈추잖아. 그\u00a0순간엔 아무 데도 안\u00a0가." },
          { who: "minseo", text: "올라가는 건 멈췄는데, 가로로도 멈췄을까?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "harin", mood: "thinking" }, { who: "junho", mood: "surprised" }],
        lines: [{ who: "harin", text: "그럼 가장 높은 곳에서 공은 어느 쪽으로 날아가고 있는 거야?" }],
      },
    ],
    md: "아래 그림에서 시각 $t$를 바꿔 보세요. 주황 화살표(가로 빠르기)와 보라 화살표(세로 빠르기)를 이은 파란 화살표가 공이 날아가는 방향이에요.",
    widget: { widget: "H3DiffMethodCurveWalker", params: { mode: "param", curve: "throw", t: 0.5 } },
  },

  steps: [
    {
      id: "curve-by-time",
      title: "시간으로 그리는 곡선",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodCurveWalker",
          params: { mode: "param", curve: "para", t: -1 },
          caption: "t를 −2부터 2까지 움직여 보세요. 주황 화살표의 길이는 변하나요? 보라 화살표는요?",
        },
        {
          type: "text",
          md: "점 P의 가로 위치 $x$와 세로 위치 $y$가 **둘 다 시각 $t$에 따라** 정해져요. $x = 2t$, $y = t^2$이에요. $t$를 하나 정하면 점이 하나 찍히고, $t$를 바꾸면 점이 움직이며 곡선(초록)을 그려요.\n\n주황 화살표는 가로로 가는 빠르기 $\\frac{dx}{dt} = 2$(늘 같음), 보라 화살표는 세로로 가는 빠르기 $\\frac{dy}{dt} = 2t$예요. 두 화살표를 이은 **파란 화살표가 곡선에 딱 붙는 방향**, 곧 접선의 방향이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "매개변수로 나타낸 함수",
          md: "$x = f(t)$, $y = g(t)$처럼 두 변수 $x$, $y$를 다른 한 변수 $t$로 나타낼 때, $t$를 **매개변수**라고 해요. 점은 $t$를 따라 걸으며 곡선을 그려요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x = 2t$, $y = t^2$에서 $t = 1.5$일 때 세로 빠르기 $\\frac{dy}{dt}$는 얼마일까요?",
            answer: 3,
            hints: ["$t^2$을 $t$로 미분하면 $2t$예요."],
            explain: "$\\frac{dy}{dt} = 2t$이니 $t = 1.5$이면 3이에요. 이때 주황 화살표는 2, 보라 화살표는 3이에요.",
          },
        },
      ],
    },
    {
      id: "rise-over-run",
      title: "기울기 = 세로 빠르기 ÷ 가로 빠르기",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodCurveWalker",
          params: { mode: "param", curve: "ellipse", t: Math.PI / 6 },
          caption: "타원 위를 도는 점이에요. 파란 접선이 가로선이 되는 순간과 세로선이 되는 순간을 찾아보세요. 그때 주황·보라 화살표는 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "H3ParamThrowSlope",
          caption: "도입의 공을 다시 던져요. 파란 화살표의 기울기가 세로와 가로로 어떻게 정해지는지 지켜보세요.",
        },
        {
          type: "check",
          key: "rise-over-run.see",
          question: {
            kind: "numeric",
            prompt: "같은 공($x = 3t$, $y = 4t - t^2$)이 꼭대기($t = 2$)를 막 지난 $t = 2.5$일 때, 접선의 기울기는 얼마일까요?",
            answer: -1 / 3,
            hints: ["세로 빠르기는 $\\frac{dy}{dt} = 4 - 2t$예요. $t = 2.5$를 넣어 보세요.", "가로 빠르기는 늘 $3$이에요. 기울기는 세로 ÷ 가로예요."],
            explain: "세로 빠르기는 $4 - 2 \\times 2.5 = -1$, 가로 빠르기는 $3$이니 기울기는 $-\\frac{1}{3}$이에요. 꼭대기를 막 지난 때라 $t = 3.5$일 때(기울기 $-1$)보다 완만하게 내려가요.",
          },
        },
        {
          type: "text",
          md: "파란 화살표는 주황(가로)만큼 옆으로, 보라(세로)만큼 위로(음수면 아래로) 가요. 그러니 접선의 기울기는 **세로 ÷ 가로**예요. $x$에 대한 $y$의 변화율 $\\frac{dy}{dx}$를 시각 $t$를 거쳐서 구한 셈이에요.",
        },
        { type: "math", tex: "\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}" },
        {
          type: "callout",
          tone: "idea",
          md: "$x = f(t)$, $y = g(t)$가 $t$에 대하여 미분가능하고 $f'(t) \\ne 0$이면\n$\\dfrac{dy}{dx} = \\dfrac{g'(t)}{f'(t)}$",
        },
        {
          type: "callout",
          tone: "warn",
          md: "가로 빠르기 $\\frac{dx}{dt}$가 0인 순간에는 나눌 수 없어요. 맨 위 타원 그림에서 보듯 이때 점은 **세로로만** 움직여서 접선이 세로선이 되고, 기울기가 없어요.",
        },
        {
          type: "check",
          key: "rise-over-run.5",
          question: {
            kind: "numeric",
            prompt: "타원 $x = 3\\cos t$, $y = 2\\sin t$에서 $t = \\frac{\\pi}{4}$일 때 접선의 기울기 $\\frac{dy}{dx}$는 얼마일까요?",
            answer: -2 / 3,
            hints: ["$\\frac{dx}{dt} = -3\\sin t$, $\\frac{dy}{dt} = 2\\cos t$예요.", "$t = \\frac{\\pi}{4}$이면 $\\sin t = \\cos t = \\frac{\\sqrt{2}}{2}$라 $\\sqrt{2}$ 부분이 약분돼요."],
            explain: "$\\frac{dy}{dx} = \\frac{2\\cos t}{-3\\sin t}$이고, $t = \\frac{\\pi}{4}$에서 $\\sin t = \\cos t$이니 $-\\frac{2}{3}$이에요.",
          },
        },
      ],
    },
    {
      id: "not-a-function",
      title: "함수가 아닌 곡선: 원",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodCurveWalker",
          params: { mode: "implicit", a: 5, b: 5, start: [3, 4] },
          caption: "점 P를 원을 따라 끌어 보세요. 회색 점선은 같은 x의 다른 점이에요. 주황 화살표(가로 1)에 대해 보라 화살표(세로)는 얼마인가요?",
        },
        {
          type: "text",
          md: "원 $x^2 + y^2 = 25$는 같은 $x$에 점이 **두 개**(회색 점선)라서 $y = f(x)$ 꼴의 함수가 아니에요. 그래도 P 근처만 보면 곡선은 매끄럽게 이어져 있어서, P에서 가로로 조금 가면 원 위에 남으려면 세로로 얼마 가야 하는지 정해져요.\n\n그래서 $y$를 **$x$의 함수인 것처럼** 보고 양변을 $x$로 미분해요. $y^2$은 $y$라는 속 기계를 거치니 합성함수의 미분법으로 $2y \\cdot \\frac{dy}{dx}$가 돼요.",
        },
        { type: "math", tex: "2x + 2y\\frac{dy}{dx} = 0" },
        { type: "math", tex: "\\frac{dy}{dx} = -\\frac{x}{y} \\quad (y \\ne 0)" },
        {
          type: "callout",
          tone: "idea",
          title: "음함수의 미분법",
          md: "$x^2 + y^2 = 25$처럼 $x$와 $y$의 관계식으로 나타낸 곡선을 **음함수** 꼴이라 해요. $y$를 $x$의 함수로 보고 양변을 $x$로 미분한 뒤 $\\frac{dy}{dx}$에 대해 풀어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 = 25$ 위의 점 $(-4, 3)$에서 접선의 기울기는 얼마일까요?",
            answer: 4 / 3,
            hints: ["$\\frac{dy}{dx} = -\\frac{x}{y}$에 넣어요.", "$-\\frac{-4}{3}$의 부호를 조심해요."],
            explain: "$\\frac{dy}{dx} = -\\frac{x}{y} = -\\frac{-4}{3} = \\frac{4}{3}$이에요. 그림에서 반지름(초록 점선)과 접선은 늘 수직이라, 반지름의 기울기 $-\\frac{3}{4}$과 곱하면 $-1$이 돼요.",
          },
        },
      ],
    },
    {
      id: "mirror-slope",
      title: "거울에 비친 기울기: 역함수",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodInverseSlope",
          params: { fn: "x3+x", a: 1 },
          caption: "P의 기울기 삼각형(가로 주황, 세로 보라)이 거울 y = x에 비치면 Q에서는 어떻게 놓이나요? P를 옮기며 두 기울기를 비교해 보세요.",
        },
        {
          type: "text",
          md: "역함수의 그래프(초록)는 $f$의 그래프(파랑)를 직선 $y = x$에 비춘 거예요. 점 P$(a, b)$는 Q$(b, a)$로 가고, 기울기 삼각형도 비쳐서 **가로와 세로가 서로 바뀌어요.**\n\nP에서 '가로 1, 세로 $m$'이던 삼각형이 Q에서는 '가로 $m$, 세로 1'이 돼요. 그래서 Q에서의 기울기는 $\\frac{1}{m}$이에요.",
        },
        { type: "math", tex: "(f^{-1})'(b) = \\frac{1}{f'(a)}" },
        {
          type: "callout",
          tone: "idea",
          title: "역함수의 미분법",
          md: "$b = f(a)$이고 $f'(a) \\ne 0$이면 $(f^{-1})'(b) = \\dfrac{1}{f'(a)}$예요. 역함수의 식을 몰라도 원래 함수의 미분계수만으로 구할 수 있어요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(f^{-1})'(b)$를 구할 때 $f'(b)$에 넣으면 안 돼요. 먼저 $f(a) = b$인 $a$를 찾아서 $f'(a)$에 넣어요. 그림에서 Q의 짝은 P예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^3 + x$일 때 $(f^{-1})'(10)$의 값은 얼마일까요?",
            answer: 1 / 13,
            hints: ["먼저 $f(a) = 10$인 $a$를 찾아요. $a^3 + a = 10$이에요.", "$a = 2$이고 $f'(x) = 3x^2 + 1$이에요."],
            explain: "$f(2) = 8 + 2 = 10$이니 $a = 2$예요. $f'(2) = 3 \\times 4 + 1 = 13$이므로 $(f^{-1})'(10) = \\frac{1}{13}$이에요.",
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
          md: "세상의 곡선은 $y = f(x)$ 꼴이 아닌 것이 많아요. 행성은 타원 궤도를 돌고, 바퀴 위의 한 점은 굴러가며 둥근 아치 모양을 그려요. 이런 곡선은 **시간으로**(매개변수) 나타내거나 **관계식으로**(음함수) 나타내는 게 자연스러워요.\n\n게임이나 로봇이 물체를 움직일 때도 가로·세로 위치를 시간의 함수로 정해 두고, 진행 방향은 두 빠르기로 구해요.",
        },
      ],
      children: [
        {
          id: "why-not-solve-y",
          question: "원도 y = …으로 고쳐서 미분하면 되잖아요?",
          answer: [
            {
              type: "text",
              md: "고칠 수는 있지만 $y = \\sqrt{25 - x^2}$(위쪽 반원)과 $y = -\\sqrt{25 - x^2}$(아래쪽 반원) 두 조각으로 나눠야 하고, 미분도 번거로워요. 음함수의 미분법은 $-\\frac{x}{y}$ 하나로 두 조각을 한꺼번에 다뤄요. 게다가 $x^3 + y^3 = 9xy$처럼 $y$에 대해 풀기 거의 불가능한 곡선도 있어요.",
            },
          ],
          leadsTo: "h1-circle-equation",
        },
      ],
    },
    {
      id: "why-2y",
      question: "y²을 x로 미분하면 왜 2y가 아니라 2y·(dy/dx)예요?",
      answer: [
        {
          type: "text",
          md: "$y$는 그냥 문자가 아니라 **$x$에 따라 변하는 값**이에요. $x$ → (속 기계) → $y$ → (겉 기계: 제곱) → $y^2$으로 기계 두 대를 지나는 셈이에요. 겉 기계의 배율 $2y$에 속 기계의 배율 $\\frac{dy}{dx}$를 곱해야 해요.",
        },
      ],
      children: [
        {
          id: "why-chain-again",
          question: "그럼 x²은 왜 그냥 2x예요?",
          answer: [
            {
              type: "text",
              md: "$x$로 미분하고 있으니 $x$의 속 기계는 '그대로 내보내기'이고 배율이 1이에요. $2x \\times 1 = 2x$라서 곱하는 것이 보이지 않을 뿐이에요.",
            },
          ],
          leadsTo: "h3-quotient-chain-rule",
        },
      ],
    },
    {
      id: "why-no-slope",
      question: "가로 빠르기가 0이면 왜 기울기가 없어요?",
      answer: [
        {
          type: "text",
          md: "기울기는 '가로로 1 갈 때 세로로 얼마 가나'예요. 가로로 전혀 가지 않고 세로로만 가면 '가로 1'을 만들 수가 없어요. 식으로도 $\\frac{dy/dt}{0}$이라 0으로 나누게 돼요. 이때 접선은 $x = $ (일정한 수) 꼴의 세로선이에요.",
        },
      ],
      children: [
        {
          id: "why-both-zero",
          question: "가로·세로 빠르기가 둘 다 0이면요?",
          answer: [
            {
              type: "text",
              md: "그 순간 점이 멈춰 있어서 어느 쪽으로 가는지 알 수 없어요. 곡선 $x = t^2$, $y = t^3$은 $t = 0$에서 그래요. 이 점에서 곡선이 뾰족하게 꺾여요. 접선을 정하려면 그 근처의 모양을 따로 살펴야 해요.",
            },
          ],
          leadsTo: "h1-line-equation",
        },
      ],
    },
    {
      id: "why-reciprocal",
      question: "역함수의 기울기는 왜 역수가 돼요?",
      answer: [
        {
          type: "text",
          md: "역함수는 '입력과 출력을 바꾼' 함수라서, 그래프에서는 $x$와 $y$가 서로 바뀌어요. 기울기 = 세로 ÷ 가로인데 세로와 가로가 바뀌면 가로 ÷ 세로, 곧 역수가 돼요. 그림의 삼각형이 거울에 비쳐 눕는 것을 보면 바로 보여요.",
        },
      ],
      children: [
        {
          id: "why-mirror-swap",
          question: "직선 y = x에 비추면 왜 (a, b)가 (b, a)가 돼요?",
          answer: [
            {
              type: "text",
              md: "$f(a) = b$이면 역함수는 $f^{-1}(b) = a$예요. 그래서 $f$의 그래프 위 점 $(a, b)$에 대응하는 역함수의 그래프 위 점은 $(b, a)$이고, 두 점은 직선 $y = x$에 대하여 대칭이에요.",
            },
          ],
          leadsTo: "h1-inverse-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-arrows",
      title: "화살표로 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "곡선 위를 걷는 점의 어느 순간, 주황 화살표(가로 빠르기)가 **2**, 보라 화살표(세로 빠르기)가 **6**이에요. 이 순간 접선의 기울기는 얼마일까요?",
        answer: 3,
        hints: ["기울기 = 세로 ÷ 가로예요."],
        explain: "$\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt} = \\frac{6}{2} = 3$이에요.",
      },
    },
    {
      id: "warm-circle",
      title: "원 위의 접선",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 25$ 위의 점 $(4, 3)$에서 접선의 기울기 $-\\frac{x}{y}$는 얼마일까요?",
        answer: -4 / 3,
        hints: ["$x = 4$, $y = 3$을 $-\\frac{x}{y}$에 넣어요."],
        explain: "$-\\frac{x}{y} = -\\frac{4}{3}$이에요. 그림에서 P를 $(4, 3)$에 두면 왼쪽으로 1 갈 때 세로로 $\\frac{4}{3}$만큼 올라가는 것이 보여요. 오른쪽으로 1 가면 $\\frac{4}{3}$만큼 내려가니 기울기는 음수예요.",
      },
    },
    {
      id: "find-three-quarters",
      title: "기울기 3/4을 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원 $x^2 + y^2 = 25$ 위에서 점 P를 끌어 **접선의 기울기가 $\\frac{3}{4}$**인 곳에 놓아 보세요.",
        widget: "H3DiffMethodCurveWalker",
        params: { mode: "implicit", a: 5, b: 5, start: [3, 4] },
        goal: (s) => {
          const w = walker(s);
          return !!w && w.mode === "implicit" && w.slope !== null && Math.abs(w.slope - 0.75) < 1e-9;
        },
        hints: ["$-\\frac{x}{y} = \\frac{3}{4}$이 되어야 해요. $x$와 $y$의 부호가 달라야 해요.", "지금 P$(3, 4)$에서는 $-\\frac{3}{4}$이에요. 부호만 바꾸려면 $x$나 $y$ 하나의 부호를 바꿔요."],
        explain: "$-\\frac{x}{y} = \\frac{3}{4}$이려면 $(x, y) = (-3, 4)$ 또는 $(3, -4)$예요. 두 점 모두 원 위에 있고, 원의 중심에 대하여 서로 반대편이라 접선이 평행해요.",
      },
    },
    {
      id: "mirror-quarter",
      title: "거울 쪽 기울기 1/4",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = x^3 + x$의 그래프 위에서 점 P를 옮겨, 거울에 비친 점 Q에서 **역함수의 기울기가 $\\frac{1}{4}$**이 되게 해 보세요.",
        widget: "H3DiffMethodInverseSlope",
        params: { fn: "x3+x", a: 0 },
        goal: (s) => {
          const m = mirror(s);
          return !!m && m.inv !== null && Math.abs(m.inv - 0.25) < 1e-9;
        },
        hints: ["Q에서의 기울기는 P에서의 기울기의 역수예요. P에서 기울기가 얼마여야 할까요?", "$f'(a) = 3a^2 + 1 = 4$가 되는 $a$를 찾아요."],
        explain: "$(f^{-1})'(b) = \\frac{1}{f'(a)} = \\frac{1}{4}$이려면 $f'(a) = 3a^2 + 1 = 4$, 곧 $a = 1$ 또는 $a = -1$이에요. $a = 1$이면 P$(1, 2)$, Q$(2, 1)$이라 $(f^{-1})'(2) = \\frac{1}{4}$이에요.",
      },
    },
    {
      id: "param-slope",
      title: "매개변수 곡선의 기울기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "곡선 $x = t^2 + 1$, $y = t^3 - t$에서 $t = 2$일 때 접선의 기울기 $\\frac{dy}{dx}$는 얼마일까요?",
        answer: 11 / 4,
        hints: ["$\\frac{dx}{dt} = 2t$, $\\frac{dy}{dt} = 3t^2 - 1$이에요.", "$t = 2$를 넣으면 가로 빠르기 4, 세로 빠르기 11이에요."],
        explain: "$\\frac{dy}{dx} = \\frac{3t^2 - 1}{2t}$이고 $t = 2$이면 $\\frac{11}{4}$이에요.",
      },
    },
    {
      id: "boss-folium",
      title: "y로 풀 수 없는 곡선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "곡선 $x^3 + y^3 = 9xy$ 위의 점 $(2, 4)$에서 접선의 기울기는 얼마일까요?",
        answer: 4 / 5,
        hints: [
          "양변을 $x$로 미분해요. $y^3$은 $3y^2 \\frac{dy}{dx}$, $9xy$는 곱의 미분법으로 $9y + 9x\\frac{dy}{dx}$예요.",
          "$3x^2 + 3y^2 y' = 9y + 9xy'$을 $y'$에 대해 풀어요.",
        ],
        explain: "양변을 미분하면 $3x^2 + 3y^2 y' = 9y + 9xy'$이니 $y' = \\frac{9y - 3x^2}{3y^2 - 9x}$예요. $(2, 4)$를 넣으면 $\\frac{36 - 12}{48 - 18} = \\frac{24}{30} = \\frac{4}{5}$예요. ($2^3 + 4^3 = 72 = 9 \\times 2 \\times 4$이니 점은 곡선 위에 있어요.)",
      },
    },
  ],
  outro: [
    {
      scene: "sports",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "꼭대기에서도 공은 가로로 꾸준히 가고 있었어. 멈춘 건 세로뿐이네." },
        { who: "minseo", text: "세로 빠르기만 $0$이라 파란 화살표가 수평이었지." },
      ],
      prop: { item: "ball" },
    },
    {
      scene: "sports",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그래서 꼭대기에서는 접선의 기울기도 $0$이구나." },
        { who: "pago", text: "가로 빠르기가 $0$이 아니면, 기울기는 세로 빠르기를 가로 빠르기로 나눈 값이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3ParamThrowSlope" },
    tex: "\\begin{gathered} \\frac{dy}{dx} = \\frac{dy/dt}{dx/dt} \\ (dx/dt \\ne 0) \\\\ (f^{-1})'(b) = \\frac{1}{f'(a)} \\\\ (b = f(a),\\ f'(a) \\ne 0) \\end{gathered}",
    line: "접선의 기울기는 세로 빠르기 ÷ 가로 빠르기예요. 원은 $y$를 $x$의 함수로 보고 미분해요.",
  },
};

export default lesson;
