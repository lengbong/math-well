/**
 * 정적분의 활용(고2, 미적분Ⅰ).
 * 그림 비유: "높이 차이 막대를 옆으로 쓸어 담기". 주황 세로 막대(위 곡선 − 아래 곡선)를 a부터 b까지 쓸면 넓이가 된다.
 * 속도에서는 같은 그림이 "속도 막대 × 아주 짧은 시간 = 그동안 간 거리"가 된다.
 * 색: 위 곡선 파랑(function), 아래 곡선·x축 보라(algebra), 넓이와 높이 차이 막대 주황(gold),
 *     정적분에서 음수로 세어지는 부분 빨강(bad), 만나는 점 초록(good). 속도: 앞으로 파랑, 뒤로 빨강, 위치의 변화량 주황, 움직인 거리 보라.
 * 흐름: x축 아래 넓이는 뒤집어 더하기 → 두 곡선 사이 = ∫(위 − 아래) → 속도 그래프 넓이 = 간 거리
 *       → 위치의 변화량과 움직인 거리 → 출발점으로 돌아오는 순간 찾기.
 * 위젯: H2IntegralBetween, H2IntegralVelocityTrip
 */
import type { Lesson } from "@/content/types";
import type { H2IntegralBetweenState } from "@/widgets/H2IntegralBetween";
import type { H2IntegralVelocityTripState } from "@/widgets/H2IntegralVelocityTrip";

const between = (s: unknown): H2IntegralBetweenState | null =>
  s && typeof s === "object" && "area" in s && "signed" in s ? (s as H2IntegralBetweenState) : null;
const trip = (s: unknown): H2IntegralVelocityTripState | null =>
  s && typeof s === "object" && "dist" in s && "disp" in s ? (s as H2IntegralVelocityTripState) : null;

