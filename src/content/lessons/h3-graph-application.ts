/**
 * 여러 가지 함수의 그래프와 활용(고3 미적분II, 도함수의 활용).
 * 그림 언어: "곡선 조각 맞추기". 그래프는 네 가지 조각(증가·감소 × 아래로·위로 볼록)을 이어 붙인 것이고,
 *   f′의 부호(파랑 행)와 f″의 부호(보라 행)가 구간마다 어느 조각인지 알려 준다. 초록 조각 = 아래로 볼록(컵), 주황 = 위로 볼록(뚜껑).
 *   평면 위의 운동은 앞 레슨의 "곡선 위를 걷는 점": 주황(가로 빠르기) + 보라(세로 빠르기) = 파란 속도 화살표.
 * 흐름: 조각 네 가지 → 지수함수가 섞인 그래프 → 닫힌 구간에서 최대·최소 → 평면 위를 움직이는 점의 속도·가속도
 * 위젯: H3DiffMethodShapeBuilder, H3DiffMethodConcavity, H3DiffMethodCurveWalker
 */
import type { Lesson } from "@/content/types";
import type { H3DiffMethodShapeBuilderState } from "@/widgets/H3DiffMethodShapeBuilder";

const shape = (s: unknown): H3DiffMethodShapeBuilderState | null =>
  s && typeof s === "object" && "pieces" in s && "allCorrect" in s ? (s as H3DiffMethodShapeBuilderState) : null;