const lesson: Lesson = {
  conceptId: "h2-integral-application",

  hook: {
    title: "속도 기록만 남은 자동차",
    comic: [
      {
        scene: "street",
        narration: "블랙박스 속 속도 기록",
        actors: [{ who: "doyun", mood: "thinking", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "car" },
        lines: [
          { who: "doyun", text: "삼촌 차 블랙박스에 위치는 없고 속도 기록만 남았대." },
          { who: "harin", text: "초속 $4\\text{ m}$로 시작해서 2초에 멈추고, 그다음엔 뒤로 갔네." },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking" }],
        prop: { anim: "H2IntAppTripSlices", t: 0 },
        lines: [
          { who: "junho", text: "그래프 넓이가 위로\u00a0$4$, 아래로\u00a0$4$니까 더하면\u00a0$0$. 바퀴는 하나도 안 굴렀네!" },
          { who: "minseo", text: "앞으로 갔다가 뒤로\u00a0왔는데, 안\u00a0굴렀다고?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "pago", mood: "neutral" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [{ who: "pago", text: "4초 뒤 차는 어디에 있고, 그동안 바퀴는 모두 몇\u00a0m를 굴렀을까요?" }],
      },
    ],
    md: "시각 $t$를 움직여 보세요. 위는 속도 그래프, 아래는 실제로 움직이는 점 P예요.",
    widget: {
      widget: "H2IntegralVelocityTrip",
      params: { v: [4, -2], T: 5, t: 0, track: [-3, 6], vView: [-6, 5] },
    },
  },

  steps: [
    {
      id: "below-axis",
      title: "x축 아래 넓이는 뒤집어 더하기",
      blocks: [
        {
          type: "text",
          md: "곡선 $y = x^2 - 2x$와 $x$축 사이, $x = 0$부터 $x = 3$까지예요. 주황 막대를 곡선을 따라 끌어 보세요. $x$축 아래에서는 막대가 빨갛게 변해요. 높이 차이 $f(x) - 0$이 음수라는 뜻이에요.",
        },
        {
          type: "widget",
          widget: "H2IntegralBetween",
          params: { f: [0, -2, 1], g: [0], a: 0, b: 3, lock: ["a", "b"], scanX: 1, view: [-0.5, 3.5, -1.5, 3.5] },
          caption: "정적분 값과 넓이가 다르지요? 정적분이 0인데도 칠해진 부분은 있어요. 왜일까요?",
        },
        {
          type: "text",
          md: "정적분은 빨간 부분을 **음수**로 세어 주황과 지워 버려요. 넓이는 모두 양수로 세어야 하니, 곡선이 $x$축과 만나는 $x = 2$에서 구간을 나누고 아래쪽은 부호를 바꿔 더해요.",
        },
        { type: "math", tex: "\\int_0^2 (2x - x^2)\\,dx = \\tfrac{4}{3}" },
        { type: "math", tex: "\\int_2^3 (x^2 - 2x)\\,dx = \\tfrac{4}{3}" },
        {
          type: "callout",
          tone: "idea",
          md: "곡선 $y = f(x)$와 $x$축, 두 직선 $x = a$, $x = b$로 둘러싸인 넓이는\n\n$S = \\int_a^b |f(x)|\\,dx$\n\n실제 계산은 $f(x)$의 부호가 바뀌는 곳(그래프가 $x$축과 만나는 곳)에서 나누고, $f(x) < 0$인 구간은 $-f(x)$를 적분해요. 위의 넓이는 $\\frac{4}{3} + \\frac{4}{3} = \\frac{8}{3}$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = x^2 - 4$와 $x$축으로 둘러싸인 넓이는 얼마일까요?",
            answer: 32 / 3,
            hints: ["곡선이 $x$축과 만나는 곳은 $x = -2$, $x = 2$예요. 그 사이에서 곡선은 $x$축 아래에 있어요.", "$\\int_{-2}^{2} (4 - x^2)\\,dx$를 계산해요."],
            explain: "$-2 \\le x \\le 2$에서 $x^2 - 4 \\le 0$이라 넓이는 $\\int_{-2}^{2} (4 - x^2)\\,dx = \\Big[4x - \\frac{1}{3}x^3\\Big]_{-2}^{2} = \\left(8 - \\frac{8}{3}\\right) - \\left(-8 + \\frac{8}{3}\\right) = \\frac{32}{3}$이에요.",
          },
        },
      ],
    },
    {
      id: "two-curves",
      title: "두 곡선 사이: 높이 차이 막대 쓸어 담기",
      blocks: [
        {
          type: "text",
          md: "이번에는 $x$축 대신 직선이에요. 파란 포물선 $y = -x^2 + 4$와 보라 직선 $y = x + 2$가 초록 점에서 만나요. 주황 막대는 같은 $x$에서 **(위 곡선) − (아래 곡선)**의 길이예요.",
        },
        {
          type: "widget",
          widget: "H2IntegralBetween",
          params: { f: [4, 0, -1], g: [2, 1], a: -2, b: 1, lock: ["a", "b"], scanX: 0, view: [-3.5, 2.5, -2, 5] },
          caption: "주황 막대를 왼쪽 초록 점부터 오른쪽 초록 점까지 끌어 보세요. 막대 길이는 어디서 가장 긴가요?",
        },
        {
          type: "text",
          md: "막대를 처음부터 끝까지 쓸면 둘러싸인 넓이가 돼요. 막대 길이 = 위 − 아래이니, 넓이는 그 차를 적분한 것이에요. 먼저 만나는 점을 구해 끝점을 정해요.",
        },
        { type: "math", tex: "-x^2 + 4 = x + 2 \\Rightarrow x = -2,\\ 1" },
        { type: "math", tex: "\\int_{-2}^{1} (-x^2 - x + 2)\\,dx = \\tfrac{9}{2}" },
        {
          type: "callout",
          tone: "idea",
          md: "$a \\le x \\le b$에서 $f(x) \\ge g(x)$이면, 두 곡선과 두 직선 $x = a$, $x = b$로 둘러싸인 넓이는\n\n$S = \\int_a^b \\{f(x) - g(x)\\}\\,dx$\n\n**위 − 아래**를 적분해요. 위아래가 바뀌는 곳이 있으면 거기서 나눠요. 그래서 넓이는 늘 $\\int_a^b |f(x) - g(x)|\\,dx$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = x^2$과 직선 $y = 2x$로 둘러싸인 넓이는 얼마일까요?",
            answer: 4 / 3,
            hints: ["$x^2 = 2x$에서 만나는 점은 $x = 0$, $x = 2$예요. 그 사이에서는 어느 쪽이 위인가요? ($x = 1$을 넣어 보세요.)", "$\\int_0^2 (2x - x^2)\\,dx$를 계산해요."],
            explain: "$0 \\le x \\le 2$에서 $2x \\ge x^2$이에요($x = 1$이면 $2 > 1$). 넓이는 $\\int_0^2 (2x - x^2)\\,dx = \\Big[x^2 - \\frac{1}{3}x^3\\Big]_0^2 = 4 - \\frac{8}{3} = \\frac{4}{3}$이에요.",
          },
        },
      ],
    },
    {
      id: "speed-area",
      title: "속도 그래프 아래 넓이 = 간 거리",
      blocks: [
        {
          type: "text",
          md: "같은 그림을 움직임에 써 봐요. 수직선 위를 움직이는 점 P의 속도가 $v(t) = 2t$ (m/초)예요. 아주 짧은 시간 동안 간 거리는 '속도 × 시간', 곧 속도 그래프 아래의 **얇은 막대 넓이**예요.",
        },
        {
          type: "widget",
          widget: "H2IntegralVelocityTrip",
          params: { v: [0, 2], T: 3, t: 1, track: [-1, 10], vView: [-1, 7] },
          caption: "t를 3까지 밀어 보세요. 파란 삼각형의 넓이와 점 P가 간 거리가 같나요?",
        },
        {
          type: "text",
          md: "3초 동안 파란 삼각형의 넓이는 $\\frac{1}{2} \\times 3 \\times 6 = 9$이고, P도 9 m를 갔어요. 위치 $x(t)$를 미분하면 속도 $v(t)$이니, 위치는 속도의 부정적분이에요. 그래서 정적분은 위치가 얼마나 변했는지를 알려 줘요.",
        },
        { type: "math", tex: "x(b) - x(a) = \\int_a^b v(t)\\,dt" },
        {
          type: "callout",
          tone: "idea",
          md: "시각 $t = a$에서 $t = b$까지 점 P의 **위치의 변화량**은 $\\int_a^b v(t)\\,dt$예요. 처음 위치가 $x(a)$이면 나중 위치는 $x(b) = x(a) + \\int_a^b v(t)\\,dt$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "속도가 $v(t) = 3t^2$ (m/초)인 점 P가 $t = 0$에서 $t = 2$까지 움직였어요. 위치의 변화량은 몇 m일까요?",
            answer: 8,
            unit: "m",
            hints: ["$\\int_0^2 3t^2\\,dt$를 계산해요."],
            explain: "$\\int_0^2 3t^2\\,dt = \\Big[t^3\\Big]_0^2 = 8$이라 8 m만큼 앞으로 갔어요.",
          },
        },
      ],
    },
    {
      id: "back-and-forth",
      title: "되돌아오면: 위치의 변화량과 움직인 거리",
      blocks: [
        {
          type: "text",
          md: "도입의 자동차예요. 속도가 $v(t) = 4 - 2t$라서 2초까지는 앞으로(파랑), 2초 뒤에는 **뒤로**(빨강) 가요. 아래 무대의 화살표가 층층이 쌓이는 것을 보세요.",
        },
        {
          type: "widget",
          widget: "H2IntegralVelocityTrip",
          params: { v: [4, -2], T: 5, t: 3, track: [-3, 6], vView: [-6, 5] },
          caption: "t = 4일 때 주황(위치의 변화량)과 보라(움직인 거리)는 각각 얼마인가요?",
        },
        {
          type: "text",
          md: "4초 동안 앞으로 4 m(파란 삼각형), 뒤로 4 m(빨간 삼각형)를 가서 제자리로 왔어요. **위치의 변화량**은 빨강을 음수로 세어 $4 - 4 = 0$이지만, 바퀴가 실제로 구른 **움직인 거리**는 둘 다 양수로 세어 $4 + 4 = 8$ m예요.",
        },
        {
          type: "anim",
          anim: "H2IntAppTripSlices",
          caption: "0.5초 조각이 막대로 바뀌어 수직선에 이어져요. 파란 막대와 빨간 막대는 각각 어느 쪽으로 이어지나요?",
        },
        {
          type: "check",
          key: "back-and-forth.see",
          question: {
            kind: "numeric",
            prompt: "다른 차의 속도 기록은 $v(t) = 6 - 2t$ (m/초)예요. 출발한 뒤 4초 동안 이 차의 바퀴가 구른 거리는 몇 m일까요?",
            answer: 10,
            unit: "m",
            hints: ["속도가 0이 되는 때는 3초예요. 그 앞과 뒤의 삼각형 넓이를 따로 구해요.", "앞 삼각형은 밑변 3, 높이 6이고 뒤 삼각형은 밑변 1, 높이 2예요."],
            explain: "3초까지 앞으로 $\\frac{1}{2} \\times 3 \\times 6 = 9$ m, 그 뒤 1초 동안 뒤로 $\\frac{1}{2} \\times 1 \\times 2 = 1$ m를 가요. 구른 거리는 둘을 모두 더한 10 m예요. 위치의 변화량은 뒤로 간 만큼을 뺀 8 m예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$t = a$에서 $t = b$까지\n\n- 위치의 변화량: $\\int_a^b v(t)\\,dt$ (뒤로 간 것은 뺌)\n- 움직인 거리: $\\int_a^b |v(t)|\\,dt$ (모두 더함)\n\n움직인 거리는 $v(t)$의 부호가 바뀌는 곳(멈추는 순간)에서 나눠 계산해요. 넓이를 구할 때 $x$축과 만나는 곳에서 나눈 것과 똑같아요.",
        },
        {
          type: "check",
          key: "back-and-forth.4",
          question: {
            kind: "puzzle",
            prompt: "다시 처음 차($v = 4 - 2t$)예요. 시각 $t$를 옮겨, 점 P가 **출발점으로 다시 돌아온 순간**($t > 0$)을 찾아보세요.",
            widget: "H2IntegralVelocityTrip",
            params: { v: [4, -2], T: 5, t: 1, track: [-3, 6], vView: [-6, 5], dist: false },
            goal: (s) => {
              const g = trip(s);
              return !!g && g.t > 0 && Math.abs(g.disp) < 1e-9;
            },
            hints: ["위치의 변화량(주황)이 0이 되는 순간을 찾아요.", "$\\int_0^t (4 - 2s)\\,ds = 4t - t^2 = 0$을 풀어 보세요."],
            explain: "$\\int_0^t (4 - 2s)\\,ds = 4t - t^2 = t(4 - t)$이니 $t = 4$일 때 위치의 변화량이 0, 곧 출발점으로 돌아와요. 파란 삼각형(4)과 빨간 삼각형(4)의 넓이가 같아지는 순간이에요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "자동차의 주행 거리계는 '움직인 거리'를, 내비게이션의 '출발지에서 직선으로 얼마나 떨어졌나'는 '위치의 변화량'과 비슷한 것을 보여 줘요. 집에서 학교까지 갔다가 돌아오면 위치의 변화량은 0이지만 주행 거리는 늘어나 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-abs",
      question: "넓이를 구할 때 왜 그냥 정적분하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "정적분은 $x$축 아래를 음수로 세어요. 그래서 위아래 넓이가 같으면 정적분이 0이 되어 버려요(첫 단계의 $y = x^2 - 2x$). 넓이는 늘 양수이니, 아래쪽 부분은 부호를 바꿔 더해야 해요.",
        },
      ],
      children: [
        {
          id: "why-split",
          question: "어디서 나눠야 하는지 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "그래프가 $x$축과 만나는 곳, 곧 $f(x) = 0$의 해에서 부호가 바뀔 수 있어요. 방정식을 풀어 그 점들을 찾고, 그 사이 구간마다 한 점을 넣어 부호를 확인해요. 그래프를 대강 그려 보면 가장 확실해요.",
            },
          ],
          leadsTo: "h2-derivative-application",
        },
      ],
      leadsTo: "h2-definite-integral",
    },
    {
      id: "why-top-minus-bottom",
      question: "두 곡선이 x축 아래에 있어도 그냥 위 − 아래를 적분해요?",
      answer: [
        {
          type: "text",
          md: "네. 주황 막대의 길이는 두 곡선의 높이 차이라서, 두 곡선을 함께 위아래로 옮겨도 그대로예요. 예를 들어 두 곡선 모두에 $+10$을 하면 둘 다 $x$축 위로 올라가지만 $f - g$는 변하지 않아요. 그래서 $x$축이 어디 있든 위 − 아래만 보면 돼요.",
        },
      ],
      children: [
        {
          id: "why-shift-same",
          question: "위아래로 옮겨도 넓이가 같은 건 왜예요?",
          answer: [
            {
              type: "text",
              md: "도형을 통째로 평행이동하면 모양과 크기가 그대로이니 넓이도 같아요. 두 곡선을 $y$축 방향으로 똑같이 옮기면(두 식에 같은 수를 더하면) 칠한 부분도 모양 그대로 옮겨질 뿐이에요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-speed-area",
      question: "속도 그래프 아래 넓이가 왜 간 거리예요?",
      answer: [
        {
          type: "text",
          md: "속도가 일정하면 '거리 = 속력 × 시간'이고, 이것이 속도 그래프 아래 직사각형의 넓이예요. 속도가 변하면 시간을 아주 잘게 잘라, 그 짧은 시간 동안은 속도가 거의 일정하다고 봐요. 그러면 얇은 막대 넓이마다 그동안 간 거리이고, 모두 더한 것이 정적분이에요.",
        },
      ],
      children: [
        {
          id: "why-velocity-derivative",
          question: "속도가 위치를 미분한 것이라는 건 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "위치 $x(t)$의 순간변화율, 곧 아주 짧은 시간 동안 위치가 변한 정도를 그 시간으로 나눈 값의 극한이 속도 $v(t) = x'(t)$예요. 그래서 위치는 속도의 부정적분이고, $\\int_a^b v(t)\\,dt = x(b) - x(a)$예요.",
            },
          ],
          leadsTo: "h2-derivative-application",
        },
      ],
    },
    {
      id: "why-negative-velocity",
      question: "속도가 음수라는 게 무슨 뜻이에요? 속력과 달라요?",
      answer: [
        {
          type: "text",
          md: "수직선에서 속도의 부호는 **방향**이에요. 양수면 오른쪽(앞), 음수면 왼쪽(뒤)으로 움직여요. 속력은 방향을 빼고 빠르기만 본 것이라 $|v(t)|$예요. 그래서 움직인 거리는 속력 $|v(t)|$를 적분한 것이에요.",
        },
      ],
      leadsTo: "h2-derivative-application",
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "자로 잴 수 없는 넓이와 기록만 남은 움직임을 계산할 때 써요. 휘어진 땅이나 강의 단면 넓이, 자동차·로켓의 속도 기록으로 간 거리, 심장이 뿜는 혈액의 빠르기로 한 번에 나간 혈액의 양 같은 것이요. 3학년 미적분Ⅱ에서는 같은 생각으로 입체의 부피도 구해요.",
        },
      ],
      children: [
        {
          id: "why-volume",
          question: "넓이를 쌓으면 부피도 돼요?",
          answer: [
            {
              type: "text",
              md: "네. 입체를 얇은 판으로 잘라 '판의 넓이 × 아주 얇은 두께'를 모두 더하면 부피예요. 중학교에서 각뿔의 부피가 각기둥의 $\\frac{1}{3}$이라고 배운 것도 이렇게 확인할 수 있어요.",
            },
          ],
          leadsTo: "m1-pyramid-cone-sphere-measure",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "speed-trapezoid",
      title: "속도 그래프 넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "수직선 위를 움직이는 점의 속도가 $v(t) = 2t + 1$ (m/초)일 때, $t = 0$에서 $t = 2$까지 움직인 거리는 몇 m일까요?",
        answer: 6,
        unit: "m",
        hints: ["이 시간 동안 속도는 늘 양수예요. 속도 그래프 아래는 사다리꼴이에요.", "$\\int_0^2 (2t + 1)\\,dt$를 계산해요."],
        explain: "$v(t) > 0$이라 움직인 거리는 $\\int_0^2 (2t + 1)\\,dt = \\Big[t^2 + t\\Big]_0^2 = 6$ m예요. 사다리꼴 넓이 $\\frac{(1 + 5) \\times 2}{2} = 6$과 같아요.",
      },
    },
    {
      id: "snap-to-meets",
      title: "둘러싸인 넓이 잡기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "곡선 $y = x^2$과 직선 $y = x + 2$로 **둘러싸인** 부분만 칠해지도록 끝점 $a$, $b$를 초록 점(만나는 점)에 맞춰 보세요.",
        widget: "H2IntegralBetween",
        params: { f: [2, 1], g: [0, 0, 1], a: 0, b: 1, fName: "직선", gName: "포물선", view: [-2.5, 3, -1, 6] },
        goal: (s) => {
          const g = between(s);
          return !!g && Math.min(g.a, g.b) === -1 && Math.max(g.a, g.b) === 2;
        },
        hints: ["초록 점의 $x$좌표가 값 옆에 적혀 있어요. 끝점을 그 아래로 옮겨요.", "$x^2 = x + 2$를 풀면 $x = -1$, $x = 2$예요."],
        explain: "$x^2 = x + 2$에서 $(x + 1)(x - 2) = 0$이라 $a = -1$, $b = 2$예요. 넓이는 $\\int_{-1}^{2} (x + 2 - x^2)\\,dx = \\frac{9}{2}$예요.",
      },
    },
    {
      id: "cubic-line",
      title: "위아래가 바뀌는 두 곡선",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = x^3$과 직선 $y = x$로 둘러싸인 두 부분의 넓이의 합은 얼마일까요?",
        answer: 1 / 2,
        hints: ["$x^3 = x$에서 만나는 점은 $x = -1, 0, 1$이에요. 구간마다 어느 쪽이 위인지 보세요.", "$-1 \\le x \\le 0$에서는 $x^3$이 위, $0 \\le x \\le 1$에서는 $x$가 위예요."],
        explain: "$\\int_{-1}^{0} (x^3 - x)\\,dx = \\frac{1}{4}$, $\\int_0^1 (x - x^3)\\,dx = \\frac{1}{2} - \\frac{1}{4} = \\frac{1}{4}$이라 합은 $\\frac{1}{2}$이에요. 나누지 않고 $\\int_{-1}^{1} (x - x^3)\\,dx$를 계산하면 0이 나와 틀려요.",
      },
    },
    {
      id: "distance-five",
      title: "5 m 움직인 순간",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "속도가 $v(t) = 4 - 2t$인 점 P가 $t = 0$부터 움직여요. **움직인 거리**가 딱 5 m가 되는 순간에 시각 $t$를 멈춰 보세요.",
        widget: "H2IntegralVelocityTrip",
        params: { v: [4, -2], T: 5, t: 1, track: [-3, 6], vView: [-6, 5], disp: false },
        goal: (s) => {
          const g = trip(s);
          return !!g && Math.abs(g.dist - 5) < 1e-9;
        },
        hints: ["2초까지 앞으로 4 m를 가요. 나머지 1 m는 뒤로 가는 동안 채워져요.", "2초 뒤 $s$초 동안 뒤로 간 거리는 $s^2$ m예요."],
        explain: "2초까지 움직인 거리는 4 m예요. 그 뒤에는 $\\int_2^t (2s - 4)\\,ds = (t - 2)^2$만큼 뒤로 가니 $4 + (t - 2)^2 = 5$에서 $t = 3$이에요. 이때 위치는 출발점에서 3 m 앞이에요.",
      },
    },
    {
      id: "boss-distance",
      title: "갔다가 돌아오는 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 $v(t) = t^2 - 4t + 3$이에요. $t = 0$에서 $t = 3$까지 점 P가 움직인 거리는 얼마일까요?",
        answer: 8 / 3,
        hints: ["$v(t) = (t - 1)(t - 3)$이라 $t = 1$에서 방향이 바뀌어요.", "$\\int_0^1 v(t)\\,dt$와 $\\int_1^3 v(t)\\,dt$를 따로 구해 절댓값을 더해요."],
        explain: "$\\int_0^1 (t^2 - 4t + 3)\\,dt = \\frac{1}{3} - 2 + 3 = \\frac{4}{3}$이고, $\\int_1^3 (t^2 - 4t + 3)\\,dt = 0 - \\frac{4}{3} = -\\frac{4}{3}$이에요. 움직인 거리는 $\\frac{4}{3} + \\frac{4}{3} = \\frac{8}{3}$이에요. (위치의 변화량은 0이라 P는 제자리로 돌아와요.)",
      },
    },
    {
      id: "boss-k",
      title: "넓이로 기울기 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = x^2$과 직선 $y = kx$ ($k > 0$)로 둘러싸인 넓이가 36일 때, $k$의 값은 얼마일까요?",
        answer: 6,
        hints: ["만나는 점은 $x = 0$, $x = k$예요. 그 사이에서는 직선이 위예요.", "$\\int_0^k (kx - x^2)\\,dx$를 $k$로 나타내 보세요."],
        explain: "$\\int_0^k (kx - x^2)\\,dx = \\frac{k^3}{2} - \\frac{k^3}{3} = \\frac{k^3}{6} = 36$이라 $k^3 = 216$, $k = 6$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "junho", mood: "happy" }, { who: "minseo", mood: "neutral", pose: "point" }],
      prop: { anim: "H2IntAppTripSlices", t: 0 },
      lines: [
        { who: "junho", text: "차는 제자리로 왔는데, 바퀴는 앞으로 $4\\text{ m}$, 뒤로 $4\\text{ m}$를 굴렀구나!" },
        { who: "minseo", text: "거리를 잴 때는 뒤로 간 넓이도 뒤집어서 더해야 해." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      prop: { item: "car" },
      lines: [
        { who: "doyun", text: "그럼 삼촌 차 주행\u00a0거리계는 $8\\text{ m}$ 늘었겠네." },
        { who: "pago", text: "$v$를 적분하면 위치의 변화량, $|v|$를 적분하면 움직인 거리예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2IntAppTripSlices" },
    tex: "\\begin{gathered} \\text{넓이} = \\int_a^b |f(x) - g(x)|\\,dx \\\\ x(b) - x(a) = \\int_a^b v(t)\\,dt \\\\ \\text{움직인 거리} = \\int_a^b |v(t)|\\,dt \\end{gathered}",
    line: "넓이와 움직인 거리는 절댓값을 적분해요. 속도를 그대로 적분하면 위치의 변화량이에요.",
  },
};

export default lesson;