const lesson: Lesson = {
  conceptId: "h3-graph-application",

  hook: {
    title: "약은 언제 가장 많이 남아 있을까?",
    comic: [
      {
        scene: "home",
        narration: "감기약을 먹은 뒤",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { anim: "H3MedicineDropBars", t: 3.3 },
        lines: [
          { who: "harin", text: "이게 몸에 남은 약의 양이래. $y = xe^{-x}$ 같은 모양이야." },
          { who: "doyun", text: "빠르게 늘었다가 꼭대기를 지나면 서서히 주네." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "꼭대기를 지나면 기울기가 음수로 바뀌어. 그럼 가장 빠르게 주는 건 그 바로 뒤야." },
          { who: "junho", text: "그런가? 왠지 거긴 평평해 보이는데. 재 볼래!" },
        ],
      },
      {
        scene: "home",
        narration: "꼭대기부터 같은 간격으로",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "worried" }],
        prop: { anim: "H3MedicineDropBars", t: 8.6 },
        lines: [
          { who: "junho", text: "보라 막대가 줄어든 양이야. 둘째 칸이 더 많이 줄었어!" },
          { who: "minseo", text: "어? 바로 뒤 칸이 가장 클 줄 알았는데…" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "pago", mood: "happy", pose: "point" }],
        lines: [{ who: "pago", text: "약이 가장 많은 때와 가장 빠르게 줄어드는 때는 각각 언제일까요?" }],
      },
    ],
    md: "점 P를 옮겨 보세요. 약이 **가장 많은** 때와 **가장 빠르게 줄어드는** 때를 찾을 수 있나요? 다항함수가 아니어도 미분 두 번이면 답할 수 있어요.",
    widget: { widget: "H3DiffMethodConcavity", params: { fn: "xexp", x: 0.25 } },
  },

  steps: [
    {
      id: "four-pieces",
      title: "곡선 조각 네 가지",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodShapeBuilder",
          params: { fn: "cubic" },
          caption: "파랑 행 f′의 부호(+ 증가, − 감소)와 보라 행 f″의 부호(+ 컵, − 뚜껑)를 보고, 구간마다 조각을 골라 이어 보세요.",
        },
        {
          type: "text",
          md: "곡선의 한 조각은 **올라가나, 내려가나**(f′의 부호)와 **컵인가, 뚜껑인가**(f″의 부호)로 정해져요. 그래서 조각은 딱 네 가지예요.\n\n$f(x) = x^3 - 3x$는 $f'(x) = 3x^2 - 3$, $f''(x) = 6x$이니 $x = -1, 0, 1$에서 부호가 바뀌어요. 그 점들로 나눈 구간마다 조각을 하나씩 골라 이으면 그래프의 대강의 모양, 곧 **개형**이 나와요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "그래프의 개형 그리기\n1. $f'(x) = 0$, $f''(x) = 0$인 $x$를 찾아 구간을 나눠요.\n2. 구간마다 $f'$과 $f''$의 부호를 표로 정리해요.\n3. 표를 보고 네 가지 조각 중 하나를 골라 이어요. 필요하면 $x \\to \\pm\\infty$일 때의 모습(극한)과 점근선도 살펴요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "어떤 구간에서 $f'(x) < 0$, $f''(x) > 0$이에요. 이 구간의 그래프 조각은 어떤 모양일까요?",
            choices: ["증가하며 아래로 볼록", "증가하며 위로 볼록", "감소하며 위로 볼록", "감소하며 아래로 볼록"],
            answer: 3,
            hints: ["$f' < 0$이면 내려가요.", "$f'' > 0$이면 컵 모양이에요."],
            explain: "$f' < 0$이라 감소하고, $f'' > 0$이라 아래로 볼록이에요. 가파르게 내려가다가 점점 완만해지는 모양이에요.",
          },
        },
      ],
    },
    {
      id: "with-exponential",
      title: "지수함수가 섞인 그래프",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodShapeBuilder",
          params: { fn: "xexp" },
          caption: "도입의 약 그래프 y = xe^(−x)예요. 표를 보고 조각을 맞춰 보세요. 완성되면 실제 그래프와 비교해 보세요.",
        },
        {
          type: "anim",
          anim: "H3MedicineDropBars",
          caption: "약의 양 그래프에서 가장 많은 곳과 가장 빠르게 줄어드는 곳이 어디인지 지켜보세요.",
        },
        {
          type: "check",
          key: "with-exponential.6",
          question: {
            kind: "choice",
            prompt: "$f(x) = xe^{-x}$의 극댓값은 무엇일까요?",
            choices: ["$1$", "$\\frac{1}{e}$", "$\\frac{2}{e^2}$", "$e$"],
            answer: 1,
            hints: ["극대가 되는 곳은 $f'(x) = 0$인 $x = 1$이에요.", "$f(1) = 1 \\times e^{-1}$이에요."],
            explain: "$x = 1$의 좌우에서 $f'$의 부호가 $+$에서 $-$로 바뀌니 극대이고, 극댓값은 $f(1) = e^{-1} = \\frac{1}{e}$이에요. $\\frac{2}{e^2}$은 변곡점의 $y$좌표예요.",
          },
        },
        {
          type: "text",
          md: "그림에서 본 두 곳, $x = 1$과 $x = 2$를 이제 식으로 찾아봐요. 곱의 미분법과 $(e^{-x})' = -e^{-x}$(합성함수의 미분법)로 두 번 미분해요.",
        },
        { type: "math", tex: "f'(x) = (1 - x)e^{-x}" },
        { type: "math", tex: "f''(x) = (x - 2)e^{-x}" },
        {
          type: "text",
          md: "$e^{-x}$는 **언제나 양수**라서 부호는 $(1 - x)$와 $(x - 2)$만 보면 돼요. 그래서 $x = 1$에서 극대(약이 가장 많음), $x = 2$에서 변곡점(약이 가장 빠르게 줄어듦)이에요.\n\n또 $x$가 한없이 커지면 $e^{x}$이 $x$보다 훨씬 빨리 커져서 $xe^{-x} = \\frac{x}{e^x}$은 0에 다가가요. 그래프는 $x$축에 점점 붙어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "지수·로그·삼각함수가 섞여 있어도 방법은 같아요. **두 번 미분 → 부호 표 → 조각 잇기.** 늘 양수인 인수($e^{-x}$, $x^2 + 1$ 등)는 부호를 볼 때 빼고 봐도 돼요.",
        },
      ],
    },
    {
      id: "max-min",
      title: "닫힌 구간에서 최대·최소",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodConcavity",
          params: { fn: "x-2sin", x: Math.PI / 6, marks: true, slopeGraph: false },
          caption: "0 ≤ x ≤ 2π에서 P를 끝에서 끝까지 옮겨 보세요. 가장 높은 곳과 가장 낮은 곳은 각각 어디인가요? 속이 빈 점(극값)과 양 끝을 비교해 보세요.",
        },
        {
          type: "text",
          md: "$f(x) = x - 2\\sin x$는 $f'(x) = 1 - 2\\cos x$라서 $x = \\frac{\\pi}{3}$에서 극소, $x = \\frac{5\\pi}{3}$에서 극대예요.\n\n그런데 구간의 **양 끝**도 후보예요. 네 값을 비교하면 $f(0) = 0$, $f\\left(\\frac{\\pi}{3}\\right) \\approx -0.68$, $f\\left(\\frac{5\\pi}{3}\\right) \\approx 6.97$, $f(2\\pi) \\approx 6.28$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "닫힌 구간에서 연속인 함수의 최댓값·최솟값은 **극값과 양 끝 값을 모두 비교**해서 가장 큰 것, 가장 작은 것이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "극댓값이 늘 최댓값인 것은 아니에요. 양 끝에서 더 커질 수도 있어요. 이 예에서는 극댓값 $f\\left(\\frac{5\\pi}{3}\\right)$이 끝 값 $f(2\\pi)$보다 커서 최댓값이 되었지만, 늘 확인해야 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$0 \\le x \\le 2\\pi$에서 $f(x) = x - 2\\sin x$의 최솟값은 몇일 때 나올까요?",
            choices: ["$x = 0$", "$x = \\frac{\\pi}{3}$", "$x = \\pi$", "$x = 2\\pi$"],
            answer: 1,
            hints: ["극솟값과 양 끝 값 중 가장 작은 것을 찾아요.", "$f\\left(\\frac{\\pi}{3}\\right) = \\frac{\\pi}{3} - \\sqrt{3}$은 음수예요."],
            explain: "$f\\left(\\frac{\\pi}{3}\\right) = \\frac{\\pi}{3} - \\sqrt{3} \\approx -0.68$이 $f(0) = 0$, $f(2\\pi) = 2\\pi$보다 작으니 최솟값은 $x = \\frac{\\pi}{3}$에서 나와요.",
          },
        },
      ],
    },
    {
      id: "plane-motion",
      title: "평면 위를 움직이는 점의 속도",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodCurveWalker",
          params: { mode: "param", curve: "throw", t: 0, showSpeed: true, showAccel: true },
          caption: "t를 0에서 4까지 움직여 보세요. 파란 속도 화살표가 가장 짧아지는 때는 언제인가요? 빨간 가속도 화살표는 변하나요?",
        },
        {
          type: "text",
          md: "평면 위를 움직이는 점 $(x, y) = (3t, 4t - t^2)$의 **속도**는 가로 빠르기와 세로 빠르기를 함께 적은 $\\left(\\frac{dx}{dt}, \\frac{dy}{dt}\\right) = (3, 4 - 2t)$예요. 그림의 주황·보라 화살표를 이은 파란 화살표예요.\n\n**속력**은 파란 화살표의 길이라서 피타고라스 정리로 구해요. **가속도**는 속도를 한 번 더 미분한 $\\left(\\frac{d^2x}{dt^2}, \\frac{d^2y}{dt^2}\\right) = (0, -2)$로, 늘 아래를 향해요(빨간 화살표).",
        },
        { type: "math", tex: "\\text{속력} = \\sqrt{\\left(\\frac{dx}{dt}\\right)^{2} + \\left(\\frac{dy}{dt}\\right)^{2}}" },
        {
          type: "callout",
          tone: "idea",
          md: "점 $P(x, y)$가 $x = f(t)$, $y = g(t)$로 움직이면\n속도: $(f'(t), g'(t))$, 속력: $\\sqrt{\\{f'(t)\\}^2 + \\{g'(t)\\}^2}$\n가속도: $(f''(t), g''(t))$",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x, y) = (3t, 4t - t^2)$로 움직이는 점의 $t = 2$일 때 속력은 얼마일까요?",
            answer: 3,
            hints: ["속도는 $(3, 4 - 2t)$예요.", "$t = 2$이면 세로 빠르기가 0이에요."],
            explain: "$t = 2$이면 속도가 $(3, 0)$이라 속력은 $\\sqrt{9 + 0} = 3$이에요. 이때 공은 가장 높은 곳에 있고 가로로만 움직여서 속력이 가장 작아요.",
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
          md: "실제 현상은 지수·로그·삼각함수가 섞인 식으로 나타나는 일이 많아요. 약의 농도, 흔들리다 잦아드는 진동, 인구 증가 같은 것들이에요. 미분 두 번으로 언제 가장 큰지(최대), 언제 변화가 가장 급한지(변곡점), 나중엔 어떻게 되는지(극한)를 알 수 있어요.\n\n움직이는 물체의 속도·가속도도 같은 미분으로 구해요.",
        },
      ],
      children: [
        {
          id: "why-not-computer",
          question: "그래프는 컴퓨터가 그려 주잖아요?",
          answer: [
            {
              type: "text",
              md: "컴퓨터는 점을 많이 찍어 그릴 뿐이라서 화면 밖이나 아주 좁은 곳의 모습은 놓칠 수 있어요. 극값이 **정확히 어디**인지, 끝없이 가면 **어떻게 되는지**는 미분과 극한으로 확인해야 확실해요. 컴퓨터로 그린 그림이 맞는지 검사하는 눈도 여기서 생겨요.",
            },
          ],
          leadsTo: "h2-derivative-application",
        },
      ],
    },
    {
      id: "why-drop-exp",
      question: "부호를 볼 때 e^(−x)는 왜 빼고 봐도 돼요?",
      answer: [
        {
          type: "text",
          md: "$e^{-x}$는 어떤 $x$에서도 양수예요. 양수를 곱해도 부호는 바뀌지 않으니, $(1 - x)e^{-x}$의 부호는 $(1 - x)$의 부호와 같아요.",
        },
      ],
      children: [
        {
          id: "why-exp-positive",
          question: "e의 거듭제곱은 왜 언제나 양수예요?",
          answer: [
            {
              type: "text",
              md: "밑이 양수인 지수함수 $y = a^x$의 그래프는 늘 $x$축 위에 있어요. 지수가 음수이면 $e^{-2} = \\frac{1}{e^2}$처럼 양수의 역수가 되어 역시 양수예요. 0이 되거나 음수가 되는 일은 없어요.",
            },
          ],
          leadsTo: "h2-exponential-function",
        },
      ],
    },
    {
      id: "why-goes-zero",
      question: "xe^(−x)는 x가 커지는데 왜 0에 다가가요?",
      answer: [
        {
          type: "text",
          md: "$xe^{-x} = \\frac{x}{e^x}$에서 분자도 분모도 커지지만, 분모 $e^x$이 훨씬 빨리 커져요. $x = 10$이면 분자는 10인데 분모는 약 22000이에요. 그래서 분수는 0에 한없이 가까워지고, 그래프는 $x$축을 점근선으로 가져요.",
        },
      ],
      children: [
        {
          id: "why-limit-meaning",
          question: "'한없이 가까워진다'는 정확히 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "$x$를 충분히 크게 하면 $\\frac{x}{e^x}$과 0의 차이를 원하는 만큼 작게 만들 수 있다는 뜻이에요. 이것을 $\\lim\\limits_{x \\to \\infty} \\frac{x}{e^x} = 0$이라고 써요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
    {
      id: "why-max-not-local",
      question: "최댓값이랑 극댓값은 같은 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "달라요. 극댓값은 '그 근처에서' 가장 큰 값이고, 최댓값은 '구간 전체에서' 가장 큰 값이에요. 산봉우리가 여러 개면 극댓값도 여러 개지만 최댓값은 하나예요. 게다가 구간의 끝이 봉우리보다 높을 수도 있어요.",
        },
      ],
      children: [
        {
          id: "why-max-exists",
          question: "최댓값이 없을 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "닫힌 구간에서 연속인 함수는 최댓값과 최솟값을 반드시 가져요(최대·최소 정리). 하지만 열린 구간이거나 끊어진 곳이 있으면 없을 수도 있어요. 예를 들어 $0 < x < 1$에서 $y = x$는 1에 다가가기만 하고 1이 되지 않아 최댓값이 없어요.",
            },
          ],
          leadsTo: "h2-continuity",
        },
      ],
    },
    {
      id: "why-speed-velocity",
      question: "속도와 속력은 어떻게 달라요?",
      answer: [
        {
          type: "text",
          md: "속도는 **방향까지** 담은 것이라 (가로 빠르기, 세로 빠르기) 두 수로 적어요. 속력은 방향을 빼고 **얼마나 빠른지**만 나타내는 하나의 수예요. 그림에서 속도는 파란 화살표 자체, 속력은 그 화살표의 길이예요.",
        },
      ],
      children: [
        {
          id: "why-pythagoras",
          question: "화살표의 길이는 왜 제곱해서 더한 뒤 제곱근을 씌워요?",
          answer: [
            {
              type: "text",
              md: "주황(가로)과 보라(세로) 화살표가 직각으로 만나고, 파란 화살표가 빗변이에요. 직각삼각형에서 빗변의 길이는 피타고라스 정리로 $\\sqrt{\\text{가로}^2 + \\text{세로}^2}$이에요. 두 점 사이의 거리를 구하는 방법과 같아요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-piece",
      title: "표에서 조각 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "어떤 구간에서 $f'(x) > 0$, $f''(x) < 0$이에요. 이 구간의 그래프 조각은 어떤 모양일까요?",
        choices: ["증가하며 아래로 볼록", "증가하며 위로 볼록", "감소하며 위로 볼록", "감소하며 아래로 볼록"],
        answer: 1,
        hints: ["$f' > 0$은 올라가는 조각이에요.", "$f'' < 0$은 뚜껑 모양이에요."],
        explain: "올라가면서(증가) 뚜껑 모양(위로 볼록)이에요. 가파르게 오르다가 점점 완만해지는 모양이에요.",
      },
    },
    {
      id: "warm-speed",
      title: "던진 공의 처음 속력",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(x, y) = (3t, 4t - t^2)$로 움직이는 점의 $t = 0$일 때 속도는 $(3, 4)$예요. 이때 속력은 얼마일까요?",
        answer: 5,
        hints: ["속력은 가로 3, 세로 4인 화살표의 길이예요.", "$\\sqrt{3^2 + 4^2}$을 계산해요."],
        explain: "$\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$예요.",
      },
    },
    {
      id: "build-lnx",
      title: "ln x / x 의 개형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = \\frac{\\ln x}{x}$의 $f'$, $f''$ 부호 표를 보고 구간마다 조각을 골라 **개형을 완성**해 보세요.",
        widget: "H3DiffMethodShapeBuilder",
        params: { fn: "lnx" },
        goal: (s) => {
          const m = shape(s);
          return !!m && m.fn === "lnx" && m.allCorrect;
        },
        hints: ["첫 구간은 $f' > 0$, $f'' < 0$이에요.", "부호 두 개를 '오르내림'과 '컵·뚜껑'으로 각각 읽어요."],
        explain: "$f'(x) = \\frac{1 - \\ln x}{x^2}$, $f''(x) = \\frac{2\\ln x - 3}{x^3}$이에요. $0 < x < e$: 증가·위로 볼록, $e < x < e\\sqrt{e}$: 감소·위로 볼록, $x > e\\sqrt{e}$: 감소·아래로 볼록이에요. $x = e$에서 극댓값 $\\frac{1}{e}$, $x = e\\sqrt{e}$에서 변곡점이에요.",
      },
    },
    {
      id: "max-plus-min",
      title: "최댓값 + 최솟값",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$-2 \\le x \\le 3$에서 $f(x) = x^3 - 3x$의 최댓값과 최솟값의 합은 얼마일까요?",
        answer: 16,
        hints: ["극값은 $x = -1$, $x = 1$에서 나와요.", "$f(-2)$, $f(-1)$, $f(1)$, $f(3)$을 모두 비교해요."],
        explain: "$f(-2) = -2$, $f(-1) = 2$, $f(1) = -2$, $f(3) = 18$이에요. 최댓값은 끝 값 18, 최솟값은 $-2$라서 합은 16이에요. 극댓값 2는 최댓값이 아니에요.",
      },
    },
    {
      id: "count-roots",
      title: "실근은 몇 개?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "방정식 $xe^{-x} = \\frac{1}{4}$의 서로 다른 실근은 몇 개일까요? ($e \\approx 2.7$)",
        answer: 2,
        hints: ["$y = xe^{-x}$의 그래프와 가로선 $y = \\frac{1}{4}$의 교점의 개수를 세요.", "극댓값 $\\frac{1}{e}$은 $\\frac{1}{4}$보다 클까요, 작을까요?"],
        explain: "$y = xe^{-x}$는 $x < 1$에서 증가해 극댓값 $\\frac{1}{e} \\approx 0.37$에 이르고, $x > 1$에서 감소하며 0에 다가가요. $\\frac{1}{e} > \\frac{1}{4} > 0$이니 가로선 $y = \\frac{1}{4}$은 올라가는 쪽과 내려가는 쪽에서 한 번씩, 모두 2번 만나요.",
      },
    },
    {
      id: "boss-cycloid",
      title: "굴러가는 바퀴 위의 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "반지름 1인 바퀴가 굴러갈 때 바퀴 위의 한 점은 $x = t - \\sin t$, $y = 1 - \\cos t$로 움직여요. $0 \\le t \\le 2\\pi$에서 이 점의 속력의 최댓값은 얼마일까요?",
        answer: 2,
        hints: ["속도는 $(1 - \\cos t, \\sin t)$예요.", "속력의 제곱은 $(1 - \\cos t)^2 + \\sin^2 t = 2 - 2\\cos t$예요. 언제 가장 클까요?"],
        explain: "속력의 제곱은 $(1 - \\cos t)^2 + \\sin^2 t = 1 - 2\\cos t + \\cos^2 t + \\sin^2 t = 2 - 2\\cos t$예요. $\\cos t = -1$인 $t = \\pi$에서 가장 커서 $\\sqrt{4} = 2$예요. 이때 점은 바퀴의 맨 위에 있어요(바퀴 중심 속력의 2배).",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "surprised", pose: "think" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "꼭대기는 접선이 가로선이라, 바로 뒤에서는 아직 천천히 줄고 있었구나." },
        { who: "junho", text: "내려갈수록 가팔라지다가 $x = 2$에서 제일 가팔랐어!" },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "가장 많은 때는 $f' = 0$인 $x = 1$이구나. 그럼 $x = 2$는 왜 특별해?" },
        { who: "pago", text: "$f''$의 부호가 바뀌는 변곡점이거든요. 가장 빠르게 줄어드는 때예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3MedicineDropBars" },
    tex: "\\begin{gathered} f'(x) = (1 - x)e^{-x} \\\\ f''(x) = (x - 2)e^{-x} \\end{gathered}",
    line: "$y = xe^{-x}$는 $f' = 0$인 $x = 1$에서 가장 많고, $f''$의 부호가 바뀌는 $x = 2$에서 가장 빠르게 줄어요.",
  },
};

export default lesson;
